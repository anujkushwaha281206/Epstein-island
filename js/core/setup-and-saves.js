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

const HIGH_SCORE_KEY = "highway_dash_high_score_v1";
const COINS_BANK_KEY = "highway_dash_coins_json_v1";
let highScore = 0;
let coinBank = { totalCoins: 0, lastRunCoins: 0, runsPlayed: 0, updatedAt: new Date().toISOString() };
try {
  highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
  const savedBank = localStorage.getItem(COINS_BANK_KEY);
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
    localStorage.setItem(COINS_BANK_KEY, JSON.stringify(coinBank, null, 2));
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
    a.download = "highway_dash_coins.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Exported highway_dash_coins.json!");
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
