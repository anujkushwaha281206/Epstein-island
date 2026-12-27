"use strict";

/*********************************************************************
 * 11. SPAWNERS & UPDATE LOOP
 *********************************************************************/
const CAR_COLORS = ["#ef4444", "#2563eb", "#10b981", "#f59e0b", "#a855f7", "#e2e8f0"];

function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 180,
      vy: (Math.random() - 0.85) * 180,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
      size: 3 + Math.random() * 4,
      color
    });
  }
}

function spawnDebrisBurst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 280,
      vy: (Math.random() - 0.75) * 260,
      life: 0.45 + Math.random() * 0.3,
      maxLife: 0.75,
      size: 6 + Math.random() * 6,
      color,
      shape: "shard",
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 12
    });
  }
}

function spawnFloatingText(x, y, text, color = "#f87171") {
  floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 1.0,
    maxLife: 1.0
  });
}

function spawnObstaclePattern() {
  if (easyModeActive) {
    const startZ = MAX_VIEW_Z - 120;
    for (let lane = 0; lane < laneCount; lane++) {
      obstacles.push({
        type: "bus",
        lane,
        z: startZ,
        depth: 220,
        color: lane % 2 === 0 ? "#eab308" : "#0284c7"
      });
    }
    return;
  }

  const roll = Math.random();
  const laneA = Math.floor(Math.random() * laneCount);
  const startZ = MAX_VIEW_Z - 120;

  if (roll < 0.35) {
    obstacles.push({ type: "bus", lane: laneA, z: startZ, depth: 220, color: Math.random() < 0.5 ? "#eab308" : "#0284c7" });
  } else if (roll < 0.62) {
    obstacles.push({ type: "car", lane: laneA, z: startZ, depth: 135, color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)] });
    if (Math.random() < 0.45) {
      const laneB = (laneA + 1 + Math.floor(Math.random() * (laneCount - 1))) % laneCount;
      obstacles.push({ type: Math.random() < 0.5 ? "barrier" : "gantry", lane: laneB, z: startZ, depth: 26 });
    }
  } else if (roll < 0.82) {
    obstacles.push({ type: "barrier", lane: laneA, z: startZ, depth: 26 });
  } else {
    obstacles.push({ type: "gantry", lane: laneA, z: startZ, depth: 24 });
  }

  if (Math.random() < 0.16) {
    const pwZ = startZ - 180;
    const clearPwLanes = Array.from({ length: laneCount }, (_, laneIdx) => laneIdx)
      .filter((laneIdx) => !obstacles.some((o) => o.lane === laneIdx && o.z < pwZ + 140 && o.z + o.depth > pwZ - 140));
    if (clearPwLanes.length > 0) {
      powerups.push({ type: Math.random() < 0.5 ? "magnet" : "boost", lane: clearPwLanes[Math.floor(Math.random() * clearPwLanes.length)], z: pwZ });
    }
  }
}

function spawnDevObstacle(type, lane) {
  const depths = { bus: 220, car: 135, barrier: 26, gantry: 24 };
  if (!Object.prototype.hasOwnProperty.call(depths, type)) {
    showToast("Unsupported test obstacle.");
    return false;
  }
  const laneIndex = Number.isInteger(lane) && lane >= 0 && lane < laneCount
    ? lane
    : Math.floor(Math.random() * laneCount);
  markDevCheatUsed();
  obstacles.push({
    type,
    lane: laneIndex,
    z: MAX_VIEW_Z - 500,
    depth: depths[type],
    color: type === "bus" ? "#eab308" : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)]
  });
  showToast(`Test ${type} spawned in lane ${laneIndex + 1}.`);
  return true;
}

function spawnCoinLine() {
  const count = 4 + Math.floor(Math.random() * 3);
  const startZ = MAX_VIEW_Z - 260;
  const endZ = startZ + (count - 1) * 95;
  const pad = 110;
  const clearLanes = Array.from({ length: laneCount }, (_, laneIdx) => laneIdx)
    .filter((laneIdx) => !obstacles.some((o) => o.lane === laneIdx && o.z < endZ + pad && o.z + o.depth > startZ - pad));
  if (clearLanes.length === 0) return;
  const lane = clearLanes[Math.floor(Math.random() * clearLanes.length)];
  for (let i = 0; i < count; i++) {
    coinItems.push({
      lane,
      z: startZ + i * 95,
      y: 46,
      collected: false,
      snackType: trumpSnackTaxTimer > 0 ? chooseTrumpSnackType() : null
    });
  }
}

