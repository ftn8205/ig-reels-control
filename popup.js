// IG Reels Control — popup UI logic

const DEFAULTS = { speed: 1, mirror: false };

const speedInput = document.getElementById("speed");
const speedValue = document.getElementById("speedValue");
const mirrorInput = document.getElementById("mirror");
const resetBtn = document.getElementById("reset");
const presetBtns = document.querySelectorAll(".preset");

let settings = { ...DEFAULTS };

function renderSpeed() {
  speedValue.textContent = `${settings.speed}x`;
  speedInput.value = String(settings.speed);
  presetBtns.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.speed) === settings.speed);
  });
}

function render() {
  renderSpeed();
  mirrorInput.checked = settings.mirror;
}

// Persist and push the current settings into the active tab.
function save() {
  chrome.storage.local.set(settings);
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.id) return;
    chrome.tabs.sendMessage(
      tab.id,
      { type: "IG_REELS_CONTROL_UPDATE", settings },
      // Swallow "no receiver" errors when the tab isn't instagram.com.
      () => void chrome.runtime.lastError
    );
  });
}

speedInput.addEventListener("input", () => {
  // Round to 2 decimals to avoid float artifacts like 0.65000000001x.
  settings.speed = Math.round(Number(speedInput.value) * 100) / 100;
  renderSpeed();
  save();
});

mirrorInput.addEventListener("change", () => {
  settings.mirror = mirrorInput.checked;
  save();
});

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.speed = Number(btn.dataset.speed);
    renderSpeed();
    save();
  });
});

resetBtn.addEventListener("click", () => {
  settings = { ...DEFAULTS };
  render();
  save();
});

// Load saved settings on open.
chrome.storage.local.get(DEFAULTS, (stored) => {
  settings = { ...DEFAULTS, ...stored };
  render();
});
