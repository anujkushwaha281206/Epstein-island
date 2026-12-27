"use strict";

/*********************************************************************
 * 9. GAME FLOW
 *********************************************************************/
function resetRun(easyMode = false) {
  stopAllCutscenes();
  resetBillEffects();
  easyModeActive = easyMode;
  setLaneCount(3);
  abilitiesUsedCount = 0;
  resetJeffreyEffects();
  initScenery();
  devCheatUsedThisRun = devHacks.godMode || devHacks.infiniteCoins || devHacks.timeScale !== 1;
  score = 0;
  distance = 0;
  coins = 0;
  speed = 480;
  runTime = 0;
  escapeCount = 0;
  escapeChallengeSequence = null;
  escapeChallengeStep = 0;
  currentBribeCost = 10;
  turboTimer = 12 + Math.random() * 4;
  turboState = "idle";
  turboChargeTimer = 0;
  turboLane = 1;
  waitingForVoice = false;
  castState = { type: null, timer: 0, duration: 2.0, targetLane: 1, onComplete: null };
  screenShakeTimer = 0;
  execOrderTimer = 0;
  execOrderMaxDuration = 4.5;
  execOrderType = null;
  trumpSnackTaxTimer = 0;
  redCarpetTimer = 0;
  redCarpetLane = -1;
  paparazziExposure = 0;
  paparazziFlashAlpha = 0;
  paparazziFlashCooldown = 0;
  paparazziBurstTimer = 0;
  princeRoyalLockLane = -1;
  princeRoyalLockTimer = 0;
  princeAlibiPinLane = -1;
  princeAlibiPinTimer = 0;
  princeAlibiTetherActive = false;
  princeFlashRemaining = 0;
  princeAfterimageRemaining = 0;
  princeControlScrambleTimer = 0;
  princeControlScrambleMap = { left: "left", right: "right", jump: "jump", slide: "slide" };
  ultCharge = 0;
  ultActive = false;
  ultTimer = 0;
  ultStage = 0;
  ultBlastLane = -1;
  ultBlastIndex = -1;
  ultTimeScale = 1.0;
  ultTariffLane = -1;
  ultTariffTimer = 0;
  ultShipMarkers = [];
  ultShipZ = 2200;
  ultDashTimer = 0.55;
  ultDashLane = 1;
  ultTargetHistory = [];
  ultLastTargetLane = -1;
  pickNextAbility();

  guard.lane = 1;
  guard.visualLane = 1;
  guard.z = GUARD_NORMAL_Z;
  guard.targetZ = GUARD_NORMAL_Z;
  guard.y = 0;
  guard.vy = 0;
  guard.isJumping = false;
  guard.isSliding = false;
  guard.slideTimer = 0;
  stumbleTimer = 0;
  magnetTimer = 0;
  boostTimer = 0;
  lastSlowdownCue = 0;

  player.lane = 1;
  player.visualLane = 1;
  player.y = 0;
  player.vy = 0;
  player.isJumping = false;
  player.isSliding = false;
  player.slideTimer = 0;
  player.invulnTimer = 0;

  obstacles = [];
  coinItems = [];
  powerups = [];
  particles = [];
  vacuumCoins = [];
  floatingTexts = [];
  spawnTimer = 0.8;
  coinSpawnTimer = 0.4;
  updateHUD();
}

function startGame(easyMode = false) {
  devHacks.godMode = false;
  devHacks.infiniteCoins = false;
  devHacks.timeScale = 1;
  const loader = window.audioPriorityLoader;
  const selectedChaser = getActiveChaser();
  if (loader) {
    loader.unlock();
    if (selectedChaser) loader.prioritizeCharacter(selectedChaser.name);
  }
  document.getElementById("devGodMode").checked = false;
  document.getElementById("devInfiniteCoins").checked = false;
  document.getElementById("devTimeScale").value = "1";
  document.getElementById("devSpeedValue").textContent = "1.0x";
  resetRun(easyMode);
  gameState = STATE.PLAYING;
  startScreen.classList.add("hidden");
  pauseScreen.classList.add("hidden");
  miniEventScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  hudOverlay.classList.remove("hidden");
  if (easyModeActive) showToast("JEFF'S SLOW-MO MODE: BUSES IN EVERY LANE!");
}

