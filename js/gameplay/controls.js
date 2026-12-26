"use strict";

/*********************************************************************
 * 10. CONTROLS
 *********************************************************************/
function moveLeft(fromReverse = false) {
  if (gameState !== STATE.PLAYING) return;
  if (!fromReverse && execOrderTimer > 0 && execOrderType === "reverse_controls") { moveRight(true); return; }
  if (execOrderTimer > 0 && execOrderType === "no_left") { showToast("NO LEFT order active!"); return; }
  if (player.lane > 0) {
    player.lane--;
    SoundFX.lane();
  }
}
function moveRight(fromReverse = false) {
  if (gameState !== STATE.PLAYING) return;
  if (!fromReverse && execOrderTimer > 0 && execOrderType === "reverse_controls") { moveLeft(true); return; }
  if (execOrderTimer > 0 && execOrderType === "no_right") { showToast("NO RIGHT order active!"); return; }
  if (player.lane < 2) {
    player.lane++;
    SoundFX.lane();
  }
}
function doJump() {
  if (gameState === STATE.MINI_EVENT) {
    mashBreakFree();
    return;
  }
  if (execOrderTimer > 0 && execOrderType === "no_jump") {
    showToast("NO JUMPING order active!");
    return;
  }
  if (gameState === STATE.PLAYING && !player.isJumping) {
    player.isJumping = true;
    player.isSliding = false;
    player.vy = 540;
    SoundFX.jump();
  }
}
function doSlide() {
  if (gameState !== STATE.PLAYING) return;
  if (execOrderTimer > 0 && execOrderType === "no_slide") {
    showToast("NO SLIDING order active!");
    return;
  }
  if (player.isJumping) player.vy = -780;
  player.isSliding = true;
  player.slideTimer = 0.65;
  SoundFX.slide();
}

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyH" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    e.preventDefault();
    if (settingsModal.classList.contains("hidden")) openSettings();
    else settingsModal.classList.add("hidden");
    return;
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  if (gameState === STATE.MINI_EVENT && (e.code === "Space" || e.code === "Enter")) {
    mashBreakFree();
    return;
  }
  if (e.code === "KeyP" || e.code === "Escape") {
    if (!settingsModal.classList.contains("hidden")) settingsModal.classList.add("hidden");
    else togglePause();
    return;
  }
  if (e.code === "ArrowLeft" || e.code === "KeyA") moveLeft();
  if (e.code === "ArrowRight" || e.code === "KeyD") moveRight();
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") doJump();
  if (e.code === "ArrowDown" || e.code === "KeyS") doSlide();
});

let touchStartX = 0;
let touchStartY = 0;
canvas.addEventListener("touchstart", (e) => {
  const t = e.touches[0];
  if (!t) return;
  touchStartX = t.clientX;
  touchStartY = t.clientY;
}, { passive: true });
canvas.addEventListener("touchend", (e) => {
  if (gameState !== STATE.PLAYING) return;
  const t = e.changedTouches[0];
  if (!t) return;
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 0) moveRight();
    else moveLeft();
  } else {
    if (dy < 0) doJump();
    else doSlide();
  }
}, { passive: true });
