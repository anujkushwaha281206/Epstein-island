"use strict";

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

function drawObstacle(o) {
  if (o.z > MAX_VIEW_Z || o.z + o.depth < -80) return;
  const cx = (o.lane - 1) * LANE_WIDTH;
  const pF = project3D(cx, 0, o.z);
  const s = pF.scale;
  if (s <= 0.04) return;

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
}

function drawCoin(c) {
  if (c.z > MAX_VIEW_Z || c.z < -40) return;
  const cx = (c.lane - 1) * LANE_WIDTH;
  const p = project3D(cx, c.y, c.z);
  const gP = project3D(cx, 0, c.z);
  const r = 18 * p.scale;
  if (r < 2) return;

  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(gP.x, gP.y, r * 0.72, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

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
  ctx.restore();
}

function drawPowerup(pw) {
  if (pw.z > MAX_VIEW_Z || pw.z < -40) return;
  const bob = Math.sin(runTime * 6 + pw.z * 0.02) * 14;
  const p = project3D((pw.lane - 1) * LANE_WIDTH, 52 + bob, pw.z);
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
  const worldX = (player.visualLane - 1) * LANE_WIDTH;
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
  ctx.fillStyle = "#f6c69d"; ctx.beginPath(); ctx.arc(0, -104 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(0, -110 * s, 18 * s, Math.PI, 0); ctx.fill();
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

function drawChaser() {
  if (ultActive && ultStage === 4) return;
  const active = getActiveChaser();
  const outfit = (active && active.outfit) || { shirt: "#1e3a8a", pants: "#0f172a", belt: "#facc15" };

  // Dual-lane clone rendering during Trump's Tariff Vacuum cast
  if (active && typeof active.renderChaser === "function" && castState.type === "tariff_cast" && Array.isArray(castState.targetLane)) {
    const splitT = Math.min(1, castState.timer / 0.35);
    const ease = 1 - Math.pow(1 - splitT, 3);
    castState.targetLane.forEach((tLane) => {
      const curLane = guard.visualLane + (tLane - guard.visualLane) * ease;
      const cloneX = (curLane - 1) * LANE_WIDTH;
      const cP = project3D(cloneX, 0, guard.z);
      const cG = project3D(cloneX, 0, guard.z);
      const cs = Math.min(1.06, cP.scale * 0.92);
      const bob = Math.abs(Math.sin(player.runPhase)) * 10 * cP.scale;
      ctx.fillStyle = "rgba(0,0,0,0.36)";
      ctx.beginPath(); ctx.ellipse(cG.x, Math.min(height - 6, cG.y), 28 * cs, 9 * cs, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(cP.x, Math.min(height - 14, cP.y - bob));
      active.renderChaser(ctx, cs, active, { outfit, turboState, guard, castState, runTime, runPhase: player.runPhase, drawChaserAvatar, ultActive, ultStage });
      ctx.restore();
    });
    return;
  }

  const worldX = (guard.visualLane - 1) * LANE_WIDTH;
  const p = project3D(worldX, guard.y, guard.z);
  const gP = project3D(worldX, 0, guard.z);
  const bob = (guard.isJumping || guard.isSliding) ? 0 : Math.abs(Math.sin(player.runPhase)) * 10 * p.scale;
  const s = Math.min(1.06, p.scale * 0.92);

  ctx.fillStyle = "rgba(0,0,0,0.36)";
  const sh = Math.max(0.38, 1 - guard.y / 220);
  ctx.beginPath(); ctx.ellipse(gP.x, Math.min(height - 6, gP.y), 28 * s * sh, 9 * s * sh, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(p.x, Math.min(height - 14, p.y - bob));

  if (active && typeof active.renderChaser === "function") {
    active.renderChaser(ctx, s, active, { outfit, turboState, guard, castState, runTime, runPhase: player.runPhase, drawChaserAvatar, ultActive, ultStage });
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

function render() {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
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
}