function updateHUD() {
  hudScore.textContent = Math.floor(score).toLocaleString();
  hudSpeed.textContent = `${Math.round((speed / 480) * 40)} km/h`;
  hudCoins.textContent = coins.toLocaleString();

  let html = "";
  if (magnetTimer > 0) {
    html += `<span class="badge badge-pink" title="Magnet ${Math.ceil(magnetTimer)}s"><b>M</b>&nbsp;${Math.ceil(magnetTimer)}s</span>`;
  }
  if (boostTimer > 0) {
    html += `<span class="badge badge-cyan" title="Boost ${Math.ceil(boostTimer)}s"><b>B</b>&nbsp;${Math.ceil(boostTimer)}s</span>`;
  }
  if (billEffects.trafficAmbushRemaining > 0) {
    html += `<span class="badge" style="background:#dc2626;color:#fff;">🚗 AMBUSH ${Math.ceil(billEffects.trafficAmbushRemaining)}s</span>`;
  }
  if (trumpSnackTaxTimer > 0) {
    html += `<span class="badge" style="background:#b45309;color:#fff;">🥟 SNACK TAX ${Math.ceil(trumpSnackTaxTimer)}s</span>`;
  }
  if (execOrderTimer > 0) {
    const orderLabels = {
      no_jump: "NO JUMP",
      no_slide: "NO SLIDE",
      no_left: "NO LEFT",
      no_right: "NO RIGHT",
      speed_boost: "SPEED SURGE",
      slow_down: "SLOW DOWN",
      reverse_controls: "REVERSED",
      taxed_lane: "TAX LANE"
    };
    const label = orderLabels[execOrderType] || "EXEC ORDER";
    html += `<span class="badge" style="background:#f97316;color:#fff;">${label} ${Math.ceil(execOrderTimer)}s</span>`;
  }
  if (princeControlScrambleTimer > 0) {
    html += `<span class="badge" style="background:#64748b;color:#fff;">🔀 CONTROLS ${princeControlScrambleTimer.toFixed(1)}s</span>`;
  }
  if (redCarpetTimer > 0) {
    html += `<span class="badge" style="background:#dc2626;color:#fef08a;">📸 PAPARAZZI ${Math.ceil(redCarpetTimer)}s</span>`;
  }
  if (princeRoyalLockTimer > 0) {
    html += `<span class="badge" style="background:#991b1b;color:#fde68a;">ROYAL LOCK Lane ${princeRoyalLockLane + 1} ${Math.ceil(princeRoyalLockTimer)}s</span>`;
  }
  if (princeAlibiPinTimer > 0) {
    html += `<span class="badge" style="background:#7c3aed;color:#fff;">ALIBI PIN ${princeAlibiPinTimer.toFixed(1)}s</span>`;
  }
  if (princeAfterimageRemaining > 0) {
    html += `<span class="badge" style="background:#f8fafc;color:#1e293b;">FLASH ${princeAfterimageRemaining.toFixed(1)}s</span>`;
  }

  const active = getActiveChaser();
  if (active && active.name === "Jeffrey" && laneCount === 5) {
    html = `<span class="badge" style="background:#a16207;color:#fef3c7;">5-LANE HIGHWAY</span>${html}`;
  }
  if (active && active.name === "Jeffrey" && jeffreyEffects.islandRemaining > 0) {
    html = `<span class="badge" style="background:#0f766e;color:#ccfbf1;">ISLAND ROUTE OPEN - LANE ${jeffreyEffects.islandLane + 1}</span>${html}`;
  }
  const alertBanner = document.getElementById("abilityAlertBanner");
  const alertIcon = document.getElementById("abilityAlertIcon");
  const alertText = document.getElementById("abilityAlertText");
  let showCenterAlert = false;

  if (active && Array.isArray(active.abilities) && active.abilities.length > 0 && nextAbility) {
    const color = nextAbility.badgeColor || "#38bdf8";
    const icon = nextAbility.icon || "⚡";
    let label = `${icon} ${nextAbility.badgeLabel} in ${Math.max(0, Math.ceil(abilityCooldown))}s`;
    if (castState.type || turboState === "charging") {
      label = `${icon} ${nextAbility.badgeLabel}!`;
      showCenterAlert = true;
      if (alertBanner && alertIcon && alertText) {
        alertIcon.textContent = icon;
        alertText.textContent = castState.type === "tariff_cast"
          ? "TRUMP IS STEALING YOUR MONEY!"
          : (nextAbility.badgeLabel + "!");
        alertBanner.style.borderColor = color;
      }
    } else if (turboState === "firing") {
      label = "🚀 TURBO BLAST!";
      showCenterAlert = true;
      if (alertBanner && alertIcon && alertText) {
        alertIcon.textContent = "🚀";
        alertText.textContent = "TURBO BLAST!";
        alertBanner.style.borderColor = "#38bdf8";
      }
    }
    html = `<span class="badge ability-badge" style="background:${color};color:#020617;" title="${label.replace(/"/g, "&quot;")}">${label}</span>${html}`;
    const mobileAbilityWrap = document.getElementById("mobileAbilityWrap");
    const mobileAbilityIcon = document.getElementById("mobileAbilityIcon");
    const mobileAbilityText = document.getElementById("mobileAbilityText");
    if (mobileAbilityWrap && mobileAbilityIcon && mobileAbilityText) {
      mobileAbilityIcon.textContent = icon;
      mobileAbilityText.textContent = (castState.type || turboState !== "idle")
        ? `${nextAbility.badgeLabel}!`
        : `${nextAbility.badgeLabel} ${Math.max(0, Math.ceil(abilityCooldown))}s`;
      mobileAbilityWrap.style.borderColor = color;
      mobileAbilityWrap.classList.remove("hidden");
    }
  } else {
    const mobileAbilityWrap = document.getElementById("mobileAbilityWrap");
    if (mobileAbilityWrap) mobileAbilityWrap.classList.add("hidden");
  }
  if (alertBanner) alertBanner.classList.toggle("hidden", !showCenterAlert);

  const ultWrap = document.getElementById("ultBarWrap");
  const ultFill = document.getElementById("ultBarFill");
  const ultPct = document.getElementById("ultPct");
  const ultIcon = document.getElementById("ultIcon");
  if (ultWrap && active && active.ultimate) {
    ultWrap.classList.remove("hidden");
    const ultimate = getActiveUltimateConfig(active);
    if (ultIcon) ultIcon.textContent = ultimate.icon || "🌌";
    const pct = ultActive ? 100 : Math.min(100, Math.floor((ultCharge / getActiveUltimateChargeTime(active)) * 100));
    if (ultFill) ultFill.style.width = `${pct}%`;
    if (ultPct) ultPct.textContent = ultActive ? "ULT!" : `${pct}%`;
    if (ultActive && alertBanner && alertIcon && alertText) {
      if (active.name === "Prince Andrew") {
        if (ultStage === 0) {
          alertIcon.textContent = "👑";
          alertText.textContent = "1/3 BUCKINGHAM GATES & MOTORCADE!";
          alertBanner.style.borderColor = "#facc15";
        } else if (ultStage === 1) {
          alertIcon.textContent = "🍕";
          alertText.textContent = "2/3 PIZZA EXPRESS & FOOTMEN!";
          alertBanner.style.borderColor = "#f97316";
        } else {
          alertIcon.textContent = "🚁";
          alertText.textContent = "3/3 ROYAL HELICOPTER & PAPARAZZI!";
          alertBanner.style.borderColor = "#ef4444";
        }
        alertBanner.classList.remove("hidden");
      } else if (active.name === "Trump") {
        if (ultStage === 0) { alertIcon.textContent = "💨"; alertText.textContent = "1/3 TARIFF DASH! DODGE TRUMP!"; alertBanner.style.borderColor = "#facc15"; }
        else if (ultStage === 1) { alertIcon.textContent = "⏳"; alertText.textContent = "NEXT: HORMUZ BLOCKADE..."; alertBanner.style.borderColor = "#f97316"; }
        else if (ultStage === 2) { alertIcon.textContent = "🚢"; alertText.textContent = "2/3 SHIPS FIRING! DODGE BLUE!"; alertBanner.style.borderColor = "#38bdf8"; }
        else if (ultStage === 3) { alertIcon.textContent = "🚁"; alertText.textContent = "3/3 SHIPS + HELIS! DODGE BOTH!"; alertBanner.style.borderColor = "#f43f5e"; }
        else { alertIcon.textContent = "🚢"; alertText.textContent = `3/3 BLOCKADE ${ultBlastIndex + 1}/${ultBlastTotal}`; alertBanner.style.borderColor = "#f43f5e"; }
      } else if (active.name === "Bill Gates") {
        if (ultStage === 0) { alertIcon.textContent = "🪟"; alertText.textContent = "1/4 PIXEL VOID! DODGE OK / CANCEL / IGNORE!"; alertBanner.style.borderColor = "#38bdf8"; }
        else if (ultStage === 1) {
          const pendingLag = billEffects.pendingControls.reduce((max, control) => Math.max(max, control.remaining), 0);
          alertIcon.textContent = "🛑";
          alertText.textContent = pendingLag > 0
            ? `2/4 INPUT LAG ${pendingLag.toFixed(1)}s!`
            : "2/4 INPUT LAG: 0.7s!";
          alertBanner.style.borderColor = "#ef4444";
        }
        else if (ultStage === 2) { alertIcon.textContent = "0️⃣"; alertText.textContent = "3/4 THE WATCHER: BINARY BARRAGE!"; alertBanner.style.borderColor = "#22c55e"; }
        else { alertIcon.textContent = "⌨️"; alertText.textContent = "4/4 CTRL / ALT / DEL KEYBOARD SLAM!"; alertBanner.style.borderColor = "#a855f7"; }
      } else if (active.name === "Jeffrey") {
        if (!jeffreyTrueUltRunning && ultTimer < 5) {
          alertIcon.textContent = "🔒";
          alertText.textContent = "SYNDICATE LASER LOCKDOWN!";
          alertBanner.style.borderColor = "#facc15";
        } else if (!jeffreyTrueUltRunning && ultTimer < 17) {
          alertIcon.textContent = "📞";
          alertText.textContent = `ROLL-CALL RELAY: ${jeffreyEffects.ultRelayIndex >= 0 ? ["HAWKING", "TRUMP", "BILL GATES", "PRINCE ANDREW"][jeffreyEffects.ultRelayIndex] : "INCOMING"}!`;
          alertBanner.style.borderColor = "#facc15";
        } else if (!jeffreyTrueUltRunning) {
          alertIcon.textContent = "👑";
          alertText.textContent = "TRUE ULT UNLOCKING...";
          alertBanner.style.borderColor = "#facc15";
        } else {
          alertIcon.textContent = "👑";
          alertText.textContent = `ALL-STAR TAKEOVER · SAFE LANE ${jeffreyEffects.ultSafeLane + 1}`;
          alertBanner.style.borderColor = "#facc15";
        }
      } else {
        if (ultTimer < 4.0) { alertIcon.textContent = "🌌"; alertText.textContent = "1/3 EVENT HORIZON!"; alertBanner.style.borderColor = "#c084fc"; }
        else if (ultTimer < 6.5) { alertIcon.textContent = "⏳"; alertText.textContent = "NEXT: TIME DILATION..."; alertBanner.style.borderColor = "#fbbf24"; }
        else if (ultTimer < 11.5) { const isSlow = ultTimeScale < 0.9; alertIcon.textContent = isSlow ? "🐢" : "⚡"; alertText.textContent = isSlow ? "2/3 TIME: SLOW-MO!" : "2/3 TIME: HYPER SPEED!"; alertBanner.style.borderColor = isSlow ? "#38bdf8" : "#f43f5e"; }
        else if (ultTimer < 14.0) { alertIcon.textContent = "⚠️"; alertText.textContent = "NEXT: ROCKET BARRAGE!"; alertBanner.style.borderColor = "#f59e0b"; }
        else { alertIcon.textContent = "🚀"; alertText.textContent = `3/3 BARRAGE ${ultBlastIndex + 1}/${ultBlastTotal} (${ultBlastDir === "front" ? "FROM FRONT" : "FROM BEHIND"})`; alertBanner.style.borderColor = "#f43f5e"; }
      }
      alertBanner.classList.remove("hidden");
    }
  } else if (ultWrap) {
    ultWrap.classList.add("hidden");
  }
  if (powerupBadges.dataset.renderedHtml !== html) {
    powerupBadges.innerHTML = html;
    powerupBadges.dataset.renderedHtml = html;
  }
  updateDebugTelemetry();
}
