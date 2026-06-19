# Futures to TradingView Button

Chrome extension for any desktop device that runs Chrome. It adds a small draggable `TV` button on Bybit, Binance Futures, and MEXC Futures USDT pair pages.

## Supported Links

```text
https://www.bybit.com/trade/usdt/BEATUSDT
BYBIT:BEATUSDT.P
```

```text
https://www.binance.com/en/futures/BTCUSDT
BINANCE:BTCUSDT.P
```

```text
https://www.mexc.com/futures/BTC_USDT
MEXC:BTCUSDT.P
```

## Install in Chrome

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select the extension folder.

## Use

- Go to a supported Bybit, Binance Futures, or MEXC Futures USDT pair page.
- Drag the `TV` button wherever you want it.
- Click the button to open or update TradingView.

The button position is saved locally in Chrome. If TradingView is already open, the extension focuses that tab and loads the requested symbol with a direct chart URL, so it does not rely on TradingView's own static in-app chart URL.

The same code works on macOS, Windows, and Linux desktop Chrome. No Mac-specific code is used.
