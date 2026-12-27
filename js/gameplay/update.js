"use strict";

function isLaneBlockedForGuard(laneIdx, zMin, zMax) {
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    if ((o.type === "bus" || o.type === "car") && o.lane === laneIdx && o.z < zMax && o.z + o.depth > zMin) return true;
  }
  return false;
}

function chooseUltimateTargetLane() {
  if (ultTargetHistory.length >= 3) {
    ultTargetHistory = ultLastTargetLane >= 0 ? [ultLastTargetLane] : [];
  }

  const availableLanes = Array.from({ length: laneCount }, (_, lane) => lane)
    .filter((lane) => !ultTargetHistory.includes(lane));
  const targetLane = availableLanes.includes(player.lane)
    ? player.lane
    : availableLanes[Math.floor(Math.random() * availableLanes.length)];
  ultTargetHistory.push(targetLane);
  ultLastTargetLane = targetLane;
  return targetLane;
}

function shatterHawkingObstacle(obstacle) {
  const point = project3D(laneToWorldX(obstacle.lane), 48, obstacle.z + obstacle.depth * 0.5);
  const color = obstacle.type === "black_hole"
    ? "#c084fc"
    : obstacle.type === "barrier"
      ? "#f97316"
      : obstacle.type === "gantry"
        ? "#22c55e"
        : obstacle.color || "#facc15";
  spawnParticles(point.x, point.y, color, 18);
  spawnDebrisBurst(point.x, point.y, color, 20);
  spawnFloatingText(point.x, point.y - 34, "SMASH!", "#fef08a");
  screenShakeTimer = Math.max(screenShakeTimer, 0.16);
}

function updateGuardAI(dt) {
  const active = getActiveChaser();
  const hasAbilities = active && Array.isArray(active.abilities) && active.abilities.length > 0;

  if (castState.type) {
    castState.timer += dt;
    if (castState.timer >= castState.duration) {
      const cb = castState.onComplete;
      castState.type = null;
      castState.onComplete = null;
      if (typeof cb === "function") cb();
      pickNextAbility();
    }
  } else if (turboState === "charging") {
    turboChargeTimer -= dt;
    if (turboChargeTimer <= 0) {
      turboState = "firing";
      guard.targetZ = PLAYER_Z + 120;
      SoundFX.turbo();
    }
  } else if (turboState === "firing") {
    guard.z += 520 * dt;
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      if (o.lane === turboLane && o.z < guard.z + 90 && o.z + o.depth > guard.z - 20) {
        const pt = project3D(laneToWorldX(o.lane), 50, o.z);
        spawnParticles(pt.x, pt.y, "#38bdf8", 12);
        obstacles.splice(i, 1);
      }
    }
    if (!devHacks.godMode && Math.abs(guard.z - PLAYER_Z) < 35 && Math.abs(player.visualLane - turboLane) < 0.42 && player.invulnTimer <= 0 && boostTimer <= 0) {
      turboState = "idle";
      triggerGameOver();
      return;
    }
    if (guard.z > PLAYER_Z + 260) {
      turboState = "idle";
      guard.z = GUARD_NORMAL_Z;
      guard.targetZ = GUARD_NORMAL_Z;
      pickNextAbility();
    }
  } else if (hasAbilities && nextAbility && !isAbilityEffectActive()) {
    abilityCooldown -= dt;
    if (abilityCooldown <= 0) {
      const ab = nextAbility;
      waitingForVoice = true;
      if (ab.announce) showToast(ab.announce);
      VoiceFX.play(ab.id, ab.voiceLine || ab.announce, () => {
        waitingForVoice = false;
        if (gameState !== STATE.PLAYING) return;
        if (typeof ab.onStart === "function") {
          ab.onStart(buildAbilityContext());
          if (active.name === "Jeffrey") {
            abilitiesUsedCount++;
            if (abilitiesUsedCount === 2) expandHighwayToFiveLanes();
          }
        } else pickNextAbility();
      }, 12000);
    }
  }

  if (turboState === "idle") {
    if (stumbleTimer > 0) { stumbleTimer -= dt; guard.targetZ = GUARD_CLOSE_Z; }
    else guard.targetZ = GUARD_NORMAL_Z;
    guard.z += (guard.targetZ - guard.z) * Math.min(1, dt * 3.5);
  }

  if (guard.isJumping) {
    guard.y += guard.vy * dt;
    guard.vy -= 1480 * dt;
    if (guard.y <= 0) { guard.y = 0; guard.vy = 0; guard.isJumping = false; }
  }
  if (guard.isSliding) {
    guard.slideTimer -= dt;
    if (guard.slideTimer <= 0) guard.isSliding = false;
  }

  const lookAhead = 220;
  let mustDodgeSolid = false, shouldJump = false, shouldSlide = false;
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    const distAhead = o.z - guard.z;
    if (!(o.z < guard.z + lookAhead && o.z + o.depth > guard.z - 25)) continue;
    if (o.lane === guard.lane) {
      if (o.type === "bus" || o.type === "car") mustDodgeSolid = true;
      else if (o.type === "barrier" && distAhead > -15 && distAhead < 145) shouldJump = true;
      else if (o.type === "gantry" && distAhead > -15 && distAhead < 155) shouldSlide = true;
    }
  }

  if (turboState === "idle") {
    if (mustDodgeSolid) {
      const candidates = Array.from({ length: laneCount }, (_, lane) => lane)
        .filter((l) => l !== guard.lane && !isLaneBlockedForGuard(l, guard.z - 20, guard.z + lookAhead + 90));
      if (candidates.length > 0) {
        candidates.sort((a, b) => Math.abs(a - player.lane) - Math.abs(b - player.lane));
        guard.lane = candidates[0];
      }
    } else if (guard.lane !== player.lane) {
      const nextLane = guard.lane + Math.sign(player.lane - guard.lane);
      if (!isLaneBlockedForGuard(nextLane, guard.z - 30, guard.z + lookAhead + 110)) guard.lane = nextLane;
    }
  }

  if ((shouldJump || ((active.name === "Hawking" || active.name === "Trump") && shouldSlide)) && !guard.isJumping && !mustDodgeSolid) {
    guard.isJumping = true;
    guard.isSliding = false;
    guard.vy = 520;
  } else if (shouldSlide && !guard.isSliding && !guard.isJumping && !mustDodgeSolid) {
    guard.isSliding = true;
    guard.slideTimer = 0.62;
  }

  guard.visualLane += (guard.lane - guard.visualLane) * Math.min(1, dt * 11);
}

