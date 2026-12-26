"use strict";

function getActiveChaser() {
  return chaserRegistry[activeChaserIndex] || chaserRegistry[0];
}

function stopAllCutscenes() {
  chaserRegistry.forEach((c) => {
    if (typeof c.stopCutscene === "function") c.stopCutscene();
  });
  const bigWrap = document.getElementById("hawkingCutsceneWrap");
  if (bigWrap) {
    bigWrap.classList.add("hidden");
    bigWrap.onclick = null;
  }
  const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
  if (miniWrap) miniWrap.classList.add("hidden");
}

function updateCylindricalCarousel() {
  const ring = document.getElementById("carouselRing");
  if (!ring) return;
  const count = Math.max(1, chaserRegistry.length);
  const angleStep = 360 / count;
  const radius = Math.max(85, Math.round(68 / Math.tan(Math.PI / Math.max(3, count))));

  if (ring.children.length !== count) {
    ring.innerHTML = "";
    chaserRegistry.forEach((entry, idx) => {
      const item = document.createElement("div");
      item.className = "carousel-item";
      const ang = idx * angleStep;
      item.style.transform = `rotateY(${ang}deg) translateZ(${radius}px)`;
      item.innerHTML = `
        <div class="avatar-box"><canvas width="52" height="52"></canvas></div>
        <div class="carousel-item-name">${entry.name}</div>
      `;
      const mini = item.querySelector("canvas");
      drawChaserAvatar(mini.getContext("2d"), 26, 28, 44, entry, 0);
      item.addEventListener("click", () => {
        activeChaserIndex = idx;
        SoundFX.swap();
        syncOutfitInputs();
        updateAllChaserPreviews();
        renderRosterList();
        updateDebugDiagnostics();
      });
      ring.appendChild(item);
    });
  } else {
    Array.from(ring.children).forEach((el, idx) => {
      const entry = chaserRegistry[idx];
      const mini = el.querySelector("canvas");
      if (mini && entry) {
        const mCtx = mini.getContext("2d");
        mCtx.clearRect(0, 0, mini.width, mini.height);
        drawChaserAvatar(mCtx, 26, 28, 44, entry, 0);
      }
    });
  }

  ring.style.transform = `rotateY(${-activeChaserIndex * angleStep}deg)`;
  Array.from(ring.children).forEach((el, idx) => {
    el.style.opacity = idx === activeChaserIndex ? "1" : "0.42";
  });
}

function cycleChaser(dir = 1) {
  const step = dir < 0 ? -1 : 1;
  activeChaserIndex = (activeChaserIndex + step + chaserRegistry.length) % chaserRegistry.length;
  const c = getActiveChaser();
  SoundFX.swap();
  syncOutfitInputs();
  updateAllChaserPreviews();
  renderRosterList();
  updateDebugDiagnostics();
  const note = c.status === "fallback" ? `${c.name} (fallback police)` : c.name;
  showToast(`Chaser: ${note}`);
}

function updateDebugDiagnostics() {
  const box = document.getElementById("debugDiagBox");
  if (!box) return;
  const lines = [
    `Page URL: ${window.location.href}`,
    `Protocol: ${window.location.protocol}`,
    `Loaded Officers: ${chaserRegistry.length}`,
    "--- IMGs ---"
  ];
  chaserRegistry.forEach((c) => {
    if (c.type === "default") return;
    const status = c.status === "ready" ? "OK" : c.status === "fallback" ? "MISSING/ERROR" : "LOADING";
    lines.push(`[${status}] ${c.src}\n  -> ${safeResolveUrl(c.src)}`);
  });
  box.textContent = lines.join("\n");

  const abWrap = document.getElementById("debugAbilityButtons");
  if (!abWrap) return;
  abWrap.innerHTML = "";
  const active = getActiveChaser();
  if (active && Array.isArray(active.abilities) && active.abilities.length > 0) {
    active.abilities.forEach((ab) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-slate btn-sm";
      btn.style.borderColor = ab.badgeColor || "#38bdf8";
      btn.textContent = `${ab.icon || "⚡"} Try ${ab.name || ab.badgeLabel}`;
      btn.addEventListener("click", () => {
        if (gameState === STATE.START || gameState === STATE.GAME_OVER) startGame();
        else if (gameState === STATE.PAUSED) togglePause();
        nextAbility = ab;
        abilityCooldown = 0;
        castState = { type: null, timer: 0, duration: 2.0, targetLane: 1, onComplete: null };
        turboState = "idle";
        if (ab.announce) showToast(ab.announce);
        VoiceFX.play(ab.id, ab.voiceLine || ab.announce, () => {
          if (gameState !== STATE.PLAYING) return;
          if (typeof ab.onStart === "function") ab.onStart(buildAbilityContext());
        }, 12000);
      });
      abWrap.appendChild(btn);
    });
  }
}
