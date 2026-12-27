"use strict";

/*********************************************************************
 * 6. 3D PERSPECTIVE CAMERA
 *********************************************************************/
const STATE = {
  START: "START",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  MINI_EVENT: "MINI_EVENT",
  GAME_OVER: "GAME_OVER"
};

let gameState = STATE.START;
let easyModeActive = false;
let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
const devHacks = {
  godMode: false,
  infiniteCoins: false,
  timeScale: 1
};
let devCheatUsedThisRun = false;

function markDevCheatUsed() {
  devCheatUsedThisRun = true;
}

const FOV = 520;
const LANE_WIDTH = 155;
let laneCount = 3;
let abilitiesUsedCount = 0;
let ROAD_HALF_WIDTH = LANE_WIDTH * 1.68;
const PLAYER_Z = 150;
const GUARD_NORMAL_Z = 40;
const GUARD_CLOSE_Z = 95;
const MAX_VIEW_Z = 2300;
let horizonY = 0;

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  horizonY = height * 0.24;
}
window.addEventListener("resize", resize);
resize();

function project3D(worldX, worldY, worldZ) {
  const safeZ = Math.max(-180, worldZ);
  const scale = FOV / (FOV + safeZ);
  const roadBottomY = height;
  const x = width * 0.5 + worldX * scale;
  const y = horizonY + (roadBottomY - horizonY) * scale - worldY * scale;
  return { x, y, scale };
}

function laneCenterIndex() {
  return (laneCount - 1) / 2;
}

function laneToWorldX(lane) {
  return (lane - laneCenterIndex()) * LANE_WIDTH;
}

function laneWorldXAtZ(lane, z) {
  const worldX = laneToWorldX(lane);
  if (jeffreyEffects.islandRemaining <= 0) return worldX;

  const laneInfluence = Math.max(0, 1 - Math.abs(lane - jeffreyEffects.islandLane));
  if (laneInfluence === 0) return worldX;
  const progress = Math.min(1, Math.max(0, (MAX_VIEW_Z - z) / (MAX_VIEW_Z + 80)));
  const eased = progress * progress * (3 - 2 * progress);
  const side = jeffreyEffects.islandLane === 0 ? -1 : 1;
  const routeFade = Math.min(1, jeffreyEffects.islandRemaining / 0.45);
  return worldX + side * LANE_WIDTH * 0.78 * eased * laneInfluence * routeFade;
}

function setLaneCount(count) {
  laneCount = count;
  ROAD_HALF_WIDTH = LANE_WIDTH * (laneCount / 2 + 0.18);
}

function expandHighwayToFiveLanes() {
  if (laneCount === 5) return;
  const laneShift = 1;
  setLaneCount(5);
  player.lane += laneShift;
  player.visualLane += laneShift;
  guard.lane += laneShift;
  guard.visualLane += laneShift;
  if (typeof castState.targetLane === "number") castState.targetLane += laneShift;
  else if (Array.isArray(castState.targetLane)) castState.targetLane = castState.targetLane.map((lane) => lane + laneShift);
  turboLane += laneShift;
  obstacles.forEach((obstacle) => { obstacle.lane += laneShift; });
  coinItems.forEach((coin) => { coin.lane += laneShift; });
  powerups.forEach((powerup) => { powerup.lane += laneShift; });
  initScenery();
  jeffreyEffects.expansionFlashRemaining = 1.6;
  showToast("5-LANE EXPANSION ACTIVATED!");
  SoundFX.escape();
}

/*********************************************************************
 * 7. GAME STATE VARIABLES & SCENERY
 *********************************************************************/
let score = 0;
let distance = 0;
let coins = 0;
let speed = 480;
const maxSpeed = 720;
let roadScroll = 0;
let runTime = 0;
let escapeCount = 0;
let escapeProgress = 38;
let escapeMode = "bonk";
let escapeChallengeSequence = null;
let escapeChallengeStep = 0;
let winningExcuseIdx = 0;
let currentEscapeWinMsg = "The officer believed that? Escaped!";
let currentBribeCost = 10;
let lastSlowdownCue = 0;
let screenShakeTimer = 0;