function togglePause() {
  if (gameState === STATE.PLAYING) {
    gameState = STATE.PAUSED;
    pauseScreen.classList.remove("hidden");
  } else if (gameState === STATE.PAUSED) {
    gameState = STATE.PLAYING;
    pauseScreen.classList.add("hidden");
  }
}

function returnToMainMenu() {
  stopAllCutscenes();
  gameState = STATE.START;
  easyModeActive = false;
  pauseScreen.classList.add("hidden");
  miniEventScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  hudOverlay.classList.add("hidden");
  startScreen.classList.remove("hidden");
}

function grantEscape(msg) {
  escapeCount++;
  escapeChallengeSequence = null;
  escapeChallengeStep = 0;
  SoundFX.escape();
  VoiceFX.play("escaped");
  miniEventScreen.classList.add("hidden");
  gameState = STATE.PLAYING;
  player.invulnTimer = 2.0;
  guard.z = GUARD_NORMAL_Z - 55;
  guard.targetZ = GUARD_NORMAL_Z;
  obstacles = obstacles.filter((o) => o.z > PLAYER_Z + 480);
  showToast(msg || "Escaped! Keep running!");
}

function triggerCaughtOrMiniEvent() {
  if (castState.type || turboState !== "idle" || ultActive) {
    triggerGameOver();
    return;
  }
  const active = getActiveChaser();
  gameState = STATE.MINI_EVENT;
  guard.z = GUARD_CLOSE_Z;
  guard.targetZ = GUARD_CLOSE_Z;
  SoundFX.stumble();
  VoiceFX.play("wallhit");

  const bonkWrap = document.getElementById("bonkModeWrap");
  const bribeWrap = document.getElementById("bribeModeWrap");
  const excuseWrap = document.getElementById("excuseModeWrap");
  const tag = document.getElementById("eventTag");
  const subtitle = document.getElementById("eventSubtitle");

  bonkWrap.classList.add("hidden");
  bribeWrap.classList.add("hidden");
  excuseWrap.classList.add("hidden");

  const modes = active && active.escapeChallenge ? ["excuse"] : ["bonk", "excuse"];
  if (!active || !active.escapeChallenge) {
    if (coins >= currentBribeCost) modes.push("bribe");
  }
  escapeMode = modes[Math.floor(Math.random() * modes.length)];

  if (escapeMode === "bonk") {
    tag.textContent = "Close Call!";
    subtitle.innerHTML = 'Tap the face or mash <strong style="color:#fde047;">SPACE</strong> before the bar hits 0%!';
    escapeProgress = 38;
    document.getElementById("escapeProgressBar").style.width = `${escapeProgress}%`;
    bonkWrap.classList.remove("hidden");
  } else if (escapeMode === "bribe") {
    tag.textContent = "Quick Bribe!";
    subtitle.textContent = "Pay up to keep running!";
    document.getElementById("bribeCoinsHave").textContent = coins.toLocaleString();
    document.getElementById("bribeCostText").textContent = currentBribeCost;
    bribeWrap.classList.remove("hidden");
  } else {
    if (active && active.escapeChallenge) {
      const ch = active.escapeChallenge();
      tag.textContent = ch.tag || "Challenge!";
      subtitle.textContent = ch.prompt;
      winningExcuseIdx = ch.correctIdx;
      currentEscapeWinMsg = ch.winMsg || "Outsmarted!";
      escapeChallengeSequence = Array.isArray(ch.sequence) ? ch.sequence : null;
      escapeChallengeStep = 0;
      excuseWrap.querySelectorAll(".excuse-btn").forEach((b, i) => { b.textContent = ch.options[i] || ""; });
    } else {
      escapeChallengeSequence = null;
      escapeChallengeStep = 0;
      tag.textContent = "Fast Talk!";
      subtitle.textContent = "Pick the MOST believable excuse:";
      const shuffled = [...ABSURD_EXCUSES].sort(() => Math.random() - 0.5).slice(0, 3);
      let bestIdx = 0;
      shuffled.forEach((ex, i) => { if (ex.score > shuffled[bestIdx].score) bestIdx = i; });
      winningExcuseIdx = bestIdx;
      currentEscapeWinMsg = "The officer believed that? Escaped!";
      excuseWrap.querySelectorAll(".excuse-btn").forEach((b, i) => { b.textContent = shuffled[i].text; });
    }
    excuseWrap.classList.remove("hidden");
  }

  updateAllChaserPreviews();
  miniEventScreen.classList.remove("hidden");
  const card = document.getElementById("miniEventCard");
  card.classList.remove("animate-shake");
  void card.offsetWidth;
  card.classList.add("animate-shake");
}

