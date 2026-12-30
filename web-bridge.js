(() => {
  "use strict";

  const storage = localStorage;
  const read = (key, fallback) => {
    try {
      const value = JSON.parse(storage.getItem("ariu." + key));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => storage.setItem("ariu." + key, JSON.stringify(value));
  const defaults = {
    conf: { req: 0, th: 70, sl: 2, tp: 4, trail: 0 },
    demo: { bal: 10000, start: 10000, n: 0, dd: 0 },
    status: { running: false, pos: [], logs: [], symbol: "", tf: "15m" },
    filters: 0,
    mask: (1 << 20) - 1,
    params: [
      [9, 21], [20, 50], [12, 26, 9], [14, 30, 70], [20], [200], [14, 80],
      [20], [20], [10], [10, 3], [9, 26, 52], [20], [14, 20], [.02, .2],
      [20, 100], [14, -20], [14, 20], [20, 2], [20],
    ],
  };
  const get = (name) => read(name, defaults[name]);
  const set = write;
  const symbols = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "XRPUSDT", "DOGEUSDT", "ADAUSDT", "TRXUSDT"];
  const intervals = { "1m": "1m", "5m": "5m", "15m": "15m", "1h": "1h", "4h": "4h", "1d": "1d" };
  const unsupported = (feature) => {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = feature + " در نسخهٔ وب فعال نیست.";
    toast.className = "show";
    setTimeout(() => toast.className = "", 3500);
  };
  const movingAverage = (values, n) => {
    if (values.length < n) return null;
    return values.slice(-n).reduce((sum, value) => sum + value, 0) / n;
  };
  const ema = (values, n) => {
    if (!values.length) return [];
    const factor = 2 / (n + 1);
    const result = [values[0]];
    for (let i = 1; i < values.length; i++) {
      result.push(values[i] * factor + result[i - 1] * (1 - factor));
    }
    return result;
  };
  const rsi = (values, n = 14) => {
    if (values.length <= n) return 50;
    let gain = 0, loss = 0;
    for (let i = values.length - n; i < values.length; i++) {
      const change = values[i] - values[i - 1];
      gain += Math.max(change, 0);
      loss += Math.max(-change, 0);
    }
    if (!loss) return 100;
    return 100 - 100 / (1 + gain / loss);
  };
  const parseRows = (result) => {
    const rows = Array.isArray(result) ? result : result?.data;
    if (!Array.isArray(rows)) throw new Error("فرمت دادهٔ بازار قابل‌خواندن نیست.");
    return rows.map((row) => Array.isArray(row)
      ? row.slice(0, 6).map(Number)
      : [
          Number(row.time ?? row.timestamp),
          Number(row.open), Number(row.high), Number(row.low),
          Number(row.close), Number(row.volume),
        ])
      .filter((row) => row.length >= 6 && row.every(Number.isFinite));
  };
  const fetchCandles = async (symbol, tf, limit = 500) => {
    const url = new URL("https://api.toobit.com/quote/v1/klines");
    url.search = new URLSearchParams({ symbol, interval: intervals[tf] || tf, limit: String(limit) });
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("خطای دریافت داده از Toobit: HTTP " + response.status);
    const result = parseRows(await response.json());
    if (result.length < Math.min(22, limit)) throw new Error("دادهٔ کافی برای تحلیل این بازار دریافت نشد.");
    return result;
  };
  const votes = (candles) => {
    const closes = candles.map((row) => row[4]);
    const highs = candles.map((row) => row[2]);
    const lows = candles.map((row) => row[3]);
    const volumes = candles.map((row) => row[5]);
    const e9 = ema(closes, 9), e21 = ema(closes, 21);
    const e12 = ema(closes, 12), e26 = ema(closes, 26);
    const macd = e12.map((value, i) => value - e26[i]);
    const macdSignal = ema(macd, 9);
    const price = closes.at(-1), r = rsi(closes);
    const change = price - closes.at(-11);
    const vwapRows = candles.slice(-20);
    const volumeTotal = vwapRows.reduce((sum, row) => sum + row[5], 0);
    const vwap = volumeTotal
      ? vwapRows.reduce((sum, row) => sum + ((row[2] + row[3] + row[4]) / 3) * row[5], 0) / volumeTotal
      : price;
    const obv = closes.slice(-20).reduce((sum, value, i, list) =>
      sum + (i ? Math.sign(value - list[i - 1]) * volumes.at(-20 + i) : 0), 0);
    const prevCloses = closes.slice(-40, -20);
    const prevObv = prevCloses.reduce((sum, value, i, list) =>
      sum + (i ? Math.sign(value - list[i - 1]) * volumes.at(-40 + i) : 0), 0);
    const atr = candles.slice(-14).reduce((sum, row, i, list) => {
      const previous = i ? list[i - 1][4] : row[4];
      return sum + Math.max(row[2] - row[3], Math.abs(row[2] - previous), Math.abs(row[3] - previous));
    }, 0) / 14;
    const tailH = highs.slice(-20), tailL = lows.slice(-20);
    const hmaNow = movingAverage(closes.slice(-9), 9);
    const hmaPrev = movingAverage(closes.slice(-10, -1), 9);
    const range = Math.max(...highs.slice(-20)) - Math.min(...lows.slice(-20));
    const stochastic = range ? (price - Math.min(...lows.slice(-14))) / range * 100 : 50;
    const cci = (price - (price + Math.max(...tailH) + Math.min(...tailL)) / 3);
    const c = candles.slice(-14);
    const positive = c.reduce((sum, row) => sum + Math.max(row[4] - row[1], 0) * row[5], 0);
    const negative = c.reduce((sum, row) => sum + Math.max(row[1] - row[4], 0) * row[5], 0);
    const mfi = positive + negative ? positive / (positive + negative) * 100 : 50;
    const sma20 = movingAverage(closes, 20);
    const sma50 = movingAverage(closes, 50);
    const sma200 = movingAverage(closes, 200);
    const prevHigh = Math.max(...highs.slice(-21, -1));
    const prevLow = Math.min(...lows.slice(-21, -1));
    const signals = [
      e9.at(-1) > e21.at(-1),
      (sma20 ?? price) > (sma50 ?? price),
      macd.at(-1) > macdSignal.at(-1),
      r > 50,
      change > 0,
      price > (sma200 ?? sma50 ?? price),
      stochastic > 50,
      price > vwap,
      obv > prevObv,
      change > 0,
      price > e21.at(-1) - atr * 2,
      movingAverage(closes.slice(-9), 9) > movingAverage(closes.slice(-26), 26),
      price > prevHigh,
      Math.abs(change) > atr && change > 0,
      price > movingAverage(closes.slice(-2), 2),
      cci > 0,
      stochastic > 50,
      mfi > 50,
      price > e21.at(-1),
      hmaNow > hmaPrev,
    ];
    return { signals, price };
  };
  const computeAnalysis = (symbol, tf, candles) => {
    const result = votes(candles);
    const activeMask = get("mask");
    const selected = result.signals.filter((_, index) => activeMask & (1 << index));
    const upward = selected.filter(Boolean).length;
    const percentage = selected.length ? Math.round(upward * 100 / selected.length) : -1;
    const markers = Array(Math.max(0, candles.length - 1)).fill(0);
    return {
      symbol, tf, k: candles, now: result.signals, pct: percentage,
      per: result.signals.map(() => [0, 0]), m: markers,
      trades: 0, wins: 0, total: 0, dd: 0, pf: -1,
    };
  };
  const signalFor = async (symbol, tf) => {
    const candles = await fetchCandles(symbol, tf);
    return computeAnalysis(symbol, tf, candles);
  };
  const app = {
    user: () => storage.getItem("ariu.user") || "",
    login: (user, password) => {
      if (!user.trim() || password.length < 6) return false;
      storage.setItem("ariu.user", user.trim());
      return true;
    },
    change: () => false,
    conf: () => JSON.stringify(get("conf")),
    setConf: (req, th, sl, tp) => set("conf", { ...get("conf"), req, th, sl, tp }),
    setTrail: (trail) => set("conf", { ...get("conf"), trail }),
    params: () => JSON.stringify(get("params")),
    setParam: (i, j, value) => { const params = get("params"); params[i][j] = value; set("params", params); },
    resetParams: (i) => { const params = get("params"); params[i] = defaults.params[i]; set("params", params); },
    mask: () => get("mask"),
    setMask: (mask) => set("mask", mask),
    filters: () => get("filters"),
    setFilters: (value) => set("filters", value),
    setStrict: () => {},
    strict: () => JSON.stringify({ fresh: false, cool: 0 }),
    setDayLimit: () => {},
    setBlack: () => {},
    setMaxOpen: () => {},
    setScan: () => {},
    setSmartFilter: (value) => set("smartFilter", value),
    smartFilter: () => !!get("smartFilter"),
    setBreakeven: (value) => set("breakeven", value),
    breakeven: () => !!get("breakeven"),
    setBrake: (value) => set("brake", value),
    brake: () => get("brake") || 0,
    setDemo: (amount) => set("demo", { bal: amount, start: amount, n: 0, dd: 0 }),
    demo: () => JSON.stringify(get("demo")),
    demoAdd: (amount) => {
      const demo = get("demo");
      demo.bal += amount;
      demo.n++;
      if (amount > 0) demo.w = (demo.w || 0) + 1;
      set("demo", demo);
      const log = read("demoLog", []);
      log.unshift([Date.now(), amount, demo.bal]);
      set("demoLog", log.slice(0, 200));
    },
    demoLog: () => JSON.stringify(read("demoLog", [])),
    status: () => JSON.stringify(get("status")),
    history: () => JSON.stringify(read("history", [])),
    stop: () => set("status", defaults.status),
    start: () => { unsupported("ربات خودکار؛ فقط معاملات دستی آزمایشی فعال‌اند"); return false; },
    closePos: () => unsupported("بستن خودکار پوزیشن"),
    symbols: (futures) => window.onSymbols?.(futures
      ? ["BTC-SWAP-USDT", "ETH-SWAP-USDT", "BNB-SWAP-USDT", "SOL-SWAP-USDT", "XRP-SWAP-USDT", "DOGE-SWAP-USDT"]
      : symbols),
    analyze: async (symbol, tf) => {
      try { window.onData?.(await signalFor(symbol, tf)); }
      catch (error) { window.onErr?.(error.message); }
    },
    mini: async (symbol, tf) => {
      try {
        const data = await signalFor(symbol, tf);
        window.onMini?.({ s: symbol, k: data.k });
      } catch (error) { window.onErr?.(error.message); }
    },
    quotes: async (json) => {
      try {
        const requested = JSON.parse(json);
        const prices = {};
        for (const symbol of requested.slice(0, 20)) {
          const candles = await fetchCandles(symbol, "1m", 1);
          prices[symbol] = candles.at(-1)[4];
        }
        window.onQuotes?.(prices);
      } catch (error) { window.onErr?.("قیمت زنده دریافت نشد: " + error.message); }
    },
    scan: async (json, tf) => {
      try {
        const list = JSON.parse(json);
        const result = [];
        for (const symbol of list.slice(0, 12)) {
          const data = await signalFor(symbol, tf);
          result.push([symbol, data.pct, data.k.at(-1)[4]]);
        }
        window.onScan?.(result);
      } catch (error) { window.onErr?.(error.message); }
    },
    optimize: () => unsupported("بهینه‌سازی استراتژی"),
    mtf: async (symbol) => {
      const result = [];
      for (const tf of ["5m", "15m", "1h", "4h", "1d"]) {
        try { result.push([tf, (await signalFor(symbol, tf)).pct]); }
        catch { result.push([tf, -1]); }
      }
      window.onMtf?.(result);
    },
    netTest: async () => {
      try {
        await fetch("https://api.toobit.com/quote/v1/klines?symbol=BTCUSDT&interval=1m&limit=1");
        window.onNet?.("اتصال بازار عمومی برقرار است. دسترسی معاملهٔ واقعی در سایت وجود ندارد.");
      } catch (error) { window.onNet?.("اتصال برقرار نشد: " + error.message); }
    },
    rate: () => {},
    saveKeys: () => { unsupported("کلید API در مرورگر ذخیره نمی‌شود"); return false; },
    hasKeys: () => false,
    backup: () => false,
    restore: () => "",
    batteryOk: () => true,
    batterySettings: () => {},
    keepScreen: () => {},
    fullscreen: () => {},
    textZoom: (zoom) => { document.documentElement.style.zoom = zoom + "%"; },
    share: async (text) => {
      try { await navigator.clipboard.writeText(text); }
      catch { unsupported("دسترسی کلیپ‌بورد"); }
    },
    shareImage: () => false,
    ghOwner: () => "",
    ghStart: () => unsupported("ورود GitHub"),
  };
  window.app = app;

  window.addEventListener("DOMContentLoaded", () => {
    const banner = document.createElement("div");
    banner.textContent = "نسخهٔ وب: داده و تحلیل بازار + شبیه‌سازی دستی. کلید API و ربات/معاملهٔ واقعی غیرفعال است.";
    banner.style.cssText = "position:sticky;top:0;z-index:40;background:#6b3b12;color:#fff;padding:8px 12px;border-radius:10px;margin-bottom:8px;text-align:center;font-size:13px";
    document.body.prepend(banner);
  });
})();
