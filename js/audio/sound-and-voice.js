"use strict";

/*********************************************************************
 * 3. WEB AUDIO SFX & VOICE ENGINE
 *********************************************************************/
const SoundFX = (() => {
  let audioCtx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (e) { return null; }
  }

  function tone(fStart, fEnd, dur, type = "sine", vol = 0.11) {
    const c = ensureCtx();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), c.currentTime + dur);
      gain.gain.setValueAtTime(vol, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + dur);
    } catch (e) {}
  }

  return {
    isMuted: () => muted,
    toggleMute: () => { muted = !muted; return muted; },
    lane: () => tone(290, 420, 0.08, "triangle", 0.09),
    jump: () => tone(250, 560, 0.15, "sine", 0.12),
    slide: () => tone(310, 120, 0.14, "triangle", 0.1),
    coin: () => {
      tone(880, 1175, 0.08, "sine", 0.09);
      setTimeout(() => tone(1175, 1568, 0.11, "sine", 0.08), 55);
    },
    powerup: () => {
      tone(440, 660, 0.09, "triangle", 0.11);
      setTimeout(() => tone(660, 880, 0.11, "triangle", 0.11), 80);
      setTimeout(() => tone(880, 1320, 0.16, "sine", 0.12), 160);
    },
    swap: () => {
      tone(520, 700, 0.06, "square", 0.05);
      setTimeout(() => tone(700, 920, 0.08, "square", 0.05), 55);
    },
    turbo: () => {
      tone(180, 760, 0.38, "sawtooth", 0.13);
      setTimeout(() => tone(320, 980, 0.28, "triangle", 0.1), 120);
    },
    stumble: () => tone(190, 75, 0.26, "sawtooth", 0.14),
    caught: () => {
      tone(240, 175, 0.15, "sawtooth", 0.12);
      setTimeout(() => tone(175, 85, 0.3, "sawtooth", 0.14), 140);
    },
    escape: () => {
      tone(380, 740, 0.12, "triangle", 0.12);
      setTimeout(() => tone(620, 1080, 0.18, "sine", 0.12), 95);
    },
    systemError: () => {
      tone(880, 520, 0.11, "square", 0.06);
      setTimeout(() => tone(520, 740, 0.14, "triangle", 0.07), 95);
    }
  };
})();

