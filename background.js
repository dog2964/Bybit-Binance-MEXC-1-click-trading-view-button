const TRADINGVIEW_CHART_URL = "https://www.tradingview.com/chart/";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "OPEN_TRADINGVIEW_SYMBOL") {
    return false;
  }

  openTradingViewSymbol(message.symbol)
    .then(() => sendResponse({ ok: true }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));

  return true;
});

async function openTradingViewSymbol(symbol) {
  const normalizedSymbol = normalizeSymbol(symbol);
  const url = `${TRADINGVIEW_CHART_URL}?symbol=${encodeURIComponent(normalizedSymbol)}`;
  const tabs = await chrome.tabs.query({ url: ["https://www.tradingview.com/*", "https://*.tradingview.com/*"] });
  const existingTab = tabs.find((tab) => tab.id && !tab.discarded);

  if (existingTab) {
    await chrome.tabs.update(existingTab.id, { active: true, url });

    if (existingTab.windowId) {
      await chrome.windows.update(existingTab.windowId, { focused: true });
    }

    return;
  }

  await chrome.tabs.create({ url, active: true });
}

function normalizeSymbol(symbol) {
  const normalized = String(symbol || "").trim().toUpperCase();

  if (!/^(BYBIT|BINANCE|MEXC):[A-Z0-9]+USDT\.P$/.test(normalized)) {
    throw new Error(`Invalid TradingView symbol: ${symbol}`);
  }

  return normalized;
}
