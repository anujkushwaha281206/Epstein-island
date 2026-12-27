"use strict";

/*********************************************************************
 * 8. ABILITY OVERLAYER
 *********************************************************************/
function pickNextAbility() {
  const active = getActiveChaser();
  if (!active || !Array.isArray(active.abilities) || active.abilities.length === 0) {
    nextAbility = null;
    return;
  }
  const previousId = pickNextAbility.lastAbilityId || null;
  const choices = active.abilities.filter((ability) => ability && ability.id !== previousId);
  const pool = choices.length > 0 ? choices : active.abilities;
  const idx = Math.floor(Math.random() * pool.length);
  nextAbility = pool[idx];
  pickNextAbility.lastAbilityId = nextAbility && nextAbility.id ? nextAbility.id : null;
  const isBoss = active.name === "Hawking" || active.name === "Trump" || active.name === "Prince Andrew";
  const cdScale = isBoss ? Math.max(0.32, Math.pow(0.96, runTime / 8)) : 1.0;
  const minC = (nextAbility.cooldownMin || 10) * cdScale;
  const maxC = (nextAbility.cooldownMax || 15) * cdScale;
  abilityCooldown = minC + Math.random() * Math.max(1, maxC - minC);
}

function isAbilityEffectActive() {
  return Boolean(
    castState.type
    || turboState !== "idle"
    || ultActive
    || waitingForVoice
    || billEffects.updateActive
    || billEffects.updateFreezeTimer > 0
    || billEffects.updateDoneTimer > 0
    || billEffects.clippyActive
    || billEffects.corruptionRemaining > 0
    || billEffects.trafficAmbushRemaining > 0
    || execOrderTimer > 0
    || redCarpetTimer > 0
    || princeRoyalLockTimer > 0
    || princeAlibiPinTimer > 0
    || princeFlashRemaining > 0
    || princeAfterimageRemaining > 0
    || vacuumCoins.length > 0
    || obstacles.some((obstacle) => obstacle.abilityEffect)
  );
}

function activateBillWindowsUpdate() {
  billEffects.updateActive = true;
  billEffects.updateElapsed = 0;
  billEffects.updateProgress = 1;
  billEffects.updateFreezeTriggered = false;
  billEffects.updateFreezeTimer = 0;
  billEffects.updateDoneTimer = 0;
  billEffects.updateJitterTimer = 0;
  const dialog = document.getElementById("billUpdateOverlay");
  if (dialog) dialog.classList.remove("hidden");
}

function activateBillClippy() {
  if (billEffects.clippyActive) return;
  billEffects.clippyActive = true;
  const popups = document.getElementById("billClippyPopups");
  const template = document.getElementById("billClippyTemplate");
  if (!popups || !template || !template.content.firstElementChild) {
    throw new Error("Bill Clippy popup markup is missing.");
  }
  popups.replaceChildren();
  popups.classList.remove("hidden");
  const messages = [
    "It looks like you're trying to escape. Want me to slow you down?",
    "This lane looks busy. Would you like help avoiding it?",
    "You have a few alerts. Keep running anyway?",
    "Clippy found an obstacle. Maybe don't click it?",
    "Need a hand? I can put a window in your way."
  ];
  const laneCenters = [0.33, 0.5, 0.67];
  const popupTops = [39, 54, 69, 82];
  const laneOrder = [0, 1, 2];
  for (let index = laneOrder.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [laneOrder[index], laneOrder[swapIndex]] = [laneOrder[swapIndex], laneOrder[index]];
  }
  const popupCount = 3 + Math.floor(Math.random() * 2);
  for (let index = 0; index < popupCount; index++) {
    const card = template.content.firstElementChild.cloneNode(true);
    const lane = index < laneOrder.length ? laneOrder[index] : Math.floor(Math.random() * laneCenters.length);
    const cardWidth = Math.min(300, window.innerWidth - 18);
    const requestedX = window.innerWidth * laneCenters[lane];
    const centerX = Math.max(cardWidth / 2 + 9, Math.min(window.innerWidth - cardWidth / 2 - 9, requestedX));
    const message = card.querySelector("[data-bill-clippy-message]");
    if (message) message.textContent = messages[(index + Math.floor(Math.random() * messages.length)) % messages.length];
    card.style.left = `${centerX}px`;
    card.style.top = `${popupTops[index]}vh`;
    popups.appendChild(card);
  }
}

