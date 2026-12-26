"use strict";

/*********************************************************************
 * 12. 3D-EXTRUDED HIGHWAY RENDERER
 *********************************************************************/
function drawDistantCity() {
  const baseY = horizonY + height * 0.09;
  const isNight = ultActive;
  const isBillUlt = isNight && getActiveChaser().name === "Bill Gates";
  ctx.save();

  ctx.fillStyle = isBillUlt ? "rgba(3, 28, 59, 0.9)" : isNight ? "rgba(13, 20, 42, 0.82)" : "rgba(45, 75, 91, 0.44)";
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.quadraticCurveTo(width * 0.12, baseY - height * 0.12, width * 0.23, baseY - height * 0.025);
  ctx.quadraticCurveTo(width * 0.4, baseY - height * 0.17, width * 0.52, baseY - height * 0.04);
  ctx.quadraticCurveTo(width * 0.74, baseY - height * 0.2, width, baseY - height * 0.02);
  ctx.lineTo(width, baseY + height * 0.09);
  ctx.lineTo(0, baseY + height * 0.09);
  ctx.closePath();
  ctx.fill();

  const layerBase = baseY + height * 0.09;
  const blockWidth = Math.max(34, width / 25);
  const count = Math.ceil(width / blockWidth) + 1;
  for (let i = 0; i < count; i++) {
    const x = i * blockWidth - 8;
    const w = blockWidth * (0.68 + (i % 3) * 0.07);
    const h = height * (0.045 + ((i * 7) % 11) * 0.009);
    const top = layerBase - h;
    if (isBillUlt) ctx.fillStyle = i % 2 ? "#08233e" : "#103b5b";
    else if (isNight) ctx.fillStyle = i % 2 ? "#111a32" : "#18213a";
    else ctx.fillStyle = i % 2 ? "#52717c" : "#405e6c";
    ctx.fillRect(x, top, w, layerBase - top);
    ctx.fillStyle = isBillUlt ? "rgba(34, 211, 238, 0.52)" : isNight ? "rgba(255, 204, 112, 0.42)" : "rgba(255, 229, 170, 0.26)";
    const columns = Math.max(1, Math.floor(w / 12));
    const rows = Math.max(1, Math.floor(h / 16));
    for (let col = 0; col < columns; col++) {
      for (let row = 0; row < rows; row++) {
        if ((i + col * 2 + row) % 4 === 0) continue;
        ctx.fillRect(x + 5 + col * 12, top + 7 + row * 16, 4, 6);
      }
    }
    if (i % 5 === 2) {
      ctx.fillStyle = isBillUlt ? "#155e75" : isNight ? "#26304a" : "#617d85";
      ctx.fillRect(x + w * 0.42, top - height * 0.025, w * 0.16, height * 0.025);
    }
  }

  const haze = ctx.createLinearGradient(0, horizonY, 0, layerBase + height * 0.1);
  haze.addColorStop(0, "rgba(242, 190, 140, 0)");
  haze.addColorStop(1, isBillUlt ? "rgba(8, 47, 73, 0.4)" : isNight ? "rgba(15, 23, 42, 0.26)" : "rgba(217, 220, 188, 0.26)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizonY, width, height * 0.24);
  ctx.restore();
}

let billPixelSkyCache = null;

function drawBillPixelVoidSky() {
  const cell = Math.max(14, Math.min(22, width / 55));
  const phase = Math.floor(runTime * 4);
  const colors = [
    "rgba(34, 211, 238, 0.22)",
    "rgba(129, 140, 248, 0.2)",
    "rgba(248, 113, 113, 0.16)",
    "rgba(226, 232, 240, 0.2)"
  ];
  if (!billPixelSkyCache || billPixelSkyCache.width !== width || billPixelSkyCache.horizonY !== horizonY || billPixelSkyCache.phase !== phase) {
    const columns = Math.ceil(width / cell);
    const rows = Math.ceil(horizonY / cell);
    const staticPaths = colors.map(() => new Path2D());
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const noise = (Math.imul(column + 1 + phase * 3, 73856093) ^ Math.imul(row + 1, 19349663)) >>> 0;
        if (noise % 9 >= 3) continue;
        const cellWidth = cell * (0.42 + (noise % 5) * 0.09);
        const cellHeight = cell * (0.36 + ((noise >>> 3) % 5) * 0.1);
        staticPaths[noise % colors.length].rect(column * cell, row * cell, cellWidth, cellHeight);
      }
    }

    const centerX = width * 0.51;
    const centerY = horizonY * 0.45;
    const radiusX = width * 0.16;
    const radiusY = horizonY * 0.37;
    const holeCell = Math.max(12, cell * 0.85);
    const edge = new Path2D();
    const hole = new Path2D();
    for (let y = centerY - radiusY - holeCell; y <= centerY + radiusY + holeCell; y += holeCell) {
      for (let x = centerX - radiusX - holeCell; x <= centerX + radiusX + holeCell; x += holeCell) {
        const dx = (x + holeCell * 0.5 - centerX) / radiusX;
        const dy = (y + holeCell * 0.5 - centerY) / radiusY;
        const distance = dx * dx + dy * dy;
        const noise = (Math.floor(x / holeCell) * 31 + Math.floor(y / holeCell) * 17 + phase * 13) >>> 0;
        if (distance < 1 && noise % 7 !== 0) hole.rect(x, y, holeCell, holeCell);
        else if (distance < 1.42 && distance > 0.72 && noise % 3 !== 0) edge.rect(x, y, holeCell, holeCell);
      }
    }
    const scanlines = new Path2D();
    for (let y = 7; y < horizonY; y += 17) {
      scanlines.moveTo(0, y);
      scanlines.lineTo(width, y + Math.sin(y + phase) * 2);
    }
    billPixelSkyCache = { width, horizonY, phase, staticPaths, edge, hole, scanlines };
  }

  ctx.save();
  colors.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.fill(billPixelSkyCache.staticPaths[index]);
  });
  ctx.fillStyle = "rgba(168, 85, 247, 0.55)";
  ctx.fill(billPixelSkyCache.edge);
  ctx.fillStyle = "rgba(2, 6, 23, 0.92)";
  ctx.fill(billPixelSkyCache.hole);
  ctx.strokeStyle = "rgba(226, 232, 240, 0.14)";
  ctx.lineWidth = 1;
  ctx.stroke(billPixelSkyCache.scanlines);
  ctx.restore();
}