function selectEscapeChallengeAnswer(selectedIndex) {
  if (gameState !== STATE.MINI_EVENT || escapeMode !== "excuse") return;
  if (selectedIndex !== winningExcuseIdx) {
    escapeChallengeSequence = null;
    triggerGameOver();
    return;
  }
  if (escapeChallengeSequence && escapeChallengeStep < escapeChallengeSequence.length - 1) {
    escapeChallengeStep++;
    const step = escapeChallengeSequence[escapeChallengeStep];
    document.getElementById("eventTag").textContent = `Syndicate Override! ${escapeChallengeStep + 1}/3`;
    document.getElementById("eventSubtitle").textContent = step.prompt;
    winningExcuseIdx = step.correctIdx;
    document.querySelectorAll(".excuse-btn").forEach((button, index) => {
      button.textContent = step.options[index] || "";
    });
    return;
  }
  grantEscape(currentEscapeWinMsg);
}

function mashBreakFree() {
  if (gameState !== STATE.MINI_EVENT || escapeMode !== "bonk") return;
  escapeProgress = Math.min(100, escapeProgress + 16);
  SoundFX.lane();
  document.getElementById("escapeProgressBar").style.width = `${escapeProgress}%`;
  if (escapeProgress >= 100) grantEscape("Bonked them! Keep running!");
}

function triggerGameOver(caughtReason, cutsceneVariant) {
  gameState = STATE.GAME_OVER;
  resetBillEffects();
  SoundFX.caught();
  VoiceFX.play("caught");
  miniEventScreen.classList.add("hidden");
  hudOverlay.classList.add("hidden");
  stopAllCutscenes();

  const finalScore = Math.floor(score);
  if (!devCheatUsedThisRun) {
    if (finalScore > highScore) {
      highScore = finalScore;
      try { localStorage.setItem(HIGH_SCORE_KEY, String(highScore)); } catch (e) {}
    }
    saveCoinBank(coins);
  } else {
    showToast("Developer test run — score and coins were not saved.");
  }
  const active = getActiveChaser();
  document.getElementById("startHighScore").textContent = highScore.toLocaleString();
  document.getElementById("overScore").textContent = finalScore.toLocaleString();
  document.getElementById("overBest").textContent = highScore.toLocaleString();
  document.getElementById("overCoins").textContent = coins.toLocaleString();

  const overAvatar = document.getElementById("overAvatarWrap");
  const jokeBanner = document.getElementById("overJokeBanner");

  const reasonMessage = typeof caughtReason === "string" ? caughtReason.trim() : "";
  document.getElementById("caughtMessage").textContent = reasonMessage || (easyModeActive
    ? "There is no easy mode in real life."
    : active.caughtMessage
      ? active.caughtMessage(Math.floor(distance))
      : `${active.name} caught up to you at ${Math.floor(distance)}m!`);

  if (active.jokeBanner && jokeBanner) {
    jokeBanner.className = active.name === "Trump" ? "animate-shake" : "";
    jokeBanner.textContent = active.jokeBanner.text;
    jokeBanner.style.background = active.jokeBanner.background;
    jokeBanner.style.border = active.jokeBanner.border;
    jokeBanner.style.color = active.jokeBanner.color;
  } else if (jokeBanner) {
    jokeBanner.className = "animate-ticket";
    jokeBanner.style.background = "#fef9c3";
    jokeBanner.style.color = "#0f172a";
    jokeBanner.style.border = "2px dashed #b45309";
    jokeBanner.textContent = "47-PAGE SPEEDING TICKET ISSUED!";
  }

  if (typeof active.startCutscene === "function") {
    if (overAvatar) overAvatar.classList.add("hidden");
    updateAllChaserPreviews();
    active.startCutscene(active, {
      drawChaserAvatar,
      isGameOver: () => gameState === STATE.GAME_OVER,
      cutsceneVariant
    });
    return;
  }

  if (overAvatar) overAvatar.classList.remove("hidden");
  updateAllChaserPreviews();
  gameOverScreen.classList.remove("hidden");
}
