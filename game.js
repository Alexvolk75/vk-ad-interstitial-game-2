/* global VKMini */
(() => {
  const ui = {
    adStatus: document.getElementById("adStatus"),
    btnAdInterstitial: document.getElementById("btnAdInterstitial"),
  };

  function getAds() {
    return window.__vkAds || null;
  }

  function setAdStatusUi(text, kind) {
    if (!ui.adStatus) return;
    ui.adStatus.textContent = text;
    ui.adStatus.className = "adStatus adStatus--" + (kind || "wait");
  }

  async function runAdAction(fn, label) {
    const ads = getAds();
    if (!ads || typeof fn !== "function") {
      setAdStatusUi("Реклама: bridge не готов", "fail");
      return;
    }
    if (ui.btnAdInterstitial) ui.btnAdInterstitial.disabled = true;
    setAdStatusUi(label + "…", "wait");
    try {
      await fn.call(ads);
      setAdStatusUi(label + ": OK", "ok");
    } catch (e) {
      const pe = window.__vkAdLog && window.__vkAdLog[0];
      setAdStatusUi(label + ": " + (pe?.detail || e?.message || "ошибка"), "fail");
    } finally {
      if (ui.btnAdInterstitial) ui.btnAdInterstitial.disabled = false;
      if (typeof ads.autoBanner === "function") ads.autoBanner();
    }
  }

  function setupAdButtons() {
    ui.btnAdInterstitial?.addEventListener("click", () => {
      void runAdAction(getAds()?.showInterstitial, "Межстраничная");
    });
  }

  function waitVkAdsReady() {
    if (!document.body.classList.contains("vk-ads-pending")) return Promise.resolve();
    return new Promise((resolve) => {
      window.addEventListener("vk-ads-done", () => resolve(), { once: true });
    });
  }

  async function boot() {
    setupAdButtons();
    await waitVkAdsReady();
  }

  boot();
})();