function drawBillErrorCascade() {
  const cardWidth = Math.min(142, width * 0.18);
  const cardHeight = 38;
  ctx.save();
  ctx.font = "7px Tahoma, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  for (let index = 0; index < 4; index++) {
    const progress = (runTime * 0.16 + index * 0.27) % 1;
    const x = width * (0.08 + index * 0.22);
    const y = horizonY * (0.43 + progress * 0.43);
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = "#dbeafe";
    ctx.fillRect(x, y, cardWidth, cardHeight);
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(x, y, cardWidth, 9);
    ctx.fillStyle = "#fff";
    ctx.fillText("System warning", x + 5, y + 5);
    ctx.fillStyle = "#0f172a";
    ctx.fillText("game.exe not responding", x + 5, y + 18);
    ctx.fillStyle = "#bfdbfe";
    ctx.fillRect(x + cardWidth * 0.08, y + 27, cardWidth * 0.84, 7);
    ctx.fillStyle = "#1e3a8a";
    ctx.fillText("OK   CANCEL   IGNORE", x + cardWidth * 0.5, y + 30.5);
  }
  ctx.restore();
}

function drawBillTaskManagerSky() {
  const panelX = width * 0.1;
  const panelY = horizonY * 0.07;
  const panelWidth = width * 0.8;
  const panelHeight = horizonY * 0.83;
  const titleHeight = Math.max(15, horizonY * 0.11);
  const fontSize = Math.max(7, Math.min(11, width / 110));

  ctx.save();
  ctx.globalAlpha = 0.68;
  ctx.fillStyle = "rgba(3, 15, 34, 0.84)";
  ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
  ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
  ctx.lineWidth = 2;
  ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);
  ctx.fillStyle = "rgba(8, 145, 178, 0.88)";
  ctx.fillRect(panelX, panelY, panelWidth, titleHeight);
  ctx.fillStyle = "#e0f2fe";
  ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Task Manager", panelX + 10, panelY + titleHeight * 0.5);
  ctx.fillStyle = "#fecaca";
  ctx.fillText("game.exe — NOT RESPONDING", panelX + 10, panelY + titleHeight + fontSize);
  ctx.fillStyle = "rgba(34, 211, 238, 0.18)";
  ctx.fillRect(panelX + 8, panelY + titleHeight + fontSize * 1.8, panelWidth - 16, fontSize * 1.7);
  ctx.fillStyle = "#bae6fd";
  ctx.font = `600 ${Math.max(6, fontSize - 1)}px monospace`;
  ctx.fillText("Processes     Performance     App history", panelX + 14, panelY + titleHeight + fontSize * 2.6);

  const gridTop = panelY + titleHeight + fontSize * 3.5;
  const rowHeight = Math.max(8, (panelHeight - (gridTop - panelY) - 7) / 4);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.3)";
  ctx.lineWidth = 1;
  for (let row = 0; row < 4; row++) {
    const y = gridTop + row * rowHeight;
    ctx.beginPath();
    ctx.moveTo(panelX + 8, y);
    ctx.lineTo(panelX + panelWidth - 8, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(34, 197, 94, 0.18)";
  ctx.fillRect(panelX + panelWidth * 0.66, gridTop, panelWidth * 0.2, rowHeight * 3.5);
  ctx.strokeStyle = "rgba(248, 250, 252, 0.78)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(panelX + panelWidth * 0.76, panelY + titleHeight);
  ctx.lineTo(panelX + panelWidth * 0.7, panelY + titleHeight + 12);
  ctx.lineTo(panelX + panelWidth * 0.74, panelY + titleHeight + 24);
  ctx.lineTo(panelX + panelWidth * 0.65, panelY + titleHeight + 39);
  ctx.lineTo(panelX + panelWidth * 0.69, panelY + titleHeight + 52);
  ctx.lineTo(panelX + panelWidth * 0.61, panelY + panelHeight);
  ctx.stroke();
  ctx.strokeStyle = "rgba(34, 211, 238, 0.58)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(panelX + panelWidth * 0.75, panelY + titleHeight + 18);
  ctx.lineTo(panelX + panelWidth * 0.83, panelY + titleHeight + 34);
  ctx.lineTo(panelX + panelWidth * 0.8, panelY + titleHeight + 50);
  ctx.stroke();

  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#e0f2fe";
  for (let y = panelY + titleHeight; y < panelY + panelHeight; y += 5) {
    ctx.fillRect(panelX, y, panelWidth, 1);
  }
  ctx.restore();
}

function drawBillBinarySky() {
  ctx.save();
  ctx.font = "10px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let column = 0; column < 9; column++) {
    const x = width * (0.05 + column * 0.112);
    const offset = (runTime * 48 + column * 23) % Math.max(1, horizonY);
    for (let row = 0; row < 5; row++) {
      const y = (offset + row * 26) % horizonY;
      ctx.fillStyle = `rgba(74, 222, 128, ${0.16 + row * 0.025})`;
      ctx.fillText((row + column) % 2 ? "1 0 1" : "0 1 0", x, y);
    }
  }
  ctx.restore();
}

