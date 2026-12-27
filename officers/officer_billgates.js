window.OFFICERS = window.OFFICERS || [];

(function () {
  "use strict";

  let billCutsceneRaf = null;
  let billMiniCutsceneRaf = null;
  let billCutsceneVariant = 0;

  const cutsceneVariants = [
    { id: "mandatory-update", label: "Mandatory Update → BSOD" },
    { id: "clippy-capture", label: "Clippy Paperclip Capture" },
    { id: "reboot-loop", label: "Windows 95 Reboot Loop" }
  ];

  function drawBillFigure(ctx, x, feetY, scale, entry, runPhase, pose, actionProgress) {
    const phase = runPhase || 0;
    const stride = Math.sin(phase * 1.15) * 8;
    const announce = pose === "announce";
    const frontLaptop = pose === "update" || pose === "corruption" || pose === "traffic" || pose === "skyWait" || pose === "skyKeyboard";
    const laptopLift = pose !== "run" ? Math.sin(phase * 5) * 2.5 : Math.sin(phase * 1.8) * 1.5;
    const keyTap = Math.sin(phase * 18) * 1.5;

    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(scale, scale);

    ctx.fillStyle = "rgba(2, 6, 23, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 1, 25, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#172554";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-9, -31);
    ctx.lineTo(-11 + stride, -5);
    ctx.moveTo(9, -31);
    ctx.lineTo(11 - stride, -5);
    ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(-20 + stride, -7, 14, 6, 2);
    ctx.roundRect(7 - stride, -7, 14, 6, 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.roundRect(-19, -82, 38, 53, 10);
    ctx.fill();
    ctx.fillStyle = "#166534";
    ctx.beginPath();
    ctx.moveTo(-20, -76);
    ctx.quadraticCurveTo(-20, -83, -12, -83);
    ctx.lineTo(12, -83);
    ctx.quadraticCurveTo(20, -83, 20, -76);
    ctx.lineTo(18, -35);
    ctx.quadraticCurveTo(0, -28, -18, -35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#14532d";
    ctx.beginPath();
    ctx.moveTo(-7, -81);
    ctx.lineTo(0, -70);
    ctx.lineTo(7, -81);
    ctx.lineTo(3, -48);
    ctx.lineTo(0, -43);
    ctx.lineTo(-3, -48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#bbf7d0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -78);
    ctx.lineTo(0, -70);
    ctx.lineTo(6, -78);
    ctx.stroke();

    const armSwing = Math.sin(phase * 1.1) * 6;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (frontLaptop) {
      ctx.strokeStyle = "#166534";
      ctx.moveTo(-16, -70);
      ctx.lineTo(-22, -62);
      ctx.stroke();
      ctx.strokeStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(-22, -62);
      ctx.lineTo(-12, -56 + keyTap);
      ctx.moveTo(16, -70);
      ctx.lineTo(22, -62);
      ctx.lineTo(12, -56 - keyTap);
      ctx.stroke();
    } else if (announce) {
      ctx.strokeStyle = "#166534";
      ctx.moveTo(-16, -70);
      ctx.lineTo(-24, -86);
      ctx.lineTo(-37, -96 + Math.sin(phase * 4) * 3);
      ctx.moveTo(16, -70);
      ctx.lineTo(25, -86);
      ctx.lineTo(38, -97 - Math.sin(phase * 4) * 3);
      ctx.stroke();
      ctx.fillStyle = "#f1c7a4";
      ctx.beginPath();
      ctx.arc(-37, -97 + Math.sin(phase * 4) * 3, 5, 0, Math.PI * 2);
      ctx.arc(38, -98 - Math.sin(phase * 4) * 3, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pose === "skyThrow") {
      const throwReach = Math.sin(Math.max(0, Math.min(1, actionProgress || 0)) * Math.PI);
      ctx.strokeStyle = "#166534";
      ctx.moveTo(-16, -70);
      ctx.lineTo(-24, -61);
      ctx.lineTo(-16, -54);
      ctx.stroke();
      ctx.strokeStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(16, -70);
      ctx.lineTo(27, -81 - throwReach * 10);
      ctx.lineTo(42 + throwReach * 9, -84 - throwReach * 17);
      ctx.stroke();
      ctx.fillStyle = "#67e8f9";
      ctx.shadowColor = "#67e8f9";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(42 + throwReach * 9, -84 - throwReach * 17, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = "#f8fafc";
      ctx.moveTo(-16, -70);
      ctx.lineTo(pose === "clippy" ? -27 : -24 - armSwing * 0.4, pose === "clippy" ? -61 : -52);
      ctx.lineTo(pose === "clippy" ? -36 : -18 - armSwing * 0.6, pose === "clippy" ? -55 : -39);
      ctx.stroke();
      ctx.strokeStyle = "#166534";
      ctx.beginPath();
      ctx.moveTo(16, -70);
      ctx.lineTo(24 + armSwing * 0.35, -55);
      ctx.lineTo(29, -43 + laptopLift);
      ctx.stroke();
    }

    if (frontLaptop) {
      ctx.save();
      ctx.translate(0, -61 + laptopLift);
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(-17, -27, 34, 26, 3);
      ctx.fill();
      ctx.fillStyle = pose === "corruption" ? "#7e22ce" : pose === "traffic" ? "#b91c1c" : "#0284c7";
      ctx.fillRect(-14, -24, 28, 19);
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        pose === "corruption" ? "BAD PATCH" : pose === "traffic" ? "RADAR" : pose === "skyKeyboard" ? "KEYS" : pose === "skyWait" ? "STANDBY" : "UPDATE",
        0,
        -14
      );
      ctx.fillStyle = pose === "corruption" ? "#f0abfc" : pose === "traffic" ? "#fca5a5" : "#7dd3fc";
      ctx.fillRect(-10, -9, 20, 1.5);
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(20, 0);
      ctx.lineTo(23, 5);
      ctx.lineTo(-23, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#64748b";
      ctx.fillRect(-4 + keyTap, 1.5, 8, 1);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(35, -48 + laptopLift);
      ctx.rotate(-0.12 + Math.sin(phase * 2) * 0.035);
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(-14, -19, 27, 20, 2);
      ctx.fill();
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(-11, -16, 21, 14);
      ctx.fillStyle = "rgba(186, 230, 253, 0.8)";
      ctx.fillRect(-8, -13, 6, 5);
      ctx.fillRect(0, -13, 6, 5);
      ctx.fillRect(-8, -6, 6, 5);
      ctx.fillRect(0, -6, 6, 5);
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(-16, 2);
      ctx.lineTo(15, 2);
      ctx.lineTo(19, 6);
      ctx.lineTo(-20, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#64748b";
      ctx.fillRect(-2, 3, 5, 1);
      ctx.restore();
    }

    if (pose === "clippy") {
      ctx.save();
      ctx.translate(-42, -62 + Math.sin(phase * 5) * 2);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(5, -9);
      ctx.lineTo(-2, -9);
      ctx.quadraticCurveTo(-9, -9, -8, -2);
      ctx.lineTo(-4, 8);
      ctx.quadraticCurveTo(-2, 12, 2, 9);
      ctx.lineTo(6, 1);
      ctx.quadraticCurveTo(8, -3, 4, -5);
      ctx.lineTo(0, -5);
      ctx.stroke();
      ctx.restore();
    }

    const portrait = entry && entry.img;
    if (portrait && portrait.complete && portrait.naturalWidth > 0) {
      const cropSize = Math.min(portrait.naturalWidth, portrait.naturalHeight);
      const sourceX = (portrait.naturalWidth - cropSize) * 0.5;
      const sourceY = Math.max(0, (portrait.naturalHeight - cropSize) * 0.15);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -99, 17, 19, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(portrait, sourceX, sourceY, cropSize, cropSize, -17, -118, 34, 38);
      ctx.restore();
    } else {
      ctx.fillStyle = "#f1c7a4";
      ctx.beginPath();
      ctx.arc(0, -99, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7c4a2d";
      ctx.beginPath();
      ctx.moveTo(-16, -102);
      ctx.quadraticCurveTo(-15, -121, 2, -117);
      ctx.quadraticCurveTo(14, -117, 17, -103);
      ctx.lineTo(11, -108);
      ctx.lineTo(-7, -108);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.roundRect(-12, -103, 10, 7, 2);
      ctx.roundRect(2, -103, 10, 7, 2);
      ctx.moveTo(-2, -100);
      ctx.lineTo(2, -100);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-7, -100, 1.4, 0, Math.PI * 2);
      ctx.arc(7, -100, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#9a3412";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -91);
      ctx.quadraticCurveTo(0, -89, 4, -91);
      ctx.stroke();
    }

    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.roundRect(-13, -58, 9, 8, 1);
    ctx.fill();
    ctx.fillStyle = "#dbeafe";
    ctx.fillRect(-11, -56, 5, 1);
    ctx.fillStyle = "#60a5fa";
    ctx.fillRect(-11, -53, 5, 1);
    ctx.restore();
  }

  function drawBillActionEffect(ctx, action, scale, runPhase, effects) {
    const bob = Math.sin(runPhase * 5) * 3 * scale;
    const fontSize = Math.max(7, Math.floor(9 * scale));
    ctx.save();
    ctx.translate(0, -148 * scale + bob);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (action === "announce") {
      const pulse = 0.72 + Math.sin(runPhase * 8) * 0.2;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "rgba(2, 6, 23, 0.94)";
      ctx.strokeStyle = "#67e8f9";
      ctx.lineWidth = Math.max(1, 1.8 * scale);
      ctx.beginPath();
      ctx.roundRect(-52 * scale, -11 * scale, 104 * scale, 22 * scale, 4 * scale);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ecfeff";
      ctx.font = `900 ${fontSize}px system-ui, sans-serif`;
      ctx.fillText("ULTIMATE START!", 0, 0);
    } else if (action === "update") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = Math.max(1, 1.5 * scale);
      ctx.beginPath();
      ctx.roundRect(-30 * scale, -9 * scale, 60 * scale, 18 * scale, 3 * scale);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.fillText(`UPDATE ${Math.floor(effects.updateProgress)}%`, 0, 0);
    } else if (action === "clippy") {
      const coinY = Math.sin(runPhase * 4) * 3 * scale;
      ctx.fillStyle = "#fbbf24";
      [-13, 0, 13].forEach((coinX, index) => {
        ctx.beginPath();
        ctx.arc(coinX * scale, coinY - index * 2 * scale, 5 * scale, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "#78350f";
      ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
      ctx.fillText("$", -13 * scale, coinY);
      ctx.fillText("$", 0, coinY - 2 * scale);
      ctx.fillText("$", 13 * scale, coinY - 4 * scale);
    } else if (action === "corruption") {
      ctx.fillStyle = "rgba(76, 29, 149, 0.96)";
      ctx.strokeStyle = "#e879f9";
      ctx.lineWidth = Math.max(1, 1.5 * scale);
      ctx.beginPath();
      ctx.roundRect(-31 * scale, -10 * scale, 62 * scale, 20 * scale, 2 * scale);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fdf4ff";
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.fillText("BAD UPDATE", 0, 0);
      ctx.fillStyle = "#ff00aa";
      ctx.fillRect(-33 * scale, -4 * scale, 7 * scale, 2 * scale);
      ctx.fillRect(27 * scale, 4 * scale, 8 * scale, 2 * scale);
    } else if (action === "traffic") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = Math.max(1, 1.5 * scale);
      ctx.beginPath();
      ctx.roundRect(-36 * scale, -11 * scale, 72 * scale, 22 * scale, 3 * scale);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fee2e2";
      ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
      ctx.fillText("TRAFFIC RADAR", 0, 0);
    }

    ctx.restore();
  }

  function drawFallingMarks(ctx, progressTime, x, startY, endY, kind, color, actorScale, targetX = x, progressRate = 0.72) {
    for (let index = 0; index < 4; index++) {
      const progress = (progressTime * progressRate + index * 0.25) % 1;
      const ease = progress * progress;
      const y = startY + (endY - startY) * ease;
      const drift = Math.sin(progressTime * 5 + index * 1.7) * (18 + progress * 16) * actorScale;
      const markX = x + (targetX - x) * ease + drift;
      const spin = Math.sin(progressTime * 7 + index * 2.1) * 0.35;

      ctx.save();
      ctx.translate(markX, y);
      const perspectiveScale = 0.55 + progress * 0.8;
      ctx.scale(perspectiveScale, perspectiveScale);
      ctx.rotate(spin);
      ctx.globalAlpha = Math.max(0.18, (1 - progress * 0.7) * 0.98);

      if (kind === "keys") {
        const keyWidth = 24 * actorScale;
        const keyHeight = 15 * actorScale;
        const depth = 4.5 * actorScale;
        const keyLabel = ["CTRL", "ALT", "DEL"][index % 3];
        const trail = ctx.createLinearGradient(0, -keyHeight * 2.2, 0, -keyHeight * 0.5);
        trail.addColorStop(0, "rgba(125, 211, 252, 0)");
        trail.addColorStop(1, "rgba(125, 211, 252, 0.55)");
        ctx.fillStyle = trail;
        ctx.fillRect(-keyWidth * 0.42, -keyHeight * 2.2, keyWidth * 0.84, keyHeight * 1.7);

        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, 1.3 * actorScale);
        ctx.beginPath();
        ctx.roundRect(-keyWidth * 0.5, -keyHeight * 0.5 + depth, keyWidth, keyHeight, 3 * actorScale);
        ctx.fill();
        ctx.stroke();

        const capGradient = ctx.createLinearGradient(0, -keyHeight * 0.5, 0, keyHeight * 0.5);
        capGradient.addColorStop(0, "#f8fafc");
        capGradient.addColorStop(1, "#cbd5e1");
        ctx.fillStyle = capGradient;
        ctx.beginPath();
        ctx.roundRect(-keyWidth * 0.44, -keyHeight * 0.5, keyWidth * 0.88, keyHeight * 0.82, 2.5 * actorScale);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.font = `900 ${Math.max(5.5, 6.5 * actorScale)}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(keyLabel, 0, -keyHeight * 0.08);
      } else if (kind === "blocks") {
        const radius = 11 * actorScale;
        const pulse = 1 + Math.sin(progressTime * 14 + index) * 0.12;
        ctx.scale(pulse, pulse);
        ctx.shadowColor = color;
        ctx.shadowBlur = 14 * actorScale;
        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.2, 2 * actorScale);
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
        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = Math.max(1, 1.3 * actorScale);
        ctx.beginPath();
        const arcStart = progressTime * 8 + index;
        ctx.arc(0, 0, radius * 1.28, arcStart, arcStart + Math.PI * 0.7);
        ctx.stroke();
      } else {
        const bitTrail = ctx.createLinearGradient(0, -18 * actorScale, 0, 2 * actorScale);
        bitTrail.addColorStop(0, "rgba(134, 239, 172, 0)");
        bitTrail.addColorStop(1, color);
        ctx.strokeStyle = bitTrail;
        ctx.lineWidth = Math.max(1, 1.6 * actorScale);
        ctx.beginPath();
        ctx.moveTo(0, -18 * actorScale);
        ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8 * actorScale;
        ctx.font = `900 ${Math.max(10, 14 * actorScale)}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(index % 2 ? "0" : "1", 0, 0);
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }
  }

  function renderBillUltimateSky(ctx, entry, state) {
    const effects = state.effects || {};
    const scale = Math.max(0.56, Math.min(0.86, state.width / 1100));
    const feetY = state.horizonY * 0.94;
    const throwProgress = effects.ultimateThrowRemaining > 0
      ? 1 - effects.ultimateThrowRemaining / 0.7
      : 0;
    const drawActor = (x, pose, label, factor, progress, upperBodyOnly = false) => {
      const actorScale = scale * factor;
      ctx.save();
      if (upperBodyOnly) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 58 * actorScale, feetY - 124 * actorScale, 116 * actorScale, 95 * actorScale);
        ctx.clip();
      }
      drawBillFigure(ctx, x, feetY, actorScale, entry, state.runTime, pose, progress);
      if (upperBodyOnly) ctx.restore();
      const labelY = feetY - 132 * actorScale;
      const labelWidth = Math.max(64, label.length * 6.5 * actorScale);
      ctx.fillStyle = "rgba(2, 6, 23, 0.86)";
      ctx.strokeStyle = "#67e8f9";
      ctx.lineWidth = Math.max(1, actorScale);
      ctx.beginPath();
      ctx.roundRect(x - labelWidth / 2, labelY - 7 * actorScale, labelWidth, 14 * actorScale, 4 * actorScale);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ecfeff";
      ctx.font = `900 ${Math.max(7, 9 * actorScale)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, labelY);
      ctx.restore();
    };
    if (effects.ultimateKeyboardPhaseStarted) {
      const bitX = state.width * 0.22;
      const keyX = state.width * 0.78;
      const cloneScale = 0.8;
      const drops = state.drops || [];
      const keyDrop = drops
        .filter((drop) => drop.billStyle === "keyboard" && drop.billDropTimer > 0)
        .sort((a, b) => b.z - a.z)[0];
      const bitDrop = drops
        .filter((drop) => drop.billStyle === "binary" && drop.billDropTimer > 0)
        .sort((a, b) => b.z - a.z)[0];
      const keyLane = keyDrop ? keyDrop.lane : effects.ultimatePatternIndex % 3;
      const bitLane = bitDrop ? bitDrop.lane : (keyLane + 2) % 3;
      const dropZ = MAX_VIEW_Z - 460;
      const keyTarget = project3D((keyLane - 1) * LANE_WIDTH, 0, dropZ);
      const bitTarget = project3D((bitLane - 1) * LANE_WIDTH, 0, dropZ);
      const startY = Math.max(8, state.height * 0.15);
      const throwing = effects.ultimateThrowRemaining > 0;
      const throwProgress = throwing ? 1 - effects.ultimateThrowRemaining / 0.7 : 0;
      drawActor(bitX, throwing ? "skyThrow" : "skyWait", "BIT STREAM", cloneScale, throwProgress, true);
      drawActor(keyX, "skyKeyboard", "KEYBOARD DROP", cloneScale, throwProgress, true);
      if (bitDrop) {
        const dropProgress = 1 - bitDrop.billDropTimer / bitDrop.billDropDuration;
        drawFallingMarks(ctx, dropProgress, bitX + 30 * scale * cloneScale, startY, bitTarget.y, "bits", "#86efac", scale * cloneScale * 1.25, bitTarget.x, 1);
      }
      if (keyDrop) {
        const dropProgress = 1 - keyDrop.billDropTimer / keyDrop.billDropDuration;
        drawFallingMarks(ctx, dropProgress, keyX, startY, keyTarget.y, "keys", "#7dd3fc", scale * cloneScale * 1.25, keyTarget.x, 1);
      }
      return;
    }

    const intermission = state.ultTimer >= 18.5 && state.ultTimer < 20;
    const throwing = !intermission && effects.ultimateThrowRemaining > 0;
    const waitingOnKeys = intermission;
    const label = waitingOnKeys
      ? "PREPARING KEYBOARD"
      : state.ultStage === 1
        ? throwing ? "METEOR + FIREWALL DROP" : "INPUT LAG: 0.7s"
        : state.ultStage === 2
          ? throwing ? "BINARY DROP" : "BIT STREAM READY"
          : throwing ? "SYSTEM ALERT DROP" : "BILL GATES ONLINE";
    const pose = throwing ? "skyThrow" : "skyWait";
    const actorX = state.width * 0.5;
    drawActor(actorX, pose, label, 1, throwProgress);
    if (throwing && state.ultStage !== 1) {
      const markKind = state.ultStage === 2 ? "bits" : "blocks";
      drawFallingMarks(ctx, state.runTime, actorX + 40 * scale, feetY - 97 * scale, state.horizonY * 0.97, markKind, state.ultStage === 1 ? "#fb7185" : "#7dd3fc", scale);
    }
  }

  function renderBillChaser(ctx, scale, entry, state) {
    const runPhase = state && state.runPhase || 0;
    const guard = state && state.guard;
    const effects = state && state.billEffects || {};
    const castType = state && state.castState && state.castState.type;
    const castActions = {
      bill_update_cast: "update",
      bill_clippy_cast: "clippy",
      bill_corruption_cast: "corruption",
      bill_traffic_cast: "traffic"
    };
    const action = castActions[castType]
      || (state && state.ultActive && effects.ultimateIntroRemaining > 0 ? "announce" : null)
      || (effects && (effects.updateActive || effects.updateDoneTimer > 0) ? "update" : null)
      || (effects && effects.corruptionRemaining > 0 ? "corruption" : null)
      || (effects && effects.trafficAmbushRemaining > 0 ? "traffic" : null)
      || (effects && effects.clippyActive ? "clippy" : null);
    if (guard && guard.isSliding) {
      ctx.save();
      ctx.scale(1.16, 0.62);
      drawBillFigure(ctx, 0, 0, scale, entry, runPhase, "run");
      ctx.restore();
      if (action) drawBillActionEffect(ctx, action, scale, runPhase, effects);
      return;
    }

    drawBillFigure(ctx, 0, 0, scale, entry, runPhase, action || "run");
    if (action) drawBillActionEffect(ctx, action, scale, runPhase, effects);
  }

  function drawCutsceneRunner(ctx, x, y, scale, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const stride = Math.sin(phase * 12) * 4;
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(-7 + stride, 0);
    ctx.moveTo(4, -22);
    ctx.lineTo(7 - stride, 0);
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.roundRect(-10, -43, 20, 24, 5);
    ctx.fill();
    ctx.fillStyle = "#f1c7a4";
    ctx.beginPath();
    ctx.arc(0, -51, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, -54, 8, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBackground(ctx, option, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, option === 2 ? "#020617" : "#075985");
    sky.addColorStop(1, option === 2 ? "#1e3a8a" : "#bae6fd");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 280, 150);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 120, 280, 30);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (let i = 0; i < 8; i++) {
      const x = (i * 49 - t * 22) % 320;
      ctx.fillRect(x, 108, 24, 12);
    }
  }

  function drawCutsceneFrame(ctx, cw, ch, t, option, entry) {
    const W = 280;
    const H = 150;
    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    ctx.scale(cw / W, ch / H);
    drawBackground(ctx, option, t);

    if (option === 0) {
      if (t < 2) {
        ctx.fillStyle = "#fef9c3";
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(88, 35, 150, 62, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(88, 35, 150, 14);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 8px sans-serif";
        ctx.fillText("Windows Update", 96, 45);
        ctx.fillStyle = "#166534";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText("Installing update...", 98, 65);
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(99, 76, 110 * Math.min(1, t / 1.8), 8);
        ctx.strokeStyle = "#14532d";
        ctx.strokeRect(99, 76, 110, 8);
        drawBillFigure(ctx, 55, 120, 0.42, entry, t * 3, "cast");
        drawCutsceneRunner(ctx, 244, 120, 0.72, t);
      } else if (t < 4) {
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#eff6ff";
        ctx.font = "bold 13px monospace";
        ctx.fillText("Working on updates 99%", 34, 48);
        ctx.fillText("Don't turn off your legs...", 34, 70);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(34, 83, 212, 3);
        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 12px monospace";
        ctx.fillText("SYSTEM NOT RESPONDING", 42, 111);
        drawCutsceneRunner(ctx, 231, 122, 0.7, t * 0.3);
      } else {
        ctx.fillStyle = "#0078d7";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 16px monospace";
        ctx.fillText(":(", 30, 42);
        ctx.font = "10px monospace";
        ctx.fillText("Your PC ran into a problem.", 30, 66);
        ctx.fillText("Stop code: BILL_GATES_CAUGHT_YOU", 30, 84);
        ctx.fillText("Restarting Unc Run...", 30, 111);
      }
    } else if (option === 1) {
      if (t < 2.2) {
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath();
        ctx.roundRect(82, 28, 168, 42, 8);
        ctx.fill();
        ctx.strokeStyle = "#292524";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#292524";
        ctx.font = "bold 9px sans-serif";
        ctx.fillText("It looks like you're escaping!", 91, 45);
        ctx.fillText("Let me help you stop.", 91, 58);
        drawBillFigure(ctx, 46, 120, 0.4, entry, t * 3, "cast");
        drawCutsceneRunner(ctx, 150 + Math.sin(t * 8) * 8, 120, 0.7, t);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(232, 98, 19, Math.PI * 0.22, Math.PI * 1.82);
        ctx.stroke();
      } else if (t < 4.2) {
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.ellipse(148, 92, 70, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("RECYCLE BIN", 148, 96);
        drawCutsceneRunner(ctx, 148, 35 + (t - 2.2) * 24, 0.55, t);
      } else {
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 15px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("PAPERCLIP CAPTURED!", 140, 64);
        ctx.font = "10px sans-serif";
        ctx.fillText("Clippy says: problem solved.", 140, 83);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(140, 108, 18, Math.PI * 0.2, Math.PI * 1.9);
        ctx.stroke();
      }
    } else if (t < 2) {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(62, 30, 156, 78, 7);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#22c55e";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText("RESTARTING...", 140, 60);
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(140, 82, 10, t * 6, t * 6 + Math.PI * 1.5);
      ctx.stroke();
      drawBillFigure(ctx, 38, 120, 0.38, entry, t * 3, "cast");
    } else if (t < 4) {
      ctx.fillStyle = "#0078d7";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillText(":(  FATAL ERROR", 140, 52);
      ctx.font = "10px monospace";
      ctx.fillText("0x0000GATES", 140, 75);
      ctx.fillText("Attempting recovery...", 140, 97);
    } else {
      ctx.fillStyle = "#030712";
      ctx.fillRect(0, 0, W, H);
      const pixels = 18;
      for (let i = 0; i < pixels; i++) {
        const x = (i * 31 + Math.sin(t * 8 + i) * 18) % W;
        const y = 35 + (i * 17) % 80;
        ctx.fillStyle = i % 2 ? "#38bdf8" : "#22c55e";
        ctx.fillRect(x, y, 3 + i % 4, 3 + i % 3);
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText("REBOOT LOOP: YOU'RE CAUGHT", 140, 24);
    }

    ctx.restore();
  }

  function startBillMiniLoop(entry, drawChaserAvatar, isGameOverFn) {
    const wrap = document.getElementById("hawkingMiniCutsceneWrap");
    const cEl = document.getElementById("hawkingMiniCutsceneCanvas");
    if (!wrap || !cEl) return;
    cEl.width = 560;
    cEl.height = 300;
    wrap.classList.remove("hidden");
    const ctx = cEl.getContext("2d");
    const startedAt = performance.now();
    const frame = (now) => {
      if (!isGameOverFn()) {
        wrap.classList.add("hidden");
        billMiniCutsceneRaf = null;
        return;
      }
      drawCutsceneFrame(ctx, cEl.width, cEl.height, ((now - startedAt) / 1000) % 6, billCutsceneVariant, entry);
      billMiniCutsceneRaf = requestAnimationFrame(frame);
    };
    billMiniCutsceneRaf = requestAnimationFrame(frame);
  }

  function stopBillCutscene() {
    if (billCutsceneRaf) cancelAnimationFrame(billCutsceneRaf);
    if (billMiniCutsceneRaf) cancelAnimationFrame(billMiniCutsceneRaf);
    billCutsceneRaf = null;
    billMiniCutsceneRaf = null;
    const bigWrap = document.getElementById("hawkingCutsceneWrap");
    if (bigWrap) {
      bigWrap.classList.add("hidden");
      bigWrap.onclick = null;
    }
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    if (miniWrap) miniWrap.classList.add("hidden");
  }

  function startBillCutscene(entry, helpers) {
    stopBillCutscene();
    const gameOverScreen = document.getElementById("gameOverScreen");
    const drawChaserAvatar = helpers && helpers.drawChaserAvatar;
    const isGameOverFn = (helpers && helpers.isGameOver) || (() => true);
    const variants = Array.isArray(entry.cutsceneVariants) ? entry.cutsceneVariants : cutsceneVariants;
    const requestedId = helpers && helpers.cutsceneVariant;
    const requestedIndex = variants.findIndex((variant) => variant.id === requestedId);
    billCutsceneVariant = requestedIndex >= 0 ? requestedIndex : Math.floor(Math.random() * cutsceneVariants.length);

    const banner = document.getElementById("overJokeBanner");
    if (banner) {
      banner.className = "";
      banner.style.background = "rgba(0, 120, 215, 0.24)";
      banner.style.border = "1px solid #38bdf8";
      banner.style.color = "#e0f2fe";
      banner.textContent = [
        "UPDATE FAILED: RUNNER NOT RESPONDING",
        "CLIPPY CLOSED YOUR ESCAPE",
        "SYSTEM RESTART: BILL_GATES_CAUGHT_YOU"
      ][billCutsceneVariant];
    }

    const wrap = document.getElementById("hawkingCutsceneWrap");
    const cEl = document.getElementById("hawkingCutsceneCanvas");
    if (!wrap || !cEl) {
      if (gameOverScreen) gameOverScreen.classList.remove("hidden");
      startBillMiniLoop(entry, drawChaserAvatar, isGameOverFn);
      return;
    }

    cEl.width = 560;
    cEl.height = 300;
    wrap.classList.remove("hidden");
    if (gameOverScreen) gameOverScreen.classList.add("hidden");
    const ctx = cEl.getContext("2d");
    const startedAt = performance.now();
    const finish = () => {
      if (billCutsceneRaf) cancelAnimationFrame(billCutsceneRaf);
      billCutsceneRaf = null;
      wrap.classList.add("hidden");
      wrap.onclick = null;
      if (isGameOverFn()) {
        if (gameOverScreen) gameOverScreen.classList.remove("hidden");
        startBillMiniLoop(entry, drawChaserAvatar, isGameOverFn);
      }
    };
    wrap.onclick = finish;

    const frame = (now) => {
      if (!isGameOverFn()) {
        wrap.classList.add("hidden");
        wrap.onclick = null;
        billCutsceneRaf = null;
        return;
      }
      const t = (now - startedAt) / 1000;
      drawCutsceneFrame(ctx, cEl.width, cEl.height, Math.min(5.99, t), billCutsceneVariant, entry);
      if (t >= 6) {
        finish();
        return;
      }
      billCutsceneRaf = requestAnimationFrame(frame);
    };
    billCutsceneRaf = requestAnimationFrame(frame);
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
      onStart: function (ctx) {
        if (!ctx || typeof ctx.startAbilityCast !== "function") return;
        ctx.startAbilityCast(castType, duration, ctx.playerLane, activate.bind(null, ctx));
      }
    };
  }

  window.OFFICERS.push({
    name: "Bill Gates",
    src: "IMGs/1(6).webp",
    type: "image",
    outfit: { shirt: "#166534", pants: "#172554", belt: "#64748b" },
    caughtMessage: function (dist) {
      return `Bill Gates installed a mandatory update and caught you at ${dist}m!`;
    },
    jokeBanner: {
      text: "SYSTEM ERROR: RUNNER NOT RESPONDING",
      background: "rgba(0, 120, 215, 0.24)",
      border: "1px solid #38bdf8",
      color: "#e0f2fe"
    },
    voice: {
      pitch: 0.94,
      rate: 0.98,
      audio: {
        wallhit: "audio/Bill%20Gates/windows-xp-error-sound-effect.mp3",
        caught: "audio/Bill%20Gates/windows-7-critical-stop-sound-effect.mp3",
        forced_windows_update: "audio/Bill%20Gates/Bill%20Gates_WindowsUpdate_Xp%20Shutdown.mp3",
        corruption_window: "audio/Bill%20Gates/windows-xp-error-sound-effect.mp3",
        traffic_ambush: "audio/Bill%20Gates/windows-7-critical-stop-sound-effect.mp3",
        windows_95_system_crash: "audio/Bill%20Gates/Bill%20Gates_Ultimate_FkMicrosoft.m4a"
      },
      lines: {
        slowdown: "Your highway is out of date. Please install this update.",
        wallhit: "That was an unexpected system error.",
        caught: "Your run needs to restart.",
        rescue: "Close the dialog and keep running.",
        escaped: "Great, the system is back online.",
        forced_windows_update: "Installing a mandatory highway update.",
        clippy_popup: "It looks like you're trying to escape.",
        corruption_window: "Watch the road for details that are missing.",
        traffic_ambush: "Incoming traffic from every direction.",
        windows_95_system_crash: "Windows 95 system crash. Reboot sequence starting."
      }
    },
    abilities: [
      makeAbility(
        "forced_windows_update",
        "Forced Windows Update",
        "UPDATE",
        "🔄",
        "#38bdf8",
        12,
        16,
        "Bill is installing a mandatory update!",
        "Installing a mandatory highway update.",
        "bill_update_cast",
        0.55,
        (ctx) => ctx.startBillWindowsUpdate()
      ),
      makeAbility(
        "clippy_popup",
        "Clippy Pop-Up",
        "CLIPPY",
        "📎",
        "#fbbf24",
        11,
        15,
        "Clippy has a helpful suggestion!",
        "It looks like you're trying to escape.",
        "bill_clippy_cast",
        0.45,
        (ctx) => ctx.startBillClippy()
      ),
      makeAbility(
        "corruption_window",
        "Corruption Window",
        "CORRUPT",
        "🌀",
        "#a855f7",
        14,
        18,
        "Highway reality is corrupting!",
        "Watch for details that are missing.",
        "bill_corruption_cast",
        0.5,
        (ctx) => ctx.startBillCorruption()
      ),
      makeAbility(
        "traffic_ambush",
        "Traffic Ambush",
        "TRAFFIC",
        "🚗",
        "#ef4444",
        13,
        17,
        "Bill is sending traffic at you from random lanes!",
        "Incoming traffic from every direction.",
        "bill_traffic_cast",
        0.55,
        (ctx) => ctx.startBillTrafficAmbush()
      )
    ],
    ultimate: {
      id: "windows_95_system_crash",
      name: "WINDOWS 95 SYSTEM TAKEOVER",
      icon: "💻",
      chargeTime: 90,
      duration: 24,
      announce: "Three stages: pixel-void error dialogs, Task Manager input lag, then binary and keyboard assaults!",
      voiceLine: "Windows system takeover. Pixel void. Task Manager. Keyboard barrage."
    },
    escapeChallenge: function () {
      const scenarios = [
        {
          prompt: "Clippy asks: Which key combo opens Task Manager?",
          options: ["Ctrl + Alt + Delete", "Alt + F4 + Run", "Shift + Escape"],
          correctIdx: 0
        },
        {
          prompt: "A Windows update is frozen at 99%. What should you do?",
          options: ["Turn off the highway", "Keep running and wait", "Click every warning"],
          correctIdx: 1
        },
        {
          prompt: "The blue screen shows a stop code. What helps you escape?",
          options: ["Reboot the highway", "Open another pop-up", "Install more toolbars"],
          correctIdx: 0
        }
      ];
      const selected = scenarios[Math.floor(Math.random() * scenarios.length)];
      return {
        tag: "Tech Support Escape!",
        prompt: selected.prompt,
        options: selected.options,
        correctIdx: selected.correctIdx,
        winMsg: "System recovered! You escaped."
      };
    },
    renderChaser: renderBillChaser,
    renderUltimateSky: renderBillUltimateSky,
    cutsceneVariants,
    startCutscene: startBillCutscene,
    stopCutscene: stopBillCutscene
  });
})();
