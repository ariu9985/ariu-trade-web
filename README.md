Ariu Trade - Web version

The site reuses the Persian HTML, chart library, and assets extracted from the
provided APK. It is static and has no Python or third-party package dependency.

Local preview on Windows:
1. Install Node.js.
2. Double-click run-local.bat.
3. Open http://127.0.0.1:8080 in a browser.
4. Stop the local server with Ctrl+C.

To enable the public GitHub Pages link, open this repository's Settings >
Pages. Under "Build and deployment", choose "Deploy from a branch", select
the `main` branch and `/(root)`, then save. GitHub will publish the site at:
https://ariu9985.github.io/ariu-trade-web/

No server-side credentials are required. Public Toobit candle data is requested
by the browser; the host/browser must permit that cross-origin request.

Safety and limitations:
- The website never stores or sends exchange API keys.
- Live trading and the automatic trading bot are disabled.
- Manual paper trades and browser-local preferences/history are available.
- Market signals are simplified indicator votes, not a port of the APK's full
  native strategy/backtest engine. Historical performance is not fabricated.
- Browser storage is local to this site and browser profile. It is not encrypted
  as an account backup.
