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

const VoiceFX = (() => {
  const cache = {};
  let loadedCount = 0;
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
    if (loadedCount > 0) {
      badge.textContent = `Voice Pack: ${loadedCount}/${Object.keys(AUDIO_CONFIG).length} Loaded`;
      badge.className = "status-chip chip-ready";
    } else {
      badge.textContent = "Voice Pack: Empty (Using Default)";
      badge.className = "status-chip chip-fallback";
    }
  }

  Object.keys(AUDIO_CONFIG).forEach((key) => {
    cache[key] = { audio: null, available: false };
    try {
      const audio = new Audio();
      audio.preload = "auto";
      audio.addEventListener("canplaythrough", () => {
        if (!cache[key].available) {
          cache[key].available = true;
          loadedCount++;
          updateBadge();
        }
      }, { once: true });
      audio.addEventListener("error", () => {
        cache[key] = { audio: null, available: false };
        updateBadge();
      }, { once: true });
      audio.src = AUDIO_CONFIG[key].src;
      cache[key].audio = audio;
    } catch (e) {
      cache[key] = { audio: null, available: false };
    }
  });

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

    const perOfficerSrc = voiceProfile && voiceProfile.audio && voiceProfile.audio[key];
    if (perOfficerSrc) {
      const timer = setTimeout(() => {
        setLastStatus(key, "Audio timed out", perOfficerSrc);
        finish();
      }, maxMs);
      let fallbackStarted = false;
      const useFallback = (status) => {
        if (fallbackStarted) return;
        fallbackStarted = true;
        clearTimeout(timer);
        setLastStatus(key, status, perOfficerSrc);
        speakFallback(customText, customPitch, customRate, finish, maxMs, key);
      };
      try {
        const officerAudio = new Audio(perOfficerSrc);
        officerAudio.addEventListener("ended", () => {
          clearTimeout(timer);
          setLastStatus(key, "Audio finished", perOfficerSrc);
          finish();
        }, { once: true });
        officerAudio.addEventListener("error", () => {
          useFallback("Audio failed; using fallback");
        }, { once: true });
        officerAudio.play().then(() => {
          setLastStatus(key, "Playing character audio", perOfficerSrc);
        }).catch(() => {
          useFallback("Audio blocked; using fallback");
        });
        return;
      } catch (e) {
        clearTimeout(timer);
        setLastStatus(key, "Audio failed; using fallback", perOfficerSrc);
      }
    }

    const entry = cache[key];
    if (entry && entry.available && entry.audio) {
      const timer = setTimeout(() => {
        setLastStatus(key, "Audio timed out", AUDIO_CONFIG[key].src);
        finish();
      }, maxMs);
      let fallbackStarted = false;
      const useFallback = (status) => {
        if (fallbackStarted) return;
        fallbackStarted = true;
        clearTimeout(timer);
        entry.available = false;
        setLastStatus(key, status, AUDIO_CONFIG[key].src);
        speakFallback(customText, customPitch, customRate, finish, maxMs, key);
      };
      try {
        entry.audio.currentTime = 0;
        entry.audio.addEventListener("ended", () => {
          clearTimeout(timer);
          setLastStatus(key, "Audio finished", AUDIO_CONFIG[key].src);
          finish();
        }, { once: true });
        entry.audio.addEventListener("error", () => {
          useFallback("Audio failed; using fallback");
        }, { once: true });
        const p = entry.audio.play();
        if (p && typeof p.catch === "function") {
          p.then(() => {
            setLastStatus(key, "Playing shared audio", AUDIO_CONFIG[key].src);
          }).catch(() => {
            useFallback("Audio blocked; using fallback");
          });
        } else {
          setLastStatus(key, "Playing shared audio", AUDIO_CONFIG[key].src);
        }
        return;
      } catch (e) {
        clearTimeout(timer);
        entry.available = false;
        setLastStatus(key, "Audio failed; using fallback", AUDIO_CONFIG[key].src);
      }
    }
    speakFallback(customText, customPitch, customRate, finish, maxMs, key);
  }

  return { play, updateBadge, getLastStatus: () => ({ ...lastStatus }) };
})();