let turboTimer = 14;
let turboState = "idle";
let turboChargeTimer = 0;
let turboLane = 1;

let abilityCooldown = 10;
let nextAbility = null;
let waitingForVoice = false;

let castState = {
  type: null,
  timer: 0,
  duration: 2.0,
  targetLane: 1,
  onComplete: null
};

// Trump Executive Order & Paparazzi Red Carpet states
let execOrderTimer = 0;
let execOrderMaxDuration = 4.5;
let execOrderType = null;
let execOrderLane = 1;
let execOrderTick = 0;
const TRUMP_SNACK_TAX_DURATION = 5;
const TRUMP_SNACK_TAX_COIN_LOSS = 5;
let trumpSnackTaxTimer = 0;
let redCarpetTimer = 0;
let redCarpetLane = -1;
let paparazziExposure = 0;
let paparazziFlashAlpha = 0;
let paparazziFlashCooldown = 0;
let paparazziBurstTimer = 0;

// Prince Andrew regular-ability states
let princeRoyalLockLane = -1;
let princeRoyalLockTimer = 0;
let princeAlibiPinLane = -1;
let princeAlibiPinTimer = 0;
let princeAlibiTetherActive = false;
let princeFlashRemaining = 0;
let princeAfterimageRemaining = 0;
let princeControlScrambleTimer = 0;
let princeControlScrambleMap = { left: "left", right: "right", jump: "jump", slide: "slide" };

// Ultimate Ability states
let ultCharge = 0;
let ultActive = false;
let ultTimer = 0;
let ultStage = 0;
let ultBlastLane = -1;
let ultBlastDir = "front";
let ultBlastIndex = -1;
let ultBlastTotal = 12;
let ultBlastProgress = 0;
let ultTimeScale = 1.0;
let ultTariffLane = -1;
let ultTariffTimer = 0;
let ultShipMarkers = [];
let ultShipZ = 2200;
let ultShipFireTimer = 0;
let ultHeliFireTimer = 0;
let ultShipTurn = 0;
let ultHeliTurn = 0;
let ultTargetHistory = [];
let ultLastTargetLane = -1;
let ultDashTimer = 0;
let ultDashLane = 1;
let jeffreyTrueUltArmed = false;
let jeffreyTrueUltRunning = false;
let jeffreyEffects = {
  expansionFlashRemaining: 0,
  cameo: null,
  redactedRemaining: 0,
  redactedFolder: null,
  islandLane: -1,
  islandRemaining: 0,
  jet: null,
  policeLunges: [],
  ultLaserTimer: 0,
  ultLaserLanes: [],
  ultRelayIndex: -1,
  ultAttackTimer: 0,
  ultSafeLane: -1,
  ultWaveIndex: 0,
  ultBannerRemaining: 0,
  ultOutroRemaining: 0
};

function resetJeffreyEffects() {
  jeffreyTrueUltArmed = false;
  jeffreyTrueUltRunning = false;
  jeffreyEffects = {
    expansionFlashRemaining: 0,
    cameo: null,
    redactedRemaining: 0,
    redactedFolder: null,
    islandLane: -1,
    islandRemaining: 0,
    jet: null,
    policeLunges: [],
    ultLaserTimer: 0,
    ultLaserLanes: [],
    ultRelayIndex: -1,
    ultAttackTimer: 0,
    ultSafeLane: -1,
    ultWaveIndex: 0,
    ultBannerRemaining: 0,
    ultOutroRemaining: 0
  };
}

const billEffects = {
  updateActive: false,
  updateElapsed: 0,
  updateProgress: 1,
  updateFreezeTriggered: false,
  updateFreezeTimer: 0,
  updateDoneTimer: 0,
  updateJitterTimer: 0,
  pendingLaneInputs: [],
  pendingControls: [],
  clippyActive: false,
  corruptionRemaining: 0,
  corruptionElapsed: 0,
  corruptionFlashRemaining: 0,
  corruptionSpawnTimer: 0,
  corruptionWaveCount: 0,
  trafficAmbushRemaining: 0,
  trafficAmbushSpawnTimer: 0,
  trafficAmbushWaveCount: 0,
  ultimateIntroRemaining: 0,
  ultimateThrowRemaining: 0,
  ultimateSpawnTimer: 0,
  ultimatePatternIndex: 0,
  ultimateKeyboardPhaseStarted: false,
  ultimateShockwaveRemaining: 0,
  ultimateShockwaveLane: -1
};