function syncBillEffectOverlays() {
  const updateOverlay = document.getElementById("billUpdateOverlay");
  const updateDialog = document.getElementById("billUpdateDialog");
  const updateMessage = document.getElementById("billUpdateMessage");
  const updateProgress = document.getElementById("billUpdateProgress");
  const updateNote = document.getElementById("billUpdateNote");
  const showUpdate = billEffects.updateActive || billEffects.updateDoneTimer > 0;
  if (updateOverlay) updateOverlay.classList.toggle("hidden", !showUpdate);
  if (updateDialog) {
    updateDialog.classList.toggle("bill-update-complete", !billEffects.updateActive && billEffects.updateDoneTimer > 0);
    updateDialog.classList.toggle("bill-update-climax", billEffects.updateFreezeTimer > 0);
    if (billEffects.updateJitterTimer <= 0) updateDialog.classList.remove("bill-update-jitter");
  }
  if (updateMessage) {
    const message = billEffects.updateDoneTimer > 0
      ? "100% - DONE!"
      : `Updating Highway... ${Math.floor(billEffects.updateProgress)}%`;
    if (updateMessage.textContent !== message) updateMessage.textContent = message;
  }
  if (updateProgress) {
    const progressWidth = `${billEffects.updateProgress}%`;
    if (updateProgress.style.width !== progressWidth) updateProgress.style.width = progressWidth;
  }
  if (updateNote) {
    updateNote.textContent = billEffects.updateFreezeTimer > 0
      ? "Don't turn off your legs..."
      : billEffects.updateDoneTimer > 0
        ? "Highway update complete."
        : "Keep running while we install.";
  }

  const clippy = document.getElementById("billClippyPopups");
  if (clippy && !billEffects.clippyActive) {
    clippy.classList.add("hidden");
    clippy.replaceChildren();
  }
}

function updateBillEffects(dt) {
  if (billEffects.updateFreezeTimer > 0) {
    billEffects.updateFreezeTimer = Math.max(0, billEffects.updateFreezeTimer - dt);
    if (billEffects.updateFreezeTimer === 0) {
      billEffects.updateProgress = 100;
      billEffects.updateActive = false;
      billEffects.updateDoneTimer = 0.35;
    }
    syncBillEffectOverlays();
    return true;
  }

  billEffects.updateJitterTimer = Math.max(0, billEffects.updateJitterTimer - dt);
  billEffects.ultimateShockwaveRemaining = Math.max(0, billEffects.ultimateShockwaveRemaining - dt);
  if (billEffects.ultimateShockwaveRemaining === 0) billEffects.ultimateShockwaveLane = -1;
  if (billEffects.updateActive) {
    billEffects.updateElapsed += dt;
    if (billEffects.updateElapsed < 7.5) {
      billEffects.updateProgress = 1 + Math.floor((billEffects.updateElapsed / 7.5) * 98);
    } else if (!billEffects.updateFreezeTriggered) {
      billEffects.updateProgress = 99;
      billEffects.updateFreezeTriggered = true;
      billEffects.updateFreezeTimer = 0.25;
      syncBillEffectOverlays();
      return true;
    }
  }
  if (billEffects.updateDoneTimer > 0) {
    billEffects.updateDoneTimer = Math.max(0, billEffects.updateDoneTimer - dt);
    if (billEffects.updateDoneTimer === 0) billEffects.updateProgress = 1;
  }

  for (let i = 0; i < billEffects.pendingLaneInputs.length;) {
    const input = billEffects.pendingLaneInputs[i];
    input.remaining -= dt;
    if (input.remaining <= 0) {
      billEffects.pendingLaneInputs.splice(i, 1);
      applyBillLaneInput(input.direction);
    } else {
      i++;
    }
  }
  for (let i = 0; i < billEffects.pendingControls.length;) {
    const input = billEffects.pendingControls[i];
    input.remaining -= dt;
    if (input.remaining <= 0) {
      billEffects.pendingControls.splice(i, 1);
      applyBillTaskManagerInput(input.action);
    } else {
      i++;
    }
  }

  if (billEffects.corruptionRemaining > 0) {
    billEffects.corruptionRemaining = Math.max(0, billEffects.corruptionRemaining - dt);
    billEffects.corruptionElapsed += dt;
    billEffects.corruptionFlashRemaining = Math.max(0, billEffects.corruptionFlashRemaining - dt);
    billEffects.corruptionSpawnTimer -= dt;
    if (billEffects.corruptionRemaining > 0 && billEffects.corruptionSpawnTimer <= 0) {
      spawnBillCorruptionWave();
      billEffects.corruptionSpawnTimer = 1.5;
    } else if (billEffects.corruptionRemaining === 0) {
      billEffects.corruptionSpawnTimer = 0;
      clearBillCorruptionHazards();
    }
  }
  if (billEffects.trafficAmbushRemaining > 0) {
    billEffects.trafficAmbushRemaining = Math.max(0, billEffects.trafficAmbushRemaining - dt);
    billEffects.trafficAmbushSpawnTimer -= dt;
    if (billEffects.trafficAmbushRemaining > 0 && billEffects.trafficAmbushSpawnTimer <= 0) {
      spawnBillTrafficAmbushWave();
      billEffects.trafficAmbushSpawnTimer = 0.95;
    }
  }
  syncBillEffectOverlays();
  return false;
}

