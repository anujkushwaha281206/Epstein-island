"use strict";

let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  update(dt * devHacks.timeScale);
  render();
  requestAnimationFrame(gameLoop);
}

/*********************************************************************
 * 13. UI EVENT BINDINGS
 *********************************************************************/
document.getElementById("playBtn").addEventListener("click", startGame);
document.getElementById("restartBtn").addEventListener("click", startGame);
document.getElementById("pauseRestartBtn").addEventListener("click", startGame);
document.getElementById("pauseBtn").addEventListener("click", togglePause);
document.getElementById("resumeBtn").addEventListener("click", togglePause);
document.getElementById("breakFreeBtn").addEventListener("click", mashBreakFree);
document.getElementById("eventAvatarTap").addEventListener("click", mashBreakFree);
document.getElementById("billClippyPopups").addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("[data-bill-clippy-dismiss]") : null;
  if (target) closeBillClippy(target.closest(".bill-clippy-card"));
});

document.getElementById("bribePayBtn").addEventListener("click", () => {
  if (gameState !== STATE.MINI_EVENT || escapeMode !== "bribe") return;
  if (coins >= currentBribeCost) { coins -= currentBribeCost; currentBribeCost += 10; grantEscape("Bribe accepted! Run!"); }
  else triggerGameOver();
});
document.getElementById("bribeRefuseBtn").addEventListener("click", triggerGameOver);

document.querySelectorAll(".excuse-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (gameState !== STATE.MINI_EVENT || escapeMode !== "excuse") return;
    if (Number(btn.getAttribute("data-idx")) === winningExcuseIdx) grantEscape(currentEscapeWinMsg);
    else triggerGameOver();
  });
});

document.getElementById("devOptionsBtn").addEventListener("click", () => {
  if (settingsModal.classList.contains("hidden")) openSettings();
  else settingsModal.classList.add("hidden");
});
document.getElementById("exportCoinsJsonBtn").addEventListener("click", exportCoinBankJSON);
function previewDeathScene(cutsceneVariant) {
  if (gameState !== STATE.START && gameState !== STATE.GAME_OVER) {
    showToast("Preview from the title or game-over screen to avoid interrupting a run.");
    return;
  }
  const active = getActiveChaser();
  settingsModal.classList.add("hidden");
  startGame();
  markDevCheatUsed();
  triggerGameOver(`Developer preview for ${active.name}. Score and coins are not saved.`, cutsceneVariant);
}

function prepareDebugRun() {
  if (gameState === STATE.START || gameState === STATE.GAME_OVER) startGame();
  else if (gameState === STATE.PAUSED) togglePause();
  if (gameState === STATE.PLAYING) return true;
  showToast("Finish the current escape event before using this test.");
  return false;
}

document.getElementById("devTriggerUltBtn").addEventListener("click", () => {
  if (!prepareDebugRun()) return;
  markDevCheatUsed();
  startOfficerUltimateNow();
});
document.getElementById("devGodMode").addEventListener("change", (event) => {
  devHacks.godMode = event.target.checked;
  if (gameState === STATE.PLAYING && devHacks.godMode) markDevCheatUsed();
  updateDebugTelemetry(true);
  showToast(`God mode ${devHacks.godMode ? "ON" : "OFF"}.`);
});
document.getElementById("devInfiniteCoins").addEventListener("change", (event) => {
  devHacks.infiniteCoins = event.target.checked;
  if (gameState === STATE.PLAYING && devHacks.infiniteCoins) markDevCheatUsed();
  if (devHacks.infiniteCoins && gameState === STATE.PLAYING) coins = 9999;
  updateHUD();
  updateDebugTelemetry(true);
  showToast(`Infinite run coins ${devHacks.infiniteCoins ? "ON" : "OFF"}.`);
});
const devTimeScaleInput = document.getElementById("devTimeScale");
const devSpeedValue = document.getElementById("devSpeedValue");
devTimeScaleInput.addEventListener("input", () => {
  devHacks.timeScale = Number(devTimeScaleInput.value);
  devSpeedValue.textContent = `${devHacks.timeScale.toFixed(2)}x`;
  if (gameState === STATE.PLAYING && devHacks.timeScale !== 1) markDevCheatUsed();
  updateDebugTelemetry(true);
});
document.getElementById("devAddCoinsBtn").addEventListener("click", () => {
  if (!prepareDebugRun()) return;
  coins += 100;
  markDevCheatUsed();
  updateHUD();
  showToast("+100 test coins.");
});
document.getElementById("devSpawnObstacleBtn").addEventListener("click", () => {
  if (!prepareDebugRun()) return;
  const lane = Number(document.getElementById("devObstacleLane").value);
  spawnDevObstacle(document.getElementById("devObstacleType").value, lane);
  updateDebugTelemetry(true);
});
document.getElementById("startPrevBtn").addEventListener("click", () => cycleChaser(-1));
document.getElementById("startNextBtn").addEventListener("click", () => cycleChaser(1));
document.getElementById("pauseSwapBtn").addEventListener("click", () => cycleChaser(1));
document.getElementById("overSwapBtn").addEventListener("click", () => cycleChaser(1));

