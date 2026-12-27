"use strict";

/*********************************************************************
 * 1. CHASER DICTIONARY
 *********************************************************************/
const DEFAULT_OFFICER = {
  name: "Default Police",
  src: null,
  type: "default",
  outfit: { shirt: "#1e3a8a", pants: "#0f172a", belt: "#facc15" },
  voice: {
    pitch: 1.0,
    rate: 1.1,
    lines: {
      slowdown: "Hey, slow down!",
      wallhit: "Whoa, watch the traffic!",
      caught: "Gotcha! Stop right there!",
      rescue: "Break free now!",
      escaped: "Nice escape!"
    }
  }
};

const seenNames = new Set([DEFAULT_OFFICER.name]);
const loadedOfficers = Array.isArray(window.OFFICERS)
  ? window.OFFICERS.filter((o) => {
      if (!o || typeof o !== "object" || !o.name) return false;
      if (seenNames.has(o.name)) return false;
      seenNames.add(o.name);
      return true;
    })
  : [];

const CHASER_IMAGES = [DEFAULT_OFFICER, ...loadedOfficers];

/*********************************************************************
 * 2. AUDIO & EXCUSES
 *********************************************************************/
const AUDIO_CONFIG = {
  slowdown: { src: "audio/General/Slow%20Down_For%20all.mp3", text: "Hey, slow down!" },
  wallhit: { src: "audio/General/Obstacle%20Hit%20(for%20all%20).mp3", text: "Whoa, watch the traffic!" },
  caught: { src: "audio/General/Caught_Busted%20Sound.mp3", text: "Gotcha!" },
  rescue: { src: "audio/General/Caught_Kidslap.mp3", text: "Break free now!" },
  escaped: { src: "audio/General/Escaped_Respect%2B%2B%2B.mp3", text: "Nice escape!" }
};

const ABSURD_EXCUSES = [
  { text: "My dog ate my brakes!", score: 1 },
  { text: "I thought this was a treadmill!", score: 2 },
  { text: "I'm actually a police officer too!", score: 3 },
  { text: "I'm running from my taxes!", score: 4 },
  { text: "Gravity pulled me forward!", score: 2 },
  { text: "My shoes have turbo mode stuck on!", score: 3 },
  { text: "I didn't see the 'No Running' sign!", score: 6 },
  { text: "My bus is about to leave at the next exit!", score: 8 },
  { text: "I'm late for mom's dinner!", score: 7 },
  { text: "My phone GPS told me to take the highway!", score: 7 },
  { text: "I'm chasing my runaway dog ahead!", score: 9 },
  { text: "Someone stole my wallet and ran that way!", score: 10 },
  { text: "I'm rushing to the hospital right down the road!", score: 9 },
  { text: "I dropped my bag at the last bus stop!", score: 8 },
  { text: "I'm late for my job interview in 5 minutes!", score: 8 }
];

let chaserDisplayMode = "face";
let activeChaserIndex = 0;
let runnerPhoto = null;

const chaserRegistry = CHASER_IMAGES.map((entry, idx) => ({
  id: idx,
  name: entry.name,
  src: entry.src,
  type: entry.type,
  outfit: entry.outfit ? { ...entry.outfit } : { shirt: "#1e3a8a", pants: "#0f172a", belt: "#facc15" },
  voice: entry.voice || null,
  abilities: Array.isArray(entry.abilities) ? entry.abilities.slice(0, 5) : [],
  ultimate: entry.ultimate || null,
  trueUltimate: entry.trueUltimate || null,
  cutsceneVariants: Array.isArray(entry.cutsceneVariants)
    ? entry.cutsceneVariants.filter((variant) => variant && typeof variant.id === "string" && typeof variant.label === "string")
    : [],
  escapeChallenge: typeof entry.escapeChallenge === "function" ? entry.escapeChallenge : null,
  caughtMessage: typeof entry.caughtMessage === "function" ? entry.caughtMessage : null,
  jokeBanner: entry.jokeBanner || null,
  renderChaser: typeof entry.renderChaser === "function" ? entry.renderChaser : null,
  renderUltimateSky: typeof entry.renderUltimateSky === "function" ? entry.renderUltimateSky : null,
  renderUltBarrage: typeof entry.renderUltBarrage === "function" ? entry.renderUltBarrage : null,
  startCutscene: typeof entry.startCutscene === "function" ? entry.startCutscene : null,
  stopCutscene: typeof entry.stopCutscene === "function" ? entry.stopCutscene : null,
  sourceLabel: entry.type === "default" ? "Built-in" : "IMGs/",
  img: null,
  status: entry.type === "default" ? "ready" : "loading"
}));
