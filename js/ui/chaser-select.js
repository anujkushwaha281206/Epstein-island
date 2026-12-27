"use strict";

function getActiveChaser() {
  return chaserRegistry[activeChaserIndex] || chaserRegistry[0];
}

let carouselRotationIndex = activeChaserIndex;

function setActiveChaserIndex(index, direction) {
  const count = chaserRegistry.length;
  if (count === 0) {
    activeChaserIndex = 0;
    carouselRotationIndex = 0;
    return;
  }

  activeChaserIndex = ((index % count) + count) % count;
  if (direction === -1 || direction === 1) {
    carouselRotationIndex += direction;
    return;
  }

  const turns = Math.round((carouselRotationIndex - activeChaserIndex) / count);
  carouselRotationIndex = activeChaserIndex + turns * count;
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
        setActiveChaserIndex(idx);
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

  ring.style.transform = `rotateY(${-carouselRotationIndex * angleStep}deg)`;
  Array.from(ring.children).forEach((el, idx) => {
    el.style.opacity = idx === activeChaserIndex ? "1" : "0.42";
  });
}

function renderStartChaserOptions() {
  const options = document.getElementById("startChaserOptions");
  if (!options) return;
  options.replaceChildren();
  chaserRegistry.forEach((entry, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "start-chaser-option";
    button.textContent = entry.name;
    button.title = `Select ${entry.name}`;
    button.setAttribute("aria-pressed", String(index === activeChaserIndex));
    button.addEventListener("click", () => {
      if (index === activeChaserIndex) return;
      setActiveChaserIndex(index);
      SoundFX.swap();
      syncOutfitInputs();
      updateAllChaserPreviews();
      renderRosterList();
      updateDebugDiagnostics();
      showToast(`Chaser: ${entry.name}`);
    });
    options.appendChild(button);
  });
}

function cycleChaser(dir = 1) {
  const step = dir < 0 ? -1 : 1;
  setActiveChaserIndex(activeChaserIndex + step, step);
  const c = getActiveChaser();
  SoundFX.swap();
  syncOutfitInputs();
  updateAllChaserPreviews();
  renderRosterList();
  updateDebugDiagnostics();
  const note = c.status === "fallback" ? `${c.name} (fallback police)` : c.name;
  showToast(`Chaser: ${note}`);
}

function testDebugAbility(ability) {
  if (gameState === STATE.MINI_EVENT) {
    showToast("Finish the current escape event before testing an ability.");
    return;
  }
  if (gameState === STATE.START || gameState === STATE.GAME_OVER) startGame(easyModeActive);
  else if (gameState === STATE.PAUSED) togglePause();

  markDevCheatUsed();
  const previousAbility = nextAbility;
  const previousCooldown = abilityCooldown;
  nextAbility = ability;
  abilityCooldown = Infinity;
  castState = { type: null, timer: 0, duration: 2.0, targetLane: 1, onComplete: null };
  turboState = "idle";
  waitingForVoice = true;
  showToast(ability.announce || `Testing ${ability.name || ability.badgeLabel || "ability"}`);
  VoiceFX.play(ability.id, ability.voiceLine || ability.announce, () => {
    waitingForVoice = false;
    nextAbility = previousAbility;
    abilityCooldown = previousCooldown;
    if (gameState !== STATE.PLAYING) return;
    if (typeof ability.onStart === "function") ability.onStart(buildAbilityContext());
    else showToast("This character ability has no test action registered.");
  }, 12000);
}

