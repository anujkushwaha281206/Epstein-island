"use strict";

function safeResolveUrl(src) {
  if (!src) return "";
  try { return new URL(encodeURI(src), window.location.href).href; }
  catch (e) { return src; }
}

function preloadChaserEntry(entry) {
  if (!entry || entry.type === "default" || !entry.src) {
    if (entry) entry.status = "ready";
    return;
  }
  const candidates = [entry.src];
  if (/\.png$/i.test(entry.src)) candidates.push(entry.src.replace(/\.png$/i, ".jpg"));
  else if (/\.jpe?g$/i.test(entry.src)) candidates.push(entry.src.replace(/\.jpe?g$/i, ".png"));

  let attempt = 0;
  const tryLoad = () => {
    const srcToTry = candidates[attempt];
    try {
      const img = new Image();
      img.onload = () => {
        entry.src = srcToTry;
        entry.img = img;
        entry.status = "ready";
        updateAllChaserPreviews();
        renderRosterList();
        updateDebugDiagnostics();
      };
      img.onerror = () => {
        attempt++;
        if (attempt < candidates.length) {
          tryLoad();
        } else {
          entry.img = null;
          entry.status = "fallback";
          updateAllChaserPreviews();
          renderRosterList();
          updateDebugDiagnostics();
        }
      };
      img.src = encodeURI(srcToTry);
    } catch (err) {
      entry.img = null;
      entry.status = "fallback";
      updateDebugDiagnostics();
    }
  };
  tryLoad();
}
