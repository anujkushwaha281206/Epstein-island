window.OFFICERS = window.OFFICERS || [];

(function () {
  "use strict";

  let trumpCutsceneRaf = null;
  let trumpMiniCutsceneRaf = null;
  let activeCutsceneOption = 0;

  /**
   * Stops both the fullscreen and mini looping Trump Game Over cutscenes.
   */
  function stopTrumpCutscene() {
    if (trumpCutsceneRaf) {
      cancelAnimationFrame(trumpCutsceneRaf);
      trumpCutsceneRaf = null;
    }
    if (trumpMiniCutsceneRaf) {
      cancelAnimationFrame(trumpMiniCutsceneRaf);
      trumpMiniCutsceneRaf = null;
    }
    const bigWrap = document.getElementById("hawkingCutsceneWrap");
    if (bigWrap) {
      bigWrap.classList.add("hidden");
      bigWrap.onclick = null;
    }
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    if (miniWrap) {
      miniWrap.classList.add("hidden");
    }
  }

  /**
   * Helper: Draws a miniature Golden Golf Cart for the cutscenes.
   */
  function drawMiniGolfCart(hCtx, cx, cy, scale, entry, drawChaserAvatar, t) {
    hCtx.save();
    hCtx.translate(cx, cy);
    hCtx.scale(scale, scale);

    // Rear dark bumper
    hCtx.fillStyle = "#1e293b";
    hCtx.fillRect(-33, -14, 66, 6);

    // Spinning dark tires with gold rims
    [-22, 22].forEach((wx) => {
      hCtx.fillStyle = "#0f172a";
      hCtx.beginPath();
      hCtx.arc(wx, -8, 10, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.fillStyle = "#facc15";
      hCtx.beginPath();
      hCtx.arc(wx, -8, 4.5, 0, Math.PI * 2);
      hCtx.fill();
      // Tire spin spoke
      const ang = (t || 0) * 14;
      hCtx.strokeStyle = "#78350f";
      hCtx.lineWidth = 1.5;
      hCtx.beginPath();
      hCtx.moveTo(wx - Math.cos(ang) * 4, -8 - Math.sin(ang) * 4);
      hCtx.lineTo(wx + Math.cos(ang) * 4, -8 + Math.sin(ang) * 4);
      hCtx.stroke();
    });

    // Gold metallic chassis
    const goldGrad = hCtx.createLinearGradient(-30, -28, 30, -8);
    goldGrad.addColorStop(0, "#ca8a04");
    goldGrad.addColorStop(0.5, "#fde047");
    goldGrad.addColorStop(1, "#a16207");
    hCtx.fillStyle = goldGrad;
    hCtx.beginPath();
    hCtx.roundRect(-30, -28, 60, 20, 6);
    hCtx.fill();

    // Seat
    hCtx.fillStyle = "#1e3a8a";
    hCtx.beginPath();
    hCtx.roundRect(-14, -52, 28, 26, 6);
    hCtx.fill();
    drawTrumpCutsceneFigure(hCtx, 0, -22, 0.5, entry, drawChaserAvatar, t || 0);

    // Golden support poles
    hCtx.strokeStyle = "#fde047";
    hCtx.lineWidth = 3;
    hCtx.beginPath();
    hCtx.moveTo(-24, -26); hCtx.lineTo(-22, -74);
    hCtx.moveTo(24, -26);  hCtx.lineTo(22, -74);
    hCtx.stroke();

    // White canopy roof
    hCtx.fillStyle = "#f8fafc";
    hCtx.strokeStyle = "#facc15";
    hCtx.lineWidth = 2;
    hCtx.beginPath();
    hCtx.roundRect(-32, -80, 64, 9, 4);
    hCtx.fill();
    hCtx.stroke();

    hCtx.restore();
  }

  function drawTrumpCutsceneFigure(hCtx, x, feetY, scale, entry, drawChaserAvatar, runPhase, gesture) {
    const stride = Math.sin((runPhase || 0) * 8) * 3;
    hCtx.save();
    hCtx.translate(x, feetY);
    hCtx.scale(scale, scale);

    hCtx.fillStyle = "rgba(2, 6, 23, 0.35)";
    hCtx.beginPath();
    hCtx.ellipse(0, 1, 13, 3.5, 0, 0, Math.PI * 2);
    hCtx.fill();

    hCtx.strokeStyle = "#0f172a";
    hCtx.lineWidth = 5;
    hCtx.lineCap = "round";
    hCtx.beginPath();
    hCtx.moveTo(-4, -20);
    hCtx.lineTo(-5 + stride, -4);
    hCtx.moveTo(4, -20);
    hCtx.lineTo(5 - stride, -4);
    hCtx.stroke();
    hCtx.fillStyle = "#020617";
    hCtx.fillRect(-10 + stride, -5, 8, 4);
    hCtx.fillRect(3 - stride, -5, 8, 4);

    hCtx.fillStyle = "#1e3a8a";
    hCtx.beginPath();
    hCtx.roundRect(-11, -51, 22, 33, 6);
    hCtx.fill();
    hCtx.fillStyle = "#f8fafc";
    hCtx.beginPath();
    hCtx.moveTo(-5, -50);
    hCtx.lineTo(5, -50);
    hCtx.lineTo(0, -41);
    hCtx.closePath();
    hCtx.fill();
    hCtx.fillStyle = "#ef4444";
    hCtx.beginPath();
    hCtx.moveTo(-2, -49);
    hCtx.lineTo(2, -49);
    hCtx.lineTo(4, -25);
    hCtx.lineTo(0, -21);
    hCtx.lineTo(-4, -25);
    hCtx.closePath();
    hCtx.fill();

    hCtx.strokeStyle = "#1e3a8a";
    hCtx.lineWidth = 5;
    hCtx.beginPath();
    hCtx.moveTo(-8, -45);
    hCtx.lineTo(-17, -31 + stride * 0.35);
    if (gesture === "point") {
      hCtx.moveTo(8, -45);
      hCtx.lineTo(17, -53);
      hCtx.lineTo(26, -53);
    } else if (gesture === "sign") {
      hCtx.moveTo(8, -45);
      hCtx.lineTo(12, -34);
    } else {
      hCtx.moveTo(8, -45);
      hCtx.lineTo(17, -31 - stride * 0.35);
    }
    hCtx.stroke();

    if (typeof drawChaserAvatar === "function") {
      drawChaserAvatar(hCtx, 0, -59, 34, entry, runPhase || 0);
    } else {
      hCtx.fillStyle = "#f6c69d";
      hCtx.beginPath();
      hCtx.arc(0, -59, 10, 0, Math.PI * 2);
      hCtx.fill();
    }
    hCtx.restore();
  }

  /**
   * Renders 1 frame of the selected Trump Game Over cutscene (0, 1, or 2)
   * onto a 280x150 logical coordinate stage.
   */
  function renderTrumpCutsceneFrame(hCtx, cw, ch, t, option, entry, drawChaserAvatar) {
    const W = 280;
    const H = 150;
    hCtx.clearRect(0, 0, cw, ch);
    hCtx.save();
    hCtx.scale(cw / W, ch / H);

    if (option === 0) {
      // Option 0: "SHIPPED OFF!" (Red Carpet -> Hormuz Express)
      if (t < 2.2) {
        const sky = hCtx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#0284c7");
        sky.addColorStop(1, "#bae6fd");
        hCtx.fillStyle = sky;
        hCtx.fillRect(0, 0, W, H);
        hCtx.fillStyle = "#334155";
        hCtx.fillRect(0, H - 30, W, 30);

        const p = Math.min(1, t / 1.8);
        const rollX = 72 + p * 82;
        const rollW = 24 + p * 54;
        const rollH = 26 + p * 8;
        const rollCenterX = rollX + rollW * 0.15;
        const rollCenterY = H - 28 - rollH * 0.5;
        const captureProgress = Math.max(0, Math.min(1, (p - 0.18) / 0.62));
        const captureEase = captureProgress * captureProgress * (3 - 2 * captureProgress);
        const orbitAngle = captureEase * Math.PI * 1.5;
        const orbitX = rollCenterX + Math.cos(orbitAngle) * rollW * 0.46;
        const orbitY = rollCenterY + Math.sin(orbitAngle) * rollH * 0.42;
        const runnerStartX = 186;
        const runnerX = runnerStartX + (orbitX - runnerStartX) * captureEase;
        const runnerY = H - 42 + (orbitY - (H - 42)) * captureEase;
        const runnerSpin = orbitAngle + Math.sin(t * 16) * 0.08;
        const runnerScale = 1 - captureEase * 0.3;
        const runnerAlpha = 1 - captureEase;

        // Back layer of the unrolled Red Carpet
        hCtx.fillStyle = "#991b1b";
        hCtx.fillRect(68, H - 36, 134, 8);

        // Red Carpet roll cylinder growing & wrapping over the runner
        hCtx.fillStyle = "#dc2626";
        hCtx.strokeStyle = "#fde047";
        hCtx.lineWidth = 2;
        hCtx.beginPath();
        hCtx.roundRect(rollX - rollW * 0.35, H - 28 - rollH, rollW, rollH, 12);
        hCtx.fill();
        hCtx.stroke();

        // Spiral end-cap showing the carpet tightly rolled up
        hCtx.strokeStyle = "#7f1d1d";
        hCtx.lineWidth = 1.6;
        hCtx.beginPath();
        hCtx.arc(rollX - rollW * 0.35 + 8, H - 28 - rollH * 0.5, 6, 0, Math.PI * 1.7);
        hCtx.stroke();

        // The runner tumbles around the moving roll, then shrinks into the wrap.
        hCtx.save();
        hCtx.globalAlpha = runnerAlpha;
        hCtx.translate(runnerX, runnerY);
        hCtx.rotate(runnerSpin);
        hCtx.scale(runnerScale, runnerScale);
        hCtx.strokeStyle = "#1d4ed8";
        hCtx.lineWidth = 4;
        hCtx.lineCap = "round";
        hCtx.beginPath();
        hCtx.moveTo(-4, 6); hCtx.lineTo(-10, 14);
        hCtx.moveTo(4, 6); hCtx.lineTo(10, 14);
        hCtx.stroke();
        hCtx.fillStyle = "#f97316";
        hCtx.beginPath();
        hCtx.roundRect(-8, -8, 16, 16, 4);
        hCtx.fill();
        hCtx.fillStyle = "#f6c69d";
        hCtx.beginPath();
        hCtx.arc(0, -13, 7, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.fillStyle = "#facc15";
        hCtx.beginPath();
        hCtx.arc(0, -15, 7, Math.PI, 0);
        hCtx.fill();
        hCtx.fillStyle = "#0f172a";
        hCtx.beginPath();
        hCtx.arc(-2.2, -13, 1.2, 0, Math.PI * 2);
        hCtx.arc(2.2, -13, 1.2, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.restore();

        // Runner head still peeking & wobbling out of the right end of the roll
        const wobbleY = Math.sin(t * 24) * 1.5;
        hCtx.fillStyle = "#f6c69d";
        hCtx.beginPath();
        hCtx.arc(rollX + rollW * 0.65 + 4, H - 28 - rollH * 0.5 + wobbleY, 8, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.fillStyle = "#facc15";
        hCtx.beginPath();
        hCtx.arc(rollX + rollW * 0.65 + 4, H - 31 - rollH * 0.5 + wobbleY, 8, Math.PI, 0);
        hCtx.fill();
        hCtx.fillStyle = "#0f172a";
        hCtx.beginPath();
        hCtx.arc(rollX + rollW * 0.65 + 2, H - 29 - rollH * 0.5 + wobbleY, 1.3, 0, Math.PI * 2);
        hCtx.arc(rollX + rollW * 0.65 + 7, H - 29 - rollH * 0.5 + wobbleY, 1.3, 0, Math.PI * 2);
        hCtx.fill();

        // Gold ropes wrapping around the rolled carpet
        hCtx.strokeStyle = "#fde047";
        hCtx.lineWidth = 3;
        for (let r = 0; r < Math.ceil(p * 3); r++) {
          const rx = rollX - rollW * 0.15 + r * 18;
          hCtx.beginPath();
          hCtx.moveTo(rx, H - 28 - rollH);
          hCtx.lineTo(rx, H - 28);
          hCtx.stroke();
        }

        // Trump walking behind & pushing the carpet roll with BOTH hands
        const trumpX = rollX - rollW * 0.35 - 18;
        const handX = rollX - rollW * 0.35 + 2;
        const handY = H - 28 - rollH * 0.55 + Math.sin(t * 22) * 2.5;
        const walkSwing = Math.sin(t * 16) * 5;

        // Trump legs
        hCtx.strokeStyle = "#0f172a";
        hCtx.lineWidth = 4.5;
        hCtx.lineCap = "round";
        hCtx.beginPath();
        hCtx.moveTo(trumpX - 3, H - 44);
        hCtx.lineTo(trumpX - 4 + walkSwing, H - 30);
        hCtx.moveTo(trumpX + 3, H - 44);
        hCtx.lineTo(trumpX + 4 - walkSwing, H - 30);
        hCtx.stroke();

        // Trump torso
        hCtx.fillStyle = "#1e3a8a";
        hCtx.beginPath();
        hCtx.roundRect(trumpX - 9, H - 62, 18, 22, 4);
        hCtx.fill();

        // Trump pushing arms & hands on the carpet roll
        hCtx.strokeStyle = "#1e3a8a";
        hCtx.lineWidth = 4.5;
        hCtx.beginPath();
        hCtx.moveTo(trumpX + 4, H - 56);
        hCtx.lineTo(handX, handY - 5);
        hCtx.moveTo(trumpX + 2, H - 50);
        hCtx.lineTo(handX, handY + 5);
        hCtx.stroke();

        hCtx.fillStyle = "#f6c69d";
        hCtx.beginPath();
        hCtx.arc(handX, handY - 5, 3.2, 0, Math.PI * 2);
        hCtx.arc(handX, handY + 5, 3.2, 0, Math.PI * 2);
        hCtx.fill();

        if (typeof drawChaserAvatar === "function") {
          drawChaserAvatar(hCtx, trumpX, H - 70, 28, entry, 0);
        }

        hCtx.fillStyle = "rgba(15,23,42,0.82)";
        hCtx.fillRect(8, 8, 224, 22);
        hCtx.fillStyle = "#fde047";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("1. Rolling you in the Red Carpet...", 14, 23);
      } else if (t < 4.2) {
        const p = (t - 2.2) / 2.0;
        const sky = hCtx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#4c1d95");
        sky.addColorStop(0.55, "#ea580c");
        sky.addColorStop(1, "#facc15");
        hCtx.fillStyle = sky;
        hCtx.fillRect(0, 0, W, H);

        // Golden Oil Tanker crossing a moving, foaming sea
        const tx = 18 + p * 108;
        const ty = H - 50 + Math.sin(t * 6) * 3.5;
        hCtx.fillStyle = "#075985";
        hCtx.fillRect(0, H - 27, W, 27);
        for (let row = 0; row < 3; row++) {
          hCtx.strokeStyle = row === 0 ? "rgba(186, 230, 253, 0.85)" : "rgba(56, 189, 248, 0.7)";
          hCtx.lineWidth = row === 0 ? 2 : 1.4;
          hCtx.beginPath();
          for (let x = 0; x <= W; x += 8) {
            const y = H - 23 + row * 8 + Math.sin((x + t * 76) * 0.055 + row) * 2;
            if (x === 0) hCtx.moveTo(x, y);
            else hCtx.lineTo(x, y);
          }
          hCtx.stroke();
        }

        hCtx.fillStyle = "rgba(224, 242, 254, 0.8)";
        hCtx.beginPath();
        hCtx.ellipse(tx + 151, ty + 25, 20 + Math.sin(t * 12) * 4, 4, 0, 0, Math.PI * 2);
        hCtx.fill();

        hCtx.fillStyle = "#78350f";
        hCtx.beginPath();
        hCtx.moveTo(tx, ty);
        hCtx.lineTo(tx + 150, ty);
        hCtx.lineTo(tx + 132, ty + 32);
        hCtx.lineTo(tx + 18, ty + 32);
        hCtx.closePath();
        hCtx.fill();
        hCtx.strokeStyle = "#451a03";
        hCtx.lineWidth = 2;
        hCtx.stroke();
        hCtx.fillStyle = "#facc15";
        hCtx.fillRect(tx + 8, ty - 5, 132, 7);
        for (let port = 0; port < 6; port++) {
          hCtx.fillStyle = port % 2 === 0 ? "#fbbf24" : "#fde68a";
          hCtx.beginPath();
          hCtx.arc(tx + 26 + port * 19, ty + 17, 3, 0, Math.PI * 2);
          hCtx.fill();
        }
        hCtx.fillStyle = "#f8fafc";
        hCtx.fillRect(tx + 20, ty - 25, 44, 23);
        hCtx.fillStyle = "#38bdf8";
        hCtx.fillRect(tx + 25, ty - 21, 12, 8);
        hCtx.fillRect(tx + 43, ty - 21, 15, 8);
        hCtx.fillStyle = "#dc2626";
        hCtx.fillRect(tx + 30, ty - 39, 14, 14);
        hCtx.fillStyle = "#facc15";
        hCtx.fillRect(tx + 28, ty - 27, 18, 3);
        // Wrapped runner on deck
        hCtx.fillStyle = "#dc2626";
        hCtx.strokeStyle = "#fde047";
        hCtx.lineWidth = 1.5;
        hCtx.beginPath();
        hCtx.roundRect(tx + 80, ty - 17, 46, 14, 5);
        hCtx.fill();
        hCtx.stroke();
        for (let rope = 0; rope < 3; rope++) {
          const ropeX = tx + 89 + rope * 14;
          hCtx.strokeStyle = "#fde047";
          hCtx.lineWidth = 2;
          hCtx.beginPath();
          hCtx.moveTo(ropeX, ty - 16);
          hCtx.lineTo(ropeX, ty - 4);
          hCtx.stroke();
        }
        hCtx.fillStyle = "#f6c69d";
        hCtx.beginPath();
        hCtx.arc(tx + 119, ty - 18 + Math.sin(t * 15) * 2, 5, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.fillStyle = "#facc15";
        hCtx.beginPath();
        hCtx.arc(tx + 119, ty - 20 + Math.sin(t * 15) * 2, 5, Math.PI, 0);
        hCtx.fill();
        drawTrumpCutsceneFigure(hCtx, tx + 55, ty - 3, 0.55, entry, drawChaserAvatar, t * 8);
        for (let puff = 0; puff < 3; puff++) {
          const puffY = ty - 43 - ((t * 26 + puff * 12) % 28);
          const puffX = tx + 37 + Math.sin(t * 5 + puff) * 3;
          hCtx.fillStyle = `rgba(248, 250, 252, ${0.32 + (puffY % 28) / 90})`;
          hCtx.beginPath();
          hCtx.arc(puffX, puffY, 3 + puff * 1.3, 0, Math.PI * 2);
          hCtx.fill();
        }

        hCtx.fillStyle = "rgba(15,23,42,0.82)";
        hCtx.fillRect(8, 8, 210, 22);
        hCtx.fillStyle = "#38bdf8";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("2. Loading onto Golden Tanker...", 14, 23);
      } else {
        const p = Math.min(1, (t - 4.2) / 1.8);
        const sunset = hCtx.createLinearGradient(0, 0, 0, H);
        sunset.addColorStop(0, "#4c1d95");
        sunset.addColorStop(0.55, "#ea580c");
        sunset.addColorStop(1, "#facc15");
        hCtx.fillStyle = sunset;
        hCtx.fillRect(0, 0, W, H);

        hCtx.fillStyle = "#fef08a";
        hCtx.beginPath();
        hCtx.arc(W * 0.5, H * 0.62, 34, 0, Math.PI * 2);
        hCtx.fill();

        const seaY = H * 0.72;
        hCtx.fillStyle = "#1e3a8a";
        hCtx.fillRect(0, seaY, W, H - seaY);
        for (let row = 0; row < 4; row++) {
          hCtx.strokeStyle = row === 0 ? "rgba(224, 242, 254, 0.9)" : "rgba(56, 189, 248, 0.72)";
          hCtx.lineWidth = row === 0 ? 2 : 1.3;
          hCtx.beginPath();
          for (let x = 0; x <= W; x += 8) {
            const waveY = seaY + 5 + row * 7 + Math.sin((x + t * 70) * 0.045 + row * 0.8) * 2;
            if (x === 0) hCtx.moveTo(x, waveY);
            else hCtx.lineTo(x, waveY);
          }
          hCtx.stroke();
        }
        hCtx.fillStyle = "rgba(254, 240, 138, 0.4)";
        hCtx.fillRect(W * 0.47, seaY + 4, 18, H - seaY - 4);

        const sc = Math.max(0.48, 0.92 - p * 0.42);
        const shipY = seaY + 3 + Math.sin(t * 6) * 3;
        hCtx.save();
        hCtx.translate(W * 0.5 + p * 48, shipY);
        hCtx.scale(sc, sc);
        hCtx.fillStyle = "#78350f";
        hCtx.beginPath();
        hCtx.moveTo(-62, -22);
        hCtx.lineTo(62, -22);
        hCtx.lineTo(48, 8);
        hCtx.lineTo(-48, 8);
        hCtx.closePath();
        hCtx.fill();
        hCtx.strokeStyle = "#451a03";
        hCtx.lineWidth = 2;
        hCtx.stroke();
        hCtx.fillStyle = "#facc15";
        hCtx.fillRect(-54, -27, 108, 6);
        for (let port = 0; port < 5; port++) {
          hCtx.fillStyle = "#fbbf24";
          hCtx.beginPath();
          hCtx.arc(-34 + port * 17, -8, 3, 0, Math.PI * 2);
          hCtx.fill();
        }
        hCtx.fillStyle = "#f8fafc";
        hCtx.fillRect(-42, -47, 40, 20);
        hCtx.fillStyle = "#38bdf8";
        hCtx.fillRect(-37, -42, 13, 8);
        hCtx.fillRect(-19, -42, 12, 8);
        hCtx.fillStyle = "#dc2626";
        hCtx.fillRect(-28, -62, 13, 17);
        hCtx.fillStyle = "#facc15";
        hCtx.fillRect(-31, -48, 18, 3);
        hCtx.fillStyle = "#dc2626";
        hCtx.strokeStyle = "#fde047";
        hCtx.lineWidth = 1.4;
        hCtx.beginPath();
        hCtx.roundRect(14, -38, 37, 12, 5);
        hCtx.fill();
        hCtx.stroke();
        drawTrumpCutsceneFigure(hCtx, 34, -27, 0.55, entry, drawChaserAvatar, t * 8);
        hCtx.restore();

        hCtx.fillStyle = "rgba(15,23,42,0.82)";
        hCtx.fillRect(8, 8, 224, 22);
        hCtx.fillStyle = "#fde047";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("3. DESTINATION: STRAIT OF HORMUZ!", 14, 23);

        hCtx.fillStyle = "#fde047";
        hCtx.strokeStyle = "#7f1d1d";
        hCtx.lineWidth = 4;
        hCtx.font = "900 22px system-ui, sans-serif";
        hCtx.textAlign = "center";
        hCtx.strokeText("SHIPPED OFF!", W * 0.5, H - 16);
        hCtx.fillText("SHIPPED OFF!", W * 0.5, H - 16);
      }
    } else if (option === 1) {
      // Option 1: "YOU'RE FIRED!" (Boardroom Stamp)
      if (t < 2.2) {
        const sky = hCtx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#0284c7");
        sky.addColorStop(1, "#e0f2fe");
        hCtx.fillStyle = sky;
        hCtx.fillRect(0, 0, W, H);
        hCtx.fillStyle = "#334155";
        hCtx.fillRect(0, H - 30, W, 30);

        const arrival = Math.min(1, t / 1.35);
        const p = arrival * arrival * (3 - 2 * arrival);
        drawMiniGolfCart(hCtx, -30 + p * 170, H - 22, 0.95, entry, drawChaserAvatar, t);

        hCtx.fillStyle = "rgba(15,23,42,0.82)";
        hCtx.fillRect(8, 8, 195, 22);
        hCtx.fillStyle = "#fde047";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("1. Gold cart arrival...", 14, 23);
      } else if (t < 4.2) {
        const bg = hCtx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, "#172554");
        bg.addColorStop(1, "#451a03");
        hCtx.fillStyle = bg;
        hCtx.fillRect(0, 0, W, H);

        hCtx.fillStyle = "rgba(2, 6, 23, 0.38)";
        hCtx.fillRect(14, 12, W - 28, 59);
        for (let i = 0; i < 4; i++) {
          hCtx.fillStyle = i % 2 === 0 ? "#1e3a8a" : "#7c2d12";
          hCtx.fillRect(26 + i * 58, 23, 43, 37);
          hCtx.strokeStyle = "#facc15";
          hCtx.lineWidth = 1;
          hCtx.strokeRect(26 + i * 58, 23, 43, 37);
        }

        drawTrumpCutsceneFigure(hCtx, W * 0.5, H - 40, 1.05, entry, drawChaserAvatar, t * 3, "sign");

        // Mahogany desk and the contract Trump signs before the firing stamp.
        hCtx.fillStyle = "#451a03";
        hCtx.fillRect(40, H - 50, W - 80, 50);
        hCtx.fillStyle = "#facc15";
        hCtx.fillRect(40, H - 50, W - 80, 5);
        hCtx.fillStyle = "#f8fafc";
        hCtx.strokeStyle = "#cbd5e1";
        hCtx.lineWidth = 1;
        hCtx.beginPath();
        hCtx.roundRect(108, H - 69, 74, 19, 2);
        hCtx.fill();
        hCtx.stroke();
        hCtx.fillStyle = "#334155";
        hCtx.font = "bold 5px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("DEAL AGREEMENT", 113, H - 63);
        hCtx.strokeStyle = "#94a3b8";
        hCtx.lineWidth = 0.6;
        hCtx.beginPath();
        hCtx.moveTo(113, H - 59);
        hCtx.lineTo(177, H - 59);
        hCtx.stroke();

        const signProgress = Math.max(0, Math.min(1, (t - 2.42) / 1.2));
        const signaturePoints = [
          [116, H - 54], [120, H - 61], [123, H - 52], [127, H - 59],
          [131, H - 54], [137, H - 60], [142, H - 53], [147, H - 57],
          [153, H - 54], [160, H - 59], [168, H - 53]
        ];
        const pointsToDraw = Math.floor(signProgress * (signaturePoints.length - 1));
        if (pointsToDraw > 0) {
          hCtx.strokeStyle = "#1d4ed8";
          hCtx.lineWidth = 1.4;
          hCtx.lineCap = "round";
          hCtx.beginPath();
          hCtx.moveTo(signaturePoints[0][0], signaturePoints[0][1]);
          for (let i = 1; i <= pointsToDraw; i++) {
            hCtx.lineTo(signaturePoints[i][0], signaturePoints[i][1]);
          }
          hCtx.stroke();
        }

        const penX = 116 + signProgress * 52;
        const penY = H - 57 + Math.sin(t * 25) * (signProgress < 1 ? 1 : 0);
        hCtx.strokeStyle = "#1e3a8a";
        hCtx.lineWidth = 6;
        hCtx.lineCap = "round";
        hCtx.beginPath();
        hCtx.moveTo(W * 0.5 + 8, H - 85);
        hCtx.lineTo(W * 0.5 + 15, H - 70);
        hCtx.lineTo(penX, penY);
        hCtx.stroke();
        hCtx.fillStyle = "#f6c69d";
        hCtx.beginPath();
        hCtx.arc(penX, penY, 4.5, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.save();
        hCtx.translate(penX + 2, penY - 3);
        hCtx.rotate(-0.35);
        hCtx.fillStyle = "#0f172a";
        hCtx.fillRect(-1, -7, 2.5, 10);
        hCtx.fillStyle = "#38bdf8";
        hCtx.fillRect(-1, -7, 2.5, 2);
        hCtx.restore();

        hCtx.fillStyle = "rgba(15,23,42,0.82)";
        hCtx.fillRect(8, 8, 200, 22);
        hCtx.fillStyle = "#fde047";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("2. Signing the deal...", 14, 23);
      } else {
        const p = Math.min(1, (t - 4.2) / 1.8);
        const impact = Math.max(0, 1 - p / 0.18);
        const shake = Math.sin(t * 58) * impact * 5;
        hCtx.save();
        hCtx.translate(shake, -impact * 3);
        hCtx.fillStyle = "#0f172a";
        hCtx.fillRect(0, 0, W, H);

        for (let i = 0; i < 12; i++) {
          const cx = (i * 43 + t * 42) % W;
          const cy = (i * 29 + t * 24) % H;
          hCtx.globalAlpha = 0.45 + Math.abs(Math.sin(t * 8 + i)) * 0.45;
          hCtx.fillStyle = i % 2 === 0 ? "#fde047" : "#f87171";
          hCtx.save();
          hCtx.translate(cx, cy);
          hCtx.rotate(t * 3 + i);
          hCtx.fillRect(-2, -2, 4, 4);
          hCtx.restore();
        }
        hCtx.globalAlpha = 1;

        hCtx.fillStyle = "rgba(15,23,42,0.85)";
        hCtx.fillRect(8, 8, 160, 22);
        hCtx.fillStyle = "#f87171";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("3. DEAL CANCELLED!", 14, 23);

        hCtx.fillStyle = "#dc2626";
        hCtx.strokeStyle = "#fde047";
        hCtx.lineWidth = 4;
        hCtx.save();
        hCtx.translate(W * 0.5, H * 0.55);
        hCtx.rotate(-0.12 + Math.sin(t * 6) * 0.045);
        const sc = p < 0.3 ? 2.1 - (p / 0.3) * 1.05 : 1.05 + Math.sin(t * 8) * 0.085;
        hCtx.scale(sc, sc);
        hCtx.beginPath();
        hCtx.roundRect(-96, -28, 192, 56, 10);
        hCtx.fill();
        hCtx.stroke();
        hCtx.fillStyle = "#fef08a";
        hCtx.font = "900 22px system-ui, sans-serif";
        hCtx.textAlign = "center";
        hCtx.textBaseline = "middle";
        hCtx.fillText("YOU'RE FIRED!", 0, 2);
        hCtx.restore();
        drawTrumpCutsceneFigure(hCtx, W - 28, H - 4, 0.48, entry, drawChaserAvatar, t * 10);
        hCtx.restore();
      }
    } else {
      // Option 2: "1000% TARIFF!" (Giant Tax Bill)
      if (t < 2.2) {
        hCtx.fillStyle = "#0f172a";
        hCtx.fillRect(0, 0, W, H);
        const pct = Math.min(1000, Math.round(100 + (t / 2.0) * 900));

        hCtx.fillStyle = "#ca8a04";
        hCtx.beginPath();
        hCtx.roundRect(80, 62, 120, 68, 10);
        hCtx.fill();
        hCtx.fillStyle = "#020617";
        hCtx.fillRect(96, 36, 88, 30);
        hCtx.fillStyle = "#4ade80";
        hCtx.font = "bold 16px monospace";
        hCtx.textAlign = "center";
        hCtx.fillText(`${pct}% TAX`, W * 0.5, 57);

        drawTrumpCutsceneFigure(hCtx, 42, H - 3, 0.65, entry, drawChaserAvatar, t * 4);

        hCtx.fillStyle = "rgba(15,23,42,0.85)";
        hCtx.fillRect(8, 8, 198, 22);
        hCtx.fillStyle = "#fde047";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("1. Calculating Highway Tariff...", 14, 23);
      } else if (t < 4.2) {
        const p = (t - 2.2) / 2.0;
        hCtx.fillStyle = "#1e293b";
        hCtx.fillRect(0, 0, W, H);

        const billH = 20 + p * 98;
        hCtx.fillStyle = "#fef9c3";
        hCtx.strokeStyle = "#b45309";
        hCtx.lineWidth = 3;
        hCtx.fillRect(65, 12, 150, billH);
        hCtx.strokeRect(65, 12, 150, billH);

        if (p > 0.3) {
          hCtx.fillStyle = "#dc2626";
          hCtx.font = "900 18px system-ui, sans-serif";
          hCtx.textAlign = "center";
          hCtx.fillText("1000% DUE", W * 0.5, 58);
          hCtx.fillStyle = "#0f172a";
          hCtx.font = "bold 12px monospace";
          hCtx.fillText("TARIFF BILL", W * 0.5, 36);
        }

        // 10 bouncing gold coins
        for (let i = 0; i < 10; i++) {
          hCtx.fillStyle = "#facc15";
          hCtx.beginPath();
          hCtx.arc(20 + i * 26, H - 14 - Math.abs(Math.sin(t * 7 + i)) * 24, 6, 0, Math.PI * 2);
          hCtx.fill();
        }

        hCtx.fillStyle = "rgba(15,23,42,0.85)";
        hCtx.fillRect(8, 8, 192, 22);
        hCtx.fillStyle = "#fde047";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("2. Dropping the 1000% Bill...", 14, 23);
      } else {
        const p = Math.min(1, (t - 4.2) / 1.8);
        const impact = Math.max(0, 1 - p / 0.2);
        const bg = hCtx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#020617");
        bg.addColorStop(0.55, "#1e1b4b");
        bg.addColorStop(1, "#713f12");
        hCtx.fillStyle = bg;
        hCtx.fillRect(0, 0, W, H);
        hCtx.fillStyle = `rgba(250, 204, 21, ${0.12 + Math.abs(Math.sin(t * 5)) * 0.1})`;
        hCtx.beginPath();
        hCtx.arc(W * 0.5, 76, 62, 0, Math.PI * 2);
        hCtx.fill();

        hCtx.fillStyle = "#fef9c3";
        hCtx.strokeStyle = "#b45309";
        hCtx.lineWidth = 3;
        hCtx.fillRect(87, 34, 142, 84);
        hCtx.strokeRect(87, 34, 142, 84);
        hCtx.fillStyle = "#0f172a";
        hCtx.fillRect(99, 47, 118, 8);
        hCtx.fillRect(99, 99, 84, 5);
        hCtx.fillStyle = "#dc2626";
        hCtx.font = "900 18px system-ui, sans-serif";
        hCtx.textAlign = "center";
        hCtx.fillText("1000% DUE", 158, 78);
        hCtx.fillStyle = "#78350f";
        hCtx.font = "bold 10px monospace";
        hCtx.fillText("BALANCE: 0 COINS", 158, 93);

        drawTrumpCutsceneFigure(hCtx, 42, H - 3, 0.65, entry, drawChaserAvatar, t * 4);

        for (let i = 0; i < 7; i++) {
          const coinX = (i * 47 + t * 92) % (W + 18) - 9;
          const coinY = H - 12 - Math.abs(Math.sin(t * 7 + i)) * 27;
          hCtx.fillStyle = "#facc15";
          hCtx.strokeStyle = "#fef08a";
          hCtx.lineWidth = 1.5;
          hCtx.beginPath();
          hCtx.ellipse(coinX, coinY, 5 + Math.abs(Math.sin(t * 9 + i)) * 2, 6, 0, 0, Math.PI * 2);
          hCtx.fill();
          hCtx.stroke();
        }

        hCtx.save();
        hCtx.translate(158, 87);
        hCtx.rotate(-0.16 + Math.sin(t * 4) * 0.025);
        hCtx.scale(1.5 - impact * 0.5, 1.5 - impact * 0.5);
        hCtx.strokeStyle = "#991b1b";
        hCtx.lineWidth = 3;
        hCtx.strokeRect(-31, -13, 62, 26);
        hCtx.fillStyle = "rgba(220, 38, 38, 0.82)";
        hCtx.fillRect(-31, -13, 62, 26);
        hCtx.fillStyle = "#fef08a";
        hCtx.font = "900 14px system-ui, sans-serif";
        hCtx.textAlign = "center";
        hCtx.textBaseline = "middle";
        hCtx.fillText("TAXED", 0, 1);
        hCtx.restore();

        hCtx.fillStyle = "rgba(15,23,42,0.85)";
        hCtx.fillRect(8, 8, 200, 22);
        hCtx.fillStyle = "#fde047";
        hCtx.font = "bold 11px system-ui, sans-serif";
        hCtx.textAlign = "left";
        hCtx.fillText("3. 1000% TARIFF COLLECTED!", 14, 23);

        hCtx.fillStyle = "#fde047";
        hCtx.strokeStyle = "#7f1d1d";
        hCtx.lineWidth = 3.5;
        hCtx.font = "900 19px system-ui, sans-serif";
        hCtx.textAlign = "center";
        hCtx.strokeText("TAXED TO ZERO!", W * 0.5, H - 17);
        hCtx.fillText("TAXED TO ZERO!", W * 0.5, H - 17);
      }
    }

    const transitionFade = Math.max(
      0,
      1 - Math.abs(t - 2.2) / 0.18,
      1 - Math.abs(t - 4.2) / 0.18
    );
    if (transitionFade > 0) {
      hCtx.fillStyle = `rgba(2, 6, 23, ${transitionFade * 0.68})`;
      hCtx.fillRect(0, 0, W, H);
    }

    hCtx.restore();
  }

  /**
   * Starts the small looping animation box inside the Game Over menu.
   */
  function startTrumpMiniLoop(entry, drawChaserAvatar, isGameOverFn) {
    if (trumpMiniCutsceneRaf) {
      cancelAnimationFrame(trumpMiniCutsceneRaf);
      trumpMiniCutsceneRaf = null;
    }
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    const miniCanvas = document.getElementById("hawkingMiniCutsceneCanvas");
    if (!miniWrap || !miniCanvas) return;

    miniWrap.classList.remove("hidden");
    const mCtx = miniCanvas.getContext("2d");
    const startedAt = performance.now();

    function stepMini(now) {
      if (!isGameOverFn()) {
        trumpMiniCutsceneRaf = null;
        return;
      }
      const miniTimer = ((now - startedAt) / 1000) % 6.0;
      renderTrumpCutsceneFrame(mCtx, miniCanvas.width, miniCanvas.height, miniTimer, activeCutsceneOption, entry, drawChaserAvatar);
      trumpMiniCutsceneRaf = requestAnimationFrame(stepMini);
    }

    trumpMiniCutsceneRaf = requestAnimationFrame(stepMini);
  }

  /**
   * Plays 1 of 3 randomized Trump Game Over cutscenes fullscreen (tap/click to skip),
   * then loops the exact same cutscene inside the Game Over card.
   */
  function startTrumpCutscene(entry, helpers) {
    const gameOverScreen = document.getElementById("gameOverScreen");
    const drawChaserAvatar = helpers && helpers.drawChaserAvatar;
    const isGameOverFn = (helpers && helpers.isGameOver) || (() => true);

    stopTrumpCutscene();
    const variants = Array.isArray(entry.cutsceneVariants) ? entry.cutsceneVariants : [];
    const requestedVariant = helpers && helpers.cutsceneVariant;
    const requestedOption = variants.findIndex((variant) => variant.id === requestedVariant);
    activeCutsceneOption = requestedOption >= 0 ? requestedOption : Math.floor(Math.random() * 3);

    const bannerMap = [
      {
        text: "RESULT REJECTED! TRUMP DEMANDS A RECOUNT!",
        background: "rgba(220, 38, 38, 0.28)",
        border: "2px solid #f87171",
        color: "#fee2e2"
      },
      {
        text: "WORST RESULT EVER! EVERYONE KNOWS IT!",
        background: "rgba(220, 38, 38, 0.28)",
        border: "2px solid #f87171",
        color: "#fee2e2"
      },
      {
        text: "TREMENDOUS SCORE? TRUMP CALLS IT A DISASTER!",
        background: "rgba(220, 38, 38, 0.28)",
        border: "2px solid #f87171",
        color: "#fee2e2"
      }
    ];
    const jokeBanner = document.getElementById("overJokeBanner");
    if (jokeBanner) {
      const b = bannerMap[activeCutsceneOption];
      jokeBanner.className = "animate-shake";
      jokeBanner.textContent = b.text;
      jokeBanner.style.background = b.background;
      jokeBanner.style.border = b.border;
      jokeBanner.style.color = b.color;
    }

    const wrap = document.getElementById("hawkingCutsceneWrap");
    const cEl = document.getElementById("hawkingCutsceneCanvas");
    if (!wrap || !cEl) {
      if (gameOverScreen) gameOverScreen.classList.remove("hidden");
      startTrumpMiniLoop(entry, drawChaserAvatar, isGameOverFn);
      return;
    }

    cEl.width = 560;
    cEl.height = 300;
    wrap.classList.remove("hidden");
    if (gameOverScreen) gameOverScreen.classList.add("hidden");

    const hCtx = cEl.getContext("2d");
    const startedAt = performance.now();

    function finishBigCutscene() {
      if (trumpCutsceneRaf) {
        cancelAnimationFrame(trumpCutsceneRaf);
        trumpCutsceneRaf = null;
      }
      wrap.classList.add("hidden");
      wrap.onclick = null;
      if (isGameOverFn()) {
        if (gameOverScreen) gameOverScreen.classList.remove("hidden");
        startTrumpMiniLoop(entry, drawChaserAvatar, isGameOverFn);
      }
    }

    wrap.onclick = finishBigCutscene;

    function loopBig(now) {
      if (!isGameOverFn()) {
        trumpCutsceneRaf = null;
        return;
      }
      const cutsceneTimer = (now - startedAt) / 1000;

      if (cutsceneTimer >= 6.0) {
        finishBigCutscene();
        return;
      }

      renderTrumpCutsceneFrame(hCtx, cEl.width, cEl.height, cutsceneTimer, activeCutsceneOption, entry, drawChaserAvatar);
      trumpCutsceneRaf = requestAnimationFrame(loopBig);
    }

    trumpCutsceneRaf = requestAnimationFrame(loopBig);
  }

  /**
   * Renders Donald Trump walking/running on foot (matching the runner)
   * with animated ability telegraphs including the huge Tariff Vacuum Machine
   * and the rolling Red Carpet animation.
   */
  function renderTrumpChaser(ctx, s, entry, state) {
    const {
      outfit,
      castState,
      runTime,
      runPhase,
      guard,
      drawChaserAvatar,
      ultActive,
      ultStage
    } = state;

    const isJumping = guard && guard.isJumping;
    const isSliding = guard && guard.isSliding;
    if (isSliding) ctx.scale(1.14, 0.56);

    const legSwing = isJumping ? 10 * s : Math.sin(runPhase * 1.1) * 16 * s;

    // Ultimate Stage Aura behind Trump
    if (ultActive) {
      const auraColor = ultStage === 0
        ? "rgba(250, 204, 21, 0.55)"
        : ultStage === 2
        ? "rgba(56, 189, 248, 0.55)"
        : "rgba(239, 68, 68, 0.45)";
      const aura = ctx.createRadialGradient(0, -56 * s, 10 * s, 0, -56 * s, 74 * s);
      aura.addColorStop(0, auraColor);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -56 * s, 74 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legs (Dark Slate pants + visible running shoes)
    ctx.strokeStyle = outfit.pants || "#0f172a";
    ctx.lineWidth = 11 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (isJumping) {
      ctx.moveTo(-12 * s, -22 * s);
      ctx.lineTo(-16 * s, -4 * s);
      ctx.moveTo(12 * s, -22 * s);
      ctx.lineTo(16 * s, -8 * s);
    } else {
      ctx.moveTo(-12 * s, -22 * s);
      ctx.lineTo(-14 * s + legSwing * 0.5, 4 * s);
      ctx.moveTo(12 * s, -22 * s);
      ctx.lineTo(14 * s - legSwing * 0.5, 4 * s);
    }
    ctx.stroke();

    // Shoes
    ctx.fillStyle = "#020617";
    if (isJumping) {
      ctx.fillRect(-21 * s, -6 * s, 11 * s, 6 * s);
      ctx.fillRect(11 * s, -10 * s, 11 * s, 6 * s);
    } else {
      ctx.fillRect((-19 + legSwing * 0.5) * s, 1 * s, 11 * s, 6 * s);
      ctx.fillRect((9 - legSwing * 0.5) * s, 1 * s, 11 * s, 6 * s);
    }

    // Swinging Arms (Navy suit sleeves)
    ctx.strokeStyle = outfit.shirt || "#1e3a8a";
    ctx.lineWidth = 9 * s;
    ctx.beginPath();
    ctx.moveTo(-26 * s, -60 * s);
    ctx.lineTo(-34 * s - legSwing * 0.4, -34 * s);
    ctx.moveTo(26 * s, -60 * s);
    ctx.lineTo(34 * s + legSwing * 0.4, -34 * s);
    ctx.stroke();

    // Navy suit torso
    ctx.fillStyle = outfit.shirt || "#1e3a8a";
    ctx.beginPath();
    ctx.roundRect(-26 * s, -74 * s, 52 * s, 56 * s, 14 * s);
    ctx.fill();

    // White shirt collar triangle
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(-10 * s, -74 * s);
    ctx.lineTo(10 * s, -74 * s);
    ctx.lineTo(0, -56 * s);
    ctx.closePath();
    ctx.fill();

    // Signature long red tie (sways while running)
    const tieSway = Math.sin(runPhase * 1.1) * 4 * s;
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(-4 * s, -72 * s);
    ctx.lineTo(4 * s, -72 * s);
    ctx.lineTo(6 * s + tieSway, -34 * s);
    ctx.lineTo(tieSway, -24 * s);
    ctx.lineTo(-6 * s + tieSway, -34 * s);
    ctx.closePath();
    ctx.fill();

    // Belt
    ctx.fillStyle = outfit.belt || "#ef4444";
    ctx.fillRect(-26 * s, -48 * s, 52 * s, 7 * s);

    // Trump Head / Portrait
    drawChaserAvatar(ctx, 0, -92 * s, 58 * s, entry, runPhase);

    // Active Ability Telegraph Animations (also used during Ultimate Stage 0!)
    const showTariffVacuum = (castState && castState.type === "tariff_cast") || (ultActive && ultStage === 0);
    if (showTariffVacuum || (castState && castState.type)) {
      const pRatio = showTariffVacuum
        ? (castState && castState.type === "tariff_cast" ? Math.min(1, castState.timer / (castState.duration || 2.0)) : ((runTime * 1.6) % 1))
        : Math.min(1, castState.timer / (castState.duration || 2.0));

      if (showTariffVacuum) {
        // HUGE GOLDEN MONEY VACUUM MACHINE (with split-clone glow & strong suction)
        const splitFlash = (castState && castState.type === "tariff_cast") ? Math.max(0, 1 - castState.timer / 0.45) : 0;
        if (splitFlash > 0) {
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${splitFlash})`;
          ctx.lineWidth = Math.max(2, 5 * s);
          ctx.beginPath();
          ctx.arc(0, -56 * s, (30 + (1 - splitFlash) * 58) * s, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(36 * s, -44 * s);
        const machineShake = Math.sin(runTime * 48) * (2.5 + pRatio * 1.5) * s;
        ctx.translate(machineShake, 0);

        const beamGrad = ctx.createLinearGradient(0, -8 * s, 0, -135 * s);
        beamGrad.addColorStop(0, "rgba(250, 204, 21, 0.9)");
        beamGrad.addColorStop(0.55, "rgba(250, 204, 21, 0.42)");
        beamGrad.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(-10 * s, -12 * s);
        ctx.lineTo(10 * s, -12 * s);
        ctx.lineTo(52 * s, -140 * s);
        ctx.lineTo(-52 * s, -140 * s);
        ctx.closePath();
        ctx.fill();

        // Swirling golden coins being sucked into the vacuum
        for (let i = 0; i < 8; i++) {
          const cp = ((runTime * 3.4 + i * 0.125) % 1);
          const cy = -132 * s + cp * 118 * s;
          const cx = Math.sin(cp * 10 + i * 1.3) * (36 * (1 - cp)) * s;
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#fef9c3";
          ctx.lineWidth = Math.max(1, 1.5 * s);
          ctx.beginPath();
          ctx.arc(cx, cy, (6 - cp * 2.2) * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        const mg = ctx.createLinearGradient(-22 * s, -14 * s, 22 * s, 26 * s);
        mg.addColorStop(0, "#a16207");
        mg.addColorStop(0.5, "#fde047");
        mg.addColorStop(1, "#78350f");
        ctx.fillStyle = mg;
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = Math.max(1.5, 2.5 * s);
        ctx.beginPath();
        ctx.roundRect(-22 * s, -14 * s, 44 * s, 38 * s, 8 * s);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.moveTo(-14 * s, -14 * s);
        ctx.lineTo(14 * s, -14 * s);
        ctx.lineTo(19 * s, -24 * s);
        ctx.lineTo(-19 * s, -24 * s);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(0, 6 * s, 9 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.font = `bold ${Math.max(8, Math.floor(12 * s))}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", 0, 7 * s);
        ctx.restore();
      } else if (castState.type === "exec_order_cast") {
        // GIANT EXECUTIVE ORDER SCROLL & STAMP
        ctx.save();
        ctx.translate(38 * s, -68 * s + Math.sin(runTime * 14) * 4 * s);
        const scrollH = (20 + pRatio * 34) * s;
        ctx.fillStyle = "#fef9c3";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = Math.max(1.5, 2.5 * s);
        ctx.fillRect(-16 * s, -scrollH * 0.5, 32 * s, scrollH);
        ctx.strokeRect(-16 * s, -scrollH * 0.5, 32 * s, scrollH);
        // Red wax seal stamp
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(0, scrollH * 0.2, 6 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (castState.type === "fake_news_cast") {
        // SPINNING FAKE NEWS BROADCAST WAVES
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = Math.max(2, 3 * s);
        for (let w = 0; w < 3; w++) {
          const r = (22 + ((runTime * 55 + w * 22) % 66)) * s;
          ctx.globalAlpha = Math.max(0.15, 1 - r / (90 * s));
          ctx.beginPath();
          ctx.arc(0, -68 * s, r, -Math.PI * 0.85, -Math.PI * 0.15);
          ctx.stroke();
        }
        ctx.restore();
      } else if (castState.type === "red_carpet_cast") {
        // Animated rolling red carpet unrolling forward from Trump's feet
        const rollLen = (40 + pRatio * 120) * s;
        ctx.save();
        ctx.fillStyle = "rgba(220, 38, 38, 0.88)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = Math.max(1.5, 2.5 * s);
        ctx.beginPath();
        ctx.moveTo(-26 * s, 0);
        ctx.lineTo(26 * s, 0);
        ctx.lineTo(18 * s, -rollLen);
        ctx.lineTo(-18 * s, -rollLen);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#b91c1c";
        ctx.beginPath();
        ctx.ellipse(0, -rollLen, 20 * s, 7 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      const iconMap = {
        tariff_cast: "💰",
        exec_order_cast: "📜",
        fake_news_cast: "📰",
        red_carpet_cast: "🟥"
      };
      const icon = showTariffVacuum ? "💰" : (iconMap[castState.type] || "💰");
      const bobY = (-136 - Math.sin(runTime * 12) * 5) * s;
      ctx.save();
      ctx.font = `bold ${Math.max(18, Math.floor(28 * s))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(icon, 0, bobY);
      ctx.restore();
    }
  }

  /**
   * Renders the 3D Golden Oil Tanker during Stage 3 (THE HORMUZ BLOCKADE).
   */
  function renderHormuzTanker(ctx, cP, cs, isFiring, entry, runTime, drawChaserAvatar) {
    ctx.save();
    ctx.translate(cP.x, cP.y);

    // Splashing blue wake oval
    if (isFiring) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, -4 * cs, 54 * cs, 14 * cs, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const halo = ctx.createRadialGradient(0, -40 * cs, 10 * cs, 0, -40 * cs, 72 * cs);
    halo.addColorStop(0, isFiring ? "rgba(250,204,21,0.85)" : "rgba(239,68,68,0.75)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -40 * cs, 72 * cs, 0, Math.PI * 2);
    ctx.fill();

    // Brown hull
    ctx.fillStyle = "#78350f";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = Math.max(2, 3 * cs);
    ctx.beginPath();
    ctx.roundRect(-42 * cs, -46 * cs, 84 * cs, 42 * cs, 10 * cs);
    ctx.fill();
    ctx.stroke();

    // Golden cargo deck
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-36 * cs, -50 * cs, 72 * cs, 8 * cs);

    // White bridge cabin + red funnel
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(-26 * cs, -74 * cs, 52 * cs, 26 * cs);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-10 * cs, -90 * cs, 14 * cs, 18 * cs);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-20 * cs, -68 * cs, 40 * cs, 10 * cs);

    if (typeof drawChaserAvatar === "function") {
      drawChaserAvatar(ctx, 16 * cs, -86 * cs, 32 * cs, entry, runTime * 10);
    }

    ctx.font = `bold ${Math.max(16, Math.floor(26 * cs))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isFiring ? "🚢" : "⚠️", 0, -126 * cs);
    ctx.restore();
  }

  window.OFFICERS.push({
    name: "Trump",
    src: "IMGs/1(4).png",
    type: "image",
    outfit: { shirt: "#1e3a8a", pants: "#0f172a", belt: "#ef4444" },
    caughtMessage: function (dist) {
      return `Trump called the ${dist}m result a disaster and demanded a recount; even Bhopal's lakes stayed calmer!`;
    },
    jokeBanner: {
      text: "WORST RESULT EVER! DEMANDS A RECOUNT!",
      background: "rgba(220, 38, 38, 0.25)",
      border: "2px solid #f87171",
      color: "#fee2e2"
    },
    voice: {
      pitch: 0.88,
      rate: 0.96,
      audio: {
        slowdown: "audio/trump/trump_slow-down.mp3",
        wallhit: "audio/trump/trump_Obstacle-Hit.mp3",
        caught: "audio/trump/trump_caught.mp3",
        rescue: "audio/trump/trump_winning.mp3",
        escaped: "audio/trump/trump_winning.mp3",
        tariff_laser: "audio/trump/trump_action.mp3",
        executive_order: "audio/trump/trump_Executive-Order.mp3",
        fake_news: "audio/trump/trump_fake-news.mp3",
        red_carpet: "audio/trump/trump_red-carpet.mp3",
        presidential_overdrive: "audio/trump/trump_Presidential-Overtime.mp3"
      },
      lines: {
        slowdown: "Slow down! Huge traffic ahead, tremendous traffic!",
        wallhit:  "Wrong lane! Totally unfair!",
        caught:   "You're fired! Make a deal!",
        rescue:   "Let's make a tremendous deal!",
        escaped:  "Fake news! Nobody runs faster than me!",
        tariff_laser: "Huge tariff vacuum! Pay up!",
        executive_order: "Executive order signed! No jumping!",
        fake_news: "Fake news buses incoming!",
        red_carpet: "Paparazzi red carpet! Smile for the cameras!",
        presidential_overdrive: "Presidential overdrive! Tariff war begins now!"
      }
    },

    abilities: [
      {
        id: "tariff_laser",
        name: "Tariff Vacuum",
        badgeLabel: "TARIFF TAX",
        icon: "💰",
        badgeColor: "#facc15",
        cooldownMin: 11,
        cooldownMax: 15,
        chargeDuration: 2.0,
        announce: "Trump pulled out the HUGE TARIFF VACUUM!",
        voiceLine: "Huge tariff vacuum! Pay up!",
        onStart: function (ctx) {
          if (!ctx || typeof ctx.startAbilityCast !== "function") return;
          const lanes = [0, 1, 2];
          // Randomly leave 1 safe lane so Trump clones cover the other 2 lanes
          const safeLane = lanes[Math.floor(Math.random() * lanes.length)];
          const targetLanes = lanes.filter((l) => l !== safeLane);
          ctx.startAbilityCast("tariff_cast", 2.0, targetLanes, () => {
            if (typeof ctx.taxPlayerIfInLane === "function") {
              const taxAmt = Math.random() < 0.5 ? 10 : 15;
              ctx.taxPlayerIfInLane(targetLanes, taxAmt);
            }
          });
        }
      },
      {
        id: "snack_tax",
        name: "Samosa & Chai Tax",
        badgeLabel: "SNACK TAX",
        icon: "🥟",
        badgeColor: "#f97316",
        cooldownMin: 12,
        cooldownMax: 16,
        chargeDuration: 1.6,
        announce: "Trump put a five-coin tax on samosas and chai!",
        voiceLine: "Every snack pays a five-coin tariff!",
        onStart: function (ctx) {
          if (!ctx || typeof ctx.startAbilityCast !== "function") return;
          ctx.startAbilityCast("exec_order_cast", 1.6, ctx.playerLane, () => {
            if (typeof ctx.activateTrumpSnackTax === "function") {
              ctx.activateTrumpSnackTax(5);
            }
          });
        }
      },
      {
        id: "executive_order",
        name: "Executive Order",
        badgeLabel: "EXEC ORDER",
        icon: "📜",
        badgeColor: "#f97316",
        cooldownMin: 12,
        cooldownMax: 16,
        chargeDuration: 1.8,
        announce: "Executive Order incoming!",
        voiceLine: "Executive order signed! Follow the law!",
        onStart: function (ctx) {
          if (!ctx || typeof ctx.startAbilityCast !== "function") return;
          const EXECUTIVE_ORDERS = {
            no_jump: { id: "no_jump", duration: 4.5, label: "NO JUMP" },
            no_slide: { id: "no_slide", duration: 4.5, label: "NO SLIDE" },
            no_left: { id: "no_left", duration: 4.0, label: "NO LEFT" },
            no_right: { id: "no_right", duration: 4.0, label: "NO RIGHT" },
            speed_boost: { id: "speed_boost", duration: 4.5, label: "SPEED SURGE" },
            slow_down: { id: "slow_down", duration: 4.5, label: "SLOW DOWN" },
            reverse_controls: { id: "reverse_controls", duration: 4.0, label: "REVERSED" },
            taxed_lane: { id: "taxed_lane", duration: 5.0, label: "TAX LANE" }
          };
          const orderKeys = Object.keys(EXECUTIVE_ORDERS);
          const pick = EXECUTIVE_ORDERS[orderKeys[Math.floor(Math.random() * orderKeys.length)]];
          const randomLane = Math.floor(Math.random() * 3);
          ctx.startAbilityCast("exec_order_cast", 1.8, ctx.playerLane, () => {
            if (typeof ctx.applyExecutiveOrder === "function") {
              ctx.applyExecutiveOrder(pick.id, pick.duration, randomLane);
            }
          });
        }
      },
      {
        id: "fake_news",
        name: "Fake News!",
        badgeLabel: "FAKE NEWS",
        icon: "📰",
        badgeColor: "#f43f5e",
        cooldownMin: 11,
        cooldownMax: 15,
        chargeDuration: 1.8,
        announce: "Trump is broadcasting FAKE NEWS buses!",
        voiceLine: "Fake news buses incoming!",
        onStart: function (ctx) {
          if (!ctx || typeof ctx.startAbilityCast !== "function") return;
          ctx.startAbilityCast("fake_news_cast", 1.8, ctx.playerLane, () => {
            if (typeof ctx.spawnFakeNewsWave === "function") {
              ctx.spawnFakeNewsWave();
            }
          });
        }
      },
      {
        id: "red_carpet",
        name: "Paparazzi Red Carpet",
        badgeLabel: "PAPARAZZI",
        icon: "📸",
        badgeColor: "#ef4444",
        cooldownMin: 12,
        cooldownMax: 16,
        chargeDuration: 1.6,
        announce: "Trump rolled out the PAPARAZZI Red Carpet! Watch the flashes!",
        voiceLine: "Paparazzi red carpet! Smile for the cameras!",
        onStart: function (ctx) {
          if (!ctx || typeof ctx.startAbilityCast !== "function") return;
          const randomLane = Math.floor(Math.random() * 3);
          ctx.startAbilityCast("red_carpet_cast", 1.6, randomLane, () => {
            if (typeof ctx.spawnRedCarpet === "function") {
              ctx.spawnRedCarpet(randomLane, 4.5);
            }
          });
        }
      }
    ],

    ultimate: {
      id: "presidential_overdrive",
      name: "PRESIDENTIAL OVERDRIVE",
      icon: "🏛️",
      chargeTime: 90,
      duration: 28.5,
      announce: "🏛️ PRESIDENTIAL OVERDRIVE!",
      voiceLine: "Presidential overdrive! Tariff war begins now!"
    },

    escapeChallenge: function () {
      const scenarios = [
        {
          prompt: "Offer Trump a deal to let you go:",
          options: [
            "Pay 50% highway tariffs",
            "Name the highway after you!",
            "Run away silently"
          ],
          correctIdx: 1
        },
        {
          prompt: "He demands your best negotiation pitch:",
          options: [
            "Zero tariffs & huge compliments!",
            "Raise taxes on myself",
            "Call it fake news"
          ],
          correctIdx: 0
        },
        {
          prompt: "Pick the winning boardroom line:",
          options: [
            "Maybe next Tuesday",
            "Your golf cart is too slow",
            "Tremendous deal — nobody runs better!"
          ],
          correctIdx: 2
        }
      ];
      const pick = scenarios[Math.floor(Math.random() * scenarios.length)];
      return {
        tag: "Art of the Deal!",
        prompt: pick.prompt,
        options: pick.options,
        correctIdx: pick.correctIdx,
        winMsg: "Tremendous deal! Escaped!"
      };
    },

    renderChaser: renderTrumpChaser,
    renderUltBarrage: renderHormuzTanker,
    cutsceneVariants: [
      { id: "red-carpet", label: "Red Carpet → Hormuz" },
      { id: "golf-cart", label: "Gold Cart → Signing → You're Fired" },
      { id: "tariff-bill", label: "1000% Tariff" }
    ],
    startCutscene: startTrumpCutscene,
    stopCutscene: stopTrumpCutscene
  });
})();