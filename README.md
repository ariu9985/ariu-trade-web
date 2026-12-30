Ariu Trade - Web version

The site reuses the Persian HTML, chart library, and assets extracted from the
provided APK. It is static and has no Python or third-party package dependency.

Local preview on Windows:
1. Install Node.js.
2. Double-click run-local.bat.
3. Open http://127.0.0.1:8080 in a browser.
4. Stop the local server with Ctrl+C.

To enable a public GitHub Pages link, open this repository's Settings > Pages.
Under "Build and deployment", choose "Deploy from a branch", select `main` and
`/(root)`, then save. GitHub will publish the site at:
https://ariu9985.github.io/ariu-trade-web/

No server-side credentials are required. Public Toobit candle data is requested
by the browser; the host/browser must permit that cross-origin request.

Features and safety:
- The website never stores or sends exchange API keys; live orders are disabled.
- Manual and automatic paper trading, stop-loss/take-profit, trailing stop,
  daily loss caps, concurrent-position limits, and browser-local history are
  available. The paper bot runs only while the page remains open.
- Backtests use retrieved candles and report trade count, win rate, return,
  drawdown, and profit factor. Fees and slippage are excluded.
- The optimizer uses earlier training/validation data and reports results on a
  separate later test segment; it is not a guarantee.
- Indicator periods and supported thresholds can be adjusted in strategy
  settings. Values are saved in the current browser.
- Signals approximate the APK's indicators; they are not byte-for-byte the
  Android native strategy engine.
- Browser storage is local to this site and browser profile. It is not encrypted
  as an account backup.
