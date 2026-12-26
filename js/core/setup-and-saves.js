"use strict";

/*********************************************************************
 * 4. DOM REFERENCES & STORAGE
 *********************************************************************/
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudOverlay = document.getElementById("hudOverlay");
const hudScore = document.getElementById("hudScore");
const hudSpeed = document.getElementById("hudSpeed");
const hudCoins = document.getElementById("hudCoins");
const hudChaserName = document.getElementById("hudChaserName");
const powerupBadges = document.getElementById("powerupBadges");
const chaserToast = document.getElementById("chaserToast");

const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");
const miniEventScreen = document.getElementById("miniEventScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const settingsModal = document.getElementById("settingsModal");

const UNC_RUN_HIGH_SCORE_KEY = "unc_run_high_score_v1";
const UNC_RUN_COINS_BANK_KEY = "unc_run_coins_json_v1";
const LEGACY_HIGHWAY_DASH_HIGH_SCORE_KEY = "highway_dash_high_score_v1";
const LEGACY_HIGHWAY_DASH_COINS_BANK_KEY = "highway_dash_coins_json_v1";
let highScore = 0;
let coinBank = { totalCoins: 0, lastRunCoins: 0, runsPlayed: 0, updatedAt: new Date().toISOString() };

function readStorageValueWithMigration(key, legacyKey) {
  const savedValue = localStorage.getItem(key);
  if (savedValue !== null) return savedValue;
  const legacyValue = localStorage.getItem(legacyKey);
  if (legacyValue !== null) localStorage.setItem(key, legacyValue);
  return legacyValue;
}

try {
  highScore = Number(readStorageValueWithMigration(UNC_RUN_HIGH_SCORE_KEY, LEGACY_HIGHWAY_DASH_HIGH_SCORE_KEY) || 0) || 0;
  const savedBank = readStorageValueWithMigration(UNC_RUN_COINS_BANK_KEY, LEGACY_HIGHWAY_DASH_COINS_BANK_KEY);
  if (savedBank) coinBank = { ...coinBank, ...JSON.parse(savedBank) };
} catch (e) {
  highScore = 0;
}
document.getElementById("startHighScore").textContent = highScore.toLocaleString();

function saveCoinBank(runCoins) {
  coinBank.totalCoins = (Number(coinBank.totalCoins) || 0) + (Number(runCoins) || 0);
  coinBank.lastRunCoins = Number(runCoins) || 0;
  coinBank.runsPlayed = (Number(coinBank.runsPlayed) || 0) + 1;
  coinBank.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(UNC_RUN_COINS_BANK_KEY, JSON.stringify(coinBank, null, 2));
  } catch (e) {}
  const shopCoinsEl = document.getElementById("shopTotalCoins");
  if (shopCoinsEl) shopCoinsEl.textContent = coinBank.totalCoins.toLocaleString();
}

function exportCoinBankJSON() {
  try {
    const blob = new Blob([JSON.stringify(coinBank, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "unc_run_coins.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Exported unc_run_coins.json!");
  } catch (e) {
    showToast("Could not export JSON.");
  }
}

let toastTimer = null;
function showToast(msg) {
  chaserToast.textContent = msg;
  chaserToast.classList.remove("hidden");
  chaserToast.style.opacity = "1";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    chaserToast.style.opacity = "0";
    setTimeout(() => chaserToast.classList.add("hidden"), 260);
  }, 1600);
}