function drawBillDigitalBoss() {
  const scale = Math.max(0.72, Math.min(1.05, width / 900));
  const x = width * 0.5 + Math.sin(runTime * 0.45) * width * 0.025;
  const y = horizonY * 0.7 + Math.sin(runTime * 1.8) * 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 0.96;
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "rgba(34, 211, 238, 0.2)";
  ctx.beginPath();
  ctx.ellipse(0, 78, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.moveTo(-38, 73);
  ctx.lineTo(-28, 31);
  ctx.lineTo(-12, 22);
  ctx.lineTo(12, 22);
  ctx.lineTo(28, 31);
  ctx.lineTo(38, 73);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(-11, 27);
  ctx.lineTo(0, 41);
  ctx.lineTo(11, 27);
  ctx.lineTo(7, 73);
  ctx.lineTo(-7, 73);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(-8, 15, 16, 15);
  ctx.fillStyle = "#f3c6a5";
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5b3928";
  ctx.beginPath();
  ctx.moveTo(-22, -5);
  ctx.quadraticCurveTo(-25, -31, 0, -30);
  ctx.quadraticCurveTo(24, -29, 22, -5);
  ctx.lineTo(15, -14);
  ctx.lineTo(-12, -13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-12, 0, 5, 2);
  ctx.fillRect(7, 0, 5, 2);
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, 14);
  ctx.quadraticCurveTo(0, 17, 5, 14);
  ctx.stroke();
  ctx.fillStyle = "#86efac";
  ctx.font = "900 9px monospace";
  ctx.textAlign = "center";
  ctx.fillText("MARK ZUCKERBERG", 0, 91);
  ctx.restore();
}

