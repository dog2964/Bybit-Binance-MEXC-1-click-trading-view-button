(function initFuturesTradingViewButton() {
  const BUTTON_ID = "futures-tv-floating-button";
  const POSITION_KEY = "futuresTvButtonPosition";
  const DEFAULT_POSITION = { left: 24, top: 140 };
  const DRAG_THRESHOLD = 5;
  const EXCHANGES = [
    {
      name: "Bybit",
      tradingViewPrefix: "BYBIT",
      hostPattern: /(^|\.)bybit\.com$/i,
      pathPattern: /^\/trade\/usdt\/([A-Z0-9]+USDT)\/?$/i
    },
    {
      name: "Binance",
      tradingViewPrefix: "BINANCE",
      hostPattern: /(^|\.)binance\.com$/i,
      pathPattern: /^\/(?:[a-z]{2}\/)?futures\/([A-Z0-9]+USDT)\/?$/i
    },
    {
      name: "MEXC",
      tradingViewPrefix: "MEXC",
      hostPattern: /(^|\.)mexc\.com$/i,
      pathPattern: /^\/futures\/([A-Z0-9]+_USDT)\/?$/i
    }
  ];

  if (document.getElementById(BUTTON_ID)) {
    return;
  }

  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.type = "button";
  button.textContent = "TV";
  button.title = "Open current futures USDT pair on TradingView";
  button.setAttribute("aria-label", "Open current futures pair on TradingView");
  document.documentElement.appendChild(button);

  let pointerStart = null;
  let didDrag = false;
  let feedbackTimer = null;

  restorePosition();
  syncVisibility();

  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }

    const rect = button.getBoundingClientRect();
    pointerStart = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top
    };
    didDrag = false;
    button.setPointerCapture(event.pointerId);
  });

  button.addEventListener("pointermove", (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.pointerId) {
      return;
    }

    const distance = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);

    if (distance < DRAG_THRESHOLD && !didDrag) {
      return;
    }

    didDrag = true;
    button.classList.add("is-dragging");
    moveButton(event.clientX - pointerStart.offsetX, event.clientY - pointerStart.offsetY);
  });

  button.addEventListener("pointerup", async (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.pointerId) {
      return;
    }

    button.releasePointerCapture(event.pointerId);
    button.classList.remove("is-dragging");
    pointerStart = null;

    if (didDrag) {
      await savePosition();
      return;
    }

    openCurrentPair();
  });

  button.addEventListener("pointercancel", () => {
    pointerStart = null;
    didDrag = false;
    button.classList.remove("is-dragging");
  });

  window.addEventListener("resize", keepButtonInViewport);

  setInterval(syncVisibility, 1000);

  async function restorePosition() {
    const stored = await chrome.storage.local.get(POSITION_KEY);
    const position = stored[POSITION_KEY] || DEFAULT_POSITION;
    moveButton(position.left, position.top);
  }

  async function savePosition() {
    const rect = button.getBoundingClientRect();
    await chrome.storage.local.set({
      [POSITION_KEY]: {
        left: Math.round(rect.left),
        top: Math.round(rect.top)
      }
    });
  }

  function moveButton(left, top) {
    const maxLeft = Math.max(0, window.innerWidth - button.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - button.offsetHeight);
    button.style.left = `${clamp(left, 0, maxLeft)}px`;
    button.style.top = `${clamp(top, 0, maxTop)}px`;
  }

  function keepButtonInViewport() {
    const rect = button.getBoundingClientRect();
    moveButton(rect.left, rect.top);
    savePosition();
  }

  async function openCurrentPair() {
    try {
      const market = getMarketFromUrl(window.location.href);
      const symbol = `${market.tradingViewPrefix}:${market.pair}.P`;
      await chrome.runtime.sendMessage({ type: "OPEN_TRADINGVIEW_SYMBOL", symbol });
      showFeedback("is-success", "OK");
    } catch (error) {
      console.error(error);
      showFeedback("is-error", "!");
    }
  }

  function showFeedback(className, label) {
    clearTimeout(feedbackTimer);
    button.classList.remove("is-error", "is-success");
    button.classList.add(className);
    button.textContent = label;

    feedbackTimer = setTimeout(() => {
      button.classList.remove("is-error", "is-success");
      button.textContent = "TV";
    }, 900);
  }

  function syncVisibility() {
    button.hidden = !isSupportedFuturesUrl(window.location.href);
  }

  function getMarketFromUrl(url) {
    const parsedUrl = new URL(url);
    const exchange = EXCHANGES.find((candidate) => candidate.hostPattern.test(parsedUrl.hostname));
    const match = exchange?.pathPattern.exec(parsedUrl.pathname);

    if (!exchange || !match) {
      throw new Error(`Could not find a supported futures USDT pair in URL: ${url}`);
    }

    return {
      exchangeName: exchange.name,
      tradingViewPrefix: exchange.tradingViewPrefix,
      pair: match[1].toUpperCase().replace(/_/g, "")
    };
  }

  function isSupportedFuturesUrl(url) {
    try {
      getMarketFromUrl(url);
      return true;
    } catch {
      return false;
    }
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }
})();
