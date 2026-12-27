window.OFFICERS = window.OFFICERS || [];

(function () {
  "use strict";

  let cutsceneRaf = null;
  let miniCutsceneRaf = null;
  let cutsceneVariant = 0;

  const cutsceneVariants = [
    { id: "pizza-alibi", label: "Pizza Express Alibi" },
    { id: "velvet-rope", label: "Velvet Rope" },
    { id: "motorcade-box", label: "Royal Motorcade" },
    { id: "paparazzi-cover", label: "Paparazzi Front Page" }
  ];

  function stopPrinceCutscene() {
    if (cutsceneRaf) cancelAnimationFrame(cutsceneRaf);
    if (miniCutsceneRaf) cancelAnimationFrame(miniCutsceneRaf);
    cutsceneRaf = null;
    miniCutsceneRaf = null;
    const wrap = document.getElementById("hawkingCutsceneWrap");
    if (wrap) {
      wrap.classList.add("hidden");
      wrap.onclick = null;
    }
    const mini = document.getElementById("hawkingMiniCutsceneWrap");
    if (mini) mini.classList.add("hidden");
  }

  function renderPrinceChaser(ctx, scale, entry, helpers) {
    const runPhase = helpers.runPhase || 0;
    const cast = helpers.castState || {};
    const guard = helpers.guard || {};
    const castType = cast.type || "";
    const castProgress = castType ? Math.min(1, cast.timer / Math.max(0.01, cast.duration)) : 0;
    const gesturePulse = Math.sin(castProgress * Math.PI);
    const stride = guard.isJumping ? 10 * scale : Math.sin(runPhase * 1.1) * 14 * scale;

    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 11 * scale;
    ctx.beginPath();
    if (guard.isJumping) {
      ctx.moveTo(-12 * scale, -22 * scale); ctx.lineTo(-16 * scale, -6 * scale);
      ctx.moveTo(12 * scale, -22 * scale); ctx.lineTo(16 * scale, -10 * scale);
    } else {
      ctx.moveTo(-12 * scale, -22 * scale); ctx.lineTo(-14 * scale + stride * 0.5, 4 * scale);
      ctx.moveTo(12 * scale, -22 * scale); ctx.lineTo(14 * scale - stride * 0.5, 4 * scale);
    }
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.ellipse(-14 * scale, 5 * scale, 11 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(14 * scale, 5 * scale, 11 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 9 * scale;
    ctx.beginPath();
    ctx.moveTo(-26 * scale, -60 * scale);
    ctx.lineTo(-34 * scale - stride * 0.4, -34 * scale);
    ctx.moveTo(26 * scale, -60 * scale);
    ctx.lineTo(34 * scale + stride * 0.4, -34 * scale);
    ctx.stroke();

    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath();
    ctx.roundRect(-26 * scale, -74 * scale, 52 * scale, 56 * scale, 14 * scale);
    ctx.fill();
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(-26 * scale, -48 * scale, 52 * scale, 8 * scale);
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(12 * scale, -66 * scale, 4 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(-6 * scale, -70 * scale);
    ctx.lineTo(6 * scale, -70 * scale);
    ctx.lineTo(0, -58 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.moveTo(-3 * scale, -68 * scale);
    ctx.lineTo(3 * scale, -68 * scale);
    ctx.lineTo(5 * scale, -48 * scale);
    ctx.lineTo(0, -43 * scale);
    ctx.lineTo(-5 * scale, -48 * scale);
    ctx.closePath();
    ctx.fill();

    const drawArm = (points, sleeveColor) => {
      ctx.strokeStyle = sleeveColor || "#1e3a8a";
      ctx.lineWidth = 10 * scale;
      ctx.beginPath();
      ctx.moveTo(points[0][0] * scale, points[0][1] * scale);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0] * scale, points[i][1] * scale);
      }
      ctx.stroke();
      const hand = points[points.length - 1];
      ctx.fillStyle = "#e8b99a";
      ctx.beginPath();
      ctx.arc(hand[0] * scale, hand[1] * scale, 5 * scale, 0, Math.PI * 2);
      ctx.fill();
    };

    const armSwing = Math.sin(runPhase * 1.1) * 9;
    if (castType === "motorcade_cast") {
      const point = 8 * gesturePulse;
      drawArm([[-22, -64], [-34, -77], [-47, -82 - point]]);
      drawArm([[22, -64], [31, -55], [36, -43]]);
      ctx.strokeStyle = "rgba(250, 204, 21, 0.85)";
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(-50 * scale, (-86 - point) * scale);
      ctx.lineTo(-58 * scale, (-90 - point) * scale);
      ctx.moveTo(-49 * scale, (-80 - point) * scale);
      ctx.lineTo(-59 * scale, (-78 - point) * scale);
      ctx.stroke();
    } else if (castType === "decree_cast") {
      drawArm([[-22, -64], [-31, -86], [-34, -108 - 6 * gesturePulse]]);
      drawArm([[22, -64], [29, -55], [35, -48]]);
      const scrollY = -118 - 6 * gesturePulse;
      ctx.save();
      ctx.translate(-34 * scale, scrollY * scale);
      ctx.rotate(-0.15);
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(-6 * scale, -18 * scale, 13 * scale, 30 * scale);
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(-6 * scale, -19 * scale, 13 * scale, 4 * scale);
      ctx.fillRect(-6 * scale, 10 * scale, 13 * scale, 4 * scale);
      ctx.restore();
    } else if (castType === "alibi_cast") {
      drawArm([[-22, -64], [-19, -50], [-6, -43]]);
      drawArm([[22, -64], [18, -50], [6, -43]]);
      const watchScale = (1 + gesturePulse * 0.16) * scale;
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -43 * scale, 11 * watchScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(0, -43 * scale, 8 * watchScale, 0, Math.PI * 2);
      ctx.moveTo(0, -43 * scale);
      ctx.lineTo(0, -49 * scale);
      ctx.moveTo(0, -43 * scale);
      ctx.lineTo(5 * scale, -40 * scale);
      ctx.stroke();
    } else if (castType === "footman_cast") {
      drawArm([[-22, -64], [-34, -62], [-42, -52]]);
      drawArm([[22, -64], [32, -79], [39, -91 - 5 * gesturePulse]]);
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.ellipse(-42 * scale, -48 * scale, 11 * scale, 5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fef3c7";
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(39 * scale, (-91 - 5 * gesturePulse) * scale, 4 * scale, 0, Math.PI * 2);
      ctx.stroke();
    } else if (castType === "flash_cast") {
      drawArm([[-22, -64], [-33, -82], [-30, -101]]);
      drawArm([[22, -64], [34, -79], [43, -99 - 5 * gesturePulse]]);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(36 * scale, (-108 - 5 * gesturePulse) * scale, 16 * scale, 11 * scale);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(39 * scale, (-105 - 5 * gesturePulse) * scale, 5 * scale, 5 * scale);
      ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
      ctx.beginPath();
      ctx.arc(48 * scale, (-102 - 5 * gesturePulse) * scale, (12 + 8 * gesturePulse) * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawArm([[-22, -64], [-27 - armSwing * 0.35, -51], [-23 - armSwing * 0.55, -38]]);
      drawArm([[22, -64], [27 + armSwing * 0.35, -51], [23 + armSwing * 0.55, -38]]);
    }

    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.roundRect(-38 * scale, -31 * scale, 25 * scale, 15 * scale, 3 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#991b1b";
    ctx.font = `900 ${7 * scale}px system-ui`;
    ctx.textAlign = "center";
    ctx.fillText("PIZZA", -25.5 * scale, -21 * scale);

    if (typeof helpers.drawChaserAvatar === "function") {
      helpers.drawChaserAvatar(ctx, 0, -94 * scale, 60 * scale, entry, runPhase);
    }

    if (cast.type) {
      const icons = {
        motorcade_cast: "🏎️",
        decree_cast: "📜",
        alibi_cast: "🕰️",
        footman_cast: "🛒",
        flash_cast: "📸"
      };
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -134 * scale, 10 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `${14 * scale}px system-ui`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0f172a";
      ctx.fillText(icons[cast.type] || "⚡", 0, -134 * scale);
      ctx.textBaseline = "alphabetic";
      if (cast.type === "flash_cast") {
        ctx.strokeStyle = `rgba(254, 240, 138, ${0.45 + gesturePulse * 0.5})`;
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        for (let ray = 0; ray < 8; ray++) {
          const angle = (Math.PI * 2 * ray) / 8;
          ctx.moveTo(Math.cos(angle) * 16 * scale, -134 * scale + Math.sin(angle) * 16 * scale);
          ctx.lineTo(Math.cos(angle) * (22 + gesturePulse * 7) * scale, -134 * scale + Math.sin(angle) * (22 + gesturePulse * 7) * scale);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderPrinceUltimateSky(ctx, entry, state) {
    const width = state.width;
    const horizonY = state.horizonY;
    const runTime = state.runTime;
    const ultTimer = state.ultTimer || 0;

    if (ultTimer < 8) {
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(width * 0.5 - 130, horizonY - 118, 260, 118);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(width * 0.5 - 118, horizonY);
      ctx.lineTo(width * 0.5 - 118, horizonY - 100);
      ctx.moveTo(width * 0.5 + 118, horizonY);
      ctx.lineTo(width * 0.5 + 118, horizonY - 100);
      ctx.stroke();
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(width * 0.5 - 150, horizonY - 128, 300, 18);
    } else if (ultTimer < 16) {
      ctx.fillStyle = "rgba(251, 146, 60, 0.18)";
      ctx.fillRect(0, 0, width, horizonY);
      ctx.font = `900 ${Math.max(18, width * 0.035)}px system-ui`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#fb923c";
      ctx.fillText("PIZZA EXPRESS", width * 0.5, horizonY * 0.48);
      ctx.fillStyle = "#fef3c7";
      ctx.fillText("WOKING", width * 0.5, horizonY * 0.58);
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.ellipse(width * 0.5, horizonY - 72, 150, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(width * 0.5 - 150, horizonY - 72);
      ctx.lineTo(width * 0.5 + 150, horizonY - 72);
      ctx.stroke();
      ctx.save();
      ctx.translate(width * 0.5, horizonY - 95);
      ctx.rotate(Math.sin(runTime * 8) * 0.08);
      ctx.fillStyle = "#334155";
      ctx.fillRect(-18, -8, 36, 16);
      ctx.restore();
    }
  }

  function renderCutsceneFrame(ctx, canvas, time, variant, entry, drawChaserAvatar) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const act = time < 2.2 ? 0 : time < 4.2 ? 1 : 2;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, variant === 1 ? "#020617" : "#172554");
    sky.addColorStop(1, "#f59e0b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(0, h * 0.74, w, h * 0.26);

    if (variant === 0) {
      if (act === 0) {
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(w * 0.18, h * 0.22, w * 0.64, h * 0.42);
        ctx.fillStyle = "#991b1b";
        ctx.font = "900 24px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("PIZZA EXPRESS", w * 0.5, h * 0.37);
        ctx.fillText("WOKING", w * 0.5, h * 0.49);
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.55, 28, 0, Math.PI * 2);
        ctx.fill();
      } else if (act === 1) {
        ctx.fillStyle = "#92400e";
        ctx.fillRect(w * 0.1, h * 0.18, w * 0.8, h * 0.5);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(w * 0.22, h * 0.28, w * 0.56, h * 0.28);
        ctx.fillStyle = "#0f172a";
        ctx.font = "900 30px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("WOKING · 20:00", w * 0.5, h * 0.44);
      } else {
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(w * 0.08, h * 0.12, w * 0.84, h * 0.58);
        ctx.fillStyle = "#991b1b";
        ctx.font = "900 22px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("ALIBI: AT PIZZA EXPRESS", w * 0.5, h * 0.38);
        ctx.fillStyle = "#dc2626";
        ctx.font = "900 28px system-ui";
        ctx.fillText("RUN CANCELLED!", w * 0.5, h * 0.48);
      }
    } else if (variant === 1) {
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(w * 0.32, h * 0.28, w * 0.36, h * 0.46);
      for (let i = 0; i < 4; i++) {
        const x = w * (0.28 + i * 0.16);
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.arc(x, h * 0.24, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#991b1b";
        ctx.fillRect(x - 3, h * 0.24, 6, h * 0.46);
      }
      if (act === 1) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(w * 0.12, h * 0.35, w * 0.18, h * 0.36);
        ctx.fillRect(w * 0.70, h * 0.35, w * 0.18, h * 0.36);
      }
      if (act === 2) {
        ctx.fillStyle = "#991b1b";
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, h * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.font = "900 18px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("ACCESS DENIED!", w * 0.5, h * 0.52);
      }
    } else if (variant === 2) {
      for (let lane = 0; lane < 3; lane++) {
        const carW = Math.min(96, w * 0.17);
        const carH = carW * 0.56;
        const x = ((time * (112 + lane * 15) + lane * w * 0.34) % (w + carW * 2)) - carW;
        const y = h * (0.42 + (lane === 1 ? 0.12 : 0)) + Math.sin(time * 7 + lane) * 3;
        const exhaustX = x - carW * 0.35;
        const exhaustY = y + carH * 0.9;
        const smoke = ctx.createLinearGradient(exhaustX - carW * 0.8, exhaustY, exhaustX + 8, exhaustY);
        smoke.addColorStop(0, "rgba(203, 213, 225, 0)");
        smoke.addColorStop(1, "rgba(226, 232, 240, 0.78)");
        ctx.strokeStyle = smoke;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(exhaustX - carW * 0.8, exhaustY + Math.sin(time * 12 + lane) * 3);
        ctx.lineTo(exhaustX, exhaustY);
        ctx.stroke();
        for (let puff = 0; puff < 3; puff++) {
          const puffX = exhaustX - ((time * 34 + puff * 17) % (carW * 0.75));
          const puffY = exhaustY - 4 - puff * 3 + Math.sin(time * 8 + puff + lane) * 3;
          ctx.fillStyle = `rgba(226, 232, 240, ${0.32 - puff * 0.08})`;
          ctx.beginPath();
          ctx.arc(puffX, puffY, 5 + puff * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
        ctx.fillRect(x - carW * 0.65, y + carH * 0.28, carW * 0.6, 4);
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.roundRect(x - carW / 2, y, carW, carH, 10);
        ctx.fill();
        ctx.fillStyle = "#172554";
        ctx.beginPath();
        ctx.roundRect(x - carW * 0.25, y + carH * 0.12, carW * 0.5, carH * 0.36, 5);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(x + carW * 0.31, y + carH * 0.62, carW * 0.1, 5);
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(x - carW * 0.29, y + carH * 0.92, 8, 0, Math.PI * 2);
        ctx.arc(x + carW * 0.29, y + carH * 0.92, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (act === 2) {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, h * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#991b1b";
        ctx.font = "900 22px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("CAUGHT BY THE CROWN!", w * 0.5, h * 0.53);
      }
    } else {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(w * 0.16, h * 0.14, w * 0.68, h * 0.55);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(w * 0.22, h * 0.22, w * 0.56, h * 0.38);
      ctx.fillStyle = "#fef3c7";
      ctx.font = "900 22px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(act === 2 ? "EXCLUSIVE!" : "PAPARAZZI", w * 0.5, h * 0.75);
      if (act === 2) {
        ctx.fillStyle = "#991b1b";
        ctx.fillRect(w * 0.12, h * 0.82, w * 0.76, h * 0.12);
        ctx.fillStyle = "#fff";
        ctx.font = "900 18px system-ui";
        ctx.fillText("CAUGHT ON THE HIGHWAY", w * 0.5, h * 0.89);
      }
    }

    if (typeof drawChaserAvatar === "function") {
      ctx.save();
      ctx.translate(w * 0.79 + Math.sin(time * 1.8) * 8, h * 0.79 + Math.sin(time * 7) * 3);
      ctx.scale(0.92, 0.92);
      const castTypes = ["alibi_cast", "decree_cast", "motorcade_cast", "flash_cast"];
      const castType = castTypes[variant] || "motorcade_cast";
      renderPrinceChaser(ctx, 1, entry, {
        runPhase: time * 7,
        guard: { isJumping: false },
        castState: { type: castType, timer: time % 1.8, duration: 1.8 },
        drawChaserAvatar
      });
      ctx.restore();
    }
  }

  function startPrinceCutscene(entry, helpers) {
    stopPrinceCutscene();
    const wrap = document.getElementById("hawkingCutsceneWrap");
    const canvas = document.getElementById("hawkingCutsceneCanvas");
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    const miniCanvas = document.getElementById("hawkingMiniCutsceneCanvas");
    const gameOver = document.getElementById("gameOverScreen");
    if (!wrap || !canvas) {
      if (gameOver) gameOver.classList.remove("hidden");
      return;
    }

    const requested = helpers && helpers.cutsceneVariant;
    const requestedIndex = cutsceneVariants.findIndex((variant) => variant.id === requested);
    cutsceneVariant = requestedIndex >= 0 ? requestedIndex : Math.floor(Math.random() * cutsceneVariants.length);

    wrap.classList.remove("hidden");
    wrap.onclick = stopPrinceCutscene;
    const ctx = canvas.getContext("2d");
    const startedAt = performance.now();
    const finish = () => {
      if (cutsceneRaf) cancelAnimationFrame(cutsceneRaf);
      cutsceneRaf = null;
      wrap.classList.add("hidden");
      wrap.onclick = null;
      if (helpers.isGameOver()) {
        if (gameOver) gameOver.classList.remove("hidden");
        startPrinceMiniLoop(entry, helpers.drawChaserAvatar, helpers.isGameOver);
      }
    };
    wrap.onclick = finish;
    const frame = (now) => {
      if (!helpers.isGameOver()) {
        stopPrinceCutscene();
        return;
      }
      const elapsed = (now - startedAt) / 1000;
      renderCutsceneFrame(ctx, canvas, elapsed, cutsceneVariant, entry, helpers.drawChaserAvatar);
      if (elapsed >= 6) {
        finish();
        return;
      }
      cutsceneRaf = requestAnimationFrame(frame);
    };
    cutsceneRaf = requestAnimationFrame(frame);
  }

  function startPrinceMiniLoop(entry, drawChaserAvatar, isGameOverFn) {
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    const miniCanvas = document.getElementById("hawkingMiniCutsceneCanvas");
    if (!miniWrap || !miniCanvas) return;
    miniWrap.classList.remove("hidden");
    const ctx = miniCanvas.getContext("2d");
    const startedAt = performance.now();
    const frame = (now) => {
      if (!isGameOverFn()) {
        miniWrap.classList.add("hidden");
        miniCutsceneRaf = null;
        return;
      }
      const elapsed = ((now - startedAt) / 1000) % 6;
      renderCutsceneFrame(ctx, miniCanvas, elapsed, cutsceneVariant, entry, drawChaserAvatar);
      miniCutsceneRaf = requestAnimationFrame(frame);
    };
    miniCutsceneRaf = requestAnimationFrame(frame);
  }

  function makeAbility(id, name, badgeLabel, icon, color, cooldownMin, cooldownMax, announce, voiceLine, castType, duration, activate) {
    return {
      id,
      name,
      badgeLabel,
      icon,
      badgeColor: color,
      cooldownMin,
      cooldownMax,
      chargeDuration: duration,
      announce,
      voiceLine,
      onStart: (ctx) => {
        if (!ctx || typeof ctx.startAbilityCast !== "function") return;
        ctx.startAbilityCast(castType, duration, ctx.playerLane, () => activate(ctx));
      }
    };
  }

  window.OFFICERS.push({
    name: "Prince Andrew",
    src: "IMGs/london-uk-may-7th-2009-260nw-2491662725-Picsart-BackgroundRemover.webp",
    type: "image",
    outfit: { shirt: "#1e3a8a", pants: "#0f172a", belt: "#991b1b" },
    caughtMessage: (dist) => `Prince Andrew's royal decree caught you at ${dist}m!`,
    jokeBanner: {
      text: "ROYAL DECREE: ACCESS DENIED",
      background: "rgba(153,27,27,0.28)",
      border: "1px solid #facc15",
      color: "#fef3c7"
    },
    voice: {
      pitch: 0.92,
      rate: 0.94,
      lines: {
        slowdown: "Careful now, the golden motorcade is coming through.",
        wallhit: "That lane is strictly off-limits by royal decree.",
        caught: "I was definitely at Pizza Express when this happened.",
        rescue: "Let's have a very calm, polite chat.",
        escaped: "Extraordinary! I didn't even break a sweat!"
      }
    },
    abilities: [
      makeAbility("golden_motorcade", "Golden Motorcade", "MOTORCADE", "🏎️", "#eab308", 12, 16,
        "Prince Andrew is calling the golden motorcade!", "Careful now, the golden motorcade is coming through.",
        "motorcade_cast", 1.8, (ctx) => {
          ctx.spawnPrinceMotorcade();
        }),
      makeAbility("royal_decree", "Royal Decree", "ROYAL LOCK", "📜", "#991b1b", 12, 16,
        "Prince Andrew signed a royal lane decree!", "That lane is strictly off-limits by royal decree.",
        "decree_cast", 1.8, (ctx) => {
          if (typeof ctx.lockPrinceLane === "function") {
            const availableLanes = [0, 1, 2].filter((lane) => lane !== ctx.playerLane);
            const targetLane = availableLanes[Math.floor(Math.random() * availableLanes.length)];
            ctx.lockPrinceLane(targetLane, 4.0);
          }
        }),
      makeAbility("alibi_swap", "Alibi Swap", "ALIBI PIN", "🕰️", "#7c3aed", 11, 15,
        "Prince Andrew set a 2.5-second alibi pin!", "I was definitely at Pizza Express when this happened.",
        "alibi_cast", 2.5, (ctx) => {
          if (typeof ctx.setPrinceAlibiPin === "function") ctx.setPrinceAlibiPin(ctx.playerLane, 2.5);
        }),
      makeAbility("bouncing_footman", "Bouncing Footman", "FOOTMAN", "🛒", "#94a3b8", 12, 17,
        "Prince Andrew summoned a bouncing tea-cart footman!", "The footman is coming through.",
        "footman_cast", 1.8, (ctx) => {
          obstacles.push({ type: "barrier", lane: 1, z: MAX_VIEW_Z - 300, depth: 35, color: "#64748b", abilityEffect: true, princeFootman: true, princeDirection: 1 });
        }),
      makeAbility("paparazzi_flash", "Paparazzi Flashbulb", "PAPARAZZI", "📸", "#ef4444", 11, 15,
        "Paparazzi bulbs are firing!", "Smile for the cameras.",
        "flash_cast", 0.4, (ctx) => {
          if (typeof ctx.activatePrinceFlash === "function") ctx.activatePrinceFlash();
        })
    ],
    ultimate: {
      id: "royal_escort_siege",
      name: "ROYAL ESCORT: THE GRAND PALACE SIEGE",
      icon: "👑",
      chargeTime: 90,
      duration: 24,
      announce: "Three stages: Buckingham gates, Pizza Express footmen, then helicopter paparazzi!",
      voiceLine: "Royal Escort: The Grand Palace Siege!"
    },
    escapeChallenge: () => {
      const prompts = [
        { prompt: "Where were you on the night of the chase?", options: ["Pizza Express in Woking!", "At the disco", "On the highway"], correctIdx: 0 },
        { prompt: "Quick! The spotlight is heating up!", options: ["Say \"I don't sweat!\"", "Drink water", "Run faster"], correctIdx: 0 },
        { prompt: "The guards blocked the lane. What do you show?", options: ["A shiny golden alibi!", "An empty wallet", "A parking ticket"], correctIdx: 0 }
      ];
      const selected = prompts[Math.floor(Math.random() * prompts.length)];
      return { tag: "Royal Interview Escape!", prompt: selected.prompt, options: selected.options, winningExcuseIdx: selected.correctIdx, correctIdx: selected.correctIdx, winMsg: "Splendid alibi! Off you go!" };
    },
    renderChaser: renderPrinceChaser,
    renderUltimateSky: renderPrinceUltimateSky,
    cutsceneVariants,
    startCutscene: startPrinceCutscene,
    stopCutscene: stopPrinceCutscene
  });
})();
