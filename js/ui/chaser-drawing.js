"use strict";

/*********************************************************************
 * 5. CHASER AVATAR RENDERER
 *********************************************************************/
function drawChaserAvatar(targetCtx, cx, cy, size, entry, runPhase) {
  if (!targetCtx) return;
  targetCtx.save();
  targetCtx.translate(cx, cy);

  const avatarImage = entry && (entry.userPhoto || (
    entry.type !== "default" && entry.status === "ready" ? entry.img : null
  ));
  if (avatarImage) {
    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
    targetCtx.closePath();
    targetCtx.clip();

    const iw = avatarImage.width || 1;
    const ih = avatarImage.height || 1;
    const cropSize = Math.min(iw, ih);
    const sx = (iw - cropSize) * 0.5;
    const sy = Math.max(0, (ih - cropSize) * 0.15);
    targetCtx.drawImage(avatarImage, sx, sy, cropSize, cropSize, -size * 0.44, -size * 0.44, size * 0.88, size * 0.88);
    targetCtx.restore();
    targetCtx.restore();
    return;
  }

  const outfit = (entry && entry.outfit) || { shirt: "#1e3a8a", pants: "#0f172a", belt: "#facc15" };
  const bob = Math.sin((runPhase || 0) * 2) * (size * 0.02);
  targetCtx.translate(0, bob);

  targetCtx.fillStyle = outfit.shirt;
  targetCtx.beginPath();
  targetCtx.ellipse(0, size * 0.42, size * 0.36, size * 0.22, 0, Math.PI, 0);
  targetCtx.fill();

  targetCtx.fillStyle = "#f6c69d";
  targetCtx.beginPath();
  targetCtx.arc(0, size * 0.06, size * 0.28, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.fillStyle = "#3f2e21";
  targetCtx.beginPath();
  targetCtx.ellipse(-size * 0.07, size * 0.16, size * 0.09, size * 0.04, -0.2, 0, Math.PI * 2);
  targetCtx.ellipse(size * 0.07, size * 0.16, size * 0.09, size * 0.04, 0.2, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.fillStyle = "#0f172a";
  targetCtx.beginPath();
  targetCtx.arc(-size * 0.09, size * 0.04, size * 0.036, 0, Math.PI * 2);
  targetCtx.arc(size * 0.09, size * 0.04, size * 0.036, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.strokeStyle = "#3f2e21";
  targetCtx.lineWidth = Math.max(2, size * 0.04);
  targetCtx.beginPath();
  targetCtx.moveTo(-size * 0.17, -size * 0.04);
  targetCtx.lineTo(-size * 0.03, -size * 0.01);
  targetCtx.moveTo(size * 0.17, -size * 0.04);
  targetCtx.lineTo(size * 0.03, -size * 0.01);
  targetCtx.stroke();

  targetCtx.fillStyle = "#172554";
  targetCtx.beginPath();
  targetCtx.ellipse(0, -size * 0.18, size * 0.34, size * 0.16, 0, Math.PI, 0);
  targetCtx.fill();
  targetCtx.fillStyle = "#0f172a";
  targetCtx.fillRect(-size * 0.28, -size * 0.2, size * 0.56, size * 0.07);

  targetCtx.fillStyle = "#facc15";
  targetCtx.beginPath();
  targetCtx.arc(0, -size * 0.24, size * 0.06, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.restore();
}

function updateAllChaserPreviews() {
  const active = getActiveChaser();
  hudChaserName.textContent = active.name;
  document.getElementById("startChaserLabel").textContent = active.name;
  document.getElementById("eventChaserName").textContent = active.name;

  [
    { id: "previewCanvasStart", size: 62 },
    { id: "previewCanvasEvent", size: 80 },
    { id: "previewCanvasOver", size: 80 }
  ].forEach(({ id, size }) => {
    const el = document.getElementById(id);
    if (!el) return;
    const pCtx = el.getContext("2d");
    pCtx.clearRect(0, 0, size, size);
    drawChaserAvatar(pCtx, size / 2, size / 2 + 2, size * 0.88, active, 0);
  });
  updateCylindricalCarousel();
  renderStartChaserOptions();
  refreshPhotoCustomizerPreview();
}

function renderRosterList() {
  const list = document.getElementById("rosterList");
  if (!list) return;
  list.innerHTML = "";

  chaserRegistry.forEach((entry, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "roster-item" + (idx === activeChaserIndex ? " selected" : "");

    let badgeClass = "chip-default";
    let badgeText = "Default Police";
    if (entry.type !== "default") {
      if (entry.status === "ready" && entry.sourceLabel === "Uploaded") {
        badgeClass = "chip-upload";
        badgeText = "Uploaded";
      } else if (entry.status === "ready") {
        badgeClass = "chip-ready";
        badgeText = "Loaded IMGs/";
      } else if (entry.status === "fallback") {
        badgeClass = "chip-fallback";
        badgeText = "Fallback Police";
      } else {
        badgeClass = "chip-fallback";
        badgeText = "Loading...";
      }
    }

    btn.innerHTML = `
      <canvas width="40" height="40" style="width:40px;height:40px;border-radius:10px;background:#334155;flex-shrink:0;"></canvas>
      <div class="roster-meta">
        <div class="roster-name">${entry.name}</div>
        <div class="roster-src">${entry.src || "Canvas-drawn officer"}</div>
      </div>
      <span class="status-chip ${badgeClass}">${badgeText}</span>
    `;

    const mini = btn.querySelector("canvas");
    drawChaserAvatar(mini.getContext("2d"), 20, 22, 34, entry, 0);

    btn.addEventListener("click", () => {
      setActiveChaserIndex(idx);
      SoundFX.swap();
      syncOutfitInputs();
      updateAllChaserPreviews();
      renderRosterList();
      updateDebugDiagnostics();
    });

    list.appendChild(btn);
  });
}