function renderDebugCharacterPanel() {
  const active = getActiveChaser();
  const name = document.getElementById("debugSelectedCharacter");
  const summary = document.getElementById("debugCharacterSummary");
  const voiceButtons = document.getElementById("debugVoiceButtons");
  const abilityButtons = document.getElementById("debugAbilityButtons");
  const ultimateDetails = document.getElementById("debugUltimateDetails");
  const cutsceneDetails = document.getElementById("debugCutsceneDetails");
  const cutsceneButtons = document.getElementById("debugCutsceneButtons");
  const ultimateButton = document.getElementById("devTriggerUltBtn");
  if (!active || !name || !summary || !voiceButtons || !abilityButtons || !ultimateDetails) return;

  name.textContent = active.name;
  const abilities = Array.isArray(active.abilities)
    ? active.abilities.filter((ability) => ability && typeof ability === "object")
    : [];
  summary.textContent = `${active.status === "fallback" ? "Portrait fallback" : "Portrait " + active.status} · ${abilities.length} abilities · ${active.ultimate ? "Ultimate available" : "No ultimate registered"}`;

  voiceButtons.innerHTML = "";
  const voiceKeys = new Set(Object.keys(AUDIO_CONFIG));
  const voiceProfile = active.voice || {};
  Object.keys(voiceProfile.lines || {}).forEach((key) => voiceKeys.add(key));
  Object.keys(voiceProfile.audio || {}).forEach((key) => voiceKeys.add(key));
  abilities.forEach((ability) => { if (ability.id) voiceKeys.add(ability.id); });
  if (active.ultimate && active.ultimate.id) voiceKeys.add(active.ultimate.id);
  if (active.trueUltimate && active.trueUltimate.id) voiceKeys.add(active.trueUltimate.id);

  const labels = {
    slowdown: "Slow down",
    wallhit: "Obstacle hit",
    caught: "Caught",
    rescue: "Escape",
    escaped: "Escaped"
  };
  voiceKeys.forEach((key) => {
    const ability = abilities.find((item) => item.id === key);
    const ultimate = active.ultimate && active.ultimate.id === key ? active.ultimate : null;
    const trueUltimate = active.trueUltimate && active.trueUltimate.id === key ? active.trueUltimate : null;
    const fallback = (voiceProfile.lines && voiceProfile.lines[key])
      || (ability && (ability.voiceLine || ability.announce))
      || (ultimate && (ultimate.voiceLine || ultimate.announce))
      || (trueUltimate && (trueUltimate.voiceLine || trueUltimate.announce))
      || (AUDIO_CONFIG[key] && AUDIO_CONFIG[key].text)
      || `Testing ${key.replace(/[_-]/g, " ")}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-slate btn-sm";
    button.textContent = `Test ${labels[key] || key.replace(/[_-]/g, " ")}`;
    button.addEventListener("click", () => VoiceFX.play(key, fallback));
    voiceButtons.appendChild(button);
  });

  abilityButtons.innerHTML = "";
  if (abilities.length === 0) {
    const empty = document.createElement("div");
    empty.className = "dev-summary";
    empty.textContent = "No testable abilities are registered for this character.";
    abilityButtons.appendChild(empty);
  }
  abilities.forEach((ability) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-slate btn-sm";
    button.style.borderColor = ability.badgeColor || "#38bdf8";
    button.textContent = `${ability.icon || "⚡"} Test ${ability.name || ability.badgeLabel || ability.id || "ability"}`;
    button.disabled = typeof ability.onStart !== "function";
    button.title = ability.announce || ability.badgeLabel || ability.name || "";
    button.addEventListener("click", () => testDebugAbility(ability));
    abilityButtons.appendChild(button);
  });

  if (active.ultimate) {
    const ultimate = active.ultimate;
    const trueUltimateText = active.trueUltimate
      ? ` · True ultimate: ${active.trueUltimate.name} · charge ${active.trueUltimate.chargeTime || 120}s`
      : "";
    ultimateDetails.textContent = `Ultimate: ${ultimate.announce || ultimate.name || ultimate.id || "Registered"} · charge ${ultimate.chargeTime || 90}s${trueUltimateText}`;
  } else {
    ultimateDetails.textContent = "Ultimate: none registered.";
  }
  const hasCutscene = typeof active.startCutscene === "function";
  const variants = hasCutscene
    ? (active.cutsceneVariants.length ? active.cutsceneVariants : [{ id: "", label: "Random cutscene" }])
    : [{ id: "", label: "Standard game-over screen" }];
  if (cutsceneDetails) {
    cutsceneDetails.textContent = hasCutscene
      ? `${variants.length} death-scene preview${variants.length === 1 ? "" : "s"} available.`
      : "No custom cutscene is registered for this character.";
  }
  if (cutsceneButtons) {
    cutsceneButtons.innerHTML = "";
    variants.forEach((variant) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-indigo btn-sm";
      button.dataset.cutsceneVariant = variant.id;
      button.textContent = `Preview: ${variant.label}`;
      button.addEventListener("click", () => {
        previewDeathScene(variant.id);
      });
      cutsceneButtons.appendChild(button);
    });
  }
  if (ultimateButton) {
    ultimateButton.disabled = !active.ultimate;
    ultimateButton.title = active.ultimate ? `Trigger ${active.name}'s ultimate` : "No ultimate registered for this character";
  }
}

let lastDebugTelemetryAt = 0;
function updateDebugTelemetry(force = false) {
  const box = document.getElementById("debugTelemetry");
  if (!box || settingsModal.classList.contains("hidden")) return;
  const now = performance.now();
  if (!force && now - lastDebugTelemetryAt < 300) return;
  lastDebugTelemetryAt = now;

  const active = getActiveChaser();
  const voice = VoiceFX.getLastStatus();
  const abilityName = nextAbility && (nextAbility.name || nextAbility.badgeLabel || nextAbility.id);
  const powerState = castState.type
    ? `casting ${castState.type} (${Math.max(0, castState.duration - castState.timer).toFixed(1)}s)`
    : turboState !== "idle" ? `turbo ${turboState}` : "idle";
  const ultimateState = ultActive
    ? `active · phase ${ultStage}`
    : `${Math.floor(ultCharge)}s / ${active.ultimate ? getActiveUltimateChargeTime(active) : "—"}s`;
  const abilityWait = !abilityName
    ? ""
    : Number.isFinite(abilityCooldown)
      ? ` in ${Math.max(0, Math.ceil(abilityCooldown))}s`
      : " (test in progress)";
  box.textContent = [
    `Game: ${gameState} · Run: ${runTime.toFixed(1)}s · Speed: ${Math.round(speed)} (${devHacks.timeScale.toFixed(2)}x)`,
    `Character: ${active.name} · Player lane: ${player.lane + 1} · Score: ${Math.floor(score)} · Coins: ${coins}`,
    `Next ability: ${abilityName || "none"}${abilityWait} · Ability state: ${powerState}`,
    `Ultimate: ${ultimateState} · Objects: ${obstacles.length} hazards, ${coinItems.length} coins, ${powerups.length} powerups`,
    `Hacks: god mode ${devHacks.godMode ? "ON" : "off"}, infinite coins ${devHacks.infiniteCoins ? "ON" : "off"}`,
    `Last voice: ${voice.key || "—"} · ${voice.status}${voice.source ? ` · ${voice.source}` : ""}`
  ].join("\n");
}

function updateDebugDiagnostics() {
  const box = document.getElementById("debugDiagBox");
  renderDebugCharacterPanel();
  updateDebugTelemetry(true);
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
}