function resetBillEffects() {
  billEffects.updateActive = false;
  billEffects.updateElapsed = 0;
  billEffects.updateProgress = 1;
  billEffects.updateFreezeTriggered = false;
  billEffects.updateFreezeTimer = 0;
  billEffects.updateDoneTimer = 0;
  billEffects.updateJitterTimer = 0;
  billEffects.pendingLaneInputs.length = 0;
  billEffects.pendingControls.length = 0;
  billEffects.clippyActive = false;
  billEffects.corruptionRemaining = 0;
  billEffects.corruptionElapsed = 0;
  billEffects.corruptionFlashRemaining = 0;
  billEffects.corruptionSpawnTimer = 0;
  billEffects.corruptionWaveCount = 0;
  billEffects.trafficAmbushRemaining = 0;
  billEffects.trafficAmbushSpawnTimer = 0;
  billEffects.trafficAmbushWaveCount = 0;
  billEffects.ultimateIntroRemaining = 0;
  billEffects.ultimateThrowRemaining = 0;
  billEffects.ultimateSpawnTimer = 0;
  billEffects.ultimatePatternIndex = 0;
  billEffects.ultimateKeyboardPhaseStarted = false;
  billEffects.ultimateShockwaveRemaining = 0;
  billEffects.ultimateShockwaveLane = -1;

  const updateDialog = document.getElementById("billUpdateOverlay");
  const clippy = document.getElementById("billClippyPopups");
  if (updateDialog) updateDialog.classList.add("hidden");
  if (clippy) {
    clippy.classList.add("hidden");
    clippy.replaceChildren();
  }
}

function startOfficerUltimateNow() {
  const active = getActiveChaser();
  if (!active || !active.ultimate) {
    showToast("Select a character with a registered ultimate first.");
    return;
  }
  if (isAbilityEffectActive()) {
    showToast("Wait for the current ability to finish before starting the ultimate.");
    return;
  }
  castState = { type: null, timer: 0, duration: 2.0, targetLane: 1, onComplete: null };
  turboState = "idle";
  waitingForVoice = true;
  ultCharge = 0;
  const trueUltimate = active.name === "Jeffrey" && jeffreyTrueUltArmed && active.trueUltimate;
  const ult = trueUltimate || active.ultimate;
  showToast(ult.announce || "FINAL PHASE!");
  VoiceFX.play(ult.id, ult.voiceLine || ult.announce, () => {
    waitingForVoice = false;
    if (gameState !== STATE.PLAYING) return;
    jeffreyTrueUltRunning = Boolean(trueUltimate);
    ultActive = true;
    ultTimer = 0;
    ultStage = 0;
    ultBlastLane = -1;
    ultBlastIndex = -1;
    ultBlastProgress = 0;
    ultBlastTotal = active.name === "Trump" ? 10 : 12;
    ultTimeScale = 1.0;
    ultTariffLane = -1;
    ultTariffTimer = 0;
    ultShipMarkers = [];
    ultShipZ = 2200;
    ultShipFireTimer = 0.6;
    ultHeliFireTimer = 1.1;
    ultShipTurn = 0;
    ultHeliTurn = 0;
    ultTargetHistory = [];
    ultLastTargetLane = -1;
    ultDashTimer = 0.55;
    ultDashLane = player.lane;
    obstacles = [];
    screenShakeTimer = 0.65;
    if (active.name === "Jeffrey") {
      jeffreyEffects.ultLaserTimer = 0;
      jeffreyEffects.ultLaserLanes = [];
      jeffreyEffects.ultRelayIndex = -1;
      jeffreyEffects.ultAttackTimer = 0.3;
      jeffreyEffects.ultSafeLane = -1;
      jeffreyEffects.ultWaveIndex = 0;
      jeffreyEffects.ultBannerRemaining = 0;
      jeffreyEffects.ultOutroRemaining = 0;
      if (trueUltimate) jeffreyEffects.ultSafeLane = Math.floor(Math.random() * laneCount);
    }
    if (active.name === "Bill Gates") {
      billEffects.ultimateIntroRemaining = 2.8;
      billEffects.ultimateThrowRemaining = 0;
      billEffects.ultimateSpawnTimer = 0.7;
      billEffects.ultimatePatternIndex = 0;
      billEffects.ultimateKeyboardPhaseStarted = false;
      billEffects.ultimateShockwaveRemaining = 0;
      billEffects.ultimateShockwaveLane = -1;
    }
    SoundFX.turbo();
    showToast(active.name === "Trump"
      ? "1/3: TARIFF DASH! Dodge Trump!"
      : active.name === "Bill Gates"
        ? "1/4: POP-UP STORM! Firewall lockdown!"
        : active.name === "Jeffrey"
          ? trueUltimate ? "ALL-STAR SUMMON: HIGHWAY TAKEOVER!" : "SYNDICATE LOCKDOWN!"
        : "1/3: EVENT HORIZON! Keep dodging!");
  }, 12000);
}

