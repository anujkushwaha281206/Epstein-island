window.OFFICERS = window.OFFICERS || [];

(function () {
  "use strict";

  let hawkingCutsceneRaf = null;
  let hawkingMiniCutsceneRaf = null;

  /**
   * Stops both the fullscreen and mini looping Hawking Black Hole cutscenes.
   */
  function stopHawkingCutscene() {
    if (hawkingCutsceneRaf) {
      cancelAnimationFrame(hawkingCutsceneRaf);
      hawkingCutsceneRaf = null;
    }
    if (hawkingMiniCutsceneRaf) {
      cancelAnimationFrame(hawkingMiniCutsceneRaf);
      hawkingMiniCutsceneRaf = null;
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
   * Draws Hawking's rocket wheelchair with animated arms/hands actively
   * unrolling duct tape across the runner in the 280x150 logical stage.
   */
  function drawCutsceneChairWithRunner(hCtx, cx, cy, tapeProgress, flameOn, shakeX, scale, isTaping, t, entry, drawChaserAvatar) {
    const time = t || 0;
    const shirtColor = (entry && entry.outfit && entry.outfit.shirt) || "#2563eb";
    const clampedTape = Math.min(1, Math.max(0, tapeProgress));

    hCtx.save();
    hCtx.translate(cx + shakeX, cy);
    hCtx.scale(scale, scale);

    // Twin rocket thrusters + flames
    [-16, 16].forEach((tx) => {
      hCtx.fillStyle = "#334155";
      hCtx.fillRect(tx - 5, -14, 10, 12);
      if (flameOn) {
        const fh = 26 + Math.random() * 14;
        hCtx.fillStyle = "#38bdf8";
        hCtx.beginPath();
        hCtx.moveTo(tx - 6, -2);
        hCtx.lineTo(tx + 6, -2);
        hCtx.lineTo(tx, -2 + fh);
        hCtx.closePath();
        hCtx.fill();
        hCtx.fillStyle = "#fef08a";
        hCtx.beginPath();
        hCtx.moveTo(tx - 3, -2);
        hCtx.lineTo(tx + 3, -2);
        hCtx.lineTo(tx, -2 + fh * 0.55);
        hCtx.closePath();
        hCtx.fill();
      }
    });

    // Wheelchair base & backrest
    hCtx.fillStyle = "#0f172a";
    hCtx.fillRect(-22, -26, 44, 16);
    hCtx.fillStyle = "#1e293b";
    hCtx.strokeStyle = "#64748b";
    hCtx.lineWidth = 2;
    hCtx.beginPath();
    hCtx.roundRect(-20, -56, 40, 34, 6);
    hCtx.fill();
    hCtx.stroke();

    // Wheels
    [-26, 26].forEach((wx) => {
      hCtx.fillStyle = "#020617";
      hCtx.beginPath();
      hCtx.ellipse(wx, -18, 7, 18, 0, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.strokeStyle = "#cbd5e1";
      hCtx.lineWidth = 2;
      hCtx.beginPath();
      hCtx.ellipse(wx, -18, 4, 12, 0, 0, Math.PI * 2);
      hCtx.stroke();
    });

    // Hawking torso behind the runner so his arms connect naturally
    hCtx.fillStyle = shirtColor;
    hCtx.beginPath();
    hCtx.roundRect(-16, -63, 32, 24, 8);
    hCtx.fill();

    // Hawking avatar head
    if (typeof drawChaserAvatar === "function") {
      drawChaserAvatar(hCtx, 0, -70, 35, entry, 0);
    }

    // Runner held against the front of the wheelchair (wiggles less as tape wraps)
    const wiggle = (1 - clampedTape) * Math.sin(time * 28) * 2.2;
    hCtx.save();
    hCtx.translate(0, wiggle * 0.45);

    // Runner kicking legs on the left
    const kick = (1 - clampedTape) * Math.sin(time * 32) * 4;
    hCtx.strokeStyle = "#1d4ed8";
    hCtx.lineWidth = 4.5;
    hCtx.lineCap = "round";
    hCtx.beginPath();
    hCtx.moveTo(-12, -39);
    hCtx.lineTo(-22, -41 + kick);
    hCtx.moveTo(-12, -31);
    hCtx.lineTo(-22, -29 - kick);
    hCtx.stroke();

    // Runner torso (orange jacket)
    hCtx.fillStyle = "#f97316";
    hCtx.strokeStyle = "#fdba74";
    hCtx.lineWidth = 1.2;
    hCtx.beginPath();
    hCtx.roundRect(-14, -47, 27, 23, 6);
    hCtx.fill();
    hCtx.stroke();

    // Runner head & panicked expression on the right
    hCtx.fillStyle = "#f6c69d";
    hCtx.beginPath();
    hCtx.arc(17, -38, 8.5, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.fillStyle = "#facc15";
    hCtx.beginPath();
    hCtx.arc(17, -40, 8.5, Math.PI, 0);
    hCtx.fill();
    hCtx.fillStyle = "#0f172a";
    hCtx.beginPath();
    hCtx.arc(15, -38.5, 1.3, 0, Math.PI * 2);
    hCtx.arc(20, -38.5, 1.3, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.beginPath();
    hCtx.ellipse(17.5, -34.2, 2.1, 2.6, 0, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.restore();

    // Progressive shiny silver duct-tape strips (3 smooth back-and-forth wraps)
    const xLeft = -21;
    const xRight = 15;
    const stripYs = [-43, -35.5, -28];
    const totalStrips = 3;
    const stripFloat = clampedTape * totalStrips;

    function drawTapeStrip(x1, x2, y) {
      hCtx.lineCap = "butt";
      hCtx.strokeStyle = "#64748b";
      hCtx.lineWidth = 5.4;
      hCtx.beginPath();
      hCtx.moveTo(x1, y);
      hCtx.lineTo(x2, y);
      hCtx.stroke();

      hCtx.strokeStyle = "#cbd5e1";
      hCtx.lineWidth = 4;
      hCtx.beginPath();
      hCtx.moveTo(x1, y);
      hCtx.lineTo(x2, y);
      hCtx.stroke();

      hCtx.strokeStyle = "rgba(248, 250, 252, 0.85)";
      hCtx.lineWidth = 1.2;
      hCtx.beginPath();
      hCtx.moveTo(x1, y - 1);
      hCtx.lineTo(x2, y - 1);
      hCtx.stroke();
    }

    let activeHandX = 21;
    let activeHandY = -36;
    const activelyWrapping = Boolean(isTaping) && clampedTape > 0.01 && clampedTape < 1;

    for (let s = 0; s < totalStrips; s++) {
      const progress = Math.min(1, Math.max(0, stripFloat - s));
      if (progress <= 0) continue;
      const y = stripYs[s];
      const goingRight = s % 2 === 0;
      const startX = goingRight ? xLeft : xRight;
      const curX = goingRight
        ? xLeft + (xRight - xLeft) * progress
        : xRight - (xRight - xLeft) * progress;

      drawTapeStrip(startX, curX, y);

      if (progress < 1) {
        activeHandX = curX;
        activeHandY = y;
      }
    }

    // Hawking's Left Arm & Hand
    const leftHandX = activelyWrapping ? -15 : -20;
    const leftHandY = activelyWrapping ? -40 + Math.sin(time * 18) * 1.5 : -36;
    hCtx.strokeStyle = shirtColor;
    hCtx.lineWidth = 5.5;
    hCtx.lineCap = "round";
    hCtx.lineJoin = "round";
    hCtx.beginPath();
    hCtx.moveTo(-14, -55);
    hCtx.lineTo(-22, -46);
    hCtx.lineTo(leftHandX, leftHandY);
    hCtx.stroke();

    hCtx.fillStyle = "#f6c69d";
    hCtx.strokeStyle = "#7c2d12";
    hCtx.lineWidth = 0.8;
    hCtx.beginPath();
    hCtx.arc(leftHandX, leftHandY, 3.6, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.stroke();

    // Hawking's Right Arm & Hand
    const rHandX = activelyWrapping ? activeHandX : 21;
    const rHandY = activelyWrapping ? activeHandY : -36;
    const rElbowX = activelyWrapping ? Math.max(16, rHandX + 10) : 25;
    const rElbowY = activelyWrapping ? rHandY - 10 : -46;

    hCtx.strokeStyle = shirtColor;
    hCtx.lineWidth = 5.5;
    hCtx.lineCap = "round";
    hCtx.lineJoin = "round";
    hCtx.beginPath();
    hCtx.moveTo(14, -55);
    hCtx.lineTo(rElbowX, rElbowY);
    hCtx.lineTo(rHandX, rHandY);
    hCtx.stroke();

    if (activelyWrapping) {
      hCtx.save();
      hCtx.translate(rHandX, rHandY - 1);
      hCtx.fillStyle = "#cbd5e1";
      hCtx.strokeStyle = "#475569";
      hCtx.lineWidth = 1.2;
      hCtx.beginPath();
      hCtx.arc(0, 0, 5.2, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.stroke();
      hCtx.fillStyle = "#b45309";
      hCtx.beginPath();
      hCtx.arc(0, 0, 2.4, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.fillStyle = "#0f172a";
      hCtx.beginPath();
      hCtx.arc(0, 0, 1.1, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.restore();

      hCtx.fillStyle = "#f6c69d";
      hCtx.strokeStyle = "#7c2d12";
      hCtx.lineWidth = 0.8;
      hCtx.beginPath();
      hCtx.arc(rHandX + 2.5, rHandY + 1, 3.2, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.stroke();
    } else {
      if (flameOn) {
        hCtx.fillStyle = "#38bdf8";
        hCtx.beginPath();
        hCtx.arc(rHandX, rHandY + 2, 4.5, 0, Math.PI * 2);
        hCtx.fill();
      }
      hCtx.fillStyle = "#f6c69d";
      hCtx.strokeStyle = "#7c2d12";
      hCtx.lineWidth = 0.8;
      hCtx.beginPath();
      hCtx.arc(rHandX, rHandY, 3.6, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.stroke();
    }

    hCtx.restore();
  }

  /**
   * Renders a single frame of the 6.0-second Hawking Black Hole cutscene.
   */
  function renderHawkingCutsceneFrame(hCtx, cw, ch, t, entry, drawChaserAvatar) {
    const W = 280;
    const H = 150;
    hCtx.clearRect(0, 0, cw, ch);
    hCtx.save();
    hCtx.scale(cw / W, ch / H);

    if (t < 2.2) {
      const sky = hCtx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#0284c7");
      sky.addColorStop(1, "#bae6fd");
      hCtx.fillStyle = sky;
      hCtx.fillRect(0, 0, W, H);
      hCtx.fillStyle = "#334155";
      hCtx.fillRect(0, H - 30, W, 30);

      const tapeProgress = Math.min(1, Math.max(0, (t - 0.12) / 1.25));
      const ignite = t > 1.45;
      const shakeX = ignite ? (Math.random() - 0.5) * 6 : 0;
      const liftY = ignite ? (t - 1.45) * 40 : 0;
      drawCutsceneChairWithRunner(hCtx, W * 0.5, H - 26 - liftY, tapeProgress, ignite, shakeX, 1.0, !ignite, t, entry, drawChaserAvatar);

      hCtx.fillStyle = "rgba(15,23,42,0.78)";
      hCtx.fillRect(8, 8, 178, 22);
      hCtx.fillStyle = "#fde047";
      hCtx.font = "bold 11px system-ui, sans-serif";
      hCtx.textAlign = "left";
      hCtx.fillText(ignite ? "2. IGNITION!!" : "1. Taping you to the chair...", 15, 23);
    } else if (t < 4.2) {
      const p = Math.min(1, (t - 2.2) / 2.0);
      hCtx.fillStyle = "#020617";
      hCtx.fillRect(0, 0, W, H);

      hCtx.fillStyle = "#ffffff";
      for (let i = 0; i < 24; i++) {
        const sx = (i * 53) % W;
        const sy = ((i * 37) + t * 90) % H;
        hCtx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1.5, i % 3 === 0 ? 2 : 1.5);
      }

      const earthR = 120 * (1 - p * 0.72);
      const earthY = H + earthR * 0.62 + p * 36;
      hCtx.fillStyle = "#0284c7";
      hCtx.beginPath();
      hCtx.arc(W * 0.5, earthY, earthR, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.fillStyle = "#22c55e";
      hCtx.beginPath();
      hCtx.arc(W * 0.42, earthY - earthR * 0.25, earthR * 0.35, 0, Math.PI * 2);
      hCtx.arc(W * 0.62, earthY - earthR * 0.1, earthR * 0.28, 0, Math.PI * 2);
      hCtx.fill();

      const rocketY = H * 0.76 - p * 54;
      const scale = Math.max(0.42, 0.92 - p * 0.45);
      drawCutsceneChairWithRunner(hCtx, W * 0.5, rocketY, 1, true, (Math.random() - 0.5) * 3, scale, false, t, entry, drawChaserAvatar);

      hCtx.fillStyle = "rgba(2,6,23,0.75)";
      hCtx.fillRect(8, 8, 178, 22);
      hCtx.fillStyle = "#38bdf8";
      hCtx.font = "bold 11px system-ui, sans-serif";
      hCtx.textAlign = "left";
      hCtx.fillText("Leaving Earth...", 15, 23);
    } else {
      const p = Math.min(1, (t - 4.2) / 1.8);
      hCtx.fillStyle = "#020617";
      hCtx.fillRect(0, 0, W, H);

      hCtx.fillStyle = "#ffffff";
      for (let i = 0; i < 28; i++) {
        const ang = (i * 0.9) + t * 1.8;
        const dist = Math.max(8, ((i * 19) % 130) * (1 - p * 0.55));
        hCtx.fillRect(W * 0.5 + Math.cos(ang) * dist, H * 0.54 + Math.sin(ang) * dist * 0.68, 2, 2);
      }

      const bhX = W * 0.5, bhY = H * 0.54, bhR = 38 + Math.sin(t * 8) * 3;
      const glow = hCtx.createRadialGradient(bhX, bhY, bhR * 0.5, bhX, bhY, bhR * 2.1);
      glow.addColorStop(0, "rgba(250, 204, 21, 0.95)");
      glow.addColorStop(0.4, "rgba(249, 115, 22, 0.7)");
      glow.addColorStop(0.75, "rgba(147, 51, 234, 0.35)");
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      hCtx.fillStyle = glow;
      hCtx.beginPath();
      hCtx.arc(bhX, bhY, bhR * 2.1, 0, Math.PI * 2);
      hCtx.fill();

      hCtx.strokeStyle = "rgba(253, 224, 71, 0.85)";
      hCtx.lineWidth = 4;
      hCtx.beginPath();
      hCtx.ellipse(bhX, bhY, bhR * 1.8, bhR * 0.45, -0.25 + p * 0.4, 0, Math.PI * 2);
      hCtx.stroke();

      hCtx.fillStyle = "#000000";
      hCtx.beginPath();
      hCtx.arc(bhX, bhY, bhR, 0, Math.PI * 2);
      hCtx.fill();

      if (p < 0.82) {
        const sp = p / 0.82;
        const spiralAng = sp * Math.PI * 4;
        const spiralDist = (1 - sp) * 62;
        const sx = bhX + Math.cos(spiralAng) * spiralDist;
        const sy = bhY + Math.sin(spiralAng) * spiralDist * 0.5;
        const sScale = Math.max(0.08, (1 - sp) * 0.72);
        hCtx.save();
        hCtx.translate(sx, sy);
        hCtx.rotate(spiralAng);
        hCtx.scale(sScale, sScale);
        drawCutsceneChairWithRunner(hCtx, 0, 35, 1, true, 0, 1, false, t, entry, drawChaserAvatar);
        hCtx.restore();
      }

      if (p > 0.35) {
        hCtx.fillStyle = "#fde047";
        hCtx.strokeStyle = "#581c87";
        hCtx.lineWidth = 3;
        hCtx.font = "900 18px system-ui, sans-serif";
        hCtx.textAlign = "center";
        hCtx.strokeText("SPAGHETTIFIED!", W * 0.5, H - 18);
        hCtx.fillText("SPAGHETTIFIED!", W * 0.5, H - 18);
      }

      hCtx.fillStyle = "rgba(2,6,23,0.75)";
      hCtx.fillRect(8, 8, 206, 22);
      hCtx.fillStyle = "#c084fc";
      hCtx.font = "bold 11px system-ui, sans-serif";
      hCtx.textAlign = "left";
      hCtx.fillText("3. SUCKED INTO THE BLACK HOLE!", 15, 23);
    }

    hCtx.restore();
  }

  /**
   * Starts the small looping animation box inside the Game Over menu.
   */
  function startHawkingMiniLoop(entry, drawChaserAvatar, isGameOverFn) {
    if (hawkingMiniCutsceneRaf) {
      cancelAnimationFrame(hawkingMiniCutsceneRaf);
      hawkingMiniCutsceneRaf = null;
    }
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    const miniCanvas = document.getElementById("hawkingMiniCutsceneCanvas");
    if (!miniWrap || !miniCanvas) return;

    miniWrap.classList.remove("hidden");
    const mCtx = miniCanvas.getContext("2d");
    const startedAt = performance.now();

    function stepMini(now) {
      if (!isGameOverFn()) {
        hawkingMiniCutsceneRaf = null;
        return;
      }
      const miniTimer = ((now - startedAt) / 1000) % 6.0;
      renderHawkingCutsceneFrame(mCtx, miniCanvas.width, miniCanvas.height, miniTimer, entry, drawChaserAvatar);
      hawkingMiniCutsceneRaf = requestAnimationFrame(stepMini);
    }

    hawkingMiniCutsceneRaf = requestAnimationFrame(stepMini);
  }

  /**
   * Plays the big Hawking cutscene first; once finished (or tapped to skip),
   * reveals the Game Over screen with the small looping animation box.
   */
  function startHawkingCutscene(entry, helpers) {
    const gameOverScreen = document.getElementById("gameOverScreen");
    const drawChaserAvatar = helpers && helpers.drawChaserAvatar;
    const isGameOverFn = (helpers && helpers.isGameOver) || (() => true);

    stopHawkingCutscene();
    const wrap = document.getElementById("hawkingCutsceneWrap");
    const cEl = document.getElementById("hawkingCutsceneCanvas");
    if (!wrap || !cEl) {
      if (gameOverScreen) gameOverScreen.classList.remove("hidden");
      startHawkingMiniLoop(entry, drawChaserAvatar, isGameOverFn);
      return;
    }

    cEl.width = 560;
    cEl.height = 300;
    wrap.classList.remove("hidden");
    if (gameOverScreen) gameOverScreen.classList.add("hidden");

    const hCtx = cEl.getContext("2d");
    const startedAt = performance.now();

    function finishBigCutscene() {
      if (hawkingCutsceneRaf) {
        cancelAnimationFrame(hawkingCutsceneRaf);
        hawkingCutsceneRaf = null;
      }
      wrap.classList.add("hidden");
      wrap.onclick = null;
      if (isGameOverFn()) {
        if (gameOverScreen) gameOverScreen.classList.remove("hidden");
        startHawkingMiniLoop(entry, drawChaserAvatar, isGameOverFn);
      }
    }

    wrap.onclick = finishBigCutscene;

    function loopBig(now) {
      if (!isGameOverFn()) {
        hawkingCutsceneRaf = null;
        return;
      }
      const cutsceneTimer = (now - startedAt) / 1000;

      if (cutsceneTimer >= 6.0) {
        finishBigCutscene();
        return;
      }

      renderHawkingCutsceneFrame(hCtx, cEl.width, cEl.height, cutsceneTimer, entry, drawChaserAvatar);
      hawkingCutsceneRaf = requestAnimationFrame(loopBig);
    }

    hawkingCutsceneRaf = requestAnimationFrame(loopBig);
  }

  /**
   * Renders Hawking's animated wheelchair, gravity shroud, floating ability icon,
   * and directional 2-lane black hole orb during active gameplay.
   */
  function renderHawkingChaser(ctx, s, entry, state) {
    const {
      outfit,
      turboState,
      guard,
      castState,
      runTime,
      runPhase,
      drawChaserAvatar
    } = state;

    const flameOn = turboState === "charging" || turboState === "firing" || guard.isJumping;

    if (castState.type === "gravity_cast") {
      const pRatio = Math.min(1, castState.timer / castState.duration);
      const shroud = ctx.createRadialGradient(0, -56 * s, 10 * s, 0, -56 * s, 72 * s);
      shroud.addColorStop(0, "rgba(168, 85, 247, 0.55)");
      shroud.addColorStop(0.6, "rgba(192, 132, 252, 0.28)");
      shroud.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = shroud;
      ctx.beginPath();
      ctx.arc(0, -56 * s, 72 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(216, 180, 254, 0.9)";
      ctx.lineWidth = Math.max(2, 3 * s);
      ctx.beginPath();
      ctx.ellipse(0, -56 * s, 56 * s, 18 * s, runTime * 5, 0, Math.PI * 2);
      ctx.stroke();

      const dir = castState.targetLane > guard.visualLane ? 1 : -1;
      const arrowX = dir * (48 + pRatio * 24) * s;
      ctx.fillStyle = "#e879f9";
      ctx.beginPath();
      ctx.moveTo(arrowX + dir * 18 * s, -62 * s);
      ctx.lineTo(arrowX - dir * 6 * s, -74 * s);
      ctx.lineTo(arrowX - dir * 6 * s, -50 * s);
      ctx.closePath();
      ctx.fill();
    }

    [-18, 18].forEach((tx) => {
      ctx.fillStyle = "#334155";
      ctx.fillRect((tx - 5) * s, -16 * s, 10 * s, 14 * s);
      if (flameOn) {
        const fh = (22 + Math.random() * 14) * s;
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo((tx - 6) * s, -2 * s);
        ctx.lineTo((tx + 6) * s, -2 * s);
        ctx.lineTo(tx * s, -2 * s + fh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo((tx - 3) * s, -2 * s);
        ctx.lineTo((tx + 3) * s, -2 * s);
        ctx.lineTo(tx * s, -2 * s + fh * 0.55);
        ctx.closePath();
        ctx.fill();
      }
    });

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-24 * s, -30 * s, 48 * s, 18 * s);
    ctx.fillStyle = "#475569";
    ctx.fillRect(-28 * s, -20 * s, 56 * s, 5 * s);

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = Math.max(1.5, 2.5 * s);
    ctx.beginPath();
    ctx.roundRect(-22 * s, -68 * s, 44 * s, 42 * s, 7 * s);
    ctx.fill();
    ctx.stroke();

    [-28, 28].forEach((wx) => {
      ctx.fillStyle = "#020617";
      ctx.beginPath();
      ctx.ellipse(wx * s, -22 * s, 7 * s, 21 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = Math.max(1.5, 2.2 * s);
      ctx.beginPath();
      ctx.ellipse(wx * s, -22 * s, 4 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(24 * s, -44 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(-18 * s, -78 * s, 36 * s, 34 * s, 10 * s);
    ctx.fill();

    drawChaserAvatar(ctx, 0, -94 * s, 50 * s, entry, runPhase);

    if (castState.type || turboState === "charging" || turboState === "firing") {
      const floatIcon = castState.type === "blackhole_cast" ? "⚫"
        : castState.type === "gravity_cast" ? "🌀"
        : "🚀";
      const bobY = (-132 - Math.sin(runTime * 12) * 5) * s;
      ctx.save();
      ctx.font = `bold ${Math.max(18, Math.floor(28 * s))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(floatIcon, 0, bobY);
      ctx.restore();
    }

    if (castState.type === "blackhole_cast") {
      const pRatio = Math.min(1, castState.timer / castState.duration);
      const throwDir = castState.targetLane < 1.0 ? -1 : 1;
      const orbX = pRatio < 0.72
        ? throwDir * 26 * s
        : throwDir * (26 + (pRatio - 0.72) * 180) * s;
      const orbY = pRatio < 0.72
        ? (-106 - Math.sin(runTime * 10) * 5) * s
        : (-106 - (pRatio - 0.72) * 260) * s;
      const orbR = (10 + pRatio * 18) * s;

      const orbGlow = ctx.createRadialGradient(orbX, orbY, orbR * 0.2, orbX, orbY, orbR * 1.6);
      orbGlow.addColorStop(0, "#020617");
      orbGlow.addColorStop(0.55, "rgba(147, 51, 234, 0.9)");
      orbGlow.addColorStop(0.85, "rgba(250, 204, 21, 0.65)");
      orbGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = Math.max(1.5, 2.5 * s);
      ctx.beginPath();
      ctx.ellipse(orbX, orbY, orbR * 1.35, orbR * 0.35, runTime * 8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Renders Hawking's holographic rocket-chair during the Ultimate Barrage phase.
   */
  function renderUltBarrageChair(ctx, cP, cs, isFiring, entry, runTime, drawChaserAvatar) {
    ctx.save();
    ctx.translate(cP.x, cP.y);
    ctx.globalAlpha = 0.94;

    const halo = ctx.createRadialGradient(0, -40 * cs, 10 * cs, 0, -40 * cs, 68 * cs);
    halo.addColorStop(0, isFiring ? "rgba(56,189,248,0.85)" : "rgba(239,68,68,0.75)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -40 * cs, 68 * cs, 0, Math.PI * 2);
    ctx.fill();

    [-18, 18].forEach((tx) => {
      ctx.fillStyle = "#334155";
      ctx.fillRect((tx - 5) * cs, -16 * cs, 10 * cs, 14 * cs);
      const fh = (isFiring ? 34 + Math.random() * 18 : 14 + Math.random() * 6) * cs;
      ctx.fillStyle = isFiring ? "#38bdf8" : "#f59e0b";
      ctx.beginPath();
      ctx.moveTo((tx - 6) * cs, -2 * cs);
      ctx.lineTo((tx + 6) * cs, -2 * cs);
      ctx.lineTo(tx * cs, -2 * cs + fh);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo((tx - 3) * cs, -2 * cs);
      ctx.lineTo((tx + 3) * cs, -2 * cs);
      ctx.lineTo(tx * cs, -2 * cs + fh * 0.55);
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-24 * cs, -30 * cs, 48 * cs, 18 * cs);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = isFiring ? "#38bdf8" : "#f87171";
    ctx.lineWidth = Math.max(1.5, 2.5 * cs);
    ctx.beginPath();
    ctx.roundRect(-22 * cs, -68 * cs, 44 * cs, 42 * cs, 7 * cs);
    ctx.fill();
    ctx.stroke();

    [-28, 28].forEach((wx) => {
      ctx.fillStyle = "#020617";
      ctx.beginPath();
      ctx.ellipse(wx * cs, -22 * cs, 7 * cs, 21 * cs, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = Math.max(1.5, 2.2 * cs);
      ctx.beginPath();
      ctx.ellipse(wx * cs, -22 * cs, 4 * cs, 14 * cs, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.roundRect(-18 * cs, -78 * cs, 36 * cs, 34 * cs, 10 * cs);
    ctx.fill();
    drawChaserAvatar(ctx, 0, -94 * cs, 50 * cs, entry, runTime * 12);

    ctx.font = `bold ${Math.max(16, Math.floor(26 * cs))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isFiring ? "🚀" : "⚠️", 0, -134 * cs);
    ctx.restore();
  }

  window.OFFICERS.push({
    name: "Hawking",
    src: "IMGs/1(1).png",
    type: "image",
    outfit: { shirt: "#2563eb", pants: "#0f172a", belt: "#e2e8f0" },
    caughtMessage: function (dist) {
      return `Hawking strapped you to his Rocket Chair and threw you into a BLACK HOLE at ${dist}m!`;
    },
    jokeBanner: {
      text: "DESTINATION: BLACK HOLE (No return ticket)",
      background: "rgba(147, 51, 234, 0.25)",
      border: "1px solid #c084fc",
      color: "#f3e8ff"
    },
    voice: {
      pitch: 0.78,
      rate: 0.92,
      audio: {
        slowdown: "audio/hawking_track/Hawking_slow-down.mp3.mp3",
        wallhit: "audio/hawking_track/Hawking_obstacles-hit.mp3.mp3",
        caught: "audio/hawking_track/Hawking_black-hole.mp3.mp3",
        rescue: "audio/hawking_track/Hawking_success.mp3.mp3",
        escaped: "audio/hawking_track/Hawking_%20escape.mp3",
        rocket_turbo: "audio/hawking_track/Hawking_rocket-turbo.mp3.mp3",
        gravity_well: "audio/hawking_track/Hawking_gravity.mp3.mp3",
        mini_black_hole: "audio/hawking_track/Hawking_black-hole.mp3.mp3",
        singularity_overdrive: "audio/hawking_track/Hawking_singularity%20overdrive.mp3.mp3"
      },
      lines: {
        slowdown: "Activating rocket chair turbo soon.",
        wallhit:  "Physics dictates you are caught.",
        caught:   "Destination: black hole.",
        rescue:   "Resistance is futile.",
        escaped:  "Statistically improbable.",
        rocket_turbo: "Charging rocket chair turbo!",
        gravity_well: "Activating gravity pull wave!",
        mini_black_hole: "Deploying two-lane black hole!",
        singularity_overdrive: "Singularity overdrive initiated! Brace for event horizon."
      }
    },

    abilities: [
      {
        id: "rocket_turbo",
        name: "Rocket Chair Turbo",
        badgeLabel: "TURBO",
        icon: "🚀",
        badgeColor: "#38bdf8",
        cooldownMin: 12,
        cooldownMax: 16,
        chargeDuration: 1.6,
        announce: "Hawking is charging ROCKET CHAIR TURBO!",
        voiceLine: "Charging rocket chair turbo!",
        onStart: function (ctx) {
          if (ctx && typeof ctx.setTurboState === "function") {
            ctx.setTurboState("charging", 1.6, ctx.playerLane);
          }
        }
      },
      {
        id: "gravity_well",
        name: "Gravity Pull Wave",
        badgeLabel: "PULL WAVE",
        icon: "🌀",
        badgeColor: "#a855f7",
        cooldownMin: 10,
        cooldownMax: 15,
        chargeDuration: 2.0,
        announce: "Hawking is charging a GRAVITY PULL WAVE!",
        voiceLine: "Activating gravity pull wave!",
        onStart: function (ctx) {
          if (!ctx) return;
          const current = ctx.playerLane !== undefined ? ctx.playerLane : 1;
          const otherLanes = [0, 1, 2].filter((l) => l !== current);
          const pullLane = otherLanes[Math.floor(Math.random() * otherLanes.length)];
          if (typeof ctx.startAbilityCast === "function") {
            ctx.startAbilityCast("gravity_cast", 2.0, pullLane, () => {
              if (typeof ctx.nudgePlayerToward === "function") {
                ctx.nudgePlayerToward(pullLane);
              }
              if (typeof ctx.spawnBurst === "function") {
                ctx.spawnBurst(pullLane, "#a855f7", 26);
                ctx.spawnBurst(current, "#d8b4fe", 18);
              }
              if (typeof ctx.triggerScreenShake === "function") {
                ctx.triggerScreenShake(0.45);
              }
            });
          }
        }
      },
      {
        id: "mini_black_hole",
        name: "2-Lane Black Hole",
        badgeLabel: "BLACK HOLE",
        icon: "⚫",
        badgeColor: "#c084fc",
        cooldownMin: 14,
        cooldownMax: 19,
        chargeDuration: 2.0,
        announce: "Hawking is conjuring a 2-LANE BLACK HOLE!",
        voiceLine: "Deploying two-lane black hole!",
        onStart: function (ctx) {
          if (!ctx) return;
          const centerLane = Math.random() < 0.5 ? 0.5 : 1.5;
          if (typeof ctx.startAbilityCast === "function") {
            ctx.startAbilityCast("blackhole_cast", 2.0, centerLane, () => {
              if (typeof ctx.spawnHazard === "function") {
                ctx.spawnHazard({
                  type: "black_hole",
                  lane: centerLane,
                  spanLanes: 2,
                  depth: 90,
                  color: "#9333ea"
                });
              }
            });
          }
        }
      }
    ],

    ultimate: {
      id: "singularity_overdrive",
      name: "SINGULARITY OVERDRIVE",
      icon: "🌌",
      chargeTime: 90,
      duration: 6.0,
      announce: "🌌 SINGULARITY OVERDRIVE!",
      voiceLine: "Singularity overdrive initiated! Brace for event horizon."
    },

    escapeChallenge: function () {
      const ops = ["+", "-", "×"];
      const op = ops[Math.floor(Math.random() * ops.length)];
      let a = 0, b = 0, ans = 0;

      if (op === "+") {
        a = 6 + Math.floor(Math.random() * 19);
        b = 4 + Math.floor(Math.random() * 16);
        ans = a + b;
      } else if (op === "-") {
        a = 15 + Math.floor(Math.random() * 20);
        b = 4 + Math.floor(Math.random() * Math.min(12, a - 1));
        ans = a - b;
      } else {
        a = 2 + Math.floor(Math.random() * 9);
        b = 2 + Math.floor(Math.random() * 9);
        ans = a * b;
      }

      const choices = new Set([ans]);
      while (choices.size < 3) {
        const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 5));
        const wrong = ans + delta;
        if (wrong >= 0) choices.add(wrong);
      }

      const list = Array.from(choices).sort(() => Math.random() - 0.5);
      return {
        tag: "Math Escape!",
        prompt: `Solve to escape: ${a} ${op} ${b} = ?`,
        options: list.map(String),
        correctIdx: list.indexOf(ans),
        winMsg: "Big brain! Outsmarted Hawking!"
      };
    },

    // Hooks called by index.html (keeps the main file short and modular)
    renderChaser: renderHawkingChaser,
    renderUltBarrage: renderUltBarrageChair,
    cutsceneVariants: [
      { id: "singularity", label: "Singularity Launch" }
    ],
    startCutscene: startHawkingCutscene,
    stopCutscene: stopHawkingCutscene
  });
})();