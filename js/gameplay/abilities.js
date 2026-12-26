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
  const idx = Math.floor(Math.random() * active.abilities.length);
  nextAbility = active.abilities[idx];
  const isBoss = active.name === "Hawking" || active.name === "Trump";
  const cdScale = isBoss ? Math.max(0.32, Math.pow(0.96, runTime / 8)) : 1.0;
  const minC = (nextAbility.cooldownMin || 10) * cdScale;
  const maxC = (nextAbility.cooldownMax || 15) * cdScale;
  abilityCooldown = minC + Math.random() * Math.max(1, maxC - minC);
}

function buildAbilityContext() {
  return {
    playerLane: player.lane,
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
        color: h.color || "#9333ea"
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
          color: sharedColor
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
        depth: 28
      });
      showToast("📸 PAPARAZZI CARPET in Lane " + (laneIdx + 1) + "! Watch the flashes!");
    }
  };
}