function animateBillClippyExit(card) {
  if (!card || card.classList.contains("bill-clippy-exit")) return;
  card.classList.remove("bill-clippy-enter");
  card.classList.add("bill-clippy-exit");
  card.addEventListener("animationend", () => {
    card.remove();
    const popups = document.getElementById("billClippyPopups");
    if (popups && popups.childElementCount === 0) {
      popups.classList.add("hidden");
      billEffects.clippyActive = false;
    }
  }, { once: true });
}

function closeBillClippy(card) {
  if (!card || !card.classList.contains("bill-clippy-card")) return;
  animateBillClippyExit(card);
}

function clearBillCorruptionHazards() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    if (obstacles[i].billStyle === "corruption") obstacles.splice(i, 1);
  }
}

function activateBillCorruption() {
  clearBillCorruptionHazards();
  billEffects.corruptionRemaining = 9.5;
  billEffects.corruptionElapsed = 0;
  billEffects.corruptionFlashRemaining = 0.12;
  billEffects.corruptionSpawnTimer = 1.8;
  billEffects.corruptionWaveCount = 0;
  spawnBillCorruptionWave();
  showToast("CORRUPTION WINDOW! Packed real and fake traffic blocks every lane!");
  SoundFX.systemError();
}

function activateBillTrafficAmbush() {
  billEffects.trafficAmbushRemaining = 6.5;
  billEffects.trafficAmbushSpawnTimer = 0.25;
  billEffects.trafficAmbushWaveCount = 0;
  showToast("TRAFFIC AMBUSH! Incoming cars are rushing in from random lanes!");
  SoundFX.systemError();
}