function spawnBillCorruptionWave() {
  const laneIndices = Array.from({ length: laneCount }, (_, lane) => lane);
  const featureOptions = {
    bus: ["windshield", "left-headlight", "right-headlight", "front-grille"],
    car: ["windshield", "left-headlight", "right-headlight", "license-plate"],
    barrier: ["left-stripe", "middle-stripe", "right-stripe", "warning-lamp"],
    gantry: ["left-arrow", "center-text", "right-lamp", "support-post"]
  };
  const objectTypes = ["bus", "car", "barrier", "gantry"];
  const objectDepth = { bus: 180, car: 120, barrier: 42, gantry: 46 };
  const waveStartZ = MAX_VIEW_Z - 240;
  const rowSpacing = 560;
  const colors = ["#ef4444", "#2563eb", "#16a34a", "#eab308"];

  for (let row = 0; row < 2; row++) {
    const fakeLane = Math.floor(Math.random() * laneIndices.length);
    const realCarLanes = laneIndices.filter((lane) => lane !== fakeLane);
    const realCarLane = realCarLanes[Math.floor(Math.random() * realCarLanes.length)];
    laneIndices.forEach((lane) => {
      const type = lane === fakeLane
        ? (Math.random() < 0.5 ? "car" : "bus")
        : lane === realCarLane
          ? "car"
          : objectTypes[Math.floor(Math.random() * objectTypes.length)];
      const isFake = lane === fakeLane;
      const features = featureOptions[type];
      const missingFeature = isFake
        ? features[Math.floor(Math.random() * features.length)]
        : null;
      obstacles.push({
        type: isFake ? "fake_bus" : type,
        abilityEffect: true,
        billStyle: "corruption",
        billObjectType: type,
        billCorruptFake: isFake,
        billMissingFeature: missingFeature,
        lane,
        z: waveStartZ - row * rowSpacing,
        depth: objectDepth[type],
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    });
  }
  billEffects.corruptionWaveCount += 2;
}

function spawnBillTrafficAmbushWave() {
  const laneOrder = Array.from({ length: laneCount }, (_, lane) => lane);
  for (let index = laneOrder.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [laneOrder[index], laneOrder[swapIndex]] = [laneOrder[swapIndex], laneOrder[index]];
  }

  const depths = { car: 135, bus: 220 };
  const colors = ["#ef4444", "#2563eb", "#16a34a", "#eab308"];
  const requestedCount = 1 + Math.floor(Math.random() * 2);
  let spawned = 0;

  for (const lane of laneOrder) {
    const z = MAX_VIEW_Z - (180 + Math.random() * 500);
    const laneIsOccupied = obstacles.some((obstacle) => (
      obstacle.lane === lane
      && Math.abs(obstacle.z - z) < 280
    ));
    if (laneIsOccupied) continue;

    const type = Math.random() < 0.58 ? "car" : "bus";
    obstacles.push({
      type,
      abilityEffect: true,
      billTrafficAmbush: true,
      lane,
      z,
      depth: depths[type],
      color: colors[Math.floor(Math.random() * colors.length)]
    });
    spawned++;
    if (spawned >= requestedCount) break;
  }

  if (spawned > 0) billEffects.trafficAmbushWaveCount++;
}

function spawnBillUltimatePattern(style) {
  const lanes = Array.from({ length: laneCount }, (_, lane) => lane);
  const startZ = MAX_VIEW_Z - 460;
  billEffects.ultimateThrowRemaining = 0.7;
  if (style === "end_task") {
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    obstacles.push({
      type: "barrier",
      lane,
      z: startZ,
      depth: 52,
      billDropTimer: 0.72,
      billDropDuration: 0.72,
      billStyle: style,
      billLabel: "END TASK",
      waveSource: true,
      waveTriggered: false
    });
    return;
  }

  if (style === "meteor_pair") {
    const meteorLane = billEffects.ultimatePatternIndex % lanes.length;
    const blockLane = (meteorLane + 1) % lanes.length;
    const dropDuration = 0.7;
    obstacles.push(
      {
        type: "bus",
        lane: meteorLane,
        z: startZ,
        depth: 130,
        billDropTimer: dropDuration,
        billDropDuration: dropDuration,
        billStyle: "meteoroid",
        waveSource: true
      },
      {
        type: "bus",
        lane: blockLane,
        z: startZ,
        depth: 130,
        billDropTimer: dropDuration,
        billDropDuration: dropDuration,
        billStyle: "firewall",
        waveSource: true
      }
    );
    return;
  }

  if (style === "keyboard") {
    const keyLane = billEffects.ultimatePatternIndex % lanes.length;
    const bitLane = (keyLane + 2) % lanes.length;
    const dropDuration = 0.8;
    obstacles.push(
      {
        type: "bus",
        lane: keyLane,
        z: startZ,
        depth: 150,
        billDropTimer: dropDuration,
        billDropDuration: dropDuration,
        billStyle: "keyboard",
        billLabel: ["CTRL", "ALT", "DEL"][billEffects.ultimatePatternIndex % 3],
        waveSource: true
      },
      {
        type: "bus",
        lane: bitLane,
        z: startZ,
        depth: 110,
        billDropTimer: dropDuration,
        billDropDuration: dropDuration,
        billStyle: "binary",
        billLabel: billEffects.ultimatePatternIndex % 2 === 0 ? "0101" : "1010",
        waveSource: true
      }
    );
    return;
  }

  let blockedLanes;
  if (style === "binary") {
    const shuffledLanes = lanes.slice();
    for (let i = shuffledLanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledLanes[i], shuffledLanes[j]] = [shuffledLanes[j], shuffledLanes[i]];
    }
    blockedLanes = shuffledLanes.slice(0, 1 + Math.floor(Math.random() * 2));
  } else {
    const safeLane = lanes[Math.floor(Math.random() * lanes.length)];
    blockedLanes = lanes.filter((lane) => lane !== safeLane);
  }

  blockedLanes.forEach((lane) => {
    const isFirewall = style === "firewall";
    const isBinary = style === "binary";
    obstacles.push({
      type: isFirewall || isBinary ? "bus" : "barrier",
      lane,
      z: startZ,
      depth: isBinary ? 110 : isFirewall ? 130 : 78,
      billDropTimer: 0.72,
      billDropDuration: 0.72,
      billStyle: style,
      billLabel: isBinary ? Math.random() < 0.5 ? "0101" : "1010" : "",
      waveSource: true
    });
  });
}

function updateJeffreyEffects(dt) {
  jeffreyEffects.expansionFlashRemaining = Math.max(0, jeffreyEffects.expansionFlashRemaining - dt);
  jeffreyEffects.redactedRemaining = Math.max(0, jeffreyEffects.redactedRemaining - dt);
  if (jeffreyEffects.redactedFolder) jeffreyEffects.redactedFolder.timer += dt;
  if (jeffreyEffects.redactedRemaining === 0) jeffreyEffects.redactedFolder = null;
  if (jeffreyEffects.cameo) {
    jeffreyEffects.cameo.timer += dt;
    if (jeffreyEffects.cameo.timer >= jeffreyEffects.cameo.duration) jeffreyEffects.cameo = null;
  }
  if (jeffreyEffects.islandRemaining > 0) {
    jeffreyEffects.islandRemaining = Math.max(0, jeffreyEffects.islandRemaining - dt);
    if (jeffreyEffects.islandRemaining === 0) jeffreyEffects.islandLane = -1;
  }
  if (jeffreyEffects.jet) {
    jeffreyEffects.jet.timer += dt;
    if (jeffreyEffects.jet.timer >= jeffreyEffects.jet.duration) jeffreyEffects.jet = null;
  }
  for (let index = jeffreyEffects.policeLunges.length - 1; index >= 0; index--) {
    const lunge = jeffreyEffects.policeLunges[index];
    lunge.timer += dt;
    if (lunge.timer >= lunge.duration) jeffreyEffects.policeLunges.splice(index, 1);
  }
  jeffreyEffects.ultBannerRemaining = Math.max(0, jeffreyEffects.ultBannerRemaining - dt);
  jeffreyEffects.ultOutroRemaining = Math.max(0, jeffreyEffects.ultOutroRemaining - dt);
}

function spawnJeffreyAttack(lanes, tag, startZ) {
  lanes.forEach((lane) => obstacles.push({
    type: "barrier",
    lane,
    z: startZ,
    depth: 28,
    color: "#facc15",
    abilityEffect: true,
    [tag]: true
  }));
}

function update(dt) {
  if (gameState === STATE.PLAYING && updateBillEffects(dt)) {
    updateHUD();
    return;
  }

  clouds.forEach((c) => {
    c.x += c.speed * dt;
    if (c.x > 1.25) c.x = -0.25;
  });

  if (gameState === STATE.MINI_EVENT) {
    if (escapeMode === "bonk") {
      escapeProgress = Math.max(0, escapeProgress - dt * 16);
      document.getElementById("escapeProgressBar").style.width = `${escapeProgress}%`;
      if (escapeProgress <= 0) triggerGameOver();
    }
    return;
  }

  if (gameState === STATE.START) {
    roadScroll += 280 * dt;
    player.runPhase += dt * 10;
    return;
  }

  if (gameState !== STATE.PLAYING) return;

  runTime += dt;
  const active = getActiveChaser();
  updateJeffreyEffects(dt);
  if (devHacks.infiniteCoins) {
    coins = 9999;
    markDevCheatUsed();
  }
  if (execOrderTimer > 0) {
    execOrderTimer = Math.max(0, execOrderTimer - dt);
    if (execOrderType === "taxed_lane" && player.lane === execOrderLane) {
      execOrderTick -= dt;
      if (execOrderTick <= 0) {
        execOrderTick = 0.9;
        if (coins > 0) {
          coins--;
          const pt = project3D(laneToWorldX(player.visualLane), 75, PLAYER_Z);
          spawnFloatingText(pt.x, pt.y - 30, "-1", "#f87171");
        }
      }
    }
  }
  if (princeControlScrambleTimer > 0) {
    princeControlScrambleTimer = Math.max(0, princeControlScrambleTimer - dt);
  }
  if (trumpSnackTaxTimer > 0) {
    trumpSnackTaxTimer = Math.max(0, trumpSnackTaxTimer - dt);
  }
  if (redCarpetTimer > 0) redCarpetTimer = Math.max(0, redCarpetTimer - dt);
  if (princeRoyalLockTimer > 0) princeRoyalLockTimer = Math.max(0, princeRoyalLockTimer - dt);
  if (princeRoyalLockTimer === 0) princeRoyalLockLane = -1;
  if (princeAlibiPinTimer > 0) {
    princeAlibiPinTimer = Math.max(0, princeAlibiPinTimer - dt);
    if (princeAlibiPinTimer === 0 && princeAlibiTetherActive) {
      player.lane = princeAlibiPinLane >= 0 ? princeAlibiPinLane : player.lane;
      princeAlibiTetherActive = false;
      princeAlibiPinLane = -1;
      screenShakeTimer = Math.max(screenShakeTimer, 0.2);
      showToast("ALIBI SWAP! Zipped back to the pinned lane!");
      SoundFX.swap();
    }
  }
  princeFlashRemaining = Math.max(0, princeFlashRemaining - dt);
  princeAfterimageRemaining = Math.max(0, princeAfterimageRemaining - dt);

  if (active && active.ultimate) {
    const chargeTime = getActiveUltimateChargeTime(active);
    if (!ultActive) {
      if (!isAbilityEffectActive()) {
        ultCharge += dt;
        if (ultCharge >= chargeTime && !waitingForVoice) startOfficerUltimateNow();
      }
    } else {
      ultTimer += dt;
      if (active.name === "Jeffrey") {
        if (jeffreyTrueUltRunning) {
          ultTimeScale = 1;
          ultStage = 3;
          jeffreyEffects.ultAttackTimer -= dt;
          if (jeffreyEffects.ultAttackTimer <= 0) {
            obstacles = obstacles.filter((obstacle) => !obstacle.jeffreyRush);
            jeffreyEffects.ultSafeLane = Math.floor(Math.random() * laneCount);
            jeffreyEffects.ultWaveIndex++;
            const attackedLanes = Array.from({ length: laneCount }, (_, lane) => lane)
              .filter((lane) => lane !== jeffreyEffects.ultSafeLane);
            spawnJeffreyAttack(attackedLanes, "jeffreyRush", MAX_VIEW_Z - 280);
            jeffreyEffects.ultAttackTimer = 4.2;
            screenShakeTimer = Math.max(screenShakeTimer, 0.16);
          }
          if (ultTimer >= 22) {
            ultActive = false;
            ultStage = 0;
            ultTimeScale = 1;
            ultCharge = 0;
            jeffreyTrueUltArmed = false;
            jeffreyTrueUltRunning = false;
            jeffreyEffects.ultSafeLane = -1;
            obstacles = obstacles.filter((obstacle) => !obstacle.jeffreyRush);
            jeffreyEffects.ultOutroRemaining = 1.8;
            score += 500;
            coins += 20;
            SoundFX.escape();
            showToast("CROSSOVER SURVIVOR! +500 Score & +20 Coins!");
          }
        } else if (ultTimer < 5) {
          ultTimeScale = 1;
          ultStage = 0;
          if (jeffreyEffects.ultLaserLanes.length === 0) {
            jeffreyEffects.ultLaserLanes = Array.from({ length: laneCount }, (_, lane) => lane)
              .sort(() => Math.random() - 0.5)
              .slice(0, 3);
          }
          jeffreyEffects.ultLaserTimer -= dt;
          if (jeffreyEffects.ultLaserTimer <= 0) {
            spawnJeffreyAttack(jeffreyEffects.ultLaserLanes, "jeffreyLaser", MAX_VIEW_Z - 440);
            jeffreyEffects.ultLaserTimer = 1.7;
          }
        } else if (ultTimer < 17) {
          ultTimeScale = 1;
          ultStage = 1;
          const relayIndex = Math.min(3, Math.floor((ultTimer - 5) / 3));
          if (relayIndex !== jeffreyEffects.ultRelayIndex) {
            jeffreyEffects.ultRelayIndex = relayIndex;
            const relayName = ["Hawking", "Trump", "Bill Gates", "Prince Andrew"][relayIndex];
            const relayTargetLane = Math.floor(Math.random() * laneCount);
            startJeffreyCameoAttack(relayName, chooseJeffreyCameoLane(), relayTargetLane, 3);
            showToast(`${relayName.toUpperCase()} ROLL-CALL ATTACK!`);
          }
          jeffreyEffects.ultAttackTimer -= dt;
          if (jeffreyEffects.ultAttackTimer <= 0) {
            const attackLane = jeffreyEffects.cameo
              ? jeffreyEffects.cameo.targetLane
              : Math.floor(Math.random() * laneCount);
            spawnJeffreyAttack([attackLane], "jeffreyRelayAttack", MAX_VIEW_Z - 420);
            jeffreyEffects.ultAttackTimer = 1.15;
          }
        } else if (ultTimer < 20) {
          ultTimeScale = 1;
          if (ultStage < 2) {
            ultStage = 2;
            jeffreyEffects.ultBannerRemaining = 3;
            showToast("TRUE ULT UNLOCKING...");
          }
        } else {
          ultActive = false;
          ultStage = 0;
          ultCharge = 0;
          jeffreyTrueUltArmed = true;
          jeffreyTrueUltRunning = false;
          jeffreyEffects.ultSafeLane = -1;
          obstacles = obstacles.filter((obstacle) => !obstacle.jeffreyLaser && !obstacle.jeffreyRelayAttack);
          SoundFX.escape();
          showToast("TRUE ULT UNLOCKED! Charge for 120s.");
        }
      } else if (active.name === "Bill Gates") {
        const ultimateDuration = active.ultimate.duration || 24;
        ultTimeScale = 1.0;
        ultBlastLane = -1;
        billEffects.ultimateIntroRemaining = Math.max(0, billEffects.ultimateIntroRemaining - dt);
        billEffects.ultimateThrowRemaining = Math.max(0, billEffects.ultimateThrowRemaining - dt);

        if (ultTimer < 8) {
          ultStage = 0;
          billEffects.ultimateSpawnTimer -= dt;
          if (billEffects.ultimateSpawnTimer <= 0) {
            const style = billEffects.ultimatePatternIndex % 2 === 0 ? "error_dialog" : "firewall";
            spawnBillUltimatePattern(style);
            billEffects.ultimatePatternIndex++;
            billEffects.ultimateSpawnTimer = 1.35;
          }
        } else if (ultTimer < 15) {
          if (ultStage < 1) {
            ultStage = 1;
            billEffects.ultimateSpawnTimer = 0.7;
            showToast("2/4: INPUT LAG! 0.7-second response delay! Meteor + firewall incoming!");
          }
          billEffects.ultimateSpawnTimer -= dt;
          if (billEffects.ultimateSpawnTimer <= 0) {
            spawnBillUltimatePattern("meteor_pair");
            billEffects.ultimatePatternIndex++;
            billEffects.ultimateSpawnTimer = 1.55;
          }
        } else if (ultTimer < 18.5) {
          if (ultStage < 2) {
            ultStage = 2;
            billEffects.ultimateSpawnTimer = 0.7;
            screenShakeTimer = Math.max(screenShakeTimer, 0.45);
            showToast("3/4: THE WATCHER IS HERE! BINARY BARRAGE!");
          }
          billEffects.ultimateSpawnTimer -= dt;
          if (billEffects.ultimateSpawnTimer <= 0) {
            spawnBillUltimatePattern("binary");
            billEffects.ultimatePatternIndex++;
            billEffects.ultimateSpawnTimer = 1.5;
          }
        } else if (ultTimer < 20) {
          ultStage = 2;
        } else if (ultTimer < ultimateDuration) {
          if (ultStage < 3) {
            ultStage = 3;
            showToast("4/4: KEYBOARD SLAM! Dodge CTRL, ALT, and DEL!");
          }
          if (!billEffects.ultimateKeyboardPhaseStarted) {
            billEffects.ultimateKeyboardPhaseStarted = true;
            billEffects.ultimateSpawnTimer = 1;
            screenShakeTimer = Math.max(screenShakeTimer, 0.45);
          }
          billEffects.ultimateSpawnTimer -= dt;
          if (billEffects.ultimateSpawnTimer <= 0) {
            spawnBillUltimatePattern("keyboard");
            billEffects.ultimatePatternIndex++;
            billEffects.ultimateSpawnTimer = 1.8;
          }
        } else {
          ultActive = false;
          ultStage = 0;
          ultTimeScale = 1.0;
          obstacles = obstacles.filter((obstacle) => !obstacle.billStyle);
          billEffects.ultimateSpawnTimer = 0;
          billEffects.ultimateKeyboardPhaseStarted = false;
          billEffects.ultimateThrowRemaining = 0;
          billEffects.ultimateShockwaveRemaining = 0;
          billEffects.ultimateShockwaveLane = -1;
          score += 500;
          SoundFX.escape();
          showToast("Windows 95 rebooted! +500 Score!");
        }
      } else if (active.name === "Trump") {
        // Clear all upcoming cars & obstacles during ALL 3 stages
        obstacles = [];

        if (ultTimer < 16.0) {
          // Stage 1 (Longer): Single Trump rapidly switching lanes with Golden Tariff Vacuum
          ultStage = 0;
          ultTimeScale = 1.15;
          ultBlastLane = -1;
          ultDashTimer -= dt;
          if (ultDashTimer <= 0) {
            ultDashTimer = 0.68;
            // Tax player with the same Tariff Vacuum rules if caught in Trump's lane
            if (player.lane === ultDashLane) {
              const taxAmt = Math.random() < 0.5 ? 10 : 15;
              buildAbilityContext().taxPlayerIfInLane([ultDashLane], taxAmt);
              if (gameState !== STATE.PLAYING) return;
            }
            const choices = Array.from({ length: laneCount }, (_, lane) => lane).filter((l) => l !== ultDashLane);
            // Bias toward player's lane for skill-based dodging
            ultDashLane = (player.lane !== ultDashLane && Math.random() < 0.72)
              ? player.lane
              : choices[Math.floor(Math.random() * choices.length)];
            guard.lane = ultDashLane;
            ultTariffLane = ultDashLane;
            SoundFX.lane();
          }
          guard.visualLane += (ultDashLane - guard.visualLane) * Math.min(1, dt * 15);
        } else if (ultTimer < 18.0) {
          if (ultStage < 1) {
            ultStage = 1;
            ultShipZ = 2200;
            ultShipMarkers = [];
            ultTargetHistory = [];
            ultLastTargetLane = -1;
            showToast("Lanes cleared! HORMUZ BLOCKADE incoming!");
          }
          ultTimeScale = 1.0;
          ultTariffLane = -1;
        } else if (ultTimer < 42.0) {
          if (ultStage < 2) {
            ultStage = 2;
            screenShakeTimer = 0.55;
            SoundFX.turbo();
            showToast("2/3: 3 SHIPS ONLY! Dodge the Blue Markers!");
          }
          ultTimeScale = 1.0;

          // Move 3 ships toward player from forward & stop at formation point (z = 1150)
          if (ultShipZ > 1150) {
            ultShipZ = Math.max(1150, ultShipZ - 480 * dt);
          } else {
            // Stage 2 (18.0–30.0s): Ships only | Stage 3 (30.0–42.0s): Ships + Helicopters
            if (ultTimer >= 30.0 && ultStage < 3) {
              ultStage = 3;
              showToast("3/3: HELICOPTERS JOINING! Dodge Blue & Red!");
            }

            // Share lane history between ships and helicopters to avoid repeated targeting.
            ultShipFireTimer -= dt;
            if (ultShipFireTimer <= 0) {
              ultShipFireTimer = 1.1;
              const targetLane = chooseUltimateTargetLane();
              ultShipMarkers.push({
                kind: "ship",
                lane: targetLane,
                z: PLAYER_Z,
                fromLane: ultShipTurn % 3,
                fromZ: ultShipZ,
                color: "#38bdf8",
                timer: 0,
                dur: 0.78
              });
              ultShipTurn++;
              SoundFX.turbo();
            }

            // Helicopters join Stage 3 (ultTimer >= 30.0) and share ship target history.
            if (ultTimer >= 30.0) {
              ultHeliFireTimer -= dt;
              if (ultHeliFireTimer <= 0) {
                ultHeliFireTimer = 1.3;
                const targetLane = chooseUltimateTargetLane();
                const side = ultHeliTurn % 2 === 0 ? -1 : 1;
                ultShipMarkers.push({
                  kind: "heli",
                  lane: targetLane,
                  z: PLAYER_Z,
                  fromSide: side,
                  color: "#ef4444",
                  timer: 0,
                  dur: 0.72
                });
                ultHeliTurn++;
                SoundFX.swap();
              }
            }
          }

          // Update active markers & check pinpoint impact
          for (let i = ultShipMarkers.length - 1; i >= 0; i--) {
            const m = ultShipMarkers[i];
            m.timer += dt;
            if (m.timer >= m.dur) {
              const hitPt = project3D(laneToWorldX(m.lane), 20, m.z);
              spawnParticles(hitPt.x, hitPt.y, m.color, 18);
              screenShakeTimer = 0.25;
              if (!devHacks.godMode && Math.abs(player.visualLane - m.lane) < 0.42 && player.invulnTimer <= 0 && boostTimer <= 0) {
                ultActive = false;
                ultShipMarkers = [];
                const caughtReason = m.kind === "ship"
                  ? `You stayed in lane ${m.lane + 1} after the ship's blue target marker. A ship-launched missile caught you at ${Math.floor(distance)}m.`
                  : `You stayed in lane ${m.lane + 1} after the helicopter's red target marker. A helicopter-launched missile caught you at ${Math.floor(distance)}m.`;
                triggerGameOver(caughtReason);
                return;
              }
              ultShipMarkers.splice(i, 1);
            }
          }
        } else {
          ultActive = false; ultStage = 0; ultTimeScale = 1.0; ultBlastLane = -1; ultBlastIndex = -1;
          ultShipMarkers = [];
          score += 500; coins += 20; SoundFX.escape();
          showToast("TRADE DEAL SIGNED! +500 Score & +20 Coins!");
        }
      } else if (active.name === "Prince Andrew") {
        if (ultTimer < 8.0) {
          ultStage = 0;
          ultTimeScale = 1.08;
          if (ultBlastIndex !== Math.floor(ultTimer / 3.4)) {
            ultBlastIndex = Math.floor(ultTimer / 3.4);
            buildAbilityContext().spawnPrinceMotorcade();
          }
        } else if (ultTimer < 16.0) {
          if (ultStage < 1) {
            ultStage = 1;
            princeRoyalLockLane = player.lane;
            princeRoyalLockTimer = 2.5;
            princeAlibiPinLane = player.lane;
            princeAlibiPinTimer = 2.5;
            princeAlibiTetherActive = true;
            showToast("Pizza Express Express! Footmen and pizza boxes!");
          }
          ultTimeScale = 1.12;
          if (Math.floor(ultTimer * 2) !== ultBlastIndex) {
            ultBlastIndex = Math.floor(ultTimer * 2);
            const lane = Math.floor(Math.random() * laneCount);
            obstacles.push({ type: "barrier", lane, z: MAX_VIEW_Z - 260, depth: 42, color: "#f97316", princePizzaBox: true });
            obstacles.push(
              { type: "barrier", lane: 0, z: MAX_VIEW_Z - 520, depth: 35, color: "#64748b", princeFootman: true, princeDirection: 1 },
              { type: "barrier", lane: 2, z: MAX_VIEW_Z - 700, depth: 35, color: "#64748b", princeFootman: true, princeDirection: -1 }
            );
          }
        } else if (ultTimer < 24.0) {
          ultStage = 2;
          ultTimeScale = 1.15;
          princeFlashRemaining = (Math.floor(ultTimer * 2) % 2 === 0) ? 0.12 : 0;
          princeAfterimageRemaining = 1.5;
          if (Math.floor(ultTimer * 1.2) !== ultBlastIndex) {
            ultBlastIndex = Math.floor(ultTimer * 1.2);
            const lane = Math.floor(Math.random() * laneCount);
            obstacles.push({
              type: "car",
              lane,
              z: MAX_VIEW_Z - 160,
              depth: 170,
              color: "#94a3b8",
              princeHelicopter: true
            });
          }
        } else {
          ultActive = false;
          ultStage = 0;
          ultTimeScale = 1.0;
          princeRoyalLockLane = -1;
          princeRoyalLockTimer = 0;
          princeFlashRemaining = 0;
          princeAfterimageRemaining = 0;
          obstacles = obstacles.filter((obstacle) => !obstacle.princeMotorcade && !obstacle.princePizzaBox && !obstacle.princeFootman && !obstacle.princeHelicopter);
          score += 500;
          coins += 20;
          SoundFX.escape();
          showToast("Royal Escort ended! +500 Score & +20 Coins!");
        }
      } else {
        if (ultTimer < 4.0) {
          ultStage = 0; ultTimeScale = 1.18; ultBlastLane = -1;
        } else if (ultTimer < 6.5) {
          if (ultStage < 1) { ultStage = 1; showToast("Event Horizon fading... Time Dilation in 2.5s!"); }
          ultTimeScale = 1.0; ultBlastLane = -1;
        } else if (ultTimer < 11.5) {
          if (ultStage < 2) { ultStage = 2; SoundFX.turbo(); showToast("2/3: TIME DILATION! Watch the speed!"); }
          ultTimeScale = (Math.floor((ultTimer - 6.5) * 0.95) % 2 === 0) ? 0.55 : 1.65;
          ultBlastLane = -1;
        } else if (ultTimer < 14.0) {
          if (ultStage < 3) { ultStage = 3; screenShakeTimer = 0.5; showToast("Watch out! Rocket Barrage in 2.5s!"); }
          ultTimeScale = 1.0; ultBlastLane = -1;
        } else if (ultTimer < 14.0 + ultBlastTotal * 1.4) {
          ultStage = 4; ultTimeScale = 1.0;
          const shotIdx = Math.floor((ultTimer - 14.0) / 1.4);
          ultBlastProgress = ((ultTimer - 14.0) % 1.4) / 1.4;
          if (shotIdx !== ultBlastIndex) {
            ultBlastIndex = shotIdx;
            ultBlastLane = player.lane;
            ultBlastDir = shotIdx % 2 === 0 ? "behind" : "front";
            SoundFX.turbo();
          }
          if (ultBlastProgress > 0.65 && ultBlastProgress < 0.92) {
            const moveProgress = (ultBlastProgress - 0.65) / 0.35;
            const rocketZ = ultBlastDir === "front"
              ? MAX_VIEW_Z * 0.85 * (1 - moveProgress)
              : -20 + moveProgress * MAX_VIEW_Z * 0.75;
            for (let i = obstacles.length - 1; i >= 0; i--) {
              const obstacle = obstacles[i];
              const rocketCrossesObstacle = rocketZ + 110 >= obstacle.z
                && rocketZ - 110 <= obstacle.z + obstacle.depth;
              if (obstacle.lane === ultBlastLane && rocketCrossesObstacle) {
                shatterHawkingObstacle(obstacle);
                obstacles.splice(i, 1);
              }
            }
          }
          if (!devHacks.godMode && ultBlastProgress > 0.65 && ultBlastProgress < 0.92 && Math.abs(player.visualLane - ultBlastLane) < 0.42 && player.invulnTimer <= 0 && boostTimer <= 0) {
            ultActive = false; ultBlastLane = -1; triggerGameOver(); return;
          }
        } else {
          ultActive = false; ultStage = 0; ultTimeScale = 1.0; ultBlastLane = -1; ultBlastIndex = -1;
          score += 500; SoundFX.escape();
          showToast("Survived Final Phase! +500 Bonus!");
        }
      }
    }
  } else {
    ultTimeScale = 1.0;
    ultBlastLane = -1;
  }

  const onRedCarpet = redCarpetTimer > 0 && Math.abs(player.visualLane - redCarpetLane) < 0.48;
  if (onRedCarpet) {
    paparazziExposure += dt;
    if (paparazziExposure >= 0.18 && paparazziBurstTimer <= 0) {
      paparazziBurstTimer = 2.4;
      showToast("📸 FLASHED BY THE PAPARAZZI!");
    }
  } else {
    paparazziExposure = Math.max(0, paparazziExposure - dt * 0.6);
  }
  if (paparazziBurstTimer > 0) {
    paparazziBurstTimer = Math.max(0, paparazziBurstTimer - dt);
    paparazziFlashCooldown -= dt;
    if (paparazziFlashCooldown <= 0) {
      paparazziFlashAlpha = 0.85 + Math.random() * 0.15;
      paparazziFlashCooldown = 0.05 + Math.random() * 0.06;
      SoundFX.swap();
    }
  }
  if (paparazziFlashAlpha > 0) {
    paparazziFlashAlpha = Math.max(0, paparazziFlashAlpha - dt * 6.5);
  }

  const isBoss = active && (active.name === "Hawking" || active.name === "Trump" || active.name === "Prince Andrew");
  const expSpeedFactor = isBoss ? Math.min(2.2, Math.pow(1.06, runTime / 6)) : 1.0;
  const execSpeedMult = execOrderTimer > 0 ? (execOrderType === "speed_boost" ? 1.45 : execOrderType === "slow_down" ? 0.62 : 1.0) : 1.0;
  const carpetMult = onRedCarpet ? 1.15 : 1.0;
  const scoreMult = (boostTimer > 0 ? 1.8 : 1.0) * (ultActive && active.name === "Trump" && ultStage === 2 ? 2.0 : 1.0);
  const billCorruptionActive = active && active.name === "Bill Gates" && billEffects.corruptionRemaining > 0;
  speed = Math.min(billCorruptionActive ? 480 : maxSpeed, 480 + runTime * 4.5);
  const rawEffectiveSpeed = (boostTimer > 0 ? speed * 1.4 : speed) * ultTimeScale * carpetMult * expSpeedFactor * execSpeedMult;
  const effectiveSpeed = billCorruptionActive ? Math.min(480, rawEffectiveSpeed) : rawEffectiveSpeed;

  roadScroll += effectiveSpeed * dt;
  distance += (effectiveSpeed / 100) * dt * 2.2;
  score += (effectiveSpeed / 18) * dt * scoreMult;

  if (screenShakeTimer > 0) screenShakeTimer = Math.max(0, screenShakeTimer - dt);
  if (magnetTimer > 0) magnetTimer = Math.max(0, magnetTimer - dt);
  if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

  updateGuardAI(dt);

  if (runTime > 8 && runTime - lastSlowdownCue > 16 && stumbleTimer > 0) {
    lastSlowdownCue = runTime;
    VoiceFX.play("slowdown");
  }

  player.visualLane += (player.lane - player.visualLane) * Math.min(1, dt * 14);
  player.runPhase += dt * (12 + (effectiveSpeed - 480) * 0.008);

  if (player.isJumping) {
    player.y += player.vy * dt;
    player.vy -= 1520 * dt;
    if (player.y <= 0) { player.y = 0; player.vy = 0; player.isJumping = false; }
  }
  if (player.isSliding) {
    player.slideTimer -= dt;
    if (player.slideTimer <= 0) player.isSliding = false;
  }

  props.forEach((p) => {
    p.z -= effectiveSpeed * dt;
    if (p.z < -80) p.z += MAX_VIEW_Z;
  });

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    const isTrumpUltAll = active && active.name === "Trump" && ultActive;
    const isBillUlt = active && active.name === "Bill Gates" && ultActive;
    const isPrinceUlt = active && active.name === "Prince Andrew" && ultActive;
    const isJeffreyUlt = active && active.name === "Jeffrey" && ultActive;
    const isBillCorruption = active && active.name === "Bill Gates" && billEffects.corruptionRemaining > 0;
    if (!isTrumpUltAll && !isBillUlt && !isPrinceUlt && !isJeffreyUlt && !isBillCorruption) spawnObstaclePattern();
    spawnTimer = easyModeActive
      ? 0.9
      : isBoss
        ? Math.max(0.32, 1.6 * Math.pow(0.95, runTime / 5))
        : Math.max(0.85, 1.65 - runTime * 0.01);
  }
  coinSpawnTimer -= dt;
  if (coinSpawnTimer <= 0) {
    spawnCoinLine();
    coinSpawnTimer = 2.0 + Math.random() * 1.1;
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    if (o.princeFootman) {
      if (o.princeDirection === undefined) o.princeDirection = Math.random() < 0.5 ? -1 : 1;
      o.lane += o.princeDirection * dt * 0.8;
      if (o.lane <= 0) { o.lane = 0; o.princeDirection = 1; }
      if (o.lane >= laneCount - 1) { o.lane = laneCount - 1; o.princeDirection = -1; }
    }
    if (o.billMeteorImpactTimer > 0) {
      o.billMeteorImpactTimer = Math.max(0, o.billMeteorImpactTimer - dt);
    }
    let meteorJustLanded = false;
    if (o.billDropTimer > 0) {
      o.billDropTimer = Math.max(0, o.billDropTimer - dt);
      if (o.billDropTimer === 0) {
        const isMeteoroid = o.billStyle === "meteoroid";
        meteorJustLanded = isMeteoroid;
        const landing = project3D(
          laneToWorldX(o.lane),
          isMeteoroid ? 0 : 24,
          o.z + (isMeteoroid ? 0 : o.depth * 0.5)
        );
        if (isMeteoroid) o.billMeteorImpactTimer = 0.55;
        const landingColor = o.billStyle === "keyboard"
          ? "#38bdf8"
          : o.billStyle === "binary"
            ? "#4ade80"
            : o.billStyle === "meteoroid"
              ? "#fb7185"
              : o.billStyle === "firewall"
                ? "#fb7185"
                : o.billStyle === "error_dialog"
                  ? "#1d4ed8"
                  : "#38bdf8";
        spawnParticles(landing.x, landing.y, landingColor, 10);
        screenShakeTimer = Math.max(screenShakeTimer, 0.12);
      }
    }
    let movementDt = meteorJustLanded ? 0 : dt;
    if (o.princeMotorcadeDelay > 0) {
      const delayElapsed = Math.min(dt, o.princeMotorcadeDelay);
      o.princeMotorcadeDelay -= delayElapsed;
      movementDt -= delayElapsed;
    }
    const moveMult = (o.type === "bus" || o.type === "fake_bus" || o.type === "car") ? 1.2 : 1.0;
    const ambushMult = o.billTrafficAmbush ? 1.25 : 1;
    let motorcadeSpeed = moveMult;
    if (o.princeMotorcade && movementDt > 0) {
      const launchStart = o.princeMotorcadeElapsed || 0;
      const launchEnd = launchStart + movementDt;
      o.princeMotorcadeElapsed = launchEnd;
      const launchProgress = Math.min(1, (launchStart + launchEnd) / (2 * 0.65));
      motorcadeSpeed = moveMult + 2.8 * launchProgress;
    }
    o.z -= effectiveSpeed * movementDt * motorcadeSpeed * ambushMult;
    if (o.glitchTimer > 0) o.glitchTimer = Math.max(0, o.glitchTimer - dt);
    if (active.name === "Bill Gates" && ultActive && o.billStyle === "end_task" && !o.waveTriggered && o.z < PLAYER_Z + 360) {
      o.waveTriggered = true;
      billEffects.ultimateShockwaveRemaining = 0.72;
      billEffects.ultimateShockwaveLane = o.lane;
      const impact = project3D(laneToWorldX(o.lane), 20, PLAYER_Z + 90);
      spawnParticles(impact.x, impact.y, "#fb7185", 14);
      screenShakeTimer = Math.max(screenShakeTimer, 0.22);
      showToast("TASK MANAGER IMPACT! Dodge the shockwave!");
    }

    const withinPlayerZone = o.z < PLAYER_Z + 42 && o.z + o.depth > PLAYER_Z - 32;
    const laneRange = o.type === "black_hole" ? 0.92 : 0.44;
    if (withinPlayerZone && Math.abs(player.visualLane - o.lane) < laneRange) {
      if (ultActive && active && active.name === "Hawking") {
        shatterHawkingObstacle(o);
        obstacles.splice(i, 1);
        continue;
      }

      if (!devHacks.godMode && player.invulnTimer <= 0 && boostTimer <= 0) {
        if (o.type === "fake_bus") {
          const pt = project3D(laneToWorldX(o.lane), 70, o.z);
          spawnParticles(pt.x, pt.y, "#38bdf8", 16);
          SoundFX.coin();
          obstacles.splice(i, 1);
          continue;
        }
        let hit = false;
        if (o.type === "bus") hit = player.y < 145;
        else if (o.type === "car") hit = player.y < 60;
        else if (o.type === "barrier") hit = player.y < 42;
        else if (o.type === "gantry") hit = !player.isSliding && player.y < 120;
        else if (o.type === "black_hole") hit = true;
        if (hit) { stumbleTimer = 2.5; triggerCaughtOrMiniEvent(); return; }
      }
    }
    if (o.z + o.depth < -160) obstacles.splice(i, 1);
  }

  for (let i = coinItems.length - 1; i >= 0; i--) {
    const c = coinItems[i];
    c.z -= effectiveSpeed * dt;
    if (c.glitchTimer > 0) c.glitchTimer = Math.max(0, c.glitchTimer - dt);
    if (magnetTimer > 0 && c.z < PLAYER_Z + 420 && c.z > PLAYER_Z - 60) {
      c.lane += (player.visualLane - c.lane) * Math.min(1, dt * 11);
    }

    const insideObstacle = obstacles.some((o) => {
      return Math.abs(o.lane - c.lane) < 0.55 && c.z > o.z - 25 && c.z < o.z + o.depth + 25;
    });
    if (insideObstacle && magnetTimer <= 0) {
      coinItems.splice(i, 1);
      continue;
    }

    if (!c.collected && Math.abs(c.z - PLAYER_Z) < 65 && Math.abs(player.visualLane - c.lane) < 0.58) {
      const pt = project3D(laneToWorldX(c.lane), c.y, c.z);
      c.collected = true;
      if (c.snackType) {
        const loss = Math.min(coins, TRUMP_SNACK_TAX_COIN_LOSS);
        coins -= loss;
        SoundFX.systemError();
        spawnParticles(pt.x, pt.y, "#f97316", 8);
        if (loss > 0) {
          spawnFloatingText(pt.x, pt.y - 30, `-${loss} Coins`, "#fb7185");
          showToast(`${c.snackType.toUpperCase()} TAX! -${loss} COINS`);
        } else {
          showToast("SNACK TAX! No coins left to take.");
        }
      } else {
        coins++;
        score += 25;
        SoundFX.coin();
        spawnParticles(pt.x, pt.y, "#facc15", 7);
      }
    }
    if (c.collected || c.z < -80) coinItems.splice(i, 1);
  }

  for (let i = powerups.length - 1; i >= 0; i--) {
    const pw = powerups[i];
    pw.z -= effectiveSpeed * dt;
    if (Math.abs(pw.z - PLAYER_Z) < 68 && Math.abs(player.visualLane - pw.lane) < 0.58) {
      SoundFX.powerup();
      if (pw.type === "magnet") magnetTimer = 8.0;
      if (pw.type === "boost") boostTimer = 5.0;
      const pt = project3D(laneToWorldX(pw.lane), 55, pw.z);
      spawnParticles(pt.x, pt.y, pw.type === "magnet" ? "#f472b6" : "#22d3ee", 12);
      powerups.splice(i, 1);
      continue;
    }
    if (pw.z < -80) powerups.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 420 * dt; pt.life -= dt;
    if (pt.shape === "shard") pt.rotation += pt.spin * dt;
    if (pt.life <= 0) particles.splice(i, 1);
  }

  for (let i = vacuumCoins.length - 1; i >= 0; i--) {
    vacuumCoins[i].t += dt;
    if (vacuumCoins[i].t >= vacuumCoins[i].dur) vacuumCoins.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 52 * dt;
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  updateHUD();
}
