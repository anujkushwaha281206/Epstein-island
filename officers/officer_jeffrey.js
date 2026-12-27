window.OFFICERS = window.OFFICERS || [];

(function () {
  "use strict";

  let cutsceneFrame = null;
  let miniCutsceneFrame = null;
  const cameos = ["Hawking", "Trump", "Bill Gates", "Prince Andrew"];
  const castIcons = {
    jeffrey_phone: "📱",
    jeffrey_redacted: "📄",
    jeffrey_island: "🏝️",
    jeffrey_jet: "✈️",
    jeffrey_lunge: "🚔"
  };

  function renderJeffreyChaser(ctx, scale, entry, helpers) {
    const phase = helpers.runPhase || 0;
    const cast = helpers.castState || {};
    const pulse = 0.5 + Math.sin((helpers.runTime || 0) * 4) * 0.5;
    const swing = Math.sin(phase) * 13 * scale;
    const castProgress = cast.type
      ? Math.min(1, Math.max(0, cast.timer / Math.max(0.01, cast.duration)))
      : 0;
    const gesture = Math.sin(castProgress * Math.PI);

    ctx.save();
    ctx.shadowColor = "rgba(250, 204, 21, 0.72)";
    ctx.shadowBlur = (8 + pulse * 8) * scale;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 10 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-12 * scale, -22 * scale);
    ctx.lineTo(-15 * scale + swing * 0.5, 4 * scale);
    ctx.moveTo(12 * scale, -22 * scale);
    ctx.lineTo(15 * scale - swing * 0.5, 4 * scale);
    ctx.stroke();

    ctx.fillStyle = "#020617";
    ctx.beginPath();
    ctx.ellipse(-15 * scale, 5 * scale, 11 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(15 * scale, 5 * scale, 11 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(-27 * scale, -75 * scale, 54 * scale, 58 * scale, 12 * scale);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(-8 * scale, -73 * scale);
    ctx.lineTo(8 * scale, -73 * scale);
    ctx.lineTo(0, -55 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.moveTo(-3 * scale, -67 * scale);
    ctx.lineTo(3 * scale, -67 * scale);
    ctx.lineTo(6 * scale, -47 * scale);
    ctx.lineTo(0, -42 * scale);
    ctx.lineTo(-6 * scale, -47 * scale);
    ctx.closePath();
    ctx.fill();

    const drawArm = (points) => {
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 9 * scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(points[0][0] * scale, points[0][1] * scale);
      for (let index = 1; index < points.length; index++) {
        ctx.lineTo(points[index][0] * scale, points[index][1] * scale);
      }
      ctx.stroke();
      const hand = points[points.length - 1];
      ctx.fillStyle = "#e8b99a";
      ctx.beginPath();
      ctx.arc(hand[0] * scale, hand[1] * scale, 4.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    };
    const runLeft = -37 - swing * 0.35;
    const runRight = 36 + swing * 0.35;
    if (cast.type === "jeffrey_phone") {
      drawArm([[-23, -62], [-31, -79], [-31, -96 - 8 * gesture]]);
      drawArm([[23, -62], [30, -51], [runRight, -38]]);
    } else if (cast.type === "jeffrey_redacted") {
      drawArm([[-23, -62], [-31, -50], [-34, -38]]);
      drawArm([[23, -62], [34, -79], [40, -96 - 8 * gesture]]);
    } else if (cast.type === "jeffrey_island") {
      drawArm([[-23, -62], [-39, -72 - 7 * gesture], [-53, -69 - 12 * gesture]]);
      drawArm([[23, -62], [39, -72 - 7 * gesture], [53, -69 - 12 * gesture]]);
    } else if (cast.type === "jeffrey_jet") {
      drawArm([[-23, -62], [-33, -48], [-38, -38]]);
      drawArm([[23, -62], [31, -82], [34, -105 - 10 * gesture]]);
    } else if (cast.type === "jeffrey_lunge") {
      drawArm([[-23, -62], [-43, -63 - 8 * gesture], [-55, -56 - 8 * gesture]]);
      drawArm([[23, -62], [43, -63 - 8 * gesture], [55, -56 - 8 * gesture]]);
    } else {
      drawArm([[-23, -62], [-31, -50], [runLeft, -37]]);
      drawArm([[23, -62], [31, -50], [runRight, -38]]);
    }

    const phoneY = cast.type === "jeffrey_phone"
      ? (-102 - Math.sin((cast.timer / Math.max(0.01, cast.duration)) * Math.PI) * 18) * scale
      : -48 * scale;
    ctx.save();
    ctx.translate(-31 * scale, phoneY);
    ctx.rotate(-0.18);
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 12 * scale;
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.roundRect(-6 * scale, -13 * scale, 12 * scale, 25 * scale, 3 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(-4 * scale, -9 * scale, 8 * scale, 15 * scale);
    ctx.restore();

    if (cast.type === "jeffrey_redacted") {
      ctx.save();
      ctx.translate(40 * scale, (-96 - 8 * gesture) * scale);
      ctx.rotate(castProgress * Math.PI * 3);
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5 * scale;
      ctx.fillRect(-8 * scale, -11 * scale, 16 * scale, 22 * scale);
      ctx.strokeRect(-8 * scale, -11 * scale, 16 * scale, 22 * scale);
      ctx.fillStyle = "#111827";
      ctx.fillRect(-6 * scale, -4 * scale, 12 * scale, 3 * scale);
      ctx.fillRect(-6 * scale, 2 * scale, 12 * scale, 3 * scale);
      ctx.restore();
    }
    if (cast.type === "jeffrey_island") {
      ctx.strokeStyle = `rgba(45, 212, 191, ${0.45 + gesture * 0.45})`;
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(0, -60 * scale, (42 + gesture * 15) * scale, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    if (cast.type === "jeffrey_jet") {
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.45 + gesture * 0.45})`;
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(39 * scale, -111 * scale);
      ctx.lineTo(53 * scale, -122 * scale);
      ctx.lineTo(61 * scale, -122 * scale);
      ctx.stroke();
    }

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(18 * scale, -65 * scale, 3.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(-24 * scale, -52 * scale, 6 * scale, 3 * scale);

    if (typeof helpers.drawChaserAvatar === "function") {
      helpers.drawChaserAvatar(ctx, 0, -94 * scale, 58 * scale, entry, phase);
    }

    if (cast.type) {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -137 * scale, 12 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = `${14 * scale}px system-ui`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(castIcons[cast.type] || "⚡", 0, -137 * scale);
    }
    ctx.restore();
  }

  function stopJeffreyCutscene() {
    if (cutsceneFrame) cancelAnimationFrame(cutsceneFrame);
    if (miniCutsceneFrame) cancelAnimationFrame(miniCutsceneFrame);
    cutsceneFrame = null;
    miniCutsceneFrame = null;
    const wrap = document.getElementById("hawkingCutsceneWrap");
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    if (wrap) {
      wrap.classList.add("hidden");
      wrap.onclick = null;
    }
    if (miniWrap) miniWrap.classList.add("hidden");
  }

  function drawJeffreyCutsceneFrame(ctx, canvas, elapsed, entry) {
    const { width, height } = canvas;
    const phase = elapsed < 2.2 ? 0 : elapsed < 4.2 ? 1 : 2;
    const colors = ["#7c3aed", "#facc15", "#06b6d4", "#e11d48"];
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, width, height);
    colors.forEach((color, index) => {
      ctx.globalAlpha = 0.22 + Math.abs(Math.sin(elapsed * 5 + index)) * 0.36;
      ctx.fillStyle = color;
      ctx.fillRect((index % 2) * width / 2, Math.floor(index / 2) * height / 2, width / 2, height / 2);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#facc15";
    ctx.font = `900 ${Math.max(12, width * 0.045)}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      phase === 0 ? "SYNDICATE CALL-IN COMPLETE" : phase === 1 ? "5-LANE LOCKDOWN ENGAGED" : "CAUGHT BY THE MASTERMIND!",
      width / 2,
      height / 2
    );
    ctx.fillStyle = "#f8fafc";
    ctx.font = `700 ${Math.max(7, width * 0.023)}px system-ui`;
    ctx.fillText(entry.name, width / 2, height / 2 + height * 0.13);
  }

  function startJeffreyMiniLoop(entry, helpers) {
    const miniWrap = document.getElementById("hawkingMiniCutsceneWrap");
    const miniCanvas = document.getElementById("hawkingMiniCutsceneCanvas");
    if (!miniWrap || !miniCanvas) return;
    miniCanvas.width = 280;
    miniCanvas.height = 150;
    miniWrap.style.borderColor = "#facc15";
    miniWrap.style.boxShadow = "0 10px 24px rgba(250,204,21,0.28)";
    miniWrap.classList.remove("hidden");
    const ctx = miniCanvas.getContext("2d");
    const startedAt = performance.now();
    const drawMiniFrame = (now) => {
      if (!helpers.isGameOver()) {
        miniWrap.classList.add("hidden");
        miniCutsceneFrame = null;
        return;
      }
      const elapsed = ((now - startedAt) / 1000) % 6;
      drawJeffreyCutsceneFrame(ctx, miniCanvas, elapsed, entry);
      miniCutsceneFrame = requestAnimationFrame(drawMiniFrame);
    };
    miniCutsceneFrame = requestAnimationFrame(drawMiniFrame);
  }

  function startJeffreyCutscene(entry, helpers) {
    stopJeffreyCutscene();
    const wrap = document.getElementById("hawkingCutsceneWrap");
    const canvas = document.getElementById("hawkingCutsceneCanvas");
    const overScreen = document.getElementById("gameOverScreen");
    if (!wrap || !canvas) {
      if (overScreen) overScreen.classList.remove("hidden");
      startJeffreyMiniLoop(entry, helpers);
      return;
    }
    canvas.width = 560;
    canvas.height = 300;
    const ctx = canvas.getContext("2d");
    const startedAt = performance.now();
    const finish = () => {
      if (cutsceneFrame) cancelAnimationFrame(cutsceneFrame);
      cutsceneFrame = null;
      wrap.classList.add("hidden");
      wrap.onclick = null;
      if (helpers.isGameOver()) {
        if (overScreen) overScreen.classList.remove("hidden");
        startJeffreyMiniLoop(entry, helpers);
      }
    };
    wrap.classList.remove("hidden");
    if (overScreen) overScreen.classList.add("hidden");
    wrap.onclick = finish;

    const drawFrame = (now) => {
      if (!helpers.isGameOver()) {
        wrap.classList.add("hidden");
        wrap.onclick = null;
        cutsceneFrame = null;
        return;
      }
      const elapsed = (now - startedAt) / 1000;
      if (elapsed >= 6) {
        finish();
        return;
      }
      drawJeffreyCutsceneFrame(ctx, canvas, elapsed, entry);
      cutsceneFrame = requestAnimationFrame(drawFrame);
    };
    cutsceneFrame = requestAnimationFrame(drawFrame);
  }

  const abilities = [
    {
      id: "jeffrey_call_in_ping",
      name: "Call-In Ping",
      badgeLabel: "PING",
      icon: "📱",
      badgeColor: "#facc15",
      cooldownMin: 11,
      cooldownMax: 15,
      announce: "Jeffrey is calling in a crossover attack!",
      voiceLine: "Making a few quick phone calls.",
      onStart: (ctx) => ctx.startAbilityCast("jeffrey_phone", 1.5, ctx.playerLane, () => {
        ctx.summonRandomCameoAttack(ctx.playerLane);
      })
    },
    {
      id: "jeffrey_redacted_file",
      name: "Redacted File",
      badgeLabel: "REDACTED",
      icon: "📄",
      badgeColor: "#e11d48",
      cooldownMin: 11,
      cooldownMax: 15,
      announce: "A classified dossier is flying your way!",
      voiceLine: "That file is strictly redacted.",
      onStart: (ctx) => ctx.startAbilityCast("jeffrey_redacted", 1.4, ctx.playerLane, () => {
        ctx.spawnRedactedBar(ctx.playerLane, 1.2);
      })
    },
    {
      id: "jeffrey_island_lane",
      name: "Island Lane",
      badgeLabel: "ISLAND",
      icon: "🏝️",
      badgeColor: "#14b8a6",
      cooldownMin: 13,
      cooldownMax: 17,
      canUse: () => laneCount === 5,
      announce: "Jeffrey is turning an outer lane into an island!",
      voiceLine: "The highway is about to get tropical.",
      onStart: (ctx) => {
        const outerLanes = [0, laneCount - 1].filter((lane) => lane !== ctx.playerLane);
        const targetLane = outerLanes[Math.floor(Math.random() * outerLanes.length)];
        ctx.startAbilityCast("jeffrey_island", 1.6, targetLane, () => {
          ctx.spawnIslandLane(targetLane, 4.5);
        });
      }
    },
    {
      id: "jeffrey_private_jet",
      name: "Private Jet Flyover",
      badgeLabel: "JET STREAM",
      icon: "✈️",
      badgeColor: "#e2e8f0",
      cooldownMin: 12,
      cooldownMax: 16,
      announce: "A private jet is blasting a crosswind!",
      voiceLine: "Clear the runway.",
      onStart: (ctx) => {
        const direction = Math.random() < 0.5 ? -1 : 1;
        ctx.startAbilityCast("jeffrey_jet", 1.4, ctx.playerLane, () => {
          ctx.triggerJetCrosswind(direction);
        });
      }
    },
    {
      id: "jeffrey_police_lunge",
      name: "Near-Miss Police Lunge",
      badgeLabel: "AMBUSH",
      icon: "🚔",
      badgeColor: "#38bdf8",
      cooldownMin: 11,
      cooldownMax: 15,
      announce: "Police are charging in for a near miss!",
      voiceLine: "You won't get away this time.",
      onStart: (ctx) => ctx.startAbilityCast("jeffrey_lunge", 1.4, ctx.playerLane, () => {
        ctx.spawnNearMissPoliceLunge(ctx.playerLane);
      })
    }
  ];

  const escapeScenarios = [
    {
      prompt: "Override the Syndicate phone lock:",
      options: ["Enter 5-LANE code!", "Hang up", "Ignore it"],
      correctIdx: 0
    },
    {
      prompt: "All 4 officers are dialing in!",
      options: ["Cut the signal!", "Answer politely", "Run slower"],
      correctIdx: 0
    },
    {
      prompt: "Which lane turns into an island?",
      options: ["Outer edge (5-lane only)", "Center lane", "Sky lane"],
      correctIdx: 0
    }
  ];

  window.OFFICERS.push({
    name: "Jeffrey",
    src: "IMGs/jeffrey-epstein-9kj.webp",
    type: "image",
    outfit: { shirt: "#1e293b", pants: "#020617", belt: "#facc15" },
    caughtMessage: (dist) => `The Syndicate Mastermind caught you at ${dist}m!`,
    jokeBanner: {
      text: "THE SYNDICATE HAS EYES EVERYWHERE",
      background: "rgba(250,204,21,0.16)",
      border: "1px solid #facc15",
      color: "#fef3c7"
    },
    voice: {
      pitch: 0.85,
      rate: 0.92,
      lines: {
        slowdown: "Making a few quick phone calls.",
        wallhit: "That file is strictly redacted.",
        caught: "The whole roster sends its regards.",
        rescue: "Let's see how you handle five lanes.",
        escaped: "Impressive. Next time I'm calling everyone."
      }
    },
    abilities,
    ultimate: {
      id: "jeffrey_syndicate_lockdown",
      name: "SYNDICATE LOCKDOWN",
      icon: "🔒",
      chargeTime: 90,
      duration: 20,
      announce: "SYNDICATE LOCKDOWN! The crossover roster is on the way.",
      voiceLine: "Syndicate lockdown. Roll call, everyone."
    },
    trueUltimate: {
      id: "jeffrey_all_star_summon",
      name: "ALL-STAR SUMMON: HIGHWAY TAKEOVER",
      icon: "👑",
      chargeTime: 120,
      duration: 22,
      announce: "ALL-STAR SUMMON: HIGHWAY TAKEOVER!",
      voiceLine: "Everyone, take the highway."
    },
    escapeChallenge: () => ({
      tag: "Syndicate Override! 1/3",
      prompt: escapeScenarios[0].prompt,
      options: escapeScenarios[0].options,
      correctIdx: escapeScenarios[0].correctIdx,
      sequence: escapeScenarios,
      winMsg: "Signal jammed! Escaped!"
    }),
    renderChaser: renderJeffreyChaser,
    cutsceneVariants: [{ id: "syndicate-lockdown", label: "Syndicate Lockdown" }],
    startCutscene: startJeffreyCutscene,
    stopCutscene: stopJeffreyCutscene
  });
})();