function buildAbilityContext() {
  return {
    playerLane: player.lane,
    lockPrinceLane: (lane, duration) => {
      princeRoyalLockLane = lane;
      princeRoyalLockTimer = duration || 4.0;
      showToast(`ROYAL DECREE! Lane ${lane + 1} is locked for ${Math.ceil(princeRoyalLockTimer)}s.`);
    },
    setPrinceAlibiPin: (lane, duration) => {
      princeAlibiPinLane = lane;
      princeAlibiPinTimer = duration || 2.5;
      princeAlibiTetherActive = true;
      showToast("ALIBI SWAP! Watch the pocket-watch pin!");
    },
    activatePrinceFlash: () => {
      princeFlashRemaining = 0.4;
      princeAfterimageRemaining = 3.0;
      showToast("PAPARAZZI FLASH! Lane arrows briefly disappear!");
    },
    spawnPrinceMotorcade: (startZ = MAX_VIEW_Z - 650) => {
      for (let lane = 0; lane < 3; lane++) {
        obstacles.push({
          type: "car",
          lane,
          z: startZ,
          depth: 135,
          color: "#eab308",
          abilityEffect: true,
          princeMotorcade: true,
          princeMotorcadeDelay: (lane + 1) * 0.85,
          princeMotorcadeElapsed: 0
        });
      }
    },
    startBillWindowsUpdate: activateBillWindowsUpdate,
    startBillClippy: activateBillClippy,
    startBillCorruption: activateBillCorruption,
    startBillTrafficAmbush: activateBillTrafficAmbush,
    closeBillClippy,
    startAbilityCast: (type, duration, targetLane, onComplete) => {
      castState = {
        type,
        timer: 0,
        duration: duration || 2.0,
        targetLane: (typeof targetLane === "number" || Array.isArray(targetLane)) ? targetLane : player.lane,
        onComplete: typeof onComplete === "function" ? onComplete : null
      };
    },
    setTurboState: (state, chargeSec, lane) => {
      turboState = state;
      turboChargeTimer = chargeSec || 1.6;
      turboLane = typeof lane === "number" ? lane : player.lane;
      guard.lane = turboLane;
      SoundFX.turbo();
    },
    nudgePlayerToward: (targetLane) => {
      if (targetLane > player.lane && player.lane < 2) player.lane++;
      else if (targetLane < player.lane && player.lane > 0) player.lane--;
      SoundFX.lane();
    },
    spawnBurst: (laneIdx, color, count) => {
      const pt = project3D((laneIdx - 1) * LANE_WIDTH, 60, PLAYER_Z);
      spawnParticles(pt.x, pt.y, color || "#a855f7", count || 18);
    },
    triggerScreenShake: (sec) => {
      screenShakeTimer = Math.max(screenShakeTimer, sec || 0.4);
    },
    spawnHazard: (h) => {
      if (!h) return;
      obstacles.push({
        type: h.type || "black_hole",
        lane: typeof h.lane === "number" ? h.lane : 0.5,
        spanLanes: h.spanLanes || 2,
        z: MAX_VIEW_Z - 420,
        depth: h.depth || 90,
        color: h.color || "#9333ea",
        abilityEffect: true
      });
    },
    taxPlayerIfInLane: (laneIdx, amount) => {
      if (devHacks.godMode) {
        showToast("DEV GOD MODE — tariff ignored!");
        return;
      }
      const lanes = Array.isArray(laneIdx) ? laneIdx : [laneIdx];
      if (lanes.includes(player.lane)) {
        const fromPt = project3D((player.lane - 1) * LANE_WIDTH, 60, PLAYER_Z);
        const toPt = project3D((player.lane - 1) * LANE_WIDTH, 55, guard.z);
        for (let k = 0; k < 7; k++) {
          vacuumCoins.push({
            x0: fromPt.x + (Math.random() - 0.5) * 18,
            y0: fromPt.y + (Math.random() - 0.5) * 18,
            x1: toPt.x,
            y1: toPt.y,
            t: -k * 0.045,
            dur: 0.48
          });
        }
        if (coins < 10) {
          showToast("NOT ENOUGH COINS! SUCKED IN!");
          triggerGameOver();
          return;
        }
        const loss = Math.min(coins, amount || 5);
        coins = Math.max(0, coins - loss);
        screenShakeTimer = 0.3;
        spawnParticles(fromPt.x, fromPt.y, "#facc15", 16);
        if (loss > 0) spawnFloatingText(fromPt.x, fromPt.y - 46, `-${loss} Coins`, "#fde047");
        showToast(`TARIFFED! -${loss} Coins`);
      }
    },
    applyExecutiveOrder: (orderType, duration, lane) => {
      const EXECUTIVE_ORDERS = {
        no_jump: { label: "NO JUMP", toast: "📜 No jumping! Order executed!", lane: -1 },
        no_slide: { label: "NO SLIDE", toast: "📜 No sliding! Order executed!", lane: -1 },
        no_left: { label: "NO LEFT", toast: "📜 No left turns! Order executed!", lane: -1 },
        no_right: { label: "NO RIGHT", toast: "📜 No right turns! Order executed!", lane: -1 },
        speed_boost: { label: "SPEED SURGE", toast: "📜 Speed surge! Order executed!", lane: -1 },
        slow_down: { label: "SLOW DOWN", toast: "📜 Slow motion order executed!", lane: -1 },
        reverse_controls: { label: "REVERSED", toast: "📜 Controls reversed! Order executed!", lane: -1 },
        taxed_lane: { label: "TAX LANE", toast: `📜 Lane ${(lane ?? 1) + 1} is TAXED!`, lane: typeof lane === "number" ? lane : 1 }
      };
      const order = EXECUTIVE_ORDERS[orderType] || EXECUTIVE_ORDERS.no_jump;
      execOrderType = orderType in EXECUTIVE_ORDERS ? orderType : "no_jump";
      execOrderTimer = duration || 4.5;
      execOrderMaxDuration = execOrderTimer;
      execOrderLane = order.lane;
      execOrderTick = 0;
      showToast(order.toast);
    },
    spawnFakeNewsWave: () => {
      const realLane = Math.floor(Math.random() * 3);
      const startZ = MAX_VIEW_Z - 140;
      const sharedColor = Math.random() < 0.5 ? "#eab308" : "#0284c7";
      for (let l = 0; l < 3; l++) {
        obstacles.push({
          type: l === realLane ? "bus" : "fake_bus",
          lane: l,
          z: startZ,
          depth: 220,
          color: sharedColor,
          abilityEffect: true
        });
      }
    },
    spawnRedCarpet: (laneIdx, duration) => {
      redCarpetLane = laneIdx;
      redCarpetTimer = duration || 4.5;
      paparazziExposure = 0;
      obstacles.push({
        type: "barrier",
        lane: laneIdx,
        z: MAX_VIEW_Z - 320,
        depth: 28,
        abilityEffect: true
      });
      showToast("📸 PAPARAZZI CARPET in Lane " + (laneIdx + 1) + "! Watch the flashes!");
    }
  };
}