const carouselEl = document.getElementById("chaserCarousel");
let carouselTouchX = 0;
carouselEl.addEventListener("touchstart", (e) => { if (e.touches[0]) carouselTouchX = e.touches[0].clientX; }, { passive: true });
carouselEl.addEventListener("touchend", (e) => {
  if (!e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - carouselTouchX;
  if (Math.abs(dx) > 28) cycleChaser(dx < 0 ? 1 : -1);
}, { passive: true });

const shopModal = document.getElementById("shopModal");
document.getElementById("openShopFromStart").addEventListener("click", () => {
  const shopCoinsEl = document.getElementById("shopTotalCoins");
  if (shopCoinsEl) shopCoinsEl.textContent = (coinBank.totalCoins || 0).toLocaleString();
  shopModal.classList.remove("hidden");
});
document.getElementById("closeShopBtn").addEventListener("click", () => shopModal.classList.add("hidden"));

document.getElementById("overMenuBtn").addEventListener("click", () => {
  stopAllCutscenes();
  gameState = STATE.START;
  gameOverScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
});

document.getElementById("muteBtn").addEventListener("click", () => {
  document.getElementById("soundIcon").innerHTML = SoundFX.toggleMute() ? "&#128263;" : "&#128266;";
});

function openSettings() {
  renderRosterList();
  syncOutfitInputs();
  VoiceFX.updateBadge();
  updateDebugDiagnostics();
  settingsModal.classList.remove("hidden");
}

const uniformColorInput = document.getElementById("uniformColorInput");
const pantsColorInput = document.getElementById("pantsColorInput");
const beltColorInput = document.getElementById("beltColorInput");
function syncOutfitInputs() {
  const active = getActiveChaser();
  if (!active || !active.outfit) return;
  uniformColorInput.value = active.outfit.shirt || "#1e3a8a";
  pantsColorInput.value = active.outfit.pants || "#0f172a";
  beltColorInput.value = active.outfit.belt || "#facc15";
}
function applyOutfitChange() {
  const active = getActiveChaser();
  if (!active) return;
  active.outfit = { shirt: uniformColorInput.value, pants: pantsColorInput.value, belt: beltColorInput.value };
  updateAllChaserPreviews();
  renderRosterList();
}
uniformColorInput.addEventListener("input", applyOutfitChange);
pantsColorInput.addEventListener("input", applyOutfitChange);
beltColorInput.addEventListener("input", applyOutfitChange);

document.getElementById("openSettingsFromStart").addEventListener("click", openSettings);
document.getElementById("openSettingsFromPause").addEventListener("click", openSettings);
document.getElementById("closeSettingsBtn").addEventListener("click", () => settingsModal.classList.add("hidden"));

const modeFaceBtn = document.getElementById("modeFaceBtn");
const modeCutoutBtn = document.getElementById("modeCutoutBtn");
function setDisplayMode(mode) {
  chaserDisplayMode = mode;
  modeFaceBtn.classList.toggle("active", mode === "face");
  modeCutoutBtn.classList.toggle("active", mode === "cutout");
}
modeFaceBtn.addEventListener("click", () => setDisplayMode("face"));
modeCutoutBtn.addEventListener("click", () => setDisplayMode("cutout"));

document.getElementById("customImageInput").addEventListener("change", (e) => {
  try {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const customName = document.getElementById("customChaserName").value.trim() || file.name.replace(/\.[^/.]+$/, "");
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const newEntry = {
          id: chaserRegistry.length,
          name: customName,
          src: "Uploaded Image",
          type: "image",
          outfit: { shirt: "#1e3a8a", pants: "#0f172a", belt: "#facc15" },
          abilities: [],
          escapeChallenge: null,
          sourceLabel: "Uploaded",
          img,
          status: "ready"
        };
        chaserRegistry.push(newEntry);
        activeChaserIndex = newEntry.id;
        syncOutfitInputs();
        updateAllChaserPreviews();
        renderRosterList();
        updateDebugDiagnostics();
        showToast(`Added & selected: ${customName}`);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    document.getElementById("customChaserName").value = "";
    e.target.value = "";
  } catch (err) {
    showToast("Could not load image file.");
  }
});

chaserRegistry.forEach(preloadChaserEntry);
updateAllChaserPreviews();
renderRosterList();
VoiceFX.updateBadge();
updateDebugDiagnostics();
lastTime = performance.now();
requestAnimationFrame(gameLoop);
