// IG Reels Control — content script
// Applies playback speed + horizontal mirror to Instagram Reels videos,
// and keeps them applied against Instagram's SPA DOM churn and playbackRate resets.

(() => {
  "use strict";

  const DEFAULTS = { speed: 1, mirror: false };
  let settings = { ...DEFAULTS };

  // Videos we've already attached guard listeners to.
  const bound = new WeakSet();

  // Act on single-content viewers: the Reels feed (/reels), reel permalinks
  // (/reel/<id>), and post permalinks (/p/<id>) — Reels are often opened as
  // /p/ posts. The home feed and profile grids are intentionally excluded.
  function inReelsScope() {
    const p = location.pathname;
    return p.includes("/reels") || p.includes("/reel/") || p.includes("/p/");
  }

  function applyToVideo(v) {
    const active = inReelsScope();

    // Speed: force our target only while in scope; restore normal otherwise.
    const targetSpeed = active ? settings.speed : 1;
    if (v.playbackRate !== targetSpeed) {
      try {
        v.playbackRate = targetSpeed;
      } catch (_) {
        /* some transient states reject the assignment; ignore */
      }
    }

    // Mirror: inline !important so it overrides IG's own styles.
    const targetTransform = active && settings.mirror ? "scaleX(-1)" : "";
    if (v.style.transform !== targetTransform) {
      v.style.setProperty("transform", targetTransform, "important");
    }

    bindGuards(v);
  }

  // Re-apply settings whenever IG (or the browser) changes the video state,
  // e.g. resets playbackRate on a new clip.
  function bindGuards(v) {
    if (bound.has(v)) return;
    bound.add(v);
    const reapply = () => applyToVideo(v);
    v.addEventListener("ratechange", reapply);
    v.addEventListener("play", reapply);
    v.addEventListener("loadeddata", reapply);
  }

  function applyAll() {
    document.querySelectorAll("video").forEach(applyToVideo);
  }

  // Debounced MutationObserver: IG constantly builds/destroys <video> nodes.
  let scheduled = false;
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      applyAll();
    });
  }

  const observer = new MutationObserver(scheduleApply);

  function startObserver() {
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
      applyAll();
    } else {
      // body not ready yet at document_idle in rare cases
      requestAnimationFrame(startObserver);
    }
  }

  // Detect SPA URL changes so leaving Reels removes the mirror.
  function hookHistory() {
    const fire = () => scheduleApply();
    for (const method of ["pushState", "replaceState"]) {
      const original = history[method];
      history[method] = function (...args) {
        const ret = original.apply(this, args);
        fire();
        return ret;
      };
    }
    window.addEventListener("popstate", fire);
  }

  // Load saved settings, then start.
  chrome.storage.local.get(DEFAULTS, (stored) => {
    settings = { ...DEFAULTS, ...stored };
    startObserver();
  });

  hookHistory();

  // Live updates pushed from the popup.
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "IG_REELS_CONTROL_UPDATE") {
      settings = { ...settings, ...msg.settings };
      applyAll();
    }
  });
})();
