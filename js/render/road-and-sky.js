"use strict";

/*********************************************************************
 * 12. 3D-EXTRUDED HIGHWAY RENDERER
 *********************************************************************/
function drawSkyAndRoad() {
  const active = getActiveChaser();
  const isTrumpUlt = ultActive && active && active.name === "Trump";
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  if (isTrumpUlt) {
    sky.addColorStop(0, "#1e1b4b");
    sky.addColorStop(0.55, "#c2410c");
    sky.addColorStop(1, "#facc15");
  } else if (ultActive) {
    sky.addColorStop(0, "#020617");
    sky.addColorStop(0.58, "#3b0764");
    sky.addColorStop(1, "#581c87");
  } else {
    sky.addColorStop(0, "#0284c7");
    sky.addColorStop(0.58, "#38bdf8");
    sky.addColorStop(1, "#e0f2fe");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY + 2);

  if (ultActive) {
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 28; i++) {
      const sx = (i * 97 + runTime * 25) % width;
      const sy = (i * 43) % horizonY;
      ctx.fillRect(sx, sy, 2, 2);
    }
  } else {
    const sunX = width * 0.78;
    const sunY = horizonY * 0.36;
    const sun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 96);
    sun.addColorStop(0, "rgba(254,249,195,0.95)");
    sun.addColorStop(0.45, "rgba(253,224,71,0.38)");
    sun.addColorStop(1, "rgba(253,224,71,0)");
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 96, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    clouds.forEach((c) => {
      const cx = c.x * width;
      const cy = c.y * height;
      const r = 24 * c.scale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy + r * 0.14, r * 0.75, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.9, cy + r * 0.18, r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const grass = ctx.createLinearGradient(0, horizonY, 0, height);
  grass.addColorStop(0, "#15803d");
  grass.addColorStop(0.4, "#16a34a");
  grass.addColorStop(1, "#14532d");
  ctx.fillStyle = grass;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  const fL = project3D(-ROAD_HALF_WIDTH, 0, -100);
  const fR = project3D(ROAD_HALF_WIDTH, 0, -100);
  const bL = project3D(-ROAD_HALF_WIDTH, 0, MAX_VIEW_Z);
  const bR = project3D(ROAD_HALF_WIDTH, 0, MAX_VIEW_Z);

  ctx.fillStyle = (isTrumpUlt && ultStage >= 2) ? "#0369a1" : "#334155";
  ctx.beginPath();
  ctx.moveTo(bL.x, bL.y);
  ctx.lineTo(bR.x, bR.y);
  ctx.lineTo(fR.x, fR.y);
  ctx.lineTo(fL.x, fL.y);
  ctx.closePath();
  ctx.fill();

  const drawLaneHighlight = (laneIdx, color) => {
    const lx = (laneIdx - 1) * LANE_WIDTH;
    const l1 = project3D(lx - LANE_WIDTH * 0.48, 0, -40);
    const r1 = project3D(lx + LANE_WIDTH * 0.48, 0, -40);
    const l2 = project3D(lx - LANE_WIDTH * 0.48, 0, MAX_VIEW_Z);
    const r2 = project3D(lx + LANE_WIDTH * 0.48, 0, MAX_VIEW_Z);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(l2.x, l2.y);
    ctx.lineTo(r2.x, r2.y);
    ctx.lineTo(r1.x, r1.y);
    ctx.lineTo(l1.x, l1.y);
    ctx.closePath();
    ctx.fill();
  };

  if (redCarpetTimer > 0 && redCarpetLane >= 0) {
    drawLaneHighlight(redCarpetLane, `rgba(220, 38, 38, ${0.34 + Math.sin(runTime * 10) * 0.08})`);
    const lx = (redCarpetLane - 1) * LANE_WIDTH;
    for (let z = MAX_VIEW_Z - (roadScroll % 180); z > -60; z -= 180) {
      const pL = project3D(lx - LANE_WIDTH * 0.42, 0, z);
      const pR = project3D(lx + LANE_WIDTH * 0.42, 0, z);
      ctx.strokeStyle = "rgba(253, 224, 71, 0.72)";
      ctx.lineWidth = Math.max(2, 4 * pL.scale);
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
    }
  }
  if (castState.type === "tariff_cast") {
    const tLanes = Array.isArray(castState.targetLane) ? castState.targetLane : [castState.targetLane];
    tLanes.forEach((tl) => {
      drawLaneHighlight(tl, `rgba(250, 204, 21, ${0.24 + Math.abs(Math.sin(runTime * 14)) * 0.2})`);
    });
  }
  if (isTrumpUlt && ultStage === 0 && ultTariffLane >= 0) drawLaneHighlight(ultTariffLane, `rgba(239, 68, 68, ${0.24 + Math.abs(Math.sin(runTime * 16)) * 0.2})`);
  if (isTrumpUlt && ultStage >= 2) {
    // 1. Draw the 3 clean Naval Destroyer Ships holding at ultShipZ
    [0, 1, 2].forEach((shipLane) => {
      const sx = (shipLane - 1) * LANE_WIDTH;
      const bob = Math.sin(runTime * 4 + shipLane * 1.4) * 3;
      const sP = project3D(sx, 8 + bob, ultShipZ);
      const ss = Math.max(0.32, Math.min(1.18, sP.scale * 1.12));
      ctx.save();
      ctx.translate(sP.x, sP.y);

      // Water foam wake
      ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, 6 * ss, 68 * ss, 13 * ss, 0, 0, Math.PI * 2);
      ctx.fill();

      // Lower dark waterline hull
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(-54 * ss, -6 * ss);
      ctx.lineTo(54 * ss, -6 * ss);
      ctx.lineTo(44 * ss, 6 * ss);
      ctx.lineTo(-44 * ss, 6 * ss);
      ctx.closePath();
      ctx.fill();

      // Main armored grey hull with gold trim
      const hullGrad = ctx.createLinearGradient(0, -34 * ss, 0, -4 * ss);
      hullGrad.addColorStop(0, "#64748b");
      hullGrad.addColorStop(1, "#334155");
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = Math.max(1.2, 2 * ss);
      ctx.beginPath();
      ctx.moveTo(-56 * ss, -26 * ss);
      ctx.lineTo(56 * ss, -26 * ss);
      ctx.lineTo(52 * ss, -5 * ss);
      ctx.lineTo(-52 * ss, -5 * ss);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Forward deck gun turret (blue rocket launcher accent)
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(-18 * ss, -34 * ss, 36 * ss, 10 * ss, 3 * ss);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-10 * ss, -38 * ss, 6 * ss, 6 * ss);
      ctx.fillRect(4 * ss, -38 * ss, 6 * ss, 6 * ss);

      // White bridge superstructure + dark tinted windows
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = Math.max(1, 1.5 * ss);
      ctx.beginPath();
      ctx.roundRect(-30 * ss, -56 * ss, 60 * ss, 24 * ss, 4 * ss);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-24 * ss, -51 * ss, 48 * ss, 8 * ss);

      // Radar mast & smokestack
      ctx.fillStyle = "#475569";
      ctx.fillRect(-14 * ss, -68 * ss, 10 * ss, 13 * ss);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = Math.max(1.2, 2 * ss);
      ctx.beginPath();
      ctx.moveTo(10 * ss, -56 * ss);
      ctx.lineTo(10 * ss, -78 * ss);
      ctx.moveTo(0, -72 * ss);
      ctx.lineTo(20 * ss, -72 * ss);
      ctx.stroke();

      ctx.restore();
    });

    // 2. Draw 2 Flanking Attack Helicopters ONLY in Stage 3 (ultTimer >= 30.0)
    if (ultTimer >= 30.0) {
      [-1, 1].forEach((side) => {
        const hx = side === -1 ? width * 0.14 : width * 0.86;
        const hy = height * 0.30 + Math.sin(runTime * 4.5 + side) * 12;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(side === -1 ? 1 : -1, 1);

        // Landing skids
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-22, 18); ctx.lineTo(24, 18);
        ctx.moveTo(-12, 10); ctx.lineTo(-12, 18);
        ctx.moveTo(12, 10); ctx.lineTo(12, 18);
        ctx.stroke();

        // Tail boom & vertical stabilizer
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.moveTo(-16, -4);
        ctx.lineTo(-68, -2);
        ctx.lineTo(-68, 4);
        ctx.lineTo(-16, 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(-64, -2);
        ctx.lineTo(-74, -18);
        ctx.lineTo(-60, -18);
        ctx.lineTo(-56, -2);
        ctx.closePath();
        ctx.fill();

        // Spinning tail rotor
        const tBlade = 10 * Math.abs(Math.sin(runTime * 40)) + 4;
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-70, -10 - tBlade);
        ctx.lineTo(-70, -10 + tBlade);
        ctx.stroke();

        // Sleek fuselage body
        const bodyGrad = ctx.createLinearGradient(0, -14, 0, 12);
        bodyGrad.addColorStop(0, "#475569");
        bodyGrad.addColorStop(1, "#0f172a");
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(2, 0, 32, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tinted armored cockpit glass
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.ellipse(18, -2, 13, 8, 0.15, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.fill();

        // Side missile pod
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-6, 4, 20, 7);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(14, 5, 5, 5);

        // Rotor mast & spinning main rotor blur
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(-3, -20, 6, 8);
        const bladeW = 54 * Math.abs(Math.cos(runTime * 36)) + 18;
        ctx.strokeStyle = "rgba(226, 232, 240, 0.9)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-bladeW, -20);
        ctx.lineTo(bladeW, -20);
        ctx.stroke();

        ctx.restore();
      });
    }

    // 3. Draw Blue (Ship) and Red (Helicopter) pinpoint hit markers & incoming rockets
    ultShipMarkers.forEach((m) => {
      const pRatio = Math.min(1, m.timer / m.dur);
      const targetPt = project3D((m.lane - 1) * LANE_WIDTH, 2, m.z);
      const rOuter = (36 - pRatio * 10) * Math.max(0.65, targetPt.scale);
      const rInner = Math.max(4, pRatio * rOuter);

      // Pinpoint target ring (NOT the whole lane)
      ctx.save();
      ctx.translate(targetPt.x, targetPt.y);
      ctx.fillStyle = m.kind === "ship" ? `rgba(56, 189, 248, ${0.22 + pRatio * 0.3})` : `rgba(239, 68, 68, ${0.22 + pRatio * 0.3})`;
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, rOuter, rOuter * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, rInner, rInner * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Incoming rocket projectile
      let startX, startY;
      if (m.kind === "ship") {
        const sPt = project3D((m.fromLane - 1) * LANE_WIDTH, 60, m.fromZ);
        startX = sPt.x;
        startY = sPt.y;
      } else {
        startX = m.fromSide === -1 ? width * 0.14 : width * 0.86;
        startY = height * 0.32;
      }
      const curX = startX + (targetPt.x - startX) * pRatio;
      const curY = startY + (targetPt.y - startY) * pRatio - Math.sin(pRatio * Math.PI) * (m.kind === "ship" ? 90 : 30);

      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(curX, curY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }
  if (execOrderTimer > 0 && execOrderType === "taxed_lane" && execOrderLane >= 0) {
    drawLaneHighlight(execOrderLane, `rgba(239, 68, 68, ${0.24 + Math.abs(Math.sin(runTime * 12)) * 0.16})`);
  }

  [-ROAD_HALF_WIDTH, ROAD_HALF_WIDTH].forEach((cx) => {
    const sign = cx < 0 ? -1 : 1;
    const o1 = project3D(cx + sign * 24, 0, -100);
    const o2 = project3D(cx + sign * 24, 0, MAX_VIEW_Z);
    const i1 = project3D(cx, 0, -100);
    const i2 = project3D(cx, 0, MAX_VIEW_Z);
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(i2.x, i2.y); ctx.lineTo(o2.x, o2.y); ctx.lineTo(o1.x, o1.y); ctx.lineTo(i1.x, i1.y);
    ctx.closePath();
    ctx.fill();
  });

  const dashSpacing = 140;
  const dashLen = 68;
  const offset = roadScroll % dashSpacing;
  [-LANE_WIDTH * 0.5, LANE_WIDTH * 0.5].forEach((lineX) => {
    for (let z = MAX_VIEW_Z - offset; z > -80; z -= dashSpacing) {
      const p1 = project3D(lineX - 4, 0, z);
      const p2 = project3D(lineX + 4, 0, z);
      const p3 = project3D(lineX + 4, 0, z + dashLen);
      const p4 = project3D(lineX - 4, 0, z + dashLen);
      ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();
    }
  });

  if (!ultActive && (turboState === "charging" || turboState === "firing")) {
    const isFiring = turboState === "firing";
    const lx = (turboLane - 1) * LANE_WIDTH;
    const l1 = project3D(lx - LANE_WIDTH * 0.48, 0, -40);
    const r1 = project3D(lx + LANE_WIDTH * 0.48, 0, -40);
    const l2 = project3D(lx - LANE_WIDTH * 0.48, 0, MAX_VIEW_Z);
    const r2 = project3D(lx + LANE_WIDTH * 0.48, 0, MAX_VIEW_Z);
    drawLaneHighlight(turboLane, isFiring ? "rgba(56, 189, 248, 0.45)" : `rgba(239, 68, 68, ${0.26 + Math.abs(Math.sin(runTime * 14)) * 0.2})`);
    ctx.strokeStyle = isFiring ? "#38bdf8" : "#ef4444";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(l2.x, l2.y); ctx.lineTo(l1.x, l1.y);
    ctx.moveTo(r2.x, r2.y); ctx.lineTo(r1.x, r1.y);
    ctx.stroke();
  }

  if (ultActive && ultStage === 4 && ultBlastLane >= 0) {
    const lx = (ultBlastLane - 1) * LANE_WIDTH;
    const isFiring = ultBlastProgress > 0.65;
    drawLaneHighlight(ultBlastLane, isFiring ? "rgba(56, 189, 248, 0.52)" : "rgba(239, 68, 68, 0.34)");

    const moveT = isFiring ? (ultBlastProgress - 0.65) / 0.35 : 0;
    const chairZ = ultBlastDir === "front"
      ? (isFiring ? MAX_VIEW_Z * 0.85 * (1 - moveT) : MAX_VIEW_Z * 0.72)
      : (isFiring ? -20 + moveT * (MAX_VIEW_Z * 0.75) : 30);
    const cP = project3D(lx, 12, chairZ);
    const cs = Math.max(0.45, Math.min(1.25, cP.scale * 0.95));

    if (active && active.renderUltBarrage) {
      active.renderUltBarrage(ctx, cP, cs, isFiring, active, runTime, drawChaserAvatar);
    }
  }

  if (ultActive) {
    const ehGrad = ctx.createLinearGradient(0, height - 120, 0, height);
    if (isTrumpUlt) {
      ehGrad.addColorStop(0, "rgba(250, 204, 21, 0)");
      ehGrad.addColorStop(0.5, "rgba(234, 88, 12, 0.52)");
      ehGrad.addColorStop(1, "rgba(30, 27, 75, 0.92)");
    } else {
      ehGrad.addColorStop(0, "rgba(147, 51, 234, 0)");
      ehGrad.addColorStop(0.5, "rgba(88, 28, 135, 0.62)");
      ehGrad.addColorStop(1, "rgba(2, 6, 23, 0.96)");
    }
    ctx.fillStyle = ehGrad;
    ctx.fillRect(0, height - 120, width, 120);

    ctx.strokeStyle = isTrumpUlt ? "rgba(250, 204, 21, 0.72)" : "rgba(192, 132, 252, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height + 10, width * 0.65, 58 + Math.sin(runTime * 10) * 6, 0, Math.PI, 0);
    ctx.stroke();
  }
}