function getActiveUltimateConfig(active = getActiveChaser()) {
  if (active && active.name === "Jeffrey" && jeffreyTrueUltArmed && active.trueUltimate) {
    return active.trueUltimate;
  }
  return active ? active.ultimate : null;
}

function getActiveUltimateChargeTime(active = getActiveChaser()) {
  const ultimate = getActiveUltimateConfig(active);
  return ultimate ? ultimate.chargeTime || 90 : 90;
}

const player = {
  lane: 1,
  visualLane: 1,
  y: 0,
  vy: 0,
  isJumping: false,
  isSliding: false,
  slideTimer: 0,
  runPhase: 0,
  invulnTimer: 0
};

const guard = {
  lane: 1,
  visualLane: 1,
  z: GUARD_NORMAL_Z,
  targetZ: GUARD_NORMAL_Z,
  y: 0,
  vy: 0,
  isJumping: false,
  isSliding: false,
  slideTimer: 0
};

let stumbleTimer = 0;
let magnetTimer = 0;
let boostTimer = 0;

let obstacles = [];
let coinItems = [];
let powerups = [];
let particles = [];
let vacuumCoins = [];
let floatingTexts = [];
let clouds = [];
let props = [];
let spawnTimer = 0;
let coinSpawnTimer = 0;

function initScenery() {
  clouds = [];
  for (let i = 0; i < 7; i++) {
    clouds.push({
      x: Math.random() * 1.4 - 0.2,
      y: 0.07 + Math.random() * 0.16,
      scale: 0.7 + Math.random() * 0.7,
      speed: 0.008 + Math.random() * 0.01
    });
  }
  props = [];
  const buildingColors = ["#334155", "#1e3a5f", "#0f766e", "#3730a3", "#475569", "#0369a1"];
  let buildingIndex = 0;
  for (let z = 100, row = 0; z < MAX_VIEW_Z; z += 220, row++) {
    [-1, 1].forEach((side) => {
      props.push({ kind: "light", side, x: side * (ROAD_HALF_WIDTH + 48), z });
      props.push({
        kind: "tree",
        side,
        x: side * (ROAD_HALF_WIDTH + 125 + Math.random() * 55),
        z: z + 80,
        variant: row % 3
      });
      props.push({
        kind: "building",
        side,
        x: side * (ROAD_HALF_WIDTH + 320 + Math.random() * 130),
        z: z + 40,
        w: 150 + Math.random() * 80,
        h: 220 + Math.random() * 240,
        color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
        seed: buildingIndex++
      });
      if (row % 2 === 0) {
        props.push({
          kind: "billboard",
          side,
          x: side * (ROAD_HALF_WIDTH + 235 + Math.random() * 35),
          z: z + 150,
          variant: row % 4
        });
      }
    });
  }
}
initScenery();
