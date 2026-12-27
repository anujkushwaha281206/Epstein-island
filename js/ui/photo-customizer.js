"use strict";

const RUNNER_PHOTO_STORAGE_KEY = "unc_run_runner_photo_v1";
const CHASER_PHOTO_STORAGE_PREFIX = "unc_run_chaser_photo_v1_";
const MAX_PHOTO_FILE_SIZE = 12 * 1024 * 1024;
const MAX_PHOTO_DIMENSION = 512;

function setPhotoCustomizerStatus(message) {
  const status = document.getElementById("photoCustomizerStatus");
  if (status) status.textContent = message;
}

function getChaserPhotoStorageKey(entry) {
  return `${CHASER_PHOTO_STORAGE_PREFIX}${encodeURIComponent(entry.name)}`;
}

function refreshPhotoCustomizerPreview() {
  const active = getActiveChaser();
  const chaserName = document.getElementById("photoChaserName");
  const chaserCanvas = document.getElementById("photoChaserPreview");
  const runnerPreview = document.getElementById("runnerPhotoPreview");
  if (chaserName && active) chaserName.textContent = active.name;
  if (chaserCanvas && active) {
    const previewCtx = chaserCanvas.getContext("2d");
    previewCtx.clearRect(0, 0, chaserCanvas.width, chaserCanvas.height);
    drawChaserAvatar(previewCtx, chaserCanvas.width / 2, chaserCanvas.height / 2, 70, active, 0);
  }
  if (runnerPreview) {
    runnerPreview.textContent = runnerPhoto ? "" : "🏃";
    let image = runnerPreview.querySelector("img");
    if (runnerPhoto) {
      if (!image) {
        image = document.createElement("img");
        image.alt = "Runner photo preview";
        runnerPreview.appendChild(image);
      }
      image.src = runnerPhoto.src;
    } else if (image) {
      image.remove();
    }
  }
}

function decodePhotoData(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The selected photo could not be opened."));
    image.src = dataUrl;
  });
}

function compressPhotoFile(file) {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("Choose an image file."));
  }
  if (file.size > MAX_PHOTO_FILE_SIZE) {
    return Promise.reject(new Error("Choose an image smaller than 12 MB."));
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const scale = Math.min(1, MAX_PHOTO_DIMENSION / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Photo editing is unavailable in this browser."));
          return;
        }
        context.fillStyle = "#0f172a";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      } catch (error) {
        reject(new Error("The selected photo could not be processed."));
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The selected photo could not be opened."));
    };
    image.src = objectUrl;
  });
}

async function applySavedPhotoOverrides() {
  try {
    const runnerData = localStorage.getItem(RUNNER_PHOTO_STORAGE_KEY);
    if (runnerData) {
      try {
        runnerPhoto = await decodePhotoData(runnerData);
      } catch (error) {
        setPhotoCustomizerStatus(error.message);
      }
    }

    for (const entry of chaserRegistry) {
      const chaserData = localStorage.getItem(getChaserPhotoStorageKey(entry));
      if (!chaserData) continue;
      try {
        entry.userPhoto = await decodePhotoData(chaserData);
      } catch (error) {
        setPhotoCustomizerStatus(`${entry.name}: ${error.message}`);
      }
    }
  } catch (error) {
    setPhotoCustomizerStatus("Saved photos could not be read from this browser.");
  }
  refreshPhotoCustomizerPreview();
  updateAllChaserPreviews();
}

async function saveChaserPhoto(file) {
  const selectedChaser = getActiveChaser();
  setPhotoCustomizerStatus("Preparing chaser photo...");
  try {
    const dataUrl = await compressPhotoFile(file);
    const image = await decodePhotoData(dataUrl);
    localStorage.setItem(getChaserPhotoStorageKey(selectedChaser), dataUrl);
    selectedChaser.userPhoto = image;
    updateAllChaserPreviews();
    renderRosterList();
    setPhotoCustomizerStatus(`${selectedChaser.name}'s photo saved on this device.`);
  } catch (error) {
    setPhotoCustomizerStatus(error.message || "The chaser photo could not be saved.");
  }
}

async function saveRunnerPhoto(file) {
  setPhotoCustomizerStatus("Preparing runner photo...");
  try {
    const dataUrl = await compressPhotoFile(file);
    const image = await decodePhotoData(dataUrl);
    localStorage.setItem(RUNNER_PHOTO_STORAGE_KEY, dataUrl);
    runnerPhoto = image;
    refreshPhotoCustomizerPreview();
    setPhotoCustomizerStatus("Runner photo saved on this device.");
  } catch (error) {
    setPhotoCustomizerStatus(error.message || "The runner photo could not be saved.");
  }
}

function resetChaserPhoto() {
  const active = getActiveChaser();
  try {
    localStorage.removeItem(getChaserPhotoStorageKey(active));
    active.userPhoto = null;
    updateAllChaserPreviews();
    renderRosterList();
    setPhotoCustomizerStatus(`${active.name}'s default photo restored.`);
  } catch (error) {
    setPhotoCustomizerStatus("The chaser photo could not be reset in this browser.");
  }
}

function resetRunnerPhoto() {
  try {
    localStorage.removeItem(RUNNER_PHOTO_STORAGE_KEY);
    runnerPhoto = null;
    refreshPhotoCustomizerPreview();
    setPhotoCustomizerStatus("The default runner appearance was restored.");
  } catch (error) {
    setPhotoCustomizerStatus("The runner photo could not be reset in this browser.");
  }
}

function initializePhotoCustomizer() {
  const modal = document.getElementById("photoCustomizer");
  const chaserInput = document.getElementById("chaserPhotoInput");
  const runnerInput = document.getElementById("runnerPhotoInput");
  document.getElementById("openPhotoCustomizer").addEventListener("click", () => {
    refreshPhotoCustomizerPreview();
    setPhotoCustomizerStatus("");
    modal.classList.remove("hidden");
    document.getElementById("closePhotoCustomizer").focus();
  });
  document.getElementById("closePhotoCustomizer").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.classList.add("hidden");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) modal.classList.add("hidden");
  });
  chaserInput.addEventListener("change", () => {
    const file = chaserInput.files && chaserInput.files[0];
    if (file) saveChaserPhoto(file);
    chaserInput.value = "";
  });
  runnerInput.addEventListener("change", () => {
    const file = runnerInput.files && runnerInput.files[0];
    if (file) saveRunnerPhoto(file);
    runnerInput.value = "";
  });
  document.getElementById("resetChaserPhoto").addEventListener("click", resetChaserPhoto);
  document.getElementById("resetRunnerPhoto").addEventListener("click", resetRunnerPhoto);
  applySavedPhotoOverrides();
}