class AudioPriorityLoader {
  constructor({ concurrency = 3, basePath = "", fallbackTone = true } = {}) {
    this.concurrency = Math.max(1, Math.floor(concurrency));
    this.basePath = basePath;
    this.fallbackTone = fallbackTone;
    this.coreQueue = [];
    this.roundRobinQueue = [];
    this.priorityQueue = [];
    this.queued = new Set();
    this.activeCount = 0;
    this.inflight = new Map();
    this.buffers = new Map();
    this.failed = new Set();
    this.errors = new Map();
    this.packs = new Map();
    this.allUrls = new Set();
    this.ctx = null;
    this.onChange = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  unlock() {
    try {
      const context = this.ensureContext();
      if (!context || context.state !== "suspended") return;
      context.resume().then(() => {
        this.errors.delete("AudioContext");
        this.notify();
      }).catch((error) => {
        this.errors.set("AudioContext", error instanceof Error ? error.message : String(error));
        this.notify();
      });
    } catch (error) {
      this.errors.set("AudioContext", error instanceof Error ? error.message : String(error));
      this.notify();
    }
  }

  resolveUrl(relOrFull) {
    if (/^https?:\/\//i.test(relOrFull) || relOrFull.startsWith("/")) return relOrFull;
    return `${this.basePath}${relOrFull}`;
  }

  notify() {
    if (typeof this.onChange === "function") this.onChange(this.getStatus());
  }

  getStatus() {
    return {
      total: this.allUrls.size,
      loaded: this.buffers.size,
      failed: this.failed.size,
      queued: this.coreQueue.length + this.priorityQueue.length + this.roundRobinQueue.length,
      active: this.activeCount
    };
  }

  queueUrl(queue, url) {
    this.allUrls.add(url);
    if (this.buffers.has(url) || this.failed.has(url) || this.inflight.has(url) || this.queued.has(url)) return;
    queue.push(url);
    this.queued.add(url);
  }

  loadCore(files) {
    files.forEach((file) => this.queueUrl(this.coreQueue, this.resolveUrl(file)));
    this.notify();
    this.pump();
  }

  enqueueCharactersRoundRobin(characterMap) {
    const entries = Object.entries(characterMap);
    let maxLength = 0;
    const packs = entries.map(([charId, files]) => {
      const urls = [...new Set(files.map((file) => this.resolveUrl(file)))];
      this.packs.set(charId, urls);
      urls.forEach((url) => this.allUrls.add(url));
      maxLength = Math.max(maxLength, urls.length);
      return urls;
    });

    for (let index = 0; index < maxLength; index++) {
      packs.forEach((urls) => {
        if (urls[index]) this.queueUrl(this.roundRobinQueue, urls[index]);
      });
    }
    this.notify();
    this.pump();
  }

  async prioritizeCharacter(charId, { waitForFirst = false } = {}) {
    const urls = this.packs.get(charId) || [];
    if (urls.length === 0) return false;

    const targetUrls = new Set(urls);
    const deferred = this.roundRobinQueue.filter((url) => targetUrls.has(url));
    this.roundRobinQueue = this.roundRobinQueue.filter((url) => !targetUrls.has(url));
    deferred.forEach((url) => this.queued.delete(url));

    const front = urls.filter((url) =>
      !this.buffers.has(url) && !this.failed.has(url) && !this.inflight.has(url) && !this.queued.has(url)
    );
    front.forEach((url) => this.queued.add(url));
    this.priorityQueue = [...front, ...this.priorityQueue];
    this.notify();
    this.pump();

    if (waitForFirst) {
      const firstPending = urls.find((url) => !this.buffers.has(url) && !this.failed.has(url));
      if (firstPending) await this.loadOne(firstPending);
    }
    return true;
  }

  nextUrl() {
    for (const queue of [this.coreQueue, this.priorityQueue, this.roundRobinQueue]) {
      while (queue.length) {
        const url = queue.shift();
        this.queued.delete(url);
        if (!this.buffers.has(url) && !this.failed.has(url) && !this.inflight.has(url)) return url;
      }
    }
    return null;
  }

  pump() {
    while (this.activeCount < this.concurrency) {
      const url = this.nextUrl();
      if (!url) break;
      this.activeCount++;
      this.notify();
      this.loadOne(url).finally(() => {
        this.activeCount--;
        this.notify();
        this.pump();
      });
    }
  }

  async loadOne(url) {
    if (this.buffers.has(url)) return this.buffers.get(url);
    if (this.failed.has(url)) return null;
    if (this.inflight.has(url)) return this.inflight.get(url);

    const task = (async () => {
      try {
        const response = await fetch(url, { cache: "force-cache" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.arrayBuffer();
        const context = this.ensureContext();
        if (!context) throw new Error("Web Audio API is unavailable");
        const buffer = await context.decodeAudioData(data.slice(0));
        this.buffers.set(url, buffer);
        this.errors.delete(url);
        return buffer;
      } catch (error) {
        this.failed.add(url);
        this.errors.set(url, error instanceof Error ? error.message : String(error));
        return null;
      } finally {
        this.inflight.delete(url);
        this.notify();
      }
    })();

    this.inflight.set(url, task);
    this.notify();
    return task;
  }

  async play(file, { volume = 1, onEnded = null, canPlay = null } = {}) {
    const url = this.resolveUrl(file);
    try {
      const context = this.ensureContext();
      if (!context) return false;

      let buffer = this.buffers.get(url);
      if (!buffer && !this.failed.has(url)) buffer = await this.loadOne(url);
      if (!buffer || (typeof canPlay === "function" && !canPlay())) {
        this.playFallbackTone(context, volume);
        return false;
      }
      if (context.state === "suspended") await context.resume();
      if (typeof canPlay === "function" && !canPlay()) return false;

      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = Math.max(0, volume);
      source.connect(gain).connect(context.destination);
      if (typeof onEnded === "function") source.onended = onEnded;
      source.start();
      return true;
    } catch (error) {
      this.errors.set(url, error instanceof Error ? error.message : String(error));
      this.playFallbackTone(this.ctx, volume);
      return false;
    }
  }

  playFallbackTone(context, volume) {
    if (!this.fallbackTone || !context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 520;
    gain.gain.value = 0.04 * Math.max(0, volume);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.06);
  }
}

const audioPriorityLoader = new AudioPriorityLoader({ concurrency: 3, fallbackTone: false });
window.audioPriorityLoader = audioPriorityLoader;

const VoiceFX = (() => {
  let lastStatus = { key: "", status: "No voice tested yet", source: "" };

  function setLastStatus(key, status, source) {
    lastStatus = { key: key || "", status, source: source || "" };
    const output = document.getElementById("debugVoiceStatus");
    if (output) {
      const label = lastStatus.key ? `${lastStatus.key}: ` : "";
      output.textContent = `${label}${status}${lastStatus.source ? ` (${lastStatus.source})` : ""}`;
    }
  }

  function updateBadge() {
    const badge = document.getElementById("voicePackBadge");
    if (!badge) return;
    const status = audioPriorityLoader.getStatus();
    const pending = status.queued + status.active;
    badge.textContent = `Voice Pack: ${status.loaded}/${status.total} loaded`
      + (pending ? ` · ${pending} loading` : "")
      + (status.failed ? ` · ${status.failed} fallback` : "");
    badge.title = Array.from(audioPriorityLoader.errors, ([url, error]) => `${url}: ${error}`).join("\n")
      || (pending ? "Audio packs are still loading." : "Audio pack loading is complete.");
    badge.className = status.failed > 0 ? "status-chip chip-fallback"
      : status.total > 0 && status.loaded === status.total ? "status-chip chip-ready"
        : "status-chip chip-fallback";
  }

  function speakFallback(text, pitch = 1.0, rate = 1.1, onDone = null, maxMs = 12000, key = "") {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (typeof onDone === "function") onDone();
    };
    if (SoundFX.isMuted()) {
      setLastStatus(key, "Muted; voice skipped", "sound is off");
      finish();
      return;
    }
    const timer = setTimeout(() => {
      setLastStatus(key, "Speech timed out", "speech synthesis");
      finish();
    }, maxMs);
    try {
      if ("speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function") {
        setLastStatus(key, "Speaking fallback", "browser speech synthesis");
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = rate;
        utter.pitch = pitch;
        utter.volume = 0.85;
        utter.onend = () => {
          clearTimeout(timer);
          setLastStatus(key, "Fallback finished", "browser speech synthesis");
          finish();
        };
        utter.onerror = () => {
          clearTimeout(timer);
          setLastStatus(key, "Speech synthesis failed", "browser speech synthesis");
          finish();
        };
        window.speechSynthesis.speak(utter);
      } else {
        clearTimeout(timer);
        setLastStatus(key, "No voice available", "no audio file or speech synthesis");
        finish();
      }
    } catch (e) {
      clearTimeout(timer);
      setLastStatus(key, "Speech synthesis failed", "browser speech synthesis");
      finish();
    }
  }

  function play(key, fallbackText = null, onDone = null, maxMs = 12000) {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (typeof onDone === "function") onDone();
    };
    if (SoundFX.isMuted()) {
      setLastStatus(key, "Muted; voice skipped", "sound is off");
      finish();
      return;
    }

    const active = getActiveChaser();
    const voiceProfile = active && active.voice ? active.voice : null;
    const cfg = AUDIO_CONFIG[key] || { text: fallbackText || "" };
    const customText = (voiceProfile && voiceProfile.lines && voiceProfile.lines[key]) || fallbackText || cfg.text;
    const customPitch = (voiceProfile && voiceProfile.pitch) || 1.0;
    const customRate = (voiceProfile && voiceProfile.rate) || 1.1;

    const playAudioFile = (src, playingStatus) => {
      let htmlAudio = null;
      const timer = setTimeout(() => {
        setLastStatus(key, "Audio timed out", src);
        finish();
      }, maxMs);
      let fallbackStarted = false;
      const useFallback = (status) => {
        if (fallbackStarted || finished) return;
        fallbackStarted = true;
        clearTimeout(timer);
        if (htmlAudio) htmlAudio.pause();
        setLastStatus(key, status, src);
        speakFallback(customText, customPitch, customRate, finish, maxMs, key);
      };
      const tryHtmlAudio = () => {
        if (finished) return;
        try {
          htmlAudio = new Audio(src);
          htmlAudio.volume = 0.9;
          htmlAudio.addEventListener("ended", () => {
            clearTimeout(timer);
            setLastStatus(key, "Audio finished", src);
            finish();
          }, { once: true });
          htmlAudio.addEventListener("error", () => {
            useFallback("Audio unavailable; using speech fallback");
          }, { once: true });
          const playback = htmlAudio.play();
          if (playback && typeof playback.then === "function") {
            playback.then(() => {
              setLastStatus(key, "Playing source audio", src);
            }).catch(() => {
              useFallback("Audio blocked; using speech fallback");
            });
          } else {
            setLastStatus(key, "Playing source audio", src);
          }
        } catch (error) {
          useFallback(`Audio failed; using speech fallback (${error instanceof Error ? error.message : "unknown error"})`);
        }
      };
      audioPriorityLoader.play(src, {
        volume: 0.9,
        canPlay: () => !finished,
        onEnded: () => {
          clearTimeout(timer);
          setLastStatus(key, "Audio finished", src);
          finish();
        }
      }).then((played) => {
        if (finished) return;
        if (played) setLastStatus(key, playingStatus, src);
        else tryHtmlAudio();
      }).catch((error) => {
        tryHtmlAudio();
      });
    };

    const perOfficerSrc = voiceProfile && voiceProfile.audio && voiceProfile.audio[key];
    if (perOfficerSrc) {
      playAudioFile(perOfficerSrc, "Playing character audio");
      return;
    }

    const sharedAudio = !active || active.name === DEFAULT_OFFICER.name ? AUDIO_CONFIG[key] : null;
    if (sharedAudio && sharedAudio.src) {
      playAudioFile(sharedAudio.src, "Playing shared audio");
      return;
    }
    speakFallback(customText, customPitch, customRate, finish, maxMs, key);
  }

  return { play, updateBadge, getLastStatus: () => ({ ...lastStatus }) };
})();

audioPriorityLoader.onChange = () => VoiceFX.updateBadge();
const characterAudioPacks = {};
chaserRegistry.forEach((chaser) => {
  const files = Object.values((chaser.voice && chaser.voice.audio) || {});
  if (files.length > 0) characterAudioPacks[chaser.name] = files;
});
audioPriorityLoader.loadCore(Object.values(AUDIO_CONFIG).map((entry) => entry.src));
audioPriorityLoader.enqueueCharactersRoundRobin(characterAudioPacks);
VoiceFX.updateBadge();
