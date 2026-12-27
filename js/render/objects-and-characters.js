"use strict";

let jeffreyRedactedBlurCanvas = null;

function drawJeffreyRedactedLane(lane, opacity) {
  const sourceCanvas = ctx.canvas;
  if (!jeffreyRedactedBlurCanvas) jeffreyRedactedBlurCanvas = document.createElement("canvas");
  if (jeffreyRedactedBlurCanvas.width !== sourceCanvas.width
    || jeffreyRedactedBlurCanvas.height !== sourceCanvas.height) {
    jeffreyRedactedBlurCanvas.width = sourceCanvas.width;
    jeffreyRedactedBlurCanvas.height = sourceCanvas.height;
  }

  const blurContext = jeffreyRedactedBlurCanvas.getContext("2d");
  blurContext.clearRect(0, 0, width, height);
  blurContext.filter = `blur(${Math.max(8, width * 0.018)}px)`;
  blurContext.drawImage(sourceCanvas, 0, 0, width, height);
  blurContext.filter = "none";

  const halfLane = LANE_WIDTH * 0.48;
  const leftTop = project3D(laneToWorldX(lane) - halfLane, 0, MAX_VIEW_Z);
  const rightTop = project3D(laneToWorldX(lane) + halfLane, 0, MAX_VIEW_Z);
  const leftBottom = project3D(laneToWorldX(lane) - halfLane, 0, -80);
  const rightBottom = project3D(laneToWorldX(lane) + halfLane, 0, -80);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  ctx.moveTo(leftTop.x, leftTop.y);
  ctx.lineTo(rightTop.x, rightTop.y);
  ctx.lineTo(rightBottom.x, rightBottom.y);
  ctx.lineTo(leftBottom.x, leftBottom.y);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(jeffreyRedactedBlurCanvas, 0, 0, width, height);
  ctx.fillStyle = "rgba(15, 23, 42, 0.48)";
  ctx.fillRect(0, 0, width, height);

  for (const z of [1800, 1250, 700, 180]) {
    const bandLeft = project3D(laneToWorldX(lane) - halfLane, 0, z);
    const bandRight = project3D(laneToWorldX(lane) + halfLane, 0, z);
    const bandHeight = Math.max(4, 18 * bandLeft.scale);
    ctx.fillStyle = "rgba(2, 6, 23, 0.95)";
    ctx.fillRect(bandLeft.x, bandLeft.y - bandHeight * 0.5, bandRight.x - bandLeft.x, bandHeight);
    if (bandRight.x - bandLeft.x > 56) {
      ctx.fillStyle = "#f8fafc";
      ctx.font = `900 ${Math.max(6, 10 * bandLeft.scale)}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("[REDACTED]", (bandLeft.x + bandRight.x) * 0.5, bandLeft.y);
    }
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = `rgba(251, 113, 133, ${opacity * 0.92})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftTop.x, leftTop.y);
  ctx.lineTo(rightTop.x, rightTop.y);
  ctx.lineTo(rightBottom.x, rightBottom.y);
  ctx.lineTo(leftBottom.x, leftBottom.y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawProp(p) {
  if (p.z < -40 || p.z > MAX_VIEW_Z) return;
  const base = project3D(p.x, 0, p.z);
  const s = base.scale;
  if (s < 0.05) return;

  if (p.kind === "building") {
    const bw = p.w * s;
    const bh = p.h * s;
    const left = base.x - bw / 2;
    const top = base.y - bh;
    const depth = Math.max(2, 15 * s);
    ctx.fillStyle = "rgba(4, 18, 24, 0.24)";
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 2 * s, bw * 0.68, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.side < 0 ? "#172d3a" : "#122735";
    ctx.beginPath();
    if (p.side < 0) {
      ctx.moveTo(left + bw, top);
      ctx.lineTo(left + bw + depth, top - depth * 0.45);
      ctx.lineTo(left + bw + depth, base.y - depth * 0.45);
      ctx.lineTo(left + bw, base.y);
    } else {
      ctx.moveTo(left, top);
      ctx.lineTo(left - depth, top - depth * 0.45);
      ctx.lineTo(left - depth, base.y - depth * 0.45);
      ctx.lineTo(left, base.y);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = p.color;
    ctx.fillRect(left, top, bw, bh);
    ctx.fillStyle = "rgba(255, 237, 196, 0.14)";
    ctx.fillRect(left + bw * 0.08, top, Math.max(1, bw * 0.09), bh);
    ctx.fillStyle = "rgba(6, 18, 31, 0.7)";
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left + bw, top);
    ctx.lineTo(left + bw + depth, top - depth * 0.45);
    ctx.lineTo(left + depth, top - depth * 0.45);
    ctx.closePath();
    ctx.fill();

    const columns = Math.max(2, Math.min(5, Math.floor(p.w / 38)));
    const rows = Math.max(2, Math.min(7, Math.floor(p.h / 42)));
    const gapX = bw / (columns + 1);
    const gapY = bh / (rows + 1);
    const windowW = Math.max(1.4, gapX * 0.42);
    const windowH = Math.max(1.8, gapY * 0.38);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const lit = (row * 3 + col + (p.seed || 0)) % 4 !== 0;
        ctx.fillStyle = lit ? "rgba(255, 218, 145, 0.72)" : "rgba(14, 33, 47, 0.72)";
        ctx.fillRect(
          left + gapX * (col + 1) - windowW / 2,
          top + gapY * (row + 1) - windowH / 2,
          windowW,
          windowH
        );
      }
    }

    ctx.fillStyle = "rgba(7, 20, 31, 0.62)";
    ctx.fillRect(left + bw * 0.43, base.y - Math.max(8, 24 * s), bw * 0.14, Math.max(8, 24 * s));
    ctx.strokeStyle = "rgba(226, 232, 240, 0.22)";
    ctx.lineWidth = Math.max(0.7, s);
    ctx.strokeRect(left, top, bw, bh);
  } else if (p.kind === "tree") {
    const crownSize = 1 + (p.variant || 0) * 0.08;
    ctx.fillStyle = "rgba(4, 18, 24, 0.28)";
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, 29 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3f3027";
    ctx.fillRect(base.x - 7 * s, base.y - 56 * s, 14 * s, 56 * s);
    ctx.fillStyle = "#966846";
    ctx.fillRect(base.x - 2 * s, base.y - 52 * s, 3 * s, 46 * s);
    const crown = ctx.createRadialGradient(
      base.x - 11 * s,
      base.y - 82 * s,
      4 * s,
      base.x,
      base.y - 72 * s,
      43 * s * crownSize
    );
    crown.addColorStop(0, "#70a96d");
    crown.addColorStop(0.55, "#397955");
    crown.addColorStop(1, "#214a3e");
    ctx.fillStyle = crown;
    ctx.beginPath();
    ctx.arc(base.x, base.y - 72 * s, 37 * s * crownSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(144, 190, 119, 0.56)";
    ctx.beginPath();
    ctx.arc(base.x - 12 * s, base.y - 83 * s, 22 * s * crownSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(199, 210, 145, 0.52)";
    ctx.beginPath();
    ctx.arc(base.x + 17 * s, base.y - 68 * s, 9 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "light") {
    ctx.fillStyle = "rgba(4, 18, 24, 0.2)";
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 2 * s, 12 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#344650";
    ctx.lineWidth = Math.max(1.4, 4 * s);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(base.x, base.y - 165 * s);
    ctx.lineTo(base.x - p.side * 38 * s, base.y - 165 * s);
    ctx.stroke();
    ctx.strokeStyle = "rgba(202, 215, 204, 0.66)";
    ctx.lineWidth = Math.max(0.7, 1.4 * s);
    ctx.beginPath();
    ctx.moveTo(base.x - p.side * 38 * s, base.y - 165 * s);
    ctx.lineTo(base.x - p.side * 47 * s, base.y - 157 * s);
    ctx.stroke();
    const lampX = base.x - p.side * 38 * s;
    const lampY = base.y - 161 * s;
    const glow = ctx.createRadialGradient(lampX, lampY, 1, lampX, lampY, 22 * s);
    glow.addColorStop(0, "rgba(255, 231, 166, 0.72)");
    glow.addColorStop(1, "rgba(255, 231, 166, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 22 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff0c4";
    ctx.beginPath();
    ctx.arc(lampX, lampY, Math.max(2, 5 * s), 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "billboard") {
    const x = base.x;
    const panelW = 74 * s;
    const panelH = 42 * s;
    const panelY = base.y - 118 * s;
    ctx.fillStyle = "rgba(4, 18, 24, 0.24)";
    ctx.beginPath();
    ctx.ellipse(x, base.y + 2 * s, 19 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#394a4f";
    ctx.fillRect(x - 3 * s, panelY + panelH, 6 * s, 118 * s - panelH);
    ctx.fillStyle = "#183246";
    ctx.fillRect(x - panelW / 2 - 3 * s, panelY - 3 * s, panelW + 6 * s, panelH + 6 * s);
    const sign = ctx.createLinearGradient(x - panelW / 2, panelY, x + panelW / 2, panelY + panelH);
    sign.addColorStop(0, p.variant % 2 ? "#d59b55" : "#4b9a95");
    sign.addColorStop(1, p.variant % 2 ? "#984e4b" : "#244d70");
    ctx.fillStyle = sign;
    ctx.fillRect(x - panelW / 2, panelY, panelW, panelH);
    ctx.strokeStyle = "rgba(255, 238, 198, 0.86)";
    ctx.lineWidth = Math.max(0.8, 1.8 * s);
    ctx.strokeRect(x - panelW / 2, panelY, panelW, panelH);
    ctx.fillStyle = "#fff2ce";
    ctx.font = `900 ${Math.max(5, 10 * s)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(["EXIT 12", "CITY", "DASH", "MOTEL"][p.variant % 4], x, panelY + panelH * 0.47);
    ctx.fillStyle = "rgba(255, 242, 206, 0.72)";
    ctx.fillRect(x - panelW * 0.24, panelY + panelH * 0.72, panelW * 0.48, Math.max(1, 1.5 * s));
  }
}

function drawBox3D(cx, zFront, zBack, widthW, heightH, yBase, cFront, cTop, cSide) {
  const half = widthW * 0.5;
  const fBL = project3D(cx - half, yBase, zFront);
  const fBR = project3D(cx + half, yBase, zFront);
  const fTL = project3D(cx - half, yBase + heightH, zFront);
  const fTR = project3D(cx + half, yBase + heightH, zFront);
  const bBL = project3D(cx - half, yBase, zBack);
  const bBR = project3D(cx + half, yBase, zBack);
  const bTL = project3D(cx - half, yBase + heightH, zBack);
  const bTR = project3D(cx + half, yBase + heightH, zBack);
  if (cx < 0) {
    ctx.fillStyle = cSide; ctx.beginPath(); ctx.moveTo(fBR.x, fBR.y); ctx.lineTo(bBR.x, bBR.y); ctx.lineTo(bTR.x, bTR.y); ctx.lineTo(fTR.x, fTR.y); ctx.closePath(); ctx.fill();
  } else if (cx > 0) {
    ctx.fillStyle = cSide; ctx.beginPath(); ctx.moveTo(fBL.x, fBL.y); ctx.lineTo(bBL.x, bBL.y); ctx.lineTo(bTL.x, bTL.y); ctx.lineTo(fTL.x, fTL.y); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = cTop; ctx.beginPath(); ctx.moveTo(fTL.x, fTL.y); ctx.lineTo(fTR.x, fTR.y); ctx.lineTo(bTR.x, bTR.y); ctx.lineTo(bTL.x, bTL.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = cFront; ctx.beginPath(); ctx.moveTo(fTL.x, fTL.y); ctx.lineTo(fTR.x, fTR.y); ctx.lineTo(fBR.x, fBR.y); ctx.lineTo(fBL.x, fBL.y); ctx.closePath(); ctx.fill();
  return { fBL, fBR, fTL, fTR };
}

function drawBillCorruptionObstacle(o, cx, scale) {
  const type = o.billObjectType;
  const shape = type === "bus"
    ? { width: 112, height: 140, top: "#93c5fd", side: "#1d4ed8" }
    : type === "car"
      ? { width: 104, height: 72, top: "#fca5a5", side: "#b91c1c" }
      : type === "barrier"
        ? { width: 146, height: 54, top: "#fef3c7", side: "#92400e" }
        : { width: 156, height: 46, top: "#cbd5e1", side: "#475569" };
  const box = drawBox3D(cx, o.z, o.z + o.depth, shape.width, shape.height, 0, o.color, shape.top, shape.side);
  const left = box.fTL.x;
  const top = box.fTL.y;
  const frontWidth = box.fTR.x - box.fTL.x;
  const frontHeight = box.fBL.y - box.fTL.y;
  const drawFeature = (name, draw) => {
    if (!o.billCorruptFake || o.billMissingFeature !== name) draw();
  };

  ctx.save();
  ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
  ctx.lineWidth = Math.max(1, 2 * scale);
  ctx.strokeRect(left, top, frontWidth, frontHeight);

  if (type === "bus") {
    drawFeature("windshield", () => {
      ctx.fillStyle = "#bfdbfe";
      ctx.fillRect(left + frontWidth * 0.18, top + frontHeight * 0.12, frontWidth * 0.64, frontHeight * 0.3);
    });
    drawFeature("left-headlight", () => {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(left + frontWidth * 0.1, top + frontHeight * 0.7, frontWidth * 0.15, frontHeight * 0.11);
    });
    drawFeature("right-headlight", () => {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(left + frontWidth * 0.75, top + frontHeight * 0.7, frontWidth * 0.15, frontHeight * 0.11);
    });
    drawFeature("front-grille", () => {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = Math.max(1, 1.2 * scale);
      for (let line = 0; line < 3; line++) {
        const y = top + frontHeight * (0.52 + line * 0.055);
        ctx.beginPath();
        ctx.moveTo(left + frontWidth * 0.34, y);
        ctx.lineTo(left + frontWidth * 0.66, y);
        ctx.stroke();
      }
    });
  } else if (type === "car") {
    drawFeature("windshield", () => {
      ctx.fillStyle = "#bfdbfe";
      ctx.beginPath();
      ctx.moveTo(left + frontWidth * 0.22, top + frontHeight * 0.12);
      ctx.lineTo(left + frontWidth * 0.78, top + frontHeight * 0.12);
      ctx.lineTo(left + frontWidth * 0.88, top + frontHeight * 0.48);
      ctx.lineTo(left + frontWidth * 0.12, top + frontHeight * 0.48);
      ctx.closePath();
      ctx.fill();
    });
    drawFeature("left-headlight", () => {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(left + frontWidth * 0.08, top + frontHeight * 0.68, frontWidth * 0.18, frontHeight * 0.14);
    });
    drawFeature("right-headlight", () => {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(left + frontWidth * 0.74, top + frontHeight * 0.68, frontWidth * 0.18, frontHeight * 0.14);
    });
    drawFeature("license-plate", () => {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(left + frontWidth * 0.37, top + frontHeight * 0.73, frontWidth * 0.26, frontHeight * 0.11);
    });
  } else if (type === "barrier") {
    ["left-stripe", "middle-stripe", "right-stripe"].forEach((name, index) => {
      drawFeature(name, () => {
        ctx.save();
        ctx.translate(left + frontWidth * (0.17 + index * 0.33), top + frontHeight * 0.5);
        ctx.rotate(-0.45);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(-frontWidth * 0.055, -frontHeight * 0.45, frontWidth * 0.11, frontHeight * 0.9);
        ctx.restore();
      });
    });
    drawFeature("warning-lamp", () => {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(left + frontWidth * 0.5, top + frontHeight * 0.24, Math.max(2, frontHeight * 0.11), 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    drawFeature("support-post", () => {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(left + frontWidth * 0.08, top + frontHeight * 0.42, Math.max(1, frontWidth * 0.06), frontHeight * 0.58);
    });
    drawFeature("left-arrow", () => {
      ctx.fillStyle = "#f8fafc";
      ctx.font = `900 ${Math.max(7, Math.floor(frontHeight * 0.5))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("←", left + frontWidth * 0.23, top + frontHeight * 0.5);
    });
    drawFeature("center-text", () => {
      ctx.fillStyle = "#f8fafc";
      ctx.font = `900 ${Math.max(6, Math.floor(frontHeight * 0.34))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DASH", left + frontWidth * 0.5, top + frontHeight * 0.5);
    });
    drawFeature("right-lamp", () => {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(left + frontWidth * 0.82, top + frontHeight * 0.5, Math.max(2, frontHeight * 0.12), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

function drawKeycapBlock(ctx, x, y, scale, keyLabel = "CTRL") {
  const kw = 66 * scale;
  const kh = 34 * scale;
  const depth = 16 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = Math.max(1.2, 2 * scale);
  ctx.beginPath();
  ctx.moveTo(-kw * 0.54, 0);
  ctx.lineTo(kw * 0.54, 0);
  ctx.lineTo(kw * 0.46, -kh * 0.85);
  ctx.lineTo(-kw * 0.46, -kh * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(-kw * 0.54, -depth * 0.35, kw * 1.08, depth * 0.68, 4 * scale);
  ctx.fill();
  ctx.stroke();

  const topGradient = ctx.createLinearGradient(0, -kh - depth * 0.35, 0, -depth * 0.2);
  topGradient.addColorStop(0, "#f8fafc");
  topGradient.addColorStop(0.65, "#e2e8f0");
  topGradient.addColorStop(1, "#94a3b8");
  ctx.fillStyle = topGradient;
  ctx.strokeStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.moveTo(-kw * 0.48, -depth * 0.25);
  ctx.lineTo(kw * 0.48, -depth * 0.25);
  ctx.lineTo(kw * 0.4, -kh * 0.92 - depth * 0.25);
  ctx.lineTo(-kw * 0.4, -kh * 0.92 - depth * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.font = `900 ${Math.max(9, Math.round(16 * scale))}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(keyLabel, 0, -kh * 0.48 - depth * 0.25);
  ctx.restore();
}

function drawBitBlock(ctx, x, y, scale, bit = "1") {
  const bw = 54 * scale;
  const bh = 58 * scale;
  const depth = 14 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#064e3b";
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = Math.max(1.2, 2 * scale);
  ctx.beginPath();
  ctx.roundRect(-bw * 0.5 + depth * 0.45, -bh - depth * 0.35, bw, bh, 6 * scale);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#022c22";
  ctx.strokeStyle = "#86efac";
  ctx.beginPath();
  ctx.roundRect(-bw * 0.5, -bh, bw, bh, 6 * scale);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ecfdf5";
  ctx.font = `900 ${Math.max(18, Math.round(34 * scale))}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(bit, 0, -bh * 0.48);
  ctx.restore();
}

function drawErrorDialogBlock(ctx, x, y, scale, buttonLabel = "OK") {
  const bw = 64 * scale;
  const bh = 42 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#cbd5e1";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = Math.max(1.2, 2 * scale);
  ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
  ctx.strokeRect(-bw * 0.5, -bh * 0.5, bw, bh);
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(-bw * 0.5 + 2, -bh * 0.5 + 2, bw - 4, bh * 0.28);
  ctx.fillStyle = "#fff";
  ctx.font = `900 ${Math.max(6, Math.round(7.5 * scale))}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ERROR.EXE", 0, -bh * 0.35);
  ctx.fillStyle = "#e2e8f0";
  ctx.strokeStyle = "#334155";
  ctx.fillRect(-bw * 0.34, 0, bw * 0.68, bh * 0.34);
  ctx.strokeRect(-bw * 0.34, 0, bw * 0.68, bh * 0.34);
  ctx.fillStyle = "#0f172a";
  ctx.font = `900 ${Math.max(7, Math.round(10 * scale))}px monospace`;
  ctx.fillText(buttonLabel, 0, bh * 0.17);
  ctx.restore();
}

function drawSecurityShield(ctx, x, y, radius, color = "#fb7185", runTime = 0) {
  const pulse = 1 + Math.sin(runTime * 14) * 0.1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.lineTo(radius * 0.86, -radius * 0.45);
  ctx.lineTo(radius * 0.78, radius * 0.45);
  ctx.lineTo(0, radius * 1.05);
  ctx.lineTo(-radius * 0.78, radius * 0.45);
  ctx.lineTo(-radius * 0.86, -radius * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = color;
  ctx.fillRect(-radius * 0.16, -radius * 0.48, radius * 0.32, radius * 0.58);
  ctx.beginPath();
  ctx.arc(0, radius * 0.34, radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.28, runTime * 8, runTime * 8 + Math.PI * 0.7);
  ctx.stroke();
  ctx.restore();
}

function drawFlamingMeteoroid(ctx, x, y, radius, angle, runTime) {
  const tailLength = radius * 3.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const tailGradient = ctx.createLinearGradient(-tailLength, 0, 0, 0);
  tailGradient.addColorStop(0, "rgba(251, 146, 60, 0)");
  tailGradient.addColorStop(0.6, "rgba(244, 63, 94, 0.65)");
  tailGradient.addColorStop(1, "rgba(254, 240, 138, 0.95)");
  ctx.fillStyle = tailGradient;
  ctx.beginPath();
  ctx.moveTo(-tailLength, 0);
  ctx.lineTo(0, -radius * 0.85);
  ctx.lineTo(0, radius * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(runTime * 6);
  ctx.shadowColor = "#fb7185";
  ctx.shadowBlur = 18 * Math.max(0.7, radius / 30);
  const rockGradient = ctx.createRadialGradient(
    -radius * 0.25,
    -radius * 0.25,
    radius * 0.1,
    0,
    0,
    radius
  );
  rockGradient.addColorStop(0, "#fef08a");
  rockGradient.addColorStop(0.55, "#f97316");
  rockGradient.addColorStop(1, "#9f1239");
  ctx.fillStyle = rockGradient;
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = Math.max(1, radius * 0.08);
  ctx.beginPath();
  for (let vertex = 0; vertex < 7; vertex++) {
    const vertexAngle = (vertex / 7) * Math.PI * 2;
    const vertexRadius = radius * (vertex % 2 === 0 ? 1 : 0.78);
    const vertexX = Math.cos(vertexAngle) * vertexRadius;
    const vertexY = Math.sin(vertexAngle) * vertexRadius;
    if (vertex === 0) ctx.moveTo(vertexX, vertexY);
    else ctx.lineTo(vertexX, vertexY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMeteoroidTargetMarker(ctx, x, y, scale, runTime) {
  const pulse = 1 + Math.sin(runTime * 10) * 0.12;
  const markerScale = Math.max(0.45, scale);
  ctx.save();
  ctx.fillStyle = "rgba(249, 115, 22, 0.2)";
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * markerScale, 22 * markerScale * pulse, 8 * markerScale * pulse, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(251, 113, 133, 0.9)";
  ctx.lineWidth = Math.max(1.5, 2.5 * markerScale);
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * markerScale, 18 * markerScale * pulse, 6 * markerScale * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(254, 240, 138, 0.9)";
  ctx.lineWidth = Math.max(1, 1.5 * markerScale);
  ctx.beginPath();
  ctx.moveTo(x - 6 * markerScale, y + 2 * markerScale);
  ctx.lineTo(x + 6 * markerScale, y + 2 * markerScale);
  ctx.moveTo(x, y - 2 * markerScale);
  ctx.lineTo(x, y + 6 * markerScale);
  ctx.stroke();
  ctx.restore();
}

function drawMeteoroidImpact(ctx, x, y, scale, remaining) {
  const duration = 0.55;
  const progress = 1 - Math.min(1, remaining / duration);
  const effectScale = Math.max(0.45, scale);
  const alpha = 1 - progress;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#fb923c";
  ctx.lineWidth = Math.max(1.5, 4 * effectScale * (1 - progress * 0.55));
  ctx.beginPath();
  ctx.ellipse(
    x,
    y + 2 * effectScale,
    (10 + 54 * progress) * effectScale,
    (4 + 18 * progress) * effectScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();
  for (let spark = 0; spark < 6; spark++) {
    const angle = (spark / 6) * Math.PI * 2;
    const distance = (8 + 36 * progress) * effectScale;
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(
      x + Math.cos(angle) * distance,
      y + Math.sin(angle) * distance * 0.35,
      Math.max(1, 2.5 * effectScale * (1 - progress)),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}

function drawBillObstacle(o, cx, pF, scale) {
  if (o.billStyle === "corruption") {
    drawBillCorruptionObstacle(o, cx, scale);
    return;
  }

  if (o.billStyle === "keyboard") {
    drawKeycapBlock(ctx, pF.x, pF.y, scale * 1.5, o.billLabel || "CTRL");
    return;
  }
  if (o.billStyle === "binary") {
    drawBitBlock(ctx, pF.x, pF.y, scale * 1.5, (o.billLabel || "1")[0]);
    return;
  }
  if (o.billStyle === "error_dialog") {
    const dialogScale = Math.min(scale * 2.4, 1);
    drawErrorDialogBlock(ctx, pF.x, pF.y - 22 * dialogScale, dialogScale, o.billLabel || "OK");
    return;
  }
  if (o.billStyle === "firewall") {
    const shieldScale = scale * 1.5;
    const radius = 30 * shieldScale;
    drawSecurityShield(ctx, pF.x, pF.y - radius * 0.7, radius, "#fb7185", runTime);
    return;
  }
  if (o.billStyle === "meteoroid") {
    const radius = Math.max(7, 34 * scale);
    const angle = Math.PI * 0.5 + Math.sin(runTime * 3 + o.z * 0.01) * 0.12;
    drawFlamingMeteoroid(ctx, pF.x, pF.y, radius, angle, runTime);
    return;
  }

  const settings = o.billStyle === "end_task"
    ? { width: 132, height: 78, front: "#b91c1c", top: "#fb7185", side: "#7f1d1d" }
    : { width: 132, height: 74, front: "#cbd5e1", top: "#eff6ff", side: "#64748b" };

  ctx.save();
  if (o.billStyle === "end_task") {
    const warning = 0.14 + Math.abs(Math.sin(runTime * 9 + o.z * 0.01)) * 0.16;
    ctx.fillStyle = `rgba(239, 68, 68, ${warning})`;
    ctx.beginPath();
    ctx.ellipse(pF.x, pF.y - 3 * scale, 74 * scale, 18 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    const tail = ctx.createLinearGradient(pF.x, pF.y - 104 * scale, pF.x, pF.y - 12 * scale);
    tail.addColorStop(0, "rgba(248, 113, 113, 0)");
    tail.addColorStop(1, "rgba(248, 113, 113, 0.72)");
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(pF.x - 14 * scale, pF.y - 14 * scale);
    ctx.lineTo(pF.x, pF.y - 112 * scale);
    ctx.lineTo(pF.x + 14 * scale, pF.y - 14 * scale);
    ctx.closePath();
    ctx.fill();
  }

  const box = drawBox3D(cx, o.z, o.z + o.depth, settings.width, settings.height, 0, settings.front, settings.top, settings.side);
  const left = box.fTL.x;
  const top = box.fTL.y;
  const frontWidth = box.fTR.x - box.fTL.x;
  const frontHeight = box.fBL.y - box.fTL.y;

  if (o.billStyle === "end_task") {
    ctx.fillStyle = "#450a0a";
    ctx.fillRect(left, top, frontWidth, frontHeight);
    const gradient = ctx.createLinearGradient(left, top, left + frontWidth, top + frontHeight);
    gradient.addColorStop(0, "#ef4444");
    gradient.addColorStop(1, "#7f1d1d");
    ctx.fillStyle = gradient;
    ctx.fillRect(left + frontWidth * 0.08, top + frontHeight * 0.12, frontWidth * 0.84, frontHeight * 0.76);
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeRect(left + frontWidth * 0.08, top + frontHeight * 0.12, frontWidth * 0.84, frontHeight * 0.76);
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${Math.max(8, Math.floor(15 * scale))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(o.billLabel || "END TASK", left + frontWidth * 0.5, top + frontHeight * 0.5);
  } else {
    ctx.fillStyle = settings.front;
    ctx.fillRect(left, top, frontWidth, frontHeight);
    ctx.strokeStyle = settings.side;
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeRect(left, top, frontWidth, frontHeight);
  }

  if (o.glitchTimer > 0) {
    const alpha = Math.min(1, o.glitchTimer / 0.65);
    ctx.globalAlpha = alpha * 0.8;
    ctx.lineWidth = Math.max(1, 3 * scale);
    ctx.strokeStyle = "#00f5ff";
    ctx.strokeRect(left - 3 * scale, top, frontWidth, frontHeight);
    ctx.strokeStyle = "#ff00aa";
    ctx.strokeRect(left + 3 * scale, top + 2 * scale, frontWidth, frontHeight);
    ctx.fillStyle = "#fff";
    ctx.fillRect(left, top + frontHeight * (0.24 + (runTime * 2 % 0.45)), frontWidth, Math.max(1, 2 * scale));
  }
  ctx.restore();
}

function drawObstacle(o) {
  if (o.z > MAX_VIEW_Z || o.z + o.depth < -80) return;
  const cx = laneWorldXAtZ(o.lane, o.z);
  const pF = project3D(cx, 0, o.z);
  const s = pF.scale;
  if (s <= 0.04) return;

  if (o.jeffreyLaser || o.jeffreyRelayAttack || o.jeffreyRush) {
    const farLeft = project3D(cx - LANE_WIDTH * 0.44, 0, o.z + o.depth);
    const farRight = project3D(cx + LANE_WIDTH * 0.44, 0, o.z + o.depth);
    const nearLeft = project3D(cx - LANE_WIDTH * 0.44, 0, o.z);
    const nearRight = project3D(cx + LANE_WIDTH * 0.44, 0, o.z);
    const color = o.jeffreyLaser ? "#ef4444" : o.jeffreyRelayAttack ? "#facc15" : "#38bdf8";
    ctx.save();
    ctx.fillStyle = `rgba(${o.jeffreyLaser ? "239,68,68" : o.jeffreyRelayAttack ? "250,204,21" : "56,189,248"}, 0.3)`;
    ctx.beginPath();
    ctx.moveTo(farLeft.x, farLeft.y);
    ctx.lineTo(farRight.x, farRight.y);
    ctx.lineTo(nearRight.x, nearRight.y);
    ctx.lineTo(nearLeft.x, nearLeft.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14 * s;
    ctx.lineWidth = Math.max(2, 5 * s);
    ctx.beginPath();
    ctx.moveTo(farLeft.x, farLeft.y - 8 * s);
    ctx.lineTo(farRight.x, farRight.y - 8 * s);
    ctx.moveTo(nearLeft.x, nearLeft.y - 8 * s);
    ctx.lineTo(nearRight.x, nearRight.y - 8 * s);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const isBillDropping = o.billDropTimer > 0 && o.billDropDuration > 0;
  if (o.billStyle === "meteoroid") {
    if (isBillDropping) drawMeteoroidTargetMarker(ctx, pF.x, pF.y, s, runTime);
    if (o.billMeteorImpactTimer > 0) drawMeteoroidImpact(ctx, pF.x, pF.y, s, o.billMeteorImpactTimer);
  }
  if (isBillDropping) {
    const isUltimateDrop = o.billStyle === "keyboard" || o.billStyle === "binary";
    const dropProgress = 1 - Math.min(1, o.billDropTimer / o.billDropDuration);
    const fallDistance = isUltimateDrop ? Math.max(0, pF.y - height * 0.15) : height * 0.42;
    const dropOffset = isUltimateDrop
      ? fallDistance * (1 - dropProgress * dropProgress)
      : fallDistance * (1 - dropProgress);
    ctx.save();
    ctx.translate(0, -dropOffset);
    const trailTop = pF.y - Math.max(dropOffset, 18 * s);
    const trailColor = o.billStyle === "binary" ? "74, 222, 128" : "56, 189, 248";
    const trail = ctx.createLinearGradient(pF.x, trailTop, pF.x, pF.y - 12 * s);
    trail.addColorStop(0, `rgba(${trailColor}, 0)`);
    trail.addColorStop(1, `rgba(${trailColor}, 0.85)`);
    ctx.strokeStyle = trail;
    ctx.lineWidth = Math.max(2, (isUltimateDrop ? 10 : 8) * s);
    ctx.beginPath();
    ctx.moveTo(pF.x, trailTop);
    ctx.lineTo(pF.x, pF.y - 12 * s);
    ctx.stroke();
  }

  if (o.princeMotorcade) {
    ctx.save();
    const launchProgress = Math.min(1, (o.princeMotorcadeElapsed || 0) / 0.65);
    const isTelegraphing = o.princeMotorcadeDelay > 0;
    ctx.fillStyle = `rgba(250, 204, 21, ${0.12 + launchProgress * 0.2})`;
    ctx.beginPath();
    ctx.ellipse(pF.x, pF.y - 22 * s, 72 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const exhaustFade = Math.max(0, 1 - (o.princeMotorcadeElapsed || 0) / 1.3);
    if (isTelegraphing || exhaustFade > 0) {
      const intensity = isTelegraphing ? 1 : exhaustFade;
      const smokeScale = Math.max(s, 0.38);
      const pulse = Math.sin(runTime * (isTelegraphing ? 9 : 20) + o.lane) * 0.5;
      const smoke = ctx.createLinearGradient(pF.x, pF.y - 20 * smokeScale, pF.x, pF.y - 96 * smokeScale);
      smoke.addColorStop(0, `rgba(248, 250, 252, ${0.88 * intensity})`);
      smoke.addColorStop(1, "rgba(148, 163, 184, 0)");
      ctx.fillStyle = smoke;
      ctx.beginPath();
      ctx.ellipse(pF.x, pF.y - (42 + pulse * 5) * smokeScale, (20 + Math.abs(pulse) * 5) * smokeScale, 48 * smokeScale, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let puff = 0; puff < (isTelegraphing ? 5 : 3); puff++) {
        const puffPhase = runTime * (isTelegraphing ? 3.2 : 7) + puff * 1.7 + o.lane;
        const puffX = pF.x + Math.sin(puffPhase) * (8 + puff * 4) * smokeScale;
        const puffY = pF.y - (24 + puff * 15 + Math.abs(Math.sin(puffPhase)) * 9) * smokeScale;
        const puffSize = (12 + puff * 2 + Math.abs(Math.sin(puffPhase)) * 4) * smokeScale;
        ctx.fillStyle = `rgba(${isTelegraphing ? "241, 245, 249" : "203, 213, 225"}, ${0.88 * intensity})`;
        ctx.beginPath();
        ctx.ellipse(puffX, puffY, puffSize, puffSize * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!isTelegraphing && launchProgress > 0.05 && exhaustFade > 0) {
      const smokeScale = Math.max(s, 0.38);
      const exhaustGlow = ctx.createRadialGradient(pF.x, pF.y - 27 * smokeScale, 1, pF.x, pF.y - 27 * smokeScale, 30 * smokeScale);
      exhaustGlow.addColorStop(0, `rgba(251, 191, 36, ${0.8 * launchProgress * exhaustFade})`);
      exhaustGlow.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = exhaustGlow;
      ctx.beginPath();
      ctx.ellipse(pF.x, pF.y - 27 * smokeScale, 30 * smokeScale, 13 * smokeScale, 0, 0, Math.PI * 2);
      ctx.fill();
      const trail = ctx.createLinearGradient(pF.x, pF.y - 35 * smokeScale, pF.x, pF.y - 130 * smokeScale);
      trail.addColorStop(0, `rgba(250, 204, 21, ${0.7 * launchProgress * exhaustFade})`);
      trail.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.strokeStyle = trail;
      ctx.lineWidth = Math.max(2, 14 * smokeScale);
      ctx.beginPath();
      ctx.moveTo(pF.x, pF.y - 30 * smokeScale);
      ctx.lineTo(pF.x + Math.sin(runTime * 14 + o.lane) * 10 * smokeScale, pF.y - 130 * smokeScale);
      ctx.stroke();
    }

    const car = drawBox3D(cx, o.z, o.z + o.depth, 112, 72, 8, "#eab308", "#fde047", "#a16207");
    ctx.fillStyle = "#172554";
    ctx.fillRect(car.fTL.x + 18 * s, car.fTL.y + 12 * s, (car.fTR.x - car.fTL.x) - 36 * s, 18 * s);
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.ellipse(car.fBL.x + 20 * s, car.fBL.y - 4 * s, 11 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(car.fBR.x - 20 * s, car.fBR.y - 4 * s, 11 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(car.fBL.x + 8 * s, car.fBL.y - 17 * s, 13 * s, 7 * s);
    ctx.fillRect(car.fBR.x - 21 * s, car.fBR.y - 17 * s, 13 * s, 7 * s);
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(car.fTL.x + 8 * s, car.fTL.y + 16 * s, 10 * s, 6 * s);
    ctx.fillRect(car.fTR.x - 18 * s, car.fTR.y + 16 * s, 10 * s, 6 * s);
    if (isTelegraphing || exhaustFade > 0) {
      const smokeScale = Math.max(s, 0.52);
      const intensity = isTelegraphing ? 1 : exhaustFade;
      const puffCount = isTelegraphing ? 5 : 3;
      for (let puff = 0; puff < puffCount; puff++) {
        const puffPhase = runTime * (isTelegraphing ? 3.2 : 7) + puff * 1.7 + o.lane;
        const puffX = pF.x + Math.sin(puffPhase) * (8 + puff * 5) * smokeScale;
        const puffY = pF.y - (96 + puff * 20 + Math.abs(Math.sin(puffPhase)) * 10) * smokeScale;
        const puffRadius = (12 + puff * 2) * smokeScale;
        ctx.fillStyle = `rgba(241, 245, 249, ${0.72 * intensity})`;
        ctx.beginPath();
        ctx.ellipse(puffX, puffY, puffRadius, puffRadius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(148, 163, 184, ${0.3 * intensity})`;
        ctx.beginPath();
        ctx.ellipse(puffX + puffRadius * 0.2, puffY + puffRadius * 0.2, puffRadius * 0.65, puffRadius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    if (isBillDropping) ctx.restore();
    return;
  }

  if (o.princeHelicopter) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(pF.x, pF.y, 58 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const heli = drawBox3D(cx, o.z, o.z + o.depth, 132, 54, 54, "#64748b", "#cbd5e1", "#334155");
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = Math.max(2, 3 * s);
    ctx.beginPath();
    ctx.moveTo(heli.fTL.x - 28 * s, heli.fTL.y - 8 * s);
    ctx.lineTo(heli.fTR.x + 28 * s, heli.fTR.y - 8 * s);
    ctx.moveTo(pF.x, heli.fTL.y - 8 * s);
    ctx.lineTo(pF.x, heli.fTL.y + 16 * s);
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(pF.x - 24 * s, pF.y - 32 * s, 7 * s, 0, Math.PI * 2);
    ctx.arc(pF.x + 24 * s, pF.y - 32 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (isBillDropping) ctx.restore();
    return;
  }

  if (o.princePizzaBox) {
    ctx.save();
    ctx.translate(pF.x, pF.y - 40 * s);
    ctx.rotate(runTime * 3.2);
    ctx.fillStyle = "#f97316";
    ctx.fillRect(-38 * s, -38 * s, 76 * s, 76 * s);
    ctx.strokeStyle = "#fef3c7";
    ctx.lineWidth = Math.max(2, 4 * s);
    ctx.strokeRect(-38 * s, -38 * s, 76 * s, 76 * s);
    ctx.fillStyle = "#991b1b";
    ctx.font = `900 ${18 * s}px system-ui`;
    ctx.textAlign = "center";
    ctx.fillText("PIZZA", 0, 7 * s);
    ctx.restore();
    if (isBillDropping) ctx.restore();
    return;
  }

  if (o.princeFootman) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(pF.x, pF.y, 54 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const cart = drawBox3D(cx, o.z, o.z + o.depth, 104, 58, 8, "#64748b", "#e2e8f0", "#334155");
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(cart.fTL.x + 16 * s, cart.fTL.y + 12 * s, (cart.fTR.x - cart.fTL.x) - 32 * s, 10 * s);
    ctx.fillStyle = "#fef3c7";
    ctx.font = `900 ${12 * s}px system-ui`;
    ctx.textAlign = "center";
    ctx.fillText("TEA", (cart.fTL.x + cart.fTR.x) * 0.5, cart.fTL.y + 42 * s);
    const pathEndLane = Math.max(0, Math.min(laneCount - 1, o.lane + (o.princeDirection || 1) * 0.5));
    const pathStart = project3D(cx, 14, o.z + 100);
    const pathEnd = project3D(laneWorldXAtZ(pathEndLane, o.z + 320), 14, o.z + 320);
    ctx.strokeStyle = "rgba(248, 250, 252, 0.78)";
    ctx.lineWidth = Math.max(1.5, 2 * s);
    ctx.setLineDash([5 * s, 5 * s]);
    ctx.beginPath();
    ctx.moveTo(pathStart.x, pathStart.y);
    ctx.lineTo(pathEnd.x, pathEnd.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    if (isBillDropping) ctx.restore();
    return;
  }

  if (o.billTrafficAmbush) {
    ctx.save();
    const pulse = 0.55 + Math.abs(Math.sin(runTime * 10 + o.z * 0.015)) * 0.35;
    const trail = ctx.createLinearGradient(pF.x, pF.y - 118 * s, pF.x, pF.y - 18 * s);
    trail.addColorStop(0, "rgba(248, 113, 113, 0)");
    trail.addColorStop(1, `rgba(248, 113, 113, ${pulse})`);
    ctx.strokeStyle = trail;
    ctx.lineWidth = Math.max(2, 10 * s);
    ctx.beginPath();
    ctx.moveTo(pF.x, pF.y - 118 * s);
    ctx.lineTo(pF.x, pF.y - 22 * s);
    ctx.stroke();
    ctx.fillStyle = "#fecaca";
    ctx.beginPath();
    ctx.moveTo(pF.x, pF.y - 12 * s);
    ctx.lineTo(pF.x - 8 * s, pF.y - 28 * s);
    ctx.lineTo(pF.x + 8 * s, pF.y - 28 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (o.billStyle) {
    drawBillObstacle(o, cx, pF, s);
    if (isBillDropping) ctx.restore();
    return;
  }

  if (o.type === "black_hole") {
    const r = 130 * s;
    const cy = pF.y - 60 * s;
    const glow = ctx.createRadialGradient(pF.x, cy, r * 0.2, pF.x, cy, r);
    glow.addColorStop(0, "#000000");
    glow.addColorStop(0.45, "#6b21a8");
    glow.addColorStop(0.75, "rgba(192, 132, 252, 0.55)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(pF.x, cy, r * 1.15, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = Math.max(2, 4 * s);
    ctx.beginPath(); ctx.ellipse(pF.x, cy, r * 0.85, r * 0.24, Math.sin(runTime * 4) * 0.15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#000000"; ctx.beginPath(); ctx.arc(pF.x, cy, r * 0.38, 0, Math.PI * 2); ctx.fill();
    if (isBillDropping) ctx.restore();
    return;
  }

  if (o.type === "bus" || o.type === "fake_bus") {
    const isFake = o.type === "fake_bus";
    const nearPlayer = isFake && o.z < PLAYER_Z + 480;
    ctx.save();
    if (nearPlayer) ctx.globalAlpha = 0.52 + Math.sin(runTime * 36) * 0.3;
    const w = 112, h = 140;
    const bColor = o.color;
    const sideC = bColor === "#eab308" ? "#ca8a04" : "#0369a1";
    const topC = bColor === "#eab308" ? "#fde047" : "#38bdf8";

    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(pF.x, pF.y, 64 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const f = drawBox3D(cx, o.z, o.z + o.depth, w, h, 14, bColor, topC, sideC);
    const fw = f.fTR.x - f.fTL.x, fh = f.fBL.y - f.fTL.y;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(f.fBL.x + fw * 0.06, f.fBL.y - 2 * s, fw * 0.16, 16 * s);
    ctx.fillRect(f.fBR.x - fw * 0.22, f.fBR.y - 2 * s, fw * 0.16, 16 * s);
    ctx.fillRect(f.fTL.x + fw * 0.12, f.fTL.y + fh * 0.08, fw * 0.76, fh * 0.1);
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(f.fTL.x + fw * 0.1, f.fTL.y + fh * 0.24, fw * 0.8, fh * 0.34);
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(f.fTL.x + fw * 0.2, f.fBL.y - fh * 0.16, 7 * s, 0, Math.PI * 2);
    ctx.arc(f.fTR.x - fw * 0.2, f.fBR.y - fh * 0.16, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(f.fBL.x, f.fBL.y - fh * 0.08, fw, fh * 0.1);

    if (nearPlayer) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = Math.max(2, 3 * s);
      ctx.strokeRect(f.fTL.x, f.fTL.y, fw, fh);
      ctx.fillStyle = "#fef08a";
      ctx.font = `bold ${Math.max(8, Math.floor(15 * s))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("FAKE", (f.fTL.x + f.fTR.x) * 0.5, f.fTL.y + fh * 0.72);
    }
    ctx.restore();
  } else if (o.type === "car") {
    const w = 104, hLow = 44, hCab = 34;
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(pF.x, pF.y, 58 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const body = drawBox3D(cx, o.z, o.z + o.depth, w, hLow, 10, o.color, o.color, "#1e293b");
    const bw = body.fTR.x - body.fTL.x, bh = body.fBL.y - body.fTL.y;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(body.fBL.x + bw * 0.05, body.fBL.y - 2 * s, bw * 0.18, 12 * s);
    ctx.fillRect(body.fBR.x - bw * 0.23, body.fBR.y - 2 * s, bw * 0.18, 12 * s);

    const cab = drawBox3D(cx, o.z + 32, o.z + o.depth - 28, w * 0.82, hCab, 10 + hLow, "#1e3a8a", "#e2e8f0", "#0f172a");
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.strokeRect(cab.fTL.x, cab.fTL.y, cab.fTR.x - cab.fTL.x, cab.fBL.y - cab.fTL.y);

    ctx.fillStyle = "#fef08a";
    ctx.fillRect(body.fTL.x + bw * 0.1, body.fTL.y + bh * 0.26, bw * 0.18, bh * 0.28);
    ctx.fillRect(body.fTR.x - bw * 0.28, body.fTR.y + bh * 0.26, bw * 0.18, bh * 0.28);
  } else if (o.type === "barrier") {
    const w = 112, h = 42;
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(pF.x, pF.y, 62 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const b = drawBox3D(cx, o.z, o.z + 24, w, h, 0, "#f97316", "#fdba74", "#ea580c");
    const bw = b.fTR.x - b.fTL.x, bh = b.fBL.y - b.fTL.y;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(b.fTL.x + bw * 0.15, b.fTL.y, bw * 0.15, bh);
    ctx.fillRect(b.fTL.x + bw * 0.45, b.fTL.y, bw * 0.15, bh);
    ctx.fillRect(b.fTL.x + bw * 0.75, b.fTL.y, bw * 0.15, bh);

    [-w * 0.56, w * 0.56].forEach((offX) => {
      const cP = project3D(cx + offX, 0, o.z);
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.moveTo(cP.x, cP.y - 36 * s);
      ctx.lineTo(cP.x - 13 * s, cP.y);
      ctx.lineTo(cP.x + 13 * s, cP.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(cP.x - 6 * s, cP.y - 18 * s, 12 * s, 6 * s);
    });
  } else if (o.type === "gantry") {
    const w = 136, signBottom = 92, signH = 54;
    const pL = project3D(cx - w * 0.5, 0, o.z);
    const pR = project3D(cx + w * 0.5, 0, o.z);
    ctx.fillStyle = "#475569";
    ctx.fillRect(pL.x - 6 * s, pL.y - (signBottom + signH) * s, 12 * s, (signBottom + signH) * s);
    ctx.fillRect(pR.x - 6 * s, pR.y - (signBottom + signH) * s, 12 * s, (signBottom + signH) * s);
    const sg = drawBox3D(cx, o.z, o.z + 22, w, signH, signBottom, "#15803d", "#22c55e", "#166534");
    const sw = sg.fTR.x - sg.fTL.x, sh = sg.fBL.y - sg.fTL.y;
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = Math.max(1, 2.5 * s);
    ctx.strokeRect(sg.fTL.x + 2, sg.fTL.y + 2, sw - 4, sh - 4);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${Math.max(8, Math.floor(20 * s))}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("SLIDE", (sg.fTL.x + sg.fTR.x) * 0.5, sg.fTL.y + sh * 0.52);
  }

  if (isBillDropping) ctx.restore();

  if (o.billTrafficAmbush) {
    const bodyWidth = o.type === "bus" ? 124 : 116;
    const bodyHeight = o.type === "bus" ? 154 : 82;
    const topLeft = project3D(cx - bodyWidth * 0.5, bodyHeight, o.z);
    const bottomRight = project3D(cx + bodyWidth * 0.5, 0, o.z);
    const pulse = 0.6 + Math.abs(Math.sin(runTime * 10 + o.z * 0.015)) * 0.35;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = Math.max(2, 3 * s);
    ctx.shadowColor = "#ef4444";
    ctx.shadowBlur = 12 * s;
    ctx.strokeRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);
    ctx.fillStyle = "#fee2e2";
    ctx.font = `900 ${Math.max(6, Math.floor(12 * s))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("INCOMING", pF.x, topLeft.y - 2 * s);
    ctx.restore();
  }
}

function drawCoin(c) {
  if (c.z > MAX_VIEW_Z || c.z < -40) return;
  const cx = laneWorldXAtZ(c.lane, c.z);
  const p = project3D(cx, c.y, c.z);
  const gP = project3D(cx, 0, c.z);
  const r = 18 * p.scale;
  if (r < 2) return;

  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(gP.x, gP.y, r * 0.72, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  if (c.snackType) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (c.snackType === "samosa") {
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = "#fef3c7";
      ctx.lineWidth = Math.max(1, 2 * p.scale);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, r * 0.58);
      ctx.lineTo(-r * 0.78, r * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.arc(-r * 0.2, r * 0.25, Math.max(1, r * 0.06), 0, Math.PI * 2);
      ctx.arc(r * 0.18, r * 0.05, Math.max(1, r * 0.06), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = Math.max(1, 2 * p.scale);
      ctx.beginPath();
      ctx.moveTo(-r * 0.58, -r * 0.5);
      ctx.lineTo(r * 0.52, -r * 0.5);
      ctx.lineTo(r * 0.4, r * 0.62);
      ctx.lineTo(-r * 0.42, r * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = Math.max(2, r * 0.28);
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 0.12);
      ctx.lineTo(r * 0.44, -r * 0.12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.6, 0, r * 0.24, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${Math.max(7, 9 * p.scale)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(c.snackType === "samosa" ? "SAMOSA" : "CHAI", 0, r * 0.72);
    ctx.restore();
    return;
  }

  const spin = Math.cos(runTime * 5.2 + c.z * 0.03);
  const thick = Math.abs(spin);
  ctx.save(); ctx.translate(p.x, p.y);
  ctx.fillStyle = "#b45309";
  ctx.beginPath();
  ctx.ellipse(3 * p.scale * (spin >= 0 ? -1 : 1), 0, Math.max(2, r * thick), r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(2, r * thick), r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = Math.max(1, 2.2 * p.scale); ctx.stroke();
  if (c.glitchTimer > 0) {
    ctx.globalAlpha = Math.min(1, c.glitchTimer / 0.65) * 0.85;
    ctx.strokeStyle = "#00f5ff";
    ctx.lineWidth = Math.max(1, 2 * p.scale);
    ctx.strokeRect(-r - 3 * p.scale, -r * 0.3, r * 2, r * 0.6);
    ctx.strokeStyle = "#ff00aa";
    ctx.strokeRect(-r + 3 * p.scale, -r * 0.15, r * 2, r * 0.6);
  }
  ctx.restore();
}

function drawPowerup(pw) {
  if (pw.z > MAX_VIEW_Z || pw.z < -40) return;
  const bob = Math.sin(runTime * 6 + pw.z * 0.02) * 14;
  const p = project3D(laneWorldXAtZ(pw.lane, pw.z), 52 + bob, pw.z);
  const r = 24 * p.scale;
  if (r < 3) return;
  ctx.save(); ctx.translate(p.x, p.y);
  ctx.fillStyle = pw.type === "magnet" ? "#ec4899" : "#06b6d4";
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(1.5, 3 * p.scale); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = `bold ${Math.max(10, Math.floor(19 * p.scale))}px system-ui, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(pw.type === "magnet" ? "M" : "B", 0, 1);
  ctx.restore();
}

function drawPlayer() {
  const worldX = laneWorldXAtZ(player.visualLane, PLAYER_Z);
  const p = project3D(worldX, player.y, PLAYER_Z);
  const gP = project3D(worldX, 0, PLAYER_Z);
  const s = p.scale;
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  const sh = Math.max(0.4, 1 - player.y / 220);
  ctx.beginPath(); ctx.ellipse(gP.x, gP.y, 28 * s * sh, 10 * s * sh, 0, 0, Math.PI * 2); ctx.fill();
  if (player.invulnTimer > 0 && Math.floor(runTime * 16) % 2 === 0) return;

  ctx.save(); ctx.translate(p.x, p.y);
  if (player.isSliding) { ctx.translate(0, -10 * s); ctx.rotate(-0.62); ctx.scale(1.08, 0.72); }
  const swing = player.isSliding ? 0 : Math.sin(player.runPhase) * 14 * s;
  ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
  ctx.beginPath();
  if (player.isSliding) {
    ctx.moveTo(-10 * s, -42 * s); ctx.lineTo(18 * s, -4 * s);
    ctx.moveTo(10 * s, -42 * s); ctx.lineTo(-14 * s, -12 * s);
  } else {
    ctx.moveTo(-10 * s, -42 * s); ctx.lineTo(-10 * s + swing * 0.4, -6 * s);
    ctx.moveTo(10 * s, -42 * s); ctx.lineTo(10 * s - swing * 0.4, -6 * s);
  }
  ctx.stroke();
  ctx.fillStyle = boostTimer > 0 ? "#22d3ee" : "#f97316";
  ctx.beginPath(); ctx.roundRect(-20 * s, -88 * s, 40 * s, 50 * s, 12 * s); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.roundRect(-14 * s, -82 * s, 28 * s, 32 * s, 8 * s); ctx.fill();
  if (runnerPhoto) {
    const cropSize = Math.min(runnerPhoto.width, runnerPhoto.height);
    const sx = (runnerPhoto.width - cropSize) / 2;
    const sy = Math.max(0, (runnerPhoto.height - cropSize) * 0.15);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -104 * s, 18 * s, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(runnerPhoto, sx, sy, cropSize, cropSize, -18 * s, -122 * s, 36 * s, 36 * s);
    ctx.restore();
  } else {
    ctx.fillStyle = "#f6c69d"; ctx.beginPath(); ctx.arc(0, -104 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(0, -110 * s, 18 * s, Math.PI, 0); ctx.fill();
  }
  ctx.restore();

  if (player.isSliding && player.y <= 5) {
    ctx.save();
    ctx.fillStyle = "rgba(226, 232, 240, 0.7)";
    for (let i = 0; i < 3; i++) {
      const dx = (i * 14 - 26 + Math.sin(runTime * 30 + i) * 4) * s;
      const dy = (-6 - i * 4) * s;
      ctx.beginPath();
      ctx.arc(p.x + dx, p.y + dy, (6 + i * 2) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawBillScreenEffects() {
  if (billEffects.corruptionRemaining > 0) {
    const fade = Math.min(1, billEffects.corruptionRemaining / 0.45);
    ctx.save();
    const bandOffset = (billEffects.corruptionElapsed * 170) % height;
    ctx.globalAlpha = 0.2 * fade;
    for (let band = 0; band < 5; band++) {
      const bandY = (bandOffset + band * height / 5) % height;
      ctx.fillStyle = band % 2 ? "#00f5ff" : "#ff00aa";
      ctx.fillRect(0, bandY, width, 2 + band % 3);
    }
    ctx.globalAlpha = 1;

    const bannerY = Math.max(94, horizonY * 0.72);
    const bannerWidth = Math.min(width - 24, 420);
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "rgba(34, 211, 238, 0.92)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(width * 0.5 - bannerWidth * 0.5, bannerY - 25, bannerWidth, 50, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#67e8f9";
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("COLOR CORRUPTION", width * 0.5, bannerY - 7);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "10px system-ui, sans-serif";
    ctx.fillText("Real hazards have every detail; decoys are missing one.", width * 0.5, bannerY + 11);

    if (billEffects.corruptionFlashRemaining > 0) {
      const flash = billEffects.corruptionFlashRemaining / 0.12;
      ctx.fillStyle = `rgba(255, 0, 170, ${0.28 * flash})`;
      ctx.fillRect(0, 0, width, height);
      const sweepY = height * (1 - flash);
      ctx.fillStyle = `rgba(0, 245, 255, ${0.9 * flash})`;
      ctx.fillRect(0, sweepY - 5, width, 10);
    }
    if (billEffects.corruptionRemaining < 0.45) {
      const wipeY = height * (1 - billEffects.corruptionRemaining / 0.45);
      ctx.fillStyle = "rgba(0, 245, 255, 0.8)";
      ctx.fillRect(0, wipeY, width, 2);
      ctx.fillStyle = "rgba(255, 0, 170, 0.48)";
      for (let y = wipeY - 20; y < wipeY + 20; y += 5) ctx.fillRect(0, y, width, 1);
    }
    ctx.restore();
  }

  if (billEffects.ultimateShockwaveRemaining > 0 && billEffects.ultimateShockwaveLane >= 0) {
    const progress = 1 - billEffects.ultimateShockwaveRemaining / 0.72;
    const center = project3D(laneToWorldX(billEffects.ultimateShockwaveLane), 16, PLAYER_Z + 90);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress * 0.82);
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let ring = 0; ring < 3; ring++) {
      ctx.ellipse(center.x, center.y, 24 + progress * width * (0.2 + ring * 0.07), 8 + progress * (20 + ring * 9), 0, 0, Math.PI * 2);
    }
    ctx.stroke();
    const wave = ctx.createLinearGradient(0, center.y - 7, 0, center.y + 7);
    wave.addColorStop(0, "rgba(248, 113, 113, 0)");
    wave.addColorStop(0.5, "rgba(248, 113, 113, 0.48)");
    wave.addColorStop(1, "rgba(248, 113, 113, 0)");
    ctx.fillStyle = wave;
    ctx.fillRect(0, center.y - 7, width, 14);
    ctx.restore();
  }
}

function drawChaser() {
  const active = getActiveChaser();
  if (ultActive && (ultStage === 4 || (active && active.name === "Bill Gates"))) return;
  const outfit = (active && active.outfit) || { shirt: "#1e3a8a", pants: "#0f172a", belt: "#facc15" };

  // Dual-lane clone rendering during Trump's Tariff Vacuum cast
  if (active && typeof active.renderChaser === "function" && castState.type === "tariff_cast" && Array.isArray(castState.targetLane)) {
    const splitT = Math.min(1, castState.timer / 0.35);
    const ease = 1 - Math.pow(1 - splitT, 3);
    castState.targetLane.forEach((tLane) => {
      const curLane = guard.visualLane + (tLane - guard.visualLane) * ease;
      const cloneX = laneWorldXAtZ(curLane, guard.z);
      const cP = project3D(cloneX, 0, guard.z);
      const cG = project3D(cloneX, 0, guard.z);
      const cs = Math.min(1.06, cP.scale * 0.92);
      const bob = Math.abs(Math.sin(player.runPhase)) * 10 * cP.scale;
      ctx.fillStyle = "rgba(0,0,0,0.36)";
      ctx.beginPath(); ctx.ellipse(cG.x, Math.min(height - 6, cG.y), 28 * cs, 9 * cs, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(cP.x, Math.min(height - 14, cP.y - bob));
      active.renderChaser(ctx, cs, active, { outfit, turboState, guard, castState, billEffects, runTime, runPhase: player.runPhase, drawChaserAvatar, ultActive, ultStage });
      ctx.restore();
    });
    return;
  }

  const worldX = laneWorldXAtZ(guard.visualLane, guard.z);
  const p = project3D(worldX, guard.y, guard.z);
  const gP = project3D(worldX, 0, guard.z);
  const bob = (guard.isJumping || guard.isSliding) ? 0 : Math.abs(Math.sin(player.runPhase)) * 10 * p.scale;
  const s = Math.min(1.06, p.scale * 0.92);

  ctx.fillStyle = "rgba(0,0,0,0.36)";
  const sh = Math.max(0.38, 1 - guard.y / 220);
  ctx.beginPath(); ctx.ellipse(gP.x, Math.min(height - 6, gP.y), 28 * s * sh, 9 * s * sh, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(p.x, Math.min(height - 14, p.y - bob));

  if (active && typeof active.renderChaser === "function") {
    active.renderChaser(ctx, s, active, { outfit, turboState, guard, castState, billEffects, runTime, runPhase: player.runPhase, drawChaserAvatar, ultActive, ultStage });
    ctx.restore();
    return;
  }

  if (guard.isSliding) ctx.scale(1.14, 0.56);

  const hasCustom = active && active.type !== "default" && active.status === "ready" && active.img;
  if (hasCustom && chaserDisplayMode === "cutout") {
    const ch = 118 * s;
    const aspect = (active.img.width || 1) / (active.img.height || 1);
    const cw = ch * Math.min(1.25, Math.max(0.55, aspect));
    ctx.rotate(Math.sin(player.runPhase) * 0.06);
    ctx.drawImage(active.img, -cw / 2, -ch, cw, ch);
    ctx.restore();
    return;
  }

  const legSwing = guard.isJumping ? 10 * s : Math.sin(player.runPhase * 1.1) * 14 * s;
  ctx.strokeStyle = outfit.pants; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
  ctx.beginPath();
  if (guard.isJumping) {
    ctx.moveTo(-12 * s, -22 * s); ctx.lineTo(-16 * s, -6 * s);
    ctx.moveTo(12 * s, -22 * s); ctx.lineTo(16 * s, -10 * s);
  } else {
    ctx.moveTo(-12 * s, -22 * s); ctx.lineTo(-14 * s + legSwing * 0.5, 4 * s);
    ctx.moveTo(12 * s, -22 * s); ctx.lineTo(14 * s - legSwing * 0.5, 4 * s);
  }
  ctx.stroke();

  ctx.strokeStyle = outfit.shirt; ctx.lineWidth = 9 * s;
  ctx.beginPath();
  ctx.moveTo(-26 * s, -60 * s); ctx.lineTo(-34 * s - legSwing * 0.4, -34 * s);
  ctx.moveTo(26 * s, -60 * s); ctx.lineTo(34 * s + legSwing * 0.4, -34 * s);
  ctx.stroke();

  ctx.fillStyle = outfit.shirt; ctx.beginPath(); ctx.roundRect(-26 * s, -74 * s, 52 * s, 56 * s, 14 * s); ctx.fill();
  ctx.fillStyle = outfit.belt; ctx.fillRect(-26 * s, -48 * s, 52 * s, 8 * s);
  drawChaserAvatar(ctx, 0, -92 * s, 58 * s, active, player.runPhase);
  ctx.restore();
}

function drawJeffreyEffects() {
  const drawSilhouette = (x, y, size, color, label) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -size * 0.72, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-size * 0.22, -size * 0.52, size * 0.44, size * 0.55, size * 0.12);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.12);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-size * 0.12, -size * 0.08);
    ctx.lineTo(-size * 0.2, size * 0.22);
    ctx.moveTo(size * 0.12, -size * 0.08);
    ctx.lineTo(size * 0.2, size * 0.22);
    ctx.stroke();
    if (label) {
      ctx.fillStyle = "#f8fafc";
      ctx.font = `700 ${Math.max(9, size * 0.24)}px system-ui`;
      ctx.textAlign = "center";
      ctx.fillText(label, 0, size * 0.48);
    }
    ctx.restore();
  };

  const cameoColors = {
    Hawking: "#c084fc",
    Trump: "#facc15",
    "Bill Gates": "#38bdf8",
    "Prince Andrew": "#ef4444"
  };
  const drawOfficerCameo = (name, lane, z, castTimer, castDuration, alpha = 1, targetLane = lane) => {
    const entry = chaserRegistry.find((officer) => officer.name === name);
    const profile = JEFFREY_CAMEO_PROFILES[name];
    const point = project3D(laneWorldXAtZ(lane, z), 0, z);
    const scale = Math.min(0.98, point.scale * 0.88);
    if (!entry || typeof entry.renderChaser !== "function" || !profile) {
      drawSilhouette(point.x, point.y, 54 * scale, cameoColors[name] || "#facc15", name.toUpperCase());
      return point;
    }

    const castState = {
      type: profile.castType,
      timer: Math.max(0, castTimer),
      duration: Math.max(0.25, castDuration),
      targetLane
    };
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(point.x, point.y);
    entry.renderChaser(ctx, scale, entry, {
      outfit: entry.outfit || { shirt: "#1e3a8a", pants: "#0f172a", belt: "#facc15" },
      castState,
      runTime,
      runPhase: runTime * 8,
      guard: { isJumping: false, isSliding: false, visualLane: lane },
      drawChaserAvatar,
      billEffects: { updateProgress: Math.round((castTimer / Math.max(0.25, castDuration)) * 100) },
      turboState: "idle",
      ultActive: false,
      ultStage: 0,
      width,
      height,
      horizonY
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = cameoColors[name] || "#f8fafc";
    ctx.font = `900 ${Math.max(8, 11 * point.scale)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(name.toUpperCase(), point.x, point.y - 112 * scale);
    ctx.restore();
    return point;
  };
  if (jeffreyEffects.islandRemaining > 0 && jeffreyEffects.islandLane >= 0) {
    const side = jeffreyEffects.islandLane === 0 ? -1 : 1;
    const islandX = laneToWorldX(jeffreyEffects.islandLane) + side * LANE_WIDTH * 1.85;
    const palm = project3D(islandX, 0, 860);
    const palmScale = Math.max(0.7, palm.scale * 1.5);
    ctx.save();
    ctx.globalAlpha = Math.min(1, jeffreyEffects.islandRemaining / 0.45);
    ctx.translate(palm.x, palm.y);
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 6 * palmScale;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-6 * palmScale, -30 * palmScale, 2 * palmScale, -62 * palmScale);
    ctx.stroke();
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 5 * palmScale;
    for (let frond = 0; frond < 6; frond++) {
      const angle = -Math.PI * 0.96 + frond * Math.PI * 0.29 + Math.sin(runTime * 2.6) * 0.08;
      ctx.beginPath();
      ctx.moveTo(2 * palmScale, -60 * palmScale);
      ctx.quadraticCurveTo(
        Math.cos(angle) * 28 * palmScale,
        -60 * palmScale + Math.sin(angle) * 14 * palmScale,
        Math.cos(angle) * 42 * palmScale,
        -60 * palmScale + Math.sin(angle) * 24 * palmScale
      );
      ctx.stroke();
    }
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, -62 * palmScale, 5 * palmScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (jeffreyEffects.cameo) {
    const cameo = jeffreyEffects.cameo;
    const progress = Math.min(1, cameo.timer / cameo.duration);
    const entrance = Math.min(1, cameo.timer / (cameo.entranceDuration || 0.55));
    const easedEntrance = entrance * entrance * (3 - 2 * entrance);
    const entranceStartZ = GUARD_NORMAL_Z - 20;
    const entranceEndZ = PLAYER_Z + 260;
    const z = entranceStartZ + (entranceEndZ - entranceStartZ) * easedEntrance;
    const color = cameoColors[cameo.name] || "#facc15";
    const point = project3D(laneWorldXAtZ(cameo.lane, z), 0, z);
    const fade = Math.min(1, cameo.timer / 0.12, (1 - progress) * 5);
    ctx.save();
    ctx.globalAlpha = fade;
    drawOfficerCameo(
      cameo.name,
      cameo.lane,
      z,
      cameo.timer - (cameo.entranceDuration || 0.55),
      cameo.duration - (cameo.entranceDuration || 0.55),
      fade,
      cameo.targetLane
    );
    const attackStart = project3D(laneWorldXAtZ(cameo.lane, z), 72, z);
    const attackEnd = project3D(laneWorldXAtZ(cameo.targetLane, MAX_VIEW_Z - 50), 4, MAX_VIEW_Z - 50);
    const attackPulse = 0.45 + Math.abs(Math.sin(runTime * 15)) * 0.55;
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 16 * attackPulse;
    ctx.lineWidth = 2 + 3 * attackPulse;
    ctx.beginPath();
    ctx.moveTo(attackStart.x, attackStart.y);
    ctx.lineTo(attackEnd.x, attackEnd.y);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(attackEnd.x, attackEnd.y);
    if (cameo.name === "Hawking") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22 + Math.sin(runTime * 12) * 5, 10 + Math.cos(runTime * 12) * 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (cameo.name === "Trump") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      for (let ray = -1; ray <= 1; ray++) {
        ctx.beginPath();
        ctx.moveTo(ray * 15, 0);
        ctx.lineTo(ray * 25, -34);
        ctx.stroke();
      }
    } else if (cameo.name === "Bill Gates") {
      ctx.fillStyle = "#86efac";
      ctx.font = "900 16px monospace";
      ctx.textAlign = "center";
      ctx.fillText("0 1 0", 0, -20 - Math.sin(runTime * 10) * 8);
    } else {
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(-23, -12, 46, 14);
      ctx.fillStyle = "#eab308";
      ctx.fillRect(-17, -20, 34, 10);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-14, -17, 8, 5);
      ctx.fillRect(6, -17, 8, 5);
    }
    ctx.restore();
  }

  if (jeffreyEffects.redactedFolder) {
    const folder = jeffreyEffects.redactedFolder;
    const progress = Math.min(1, folder.timer / folder.duration);
    const point = project3D(laneToWorldX(folder.lane), 64, PLAYER_Z + 260 * (1 - progress));
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(folder.timer * 9);
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.fillRect(-23 * point.scale, -31 * point.scale, 46 * point.scale, 58 * point.scale);
    ctx.strokeRect(-23 * point.scale, -31 * point.scale, 46 * point.scale, 58 * point.scale);
    ctx.fillStyle = "#111827";
    ctx.fillRect(-16 * point.scale, -17 * point.scale, 32 * point.scale, 6 * point.scale);
    ctx.fillRect(-16 * point.scale, -4 * point.scale, 32 * point.scale, 6 * point.scale);
    ctx.fillRect(-16 * point.scale, 9 * point.scale, 32 * point.scale, 6 * point.scale);
    ctx.restore();
  }

  if (jeffreyEffects.redactedRemaining > 0) {
    const fade = Math.min(1, jeffreyEffects.redactedRemaining / 0.3);
    const redactedLane = jeffreyEffects.redactedFolder
      ? jeffreyEffects.redactedFolder.lane
      : player.lane;
    drawJeffreyRedactedLane(redactedLane, fade);
  }

  if (jeffreyEffects.jet) {
    const jet = jeffreyEffects.jet;
    const progress = jet.timer / jet.duration;
    const x = jet.dir > 0 ? -80 + progress * (width + 160) : width + 80 - progress * (width + 160);
    const y = horizonY * 0.48 + progress * horizonY * 0.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(jet.dir > 0 ? -0.25 : Math.PI + 0.25);
    ctx.fillStyle = "#e2e8f0";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(24, -5);
    ctx.lineTo(46, 0);
    ctx.lineTo(24, 5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-5, -2);
    ctx.lineTo(-22, -22);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-5, 2);
    ctx.lineTo(-22, 22);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
    ctx.lineWidth = 2;
    for (let gust = 0; gust < 5; gust++) {
      const gustY = y + 18 + gust * 10;
      ctx.beginPath();
      ctx.moveTo(Math.max(0, x - 120 - gust * 14), gustY);
      ctx.lineTo(Math.max(0, x - 35 - gust * 8), gustY + 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  jeffreyEffects.policeLunges.forEach((lunge, index) => {
    const progress = lunge.timer / lunge.duration;
    const missZ = PLAYER_Z + 90;
    const z = MAX_VIEW_Z - progress * (MAX_VIEW_Z - missZ);
    const point = project3D(laneWorldXAtZ(lunge.lane, z), 34, z);
    const scale = Math.max(0.35, point.scale);
    const color = index % 2 ? "#2563eb" : "#1d4ed8";
    const tumble = Math.max(0, (progress - 0.68) / 0.32);
    ctx.save();
    ctx.translate(point.x, point.y - 12 * scale);
    ctx.rotate((index % 2 ? -1 : 1) * tumble * 1.2);
    drawSilhouette(0, 0, 54 * scale, color, "");
    ctx.restore();
    if (progress > 0.68) {
      const dust = (progress - 0.68) / 0.32;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 0.75 * (1 - dust));
      ctx.fillStyle = "#cbd5e1";
      for (let puff = 0; puff < 5; puff++) {
        ctx.beginPath();
        ctx.ellipse(
          point.x + (puff - 2) * 13 * scale,
          point.y + 8 * scale - dust * 18 * scale,
          (8 + puff % 2 * 3) * scale,
          5 * scale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.restore();
    }
  });

  if (ultActive && getActiveChaser().name === "Jeffrey" && jeffreyTrueUltRunning) {
    const colors = [cameoColors.Hawking, cameoColors.Trump, cameoColors["Bill Gates"], cameoColors["Prince Andrew"]];
    const names = ["Hawking", "Trump", "Bill Gates", "Prince Andrew"];
    const quadrantColors = ["#7c3aed", "#facc15", "#06b6d4", "#e11d48"];
    ctx.save();
    quadrantColors.forEach((color, index) => {
      ctx.globalAlpha = 0.12 + Math.abs(Math.sin(runTime * 5 + index)) * 0.12;
      ctx.fillStyle = color;
      ctx.fillRect(
        (index % 2) * width / 2,
        Math.floor(index / 2) * horizonY / 2,
        width / 2,
        horizonY / 2
      );
    });
    ctx.restore();
    for (let index = 0; index < 4; index++) {
      const targetLane = Array.from({ length: laneCount }, (_, lane) => lane)
        .filter((lane) => lane !== jeffreyEffects.ultSafeLane)[index % Math.max(1, laneCount - 1)];
      if (targetLane === undefined) continue;
      const approach = (runTime * 0.28 + index * 0.16) % 1;
      const z = PLAYER_Z + 240 + approach * 80;
      const point = drawOfficerCameo(
        names[index],
        targetLane,
        z,
        (runTime + index * 0.45) % 2.6,
        2.6,
        0.94
      );
      const target = project3D(laneWorldXAtZ(targetLane, PLAYER_Z + 80), 5, PLAYER_Z + 80);
      ctx.save();
      ctx.globalAlpha = 0.45 + Math.abs(Math.sin(runTime * 8 + index)) * 0.35;
      ctx.strokeStyle = colors[index];
      ctx.shadowColor = colors[index];
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(point.x, point.y - 62 * point.scale);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (jeffreyEffects.ultOutroRemaining > 0) {
    const colors = ["#facc15", "#fef08a", "#f8fafc", "#e11d48"];
    const progress = jeffreyEffects.ultOutroRemaining / 1.8;
    ctx.save();
    ctx.globalAlpha = Math.min(1, progress * 1.5);
    for (let index = 0; index < 36; index++) {
      const x = (index * 97 + runTime * (80 + index % 4 * 18)) % width;
      const y = ((index * 53 + runTime * (120 + index % 3 * 20)) % (height + 30)) - 15;
      ctx.fillStyle = colors[index % colors.length];
      ctx.fillRect(x, y, 4 + index % 3, 7 + index % 4);
    }
    ctx.strokeStyle = "rgba(248, 250, 252, 0.32)";
    ctx.lineWidth = 1;
    for (let line = 0; line < 5; line++) {
      const y = (line * 41 + runTime * 190) % height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function render() {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  const active = getActiveChaser();
  canvas.classList.toggle(
    "bill-corruption-filter",
    Boolean(active && active.name === "Bill Gates" && billEffects.corruptionRemaining > 0)
  );
  if (screenShakeTimer > 0) {
    const mag = 10 * (screenShakeTimer / 0.45);
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawSkyAndRoad();
  props.sort((a, b) => b.z - a.z);
  props.forEach(drawProp);
  const drawList = [];
  obstacles.forEach((o) => drawList.push({ z: o.z, kind: "obstacle", item: o }));
  coinItems.forEach((c) => drawList.push({ z: c.z, kind: "coin", item: c }));
  powerups.forEach((pw) => drawList.push({ z: pw.z, kind: "powerup", item: pw }));
  drawList.sort((a, b) => b.z - a.z);
  drawList.forEach((entry) => {
    if (entry.kind === "obstacle") drawObstacle(entry.item);
    else if (entry.kind === "coin") drawCoin(entry.item);
    else drawPowerup(entry.item);
  });
  drawPlayer();
  drawChaser();
  drawJeffreyEffects();
  particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    if (pt.shape === "shard") {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rotation);
      ctx.beginPath();
      ctx.moveTo(-pt.size, -pt.size * 0.35);
      ctx.lineTo(pt.size * 0.65, -pt.size * 0.7);
      ctx.lineTo(pt.size, pt.size * 0.25);
      ctx.lineTo(-pt.size * 0.35, pt.size * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
  vacuumCoins.forEach((vc) => {
    if (vc.t < 0) return;
    const p = Math.min(1, vc.t / vc.dur);
    const x = vc.x0 + (vc.x1 - vc.x0) * p;
    const y = vc.y0 + (vc.y1 - vc.y0) * p - Math.sin(p * Math.PI) * 58;
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#fef9c3";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 7 * (1 - p * 0.35), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  floatingTexts.forEach((ft) => {
    const alpha = Math.max(0, ft.life / ft.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  });
  ctx.globalAlpha = 1;
  if (execOrderTimer > 0) {
    const ratio = Math.max(0, Math.min(1, execOrderTimer / Math.max(0.1, execOrderMaxDuration)));
    const orderLabels = {
      no_jump: "NO JUMP",
      no_slide: "NO SLIDE",
      no_left: "NO LEFT",
      no_right: "NO RIGHT",
      speed_boost: "SPEED SURGE",
      slow_down: "SLOW DOWN",
      reverse_controls: "REVERSED",
      taxed_lane: `TAX LANE ${execOrderLane + 1}`
    };
    const stampText = orderLabels[execOrderType] || "EXECUTED";
    const stampAlpha = 0.14 + ratio * 0.78;
    const stampScale = ratio > 0.92 ? 1.0 + (ratio - 0.92) * 3.5 : 1.0;

    ctx.save();
    ctx.globalAlpha = stampAlpha;
    ctx.translate(width * 0.5, height * 0.34);
    ctx.rotate(-0.14);
    ctx.scale(stampScale, stampScale);

    ctx.strokeStyle = "#dc2626";
    ctx.fillStyle = "rgba(220, 38, 38, 0.14)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-155, -48, 310, 96, 14);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-145, -38, 290, 76, 10);
    ctx.stroke();

    ctx.fillStyle = "#dc2626";
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXECUTIVE ORDER", 0, -20);

    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 4;
    ctx.font = "900 32px system-ui, sans-serif";
    ctx.strokeText(stampText, 0, 11);
    ctx.fillText(stampText, 0, 11);
    ctx.restore();
  }
  if (paparazziFlashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${paparazziFlashAlpha})`;
    ctx.fillRect(0, 0, width, height);
    const flashSpots = [
      [width * 0.18, height * 0.3],
      [width * 0.82, height * 0.25],
      [width * 0.5, height * 0.5]
    ];
    flashSpots.forEach(([fx, fy]) => {
      const g = ctx.createRadialGradient(fx, fy, 4, fx, fy, 110);
      g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, paparazziFlashAlpha * 1.2)})`);
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, 110, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
  drawBillScreenEffects();
}