function drawRoadSurface(isTrumpUlt, isBillUlt) {
  const nearZ = -100;
  const farZ = MAX_VIEW_Z;
  const leftNear = project3D(-ROAD_HALF_WIDTH, 0, nearZ);
  const rightNear = project3D(ROAD_HALF_WIDTH, 0, nearZ);
  const leftFar = project3D(-ROAD_HALF_WIDTH, 0, farZ);
  const rightFar = project3D(ROAD_HALF_WIDTH, 0, farZ);

  const shadowNearLeft = project3D(-ROAD_HALF_WIDTH - 25, 0, nearZ);
  const shadowNearRight = project3D(ROAD_HALF_WIDTH + 25, 0, nearZ);
  const shadowFarLeft = project3D(-ROAD_HALF_WIDTH - 25, 0, farZ);
  const shadowFarRight = project3D(ROAD_HALF_WIDTH + 25, 0, farZ);
  ctx.fillStyle = "rgba(4, 15, 22, 0.3)";
  ctx.beginPath();
  ctx.moveTo(shadowFarLeft.x, shadowFarLeft.y);
  ctx.lineTo(shadowFarRight.x, shadowFarRight.y);
  ctx.lineTo(shadowNearRight.x, shadowNearRight.y);
  ctx.lineTo(shadowNearLeft.x, shadowNearLeft.y);
  ctx.closePath();
  ctx.fill();

  [-1, 1].forEach((side) => {
    const innerFar = project3D(side * ROAD_HALF_WIDTH, 0, farZ);
    const innerNear = project3D(side * ROAD_HALF_WIDTH, 0, nearZ);
    const outerFar = project3D(side * (ROAD_HALF_WIDTH + 42), 0, farZ);
    const outerNear = project3D(side * (ROAD_HALF_WIDTH + 42), 0, nearZ);
    const shoulder = ctx.createLinearGradient(0, horizonY, 0, height);
    shoulder.addColorStop(0, "#b4a98a");
    shoulder.addColorStop(0.35, "#8e876f");
    shoulder.addColorStop(1, "#595b50");
    ctx.fillStyle = shoulder;
    ctx.beginPath();
    ctx.moveTo(innerFar.x, innerFar.y);
    ctx.lineTo(outerFar.x, outerFar.y);
    ctx.lineTo(outerNear.x, outerNear.y);
    ctx.lineTo(innerNear.x, innerNear.y);
    ctx.closePath();
    ctx.fill();
  });

  ctx.beginPath();
  ctx.moveTo(leftFar.x, leftFar.y);
  ctx.lineTo(rightFar.x, rightFar.y);
  ctx.lineTo(rightNear.x, rightNear.y);
  ctx.lineTo(leftNear.x, leftNear.y);
  ctx.closePath();
  const asphalt = ctx.createLinearGradient(0, horizonY, 0, height);
  if (isTrumpUlt && ultStage >= 2) {
    asphalt.addColorStop(0, "#22607a");
    asphalt.addColorStop(0.4, "#123f5d");
    asphalt.addColorStop(1, "#09283e");
  } else if (isBillUlt && ultStage === 0) {
    asphalt.addColorStop(0, "#312e81");
    asphalt.addColorStop(0.4, "#172554");
    asphalt.addColorStop(1, "#020617");
  } else if (isBillUlt && ultStage === 1) {
    asphalt.addColorStop(0, "#164e63");
    asphalt.addColorStop(0.4, "#0c344e");
    asphalt.addColorStop(1, "#071b32");
  } else if (isBillUlt) {
    asphalt.addColorStop(0, "#14532d");
    asphalt.addColorStop(0.4, "#052e16");
    asphalt.addColorStop(1, "#020617");
  } else if (ultActive) {
    asphalt.addColorStop(0, "#514260");
    asphalt.addColorStop(0.38, "#303044");
    asphalt.addColorStop(1, "#1a202f");
  } else {
    asphalt.addColorStop(0, "#58636a");
    asphalt.addColorStop(0.34, "#39454d");
    asphalt.addColorStop(1, "#202832");
  }
  ctx.fillStyle = asphalt;
  ctx.fill();

  ctx.save();
  ctx.clip();
  const sheen = ctx.createLinearGradient(width * 0.22, 0, width * 0.78, 0);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.02)");
  sheen.addColorStop(0.5, "rgba(255, 255, 255, 0.075)");
  sheen.addColorStop(1, "rgba(255, 255, 255, 0.015)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  const textureSpacing = 92;
  const textureOffset = roadScroll % textureSpacing;
  for (let z = MAX_VIEW_Z - textureOffset, row = 0; z > -80; z -= textureSpacing, row++) {
    const fade = Math.min(0.065, project3D(0, 0, z).scale * 0.08);
    for (let lane = 0; lane < 3; lane++) {
      const laneX = (lane - 1) * LANE_WIDTH;
      const sideOffset = ((row * 19 + lane * 31) % 43) - 21;
      const point = project3D(laneX + sideOffset, 0, z);
      const length = (10 + (row % 4) * 5) * point.scale;
      ctx.strokeStyle = `rgba(220, 230, 232, ${fade})`;
      ctx.lineWidth = Math.max(0.5, point.scale);
      ctx.beginPath();
      ctx.moveTo(point.x - length, point.y);
      ctx.lineTo(point.x + length, point.y - point.scale * 1.2);
      ctx.stroke();
    }
  }
  ctx.restore();

  [-1, 1].forEach((side) => {
    const edgeFar = project3D(side * (ROAD_HALF_WIDTH - 8), 0, farZ);
    const edgeNear = project3D(side * (ROAD_HALF_WIDTH - 8), 0, nearZ);
    ctx.strokeStyle = "rgba(255, 239, 193, 0.82)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(edgeFar.x, edgeFar.y);
    ctx.lineTo(edgeNear.x, edgeNear.y);
    ctx.stroke();

    const markerSpacing = 190;
    const markerOffset = roadScroll % markerSpacing;
    for (let z = MAX_VIEW_Z - markerOffset, marker = 0; z > -80; z -= markerSpacing, marker++) {
      const post = project3D(side * (ROAD_HALF_WIDTH + 17), 5, z);
      const radius = Math.max(1, 3.5 * post.scale);
      ctx.fillStyle = marker % 2 ? "#e8d99b" : "#d8f4ed";
      ctx.beginPath();
      ctx.ellipse(post.x, post.y, radius, radius * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const dashSpacing = 140;
  const dashLen = 68;
  const offset = roadScroll % dashSpacing;
  [-LANE_WIDTH * 0.5, LANE_WIDTH * 0.5].forEach((lineX) => {
    for (let z = MAX_VIEW_Z - offset; z > -80; z -= dashSpacing) {
      const p1 = project3D(lineX - 5, 0, z);
      const p2 = project3D(lineX + 5, 0, z);
      const p3 = project3D(lineX + 5, 0, z + dashLen);
      const p4 = project3D(lineX - 5, 0, z + dashLen);
      ctx.fillStyle = "rgba(8, 18, 24, 0.34)";
      ctx.beginPath();
      ctx.moveTo(p1.x + 1, p1.y + 2);
      ctx.lineTo(p2.x + 1, p2.y + 2);
      ctx.lineTo(p3.x + 1, p3.y + 2);
      ctx.lineTo(p4.x + 1, p4.y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(248, 250, 252, 0.94)";
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function drawSkyAndRoad() {
  const active = getActiveChaser();
  const isTrumpUlt = ultActive && active && active.name === "Trump";
  const isBillUlt = ultActive && active && active.name === "Bill Gates";
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  if (isTrumpUlt) {
    sky.addColorStop(0, "#101a3a");
    sky.addColorStop(0.52, "#b55443");
    sky.addColorStop(1, "#ffd078");
  } else if (isBillUlt && ultStage === 0) {
    sky.addColorStop(0, "#020617");
    sky.addColorStop(0.55, "#172554");
    sky.addColorStop(1, "#312e81");
  } else if (isBillUlt && ultStage === 1) {
    sky.addColorStop(0, "#020617");
    sky.addColorStop(0.55, "#075985");
    sky.addColorStop(1, "#0e7490");
  } else if (isBillUlt) {
    sky.addColorStop(0, "#020617");
    sky.addColorStop(0.55, "#052e16");
    sky.addColorStop(1, "#166534");
  } else if (ultActive) {
    sky.addColorStop(0, "#080d22");
    sky.addColorStop(0.58, "#322b63");
    sky.addColorStop(1, "#8c4e91");
  } else {
    sky.addColorStop(0, "#12314a");
    sky.addColorStop(0.48, "#347b91");
    sky.addColorStop(0.82, "#e5a477");
    sky.addColorStop(1, "#ffe1a8");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY + 2);

  if (isBillUlt && ultStage === 0) drawBillPixelVoidSky();

  if (ultActive && !isBillUlt) {
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 28; i++) {
      const sx = (i * 97 + runTime * 25) % width;
      const sy = (i * 43) % horizonY;
      ctx.fillRect(sx, sy, 2, 2);
    }
  } else if (!ultActive) {
    const sunX = width * 0.78;
    const sunY = horizonY * 0.43;
    const sun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.min(150, width * 0.12));
    sun.addColorStop(0, "rgba(255, 249, 218, 0.98)");
    sun.addColorStop(0.35, "rgba(255, 218, 156, 0.42)");
    sun.addColorStop(1, "rgba(255, 204, 128, 0)");
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.min(150, width * 0.12), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 247, 218, 0.72)";
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(18, Math.min(34, width * 0.025)), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 248, 238, 0.74)";
    clouds.forEach((c) => {
      const cx = c.x * width;
      const cy = c.y * height;
      const r = 24 * c.scale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy + r * 0.14, r * 0.75, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.9, cy + r * 0.18, r * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(83, 108, 129, 0.14)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.28, r * 1.55, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 248, 238, 0.74)";
    });
  }

  const grass = ctx.createLinearGradient(0, horizonY, 0, height);
  grass.addColorStop(0, "#74935f");
  grass.addColorStop(0.18, "#547c51");
  grass.addColorStop(0.52, "#315e43");
  grass.addColorStop(1, "#183c37");
  ctx.fillStyle = grass;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  drawDistantCity();
  if (isBillUlt && ultStage === 0) drawBillErrorCascade();
  if (isBillUlt && ultStage === 1) drawBillTaskManagerSky();
  if (isBillUlt && ultStage >= 2) {
    drawBillBinarySky();
    drawBillDigitalBoss();
  }
  if (isBillUlt && ultStage >= 2) {
    const mothershipX = width * 0.77 + Math.sin(runTime * 1.1) * width * 0.025;
    const mothershipY = horizonY * 0.4 + Math.sin(runTime * 2.6) * 5;
    ctx.save();
    ctx.translate(mothershipX, mothershipY);
    const shipScale = Math.max(0.58, Math.min(0.92, width / 1100));
    ctx.scale(shipScale, shipScale);
    ctx.fillStyle = "rgba(34, 211, 238, 0.18)";
    ctx.beginPath();
    ctx.ellipse(0, 16, 115, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.ellipse(0, 0, 86, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.ellipse(0, -8, 42, 19, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "900 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CLIPPY CLOUD SERVER", 0, 5);
    for (let light = -3; light <= 3; light++) {
      ctx.fillStyle = light % 2 ? "#22d3ee" : "#a855f7";
      ctx.beginPath();
      ctx.arc(light * 21, 14, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  drawRoadSurface(isTrumpUlt, isBillUlt);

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

  if (isBillUlt && ultStage === 1) {
    obstacles.filter((obstacle) => obstacle.billStyle === "end_task" && obstacle.z > PLAYER_Z + 90)
      .forEach((obstacle) => {
        const pulse = 0.14 + Math.abs(Math.sin(runTime * 9 + obstacle.z * 0.01)) * 0.1;
        drawLaneHighlight(obstacle.lane, `rgba(239, 68, 68, ${pulse})`);
      });
  }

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

    // 3. Draw Blue (Ship) and Red (Helicopter) pinpoint hit markers & incoming missiles
    ultShipMarkers.forEach((m) => {
      const pRatio = Math.min(1, m.timer / m.dur);
      const targetPt = project3D((m.lane - 1) * LANE_WIDTH, 2, m.z);
      const rOuter = (34 + Math.sin(runTime * 20) * 3 - pRatio * 8) * Math.max(0.65, targetPt.scale);
      const rInner = Math.max(4, pRatio * rOuter);
      const isShip = m.kind === "ship";
      const glowColor = isShip ? "rgba(56, 189, 248, 0.42)" : "rgba(239, 68, 68, 0.42)";

      // Pinpoint target ring (NOT the whole lane)
      ctx.save();
      ctx.translate(targetPt.x, targetPt.y);
      ctx.fillStyle = glowColor;
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.ellipse(0, 0, rOuter, rOuter * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.ellipse(0, 0, rInner, rInner * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Trace the missile's path so the marked lane and incoming attack stay readable.
      let startX, startY;
      if (isShip) {
        const sPt = project3D((m.fromLane - 1) * LANE_WIDTH, 60, m.fromZ);
        startX = sPt.x;
        startY = sPt.y;
      } else {
        startX = m.fromSide === -1 ? width * 0.14 : width * 0.86;
        startY = height * 0.32;
      }
      const curX = startX + (targetPt.x - startX) * pRatio;
      const curY = startY + (targetPt.y - startY) * pRatio - Math.sin(pRatio * Math.PI) * (isShip ? 54 : 24);
      const angle = Math.atan2(targetPt.y - curY, targetPt.x - curX);

      ctx.save();
      ctx.globalAlpha = 0.2 + pRatio * 0.65;
      ctx.strokeStyle = isShip ? "rgba(56, 189, 248, 0.62)" : "rgba(248, 113, 113, 0.62)";
      ctx.lineWidth = isShip ? 9 : 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();
      ctx.strokeStyle = isShip ? "rgba(224, 242, 254, 0.9)" : "rgba(254, 226, 226, 0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      if (isShip) {
        for (let i = 1; i <= 4; i++) {
          const wakeRatio = pRatio - i * 0.055;
          if (wakeRatio <= 0) continue;
          const wakeX = startX + (targetPt.x - startX) * wakeRatio;
          const wakeY = startY + (targetPt.y - startY) * wakeRatio - Math.sin(wakeRatio * Math.PI) * 54;
          ctx.globalAlpha = 0.48 - i * 0.08;
          ctx.fillStyle = "#bae6fd";
          ctx.beginPath();
          ctx.arc(wakeX, wakeY, 2.5 + (4 - i) * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const missileScale = Math.max(0.72, Math.min(1.2, targetPt.scale));
      ctx.globalAlpha = 1;
      ctx.translate(curX, curY);
      ctx.rotate(angle);
      ctx.scale(missileScale, missileScale);
      ctx.shadowColor = m.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = isShip ? "#0e7490" : "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(-15, -4);
      ctx.lineTo(5, -4);
      ctx.lineTo(12, 0);
      ctx.lineTo(5, 4);
      ctx.lineTo(-15, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isShip ? "#e0f2fe" : "#fee2e2";
      ctx.beginPath();
      ctx.moveTo(4, -4);
      ctx.lineTo(13, 0);
      ctx.lineTo(4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isShip ? "#38bdf8" : "#f97316";
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.lineTo(-15, -8);
      ctx.lineTo(-12, -2);
      ctx.closePath();
      ctx.moveTo(-9, 4);
      ctx.lineTo(-15, 8);
      ctx.lineTo(-12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.ellipse(-17, 0, 5 + Math.sin(runTime * 36) * 1.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
  if (execOrderTimer > 0 && execOrderType === "taxed_lane" && execOrderLane >= 0) {
    drawLaneHighlight(execOrderLane, `rgba(239, 68, 68, ${0.24 + Math.abs(Math.sin(runTime * 12)) * 0.16})`);
  }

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
