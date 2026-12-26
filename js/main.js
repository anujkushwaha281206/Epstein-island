"use strict";

let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  update(dt);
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
document.getElementById("debugTriggerUltBtn").addEventListener("click", () => {
  if (gameState === STATE.START || gameState === STATE.GAME_OVER) startGame();
  else if (gameState === STATE.PAUSED) togglePause();
  startOfficerUltimateNow();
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

document.querySelectorAll(".voice-test-btn").forEach((btn) => {
  btn.addEventListener("click", () => VoiceFX.play(btn.getAttribute("data-voice")));
});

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
