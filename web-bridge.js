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
  const manualPositionsOpen = () => {
    const saved = storage.getItem("pos");
    if (!saved) return false;
    try { return JSON.parse(saved).length > 0; }
    catch { return true; }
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
  const get = (name) => read(name, structuredClone(defaults[name]));
  const set = write;
  const toBase64 = (value) => btoa(String.fromCharCode(...new Uint8Array(value)));
  const fromBase64 = (value) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
  const deriveKey = async (password, salt, usage) => {
    const material = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" },
      material, { name: "AES-GCM", length: 256 }, false, [usage],
    );
  };
  const secureEqual = (left, right) => {
    if (left.length !== right.length) return false;
    let difference = 0;
    for (let i = 0; i < left.length; i++) difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
    return difference === 0;
  };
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
  const smaSeries = (values, n) => values.map((_, i) => i + 1 < n
    ? null
    : values.slice(i + 1 - n, i + 1).reduce((sum, value) => sum + value, 0) / n);
  const wma = (values) => values.reduce((sum, value, i) => sum + value * (i + 1), 0)
    / (values.length * (values.length + 1) / 2);
  const direction = (value) => value > 0 ? 1 : value < 0 ? -1 : 0;
  const rsiSeries = (values, n = 14) => {
    const output = Array(values.length).fill(null);
    if (values.length <= n) return output;
    let gains = 0, losses = 0;
    for (let i = 1; i <= n; i++) {
      const change = values[i] - values[i - 1];
      gains += Math.max(change, 0);
      losses += Math.max(-change, 0);
    }
    gains /= n;
    losses /= n;
    output[n] = losses ? 100 - 100 / (1 + gains / losses) : 100;
    for (let i = n + 1; i < values.length; i++) {
      const change = values[i] - values[i - 1];
      gains = (gains * (n - 1) + Math.max(change, 0)) / n;
      losses = (losses * (n - 1) + Math.max(-change, 0)) / n;
      output[i] = losses ? 100 - 100 / (1 + gains / losses) : 100;
    }
    return output;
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
  const rollingExtrema = (values, period, i, maximum) => {
    if (i + 1 < period) return null;
    const range = values.slice(i + 1 - period, i + 1);
    return maximum ? Math.max(...range) : Math.min(...range);
  };
  const indicatorDirections = (candles) => {
    const closes = candles.map((row) => row[4]);
    const highs = candles.map((row) => row[2]);
    const lows = candles.map((row) => row[3]);
    const volumes = candles.map((row) => row[5]);
    const params = get("params");
    const period = (strategy, index, fallback) =>
      Math.max(2, Math.min(500, Math.round(Number(params[strategy]?.[index]) || fallback)));
    const setting = (strategy, index, fallback) =>
      Math.max(.001, Math.min(500, Number(params[strategy]?.[index]) || fallback));
    const fastEma = period(0, 0, 9), slowEma = period(0, 1, 21);
    const smaFast = period(1, 0, 20), smaSlow = period(1, 1, 50);
    const macdFast = period(2, 0, 12), macdSlow = period(2, 1, 26), macdSignalPeriod = period(2, 2, 9);
    const rsiPeriod = period(3, 0, 14), rsiLow = setting(3, 1, 30), rsiHigh = setting(3, 2, 70);
    const longPeriod = period(5, 0, 200), stochPeriod = period(6, 0, 14);
    const vwapPeriod = period(7, 0, 20), obvPeriod = period(8, 0, 20);
    const momentumPeriod = period(9, 0, 10), atrPeriod = period(10, 0, 10);
    const supertrendMultiplier = setting(10, 1, 3);
    const tenkanPeriod = period(11, 0, 9), kijunPeriod = period(11, 1, 26), senkouPeriod = period(11, 2, 52);
    const donchianPeriod = period(12, 0, 20), adxPeriod = period(13, 0, 14);
    const adxThreshold = setting(13, 1, 20), cciPeriod = period(15, 0, 20);
    const cciThreshold = setting(15, 1, 100), williamsPeriod = period(16, 0, 14);
    const williamsLevel = Math.min(49, Math.abs(Number(params[16]?.[1]) || 20));
    const mfiPeriod = period(17, 0, 14), mfiLevel = Math.min(49, setting(17, 1, 20));
    const channelPeriod = period(18, 0, 20), channelMultiplier = setting(18, 1, 2);
    const priceActionPeriod = period(4, 0, 20), stochLimit = Math.min(99, setting(6, 1, 80));
    const psarStep = setting(14, 0, .02), psarMax = Math.max(psarStep, setting(14, 1, .2));
    const hmaPeriod = period(19, 0, 20);
    const e9 = ema(closes, fastEma), e21 = ema(closes, slowEma), e200 = ema(closes, longPeriod);
    const e12 = ema(closes, macdFast), e26 = ema(closes, macdSlow);
    const macd = e12.map((value, i) => value - e26[i]);
    const macdSignal = ema(macd, macdSignalPeriod), rsi = rsiSeries(closes, rsiPeriod);
    const sma20 = smaSeries(closes, smaFast), sma50 = smaSeries(closes, smaSlow);
    const obv = Array(closes.length).fill(0), atr = Array(closes.length).fill(0);
    const vwap = Array(closes.length).fill(null), stoch = Array(closes.length).fill(null);
    const cci = Array(closes.length).fill(null), mfi = Array(closes.length).fill(null);
    const plusDI = Array(closes.length).fill(0), minusDI = Array(closes.length).fill(0);
    const adx = Array(closes.length).fill(0), directions = Array.from({ length: 20 }, () => Array(closes.length).fill(0));
    const williams = Array(closes.length).fill(null), psar = Array(closes.length).fill(null);
    const keltnerMid = ema(closes, channelPeriod);
    let supertrendSide = 1;
    let psarSide = 1, psarExtreme = highs[0], psarFactor = psarStep, psarValue = lows[0];

    for (let i = 0; i < closes.length; i++) {
      if (i) {
        psarValue += psarFactor * (psarExtreme - psarValue);
        if (psarSide > 0) {
          psarValue = Math.min(psarValue, lows[i - 1], i > 1 ? lows[i - 2] : lows[i - 1]);
          if (lows[i] < psarValue) {
            psarSide = -1;
            psarValue = psarExtreme;
            psarExtreme = lows[i];
            psarFactor = psarStep;
          } else if (highs[i] > psarExtreme) {
            psarExtreme = highs[i];
            psarFactor = Math.min(psarFactor + psarStep, psarMax);
          }
        } else {
          psarValue = Math.max(psarValue, highs[i - 1], i > 1 ? highs[i - 2] : highs[i - 1]);
          if (highs[i] > psarValue) {
            psarSide = 1;
            psarValue = psarExtreme;
            psarExtreme = highs[i];
            psarFactor = psarStep;
          } else if (lows[i] < psarExtreme) {
            psarExtreme = lows[i];
            psarFactor = Math.min(psarFactor + psarStep, psarMax);
          }
        }
      }
      psar[i] = psarValue;
      const previous = i ? closes[i - 1] : closes[i];
      const periodStart = Math.max(0, i - atrPeriod + 1);
      const recent = candles.slice(periodStart, i + 1);
      atr[i] = recent.reduce((sum, row, j) => {
        const prev = j ? recent[j - 1][4] : row[4];
        return sum + Math.max(row[2] - row[3], Math.abs(row[2] - prev), Math.abs(row[3] - prev));
      }, 0) / recent.length;
      obv[i] = (i ? obv[i - 1] : 0) + (i ? Math.sign(closes[i] - previous) * volumes[i] : 0);
      if (i >= vwapPeriod - 1) {
        const rows = candles.slice(i - vwapPeriod + 1, i + 1);
        const volume = rows.reduce((sum, row) => sum + row[5], 0);
        vwap[i] = volume
          ? rows.reduce((sum, row) => sum + ((row[2] + row[3] + row[4]) / 3) * row[5], 0) / volume
          : closes[i];
      }
      if (i >= stochPeriod - 1) {
        const rows = candles.slice(i - stochPeriod + 1, i + 1);
        const highest = Math.max(...rows.map((row) => row[2]));
        const lowest = Math.min(...rows.map((row) => row[3]));
        stoch[i] = highest === lowest ? 50 : (closes[i] - lowest) / (highest - lowest) * 100;
      }
      if (i >= williamsPeriod - 1) {
        const rows = candles.slice(i - williamsPeriod + 1, i + 1);
        const highest = Math.max(...rows.map((row) => row[2]));
        const lowest = Math.min(...rows.map((row) => row[3]));
        williams[i] = highest === lowest ? -50 : (highest - closes[i]) / (highest - lowest) * -100;
      }
      if (i >= cciPeriod - 1) {
        const rows = candles.slice(i - cciPeriod + 1, i + 1);
        const typical = rows.map((row) => (row[2] + row[3] + row[4]) / 3);
        const average = typical.reduce((sum, value) => sum + value, 0) / typical.length;
        const deviation = typical.reduce((sum, value) => sum + Math.abs(value - average), 0) / typical.length;
        cci[i] = deviation ? (typical.at(-1) - average) / (0.015 * deviation) : 0;
      }
      if (i >= mfiPeriod - 1) {
        const rows = candles.slice(i - mfiPeriod + 1, i + 1);
        let positive = 0, negative = 0;
        for (let j = 0; j < rows.length; j++) {
          const typical = (rows[j][2] + rows[j][3] + rows[j][4]) / 3;
          const previousTypical = j ? (rows[j - 1][2] + rows[j - 1][3] + rows[j - 1][4]) / 3 : typical;
          if (typical >= previousTypical) positive += typical * rows[j][5];
          else negative += typical * rows[j][5];
        }
        mfi[i] = positive + negative ? 100 * positive / (positive + negative) : 50;
      }
      const directionalRange = candles.slice(Math.max(0, i - adxPeriod + 1), i + 1);
      const smoothedTR = directionalRange.reduce((sum, row, j) => {
        const prev = j ? directionalRange[j - 1][4] : row[4];
        return sum + Math.max(row[2] - row[3], Math.abs(row[2] - prev), Math.abs(row[3] - prev));
      }, 0);
      const sumUp = directionalRange.reduce((sum, row, j) => {
        if (!j) return sum;
        const move = row[2] - directionalRange[j - 1][2];
        const other = directionalRange[j - 1][3] - row[3];
        return sum + (move > other && move > 0 ? move : 0);
      }, 0);
      const sumDown = directionalRange.reduce((sum, row, j) => {
        if (!j) return sum;
        const move = directionalRange[j - 1][3] - row[3];
        const other = row[2] - directionalRange[j - 1][2];
        return sum + (move > other && move > 0 ? move : 0);
      }, 0);
      plusDI[i] = smoothedTR ? sumUp / smoothedTR * 100 : 0;
      minusDI[i] = smoothedTR ? sumDown / smoothedTR * 100 : 0;
      const diTotal = plusDI[i] + minusDI[i];
      const dx = diTotal ? Math.abs(plusDI[i] - minusDI[i]) / diTotal * 100 : 0;
      const dxRows = Array.from({ length: Math.min(adxPeriod, i + 1) }, (_, j) => {
        const index = i - j;
        const total = plusDI[index] + minusDI[index];
        return total ? Math.abs(plusDI[index] - minusDI[index]) / total * 100 : 0;
      });
      adx[i] = dxRows.reduce((sum, value) => sum + value, 0) / dxRows.length || dx;
      const tenkanHigh = rollingExtrema(highs, tenkanPeriod, i, true);
      const tenkanLow = rollingExtrema(lows, tenkanPeriod, i, false);
      const kijunHigh = rollingExtrema(highs, kijunPeriod, i, true);
      const kijunLow = rollingExtrema(lows, kijunPeriod, i, false);
      const senkouHigh = rollingExtrema(highs, senkouPeriod, i, true);
      const senkouLow = rollingExtrema(lows, senkouPeriod, i, false);
      const tenkan = tenkanHigh === null ? null : (tenkanHigh + tenkanLow) / 2;
      const kijun = kijunHigh === null ? null : (kijunHigh + kijunLow) / 2;
      const senkouB = senkouHigh === null ? null : (senkouHigh + senkouLow) / 2;
      const senkouA = tenkan === null || kijun === null ? null : (tenkan + kijun) / 2;
      const priorHigh = rollingExtrema(highs, donchianPeriod + 1, i - 1, true);
      const priorLow = rollingExtrema(lows, donchianPeriod + 1, i - 1, false);
      const current = closes[i];
      const half = Math.max(2, Math.floor(hmaPeriod / 2)), root = Math.floor(Math.sqrt(hmaPeriod));
      const hmaSeries = [];
      for (let j = Math.max(0, i - root + 1); j <= i; j++) {
        const start = Math.max(0, j - hmaPeriod + 1);
        const base = closes.slice(start, j + 1);
        const split = closes.slice(Math.max(0, j - half + 1), j + 1);
        hmaSeries.push(2 * wma(split) - wma(base));
      }
      const hma = wma(hmaSeries);
      if (i && current < closes[i - 1] - atr[i] * supertrendMultiplier) supertrendSide = -1;
      else if (current > closes[i - 1] + atr[i] * supertrendMultiplier) supertrendSide = 1;
      const values = [
        direction(e9[i] - e21[i]),
        sma20[i] === null || sma50[i] === null ? 0 : direction(sma20[i] - sma50[i]),
        direction(macd[i] - macdSignal[i]),
        rsi[i] === null ? 0 : rsi[i] < rsiLow ? 1 : rsi[i] > rsiHigh ? -1 : direction(rsi[i] - 50),
        i < priceActionPeriod - 1 ? 0 : direction(current - movingAverage(closes.slice(i - priceActionPeriod + 1, i + 1), priceActionPeriod)),
        i < longPeriod - 1 ? 0 : direction(current - e200[i]),
        stoch[i] === null ? 0 : stoch[i] > stochLimit ? -1 : stoch[i] < 100 - stochLimit ? 1 : direction(stoch[i] - 50),
        vwap[i] === null ? 0 : direction(current - vwap[i]),
        i < obvPeriod * 2 - 1 ? 0 : direction(obv[i] - movingAverage(obv.slice(i - obvPeriod + 1, i + 1), obvPeriod)),
        i < momentumPeriod ? 0 : direction(current - closes[i - momentumPeriod]),
        supertrendSide,
        senkouA === null || senkouB === null ? 0
          : current > Math.max(senkouA, senkouB) ? 1
            : current < Math.min(senkouA, senkouB) ? -1 : direction(tenkan - kijun),
        priorHigh === null || priorLow === null ? 0 : direction(current - (priorHigh + priorLow) / 2),
        adx[i] < adxThreshold ? 0 : direction(plusDI[i] - minusDI[i]),
        psar[i] === null ? 0 : direction(current - psar[i]),
        cci[i] === null ? 0 : cci[i] > cciThreshold ? -1 : cci[i] < -cciThreshold ? 1 : direction(cci[i]),
        williams[i] === null ? 0 : williams[i] > -williamsLevel ? -1
          : williams[i] < -100 + williamsLevel ? 1 : direction(williams[i] + 50),
        mfi[i] === null ? 0 : mfi[i] > 100 - mfiLevel ? -1 : mfi[i] < mfiLevel ? 1 : direction(mfi[i] - 50),
        direction(current - keltnerMid[i] - atr[i] * channelMultiplier),
        i < hmaPeriod ? 0 : direction(hma - wma(closes.slice(Math.max(0, i - hmaPeriod), i))),
      ];
      values.forEach((value, index) => { directions[index][i] = value; });
    }
    return directions;
  };
  const backtest = (directionSeries, candles, slPercent = 2, tpPercent = 4) => {
    let side = 0, entry = 0, equity = 0, peak = 0, maxDrawdown = 0;
    let wins = 0, losses = 0, grossWin = 0, grossLoss = 0;
    const trades = [];
    const closeTrade = (price) => {
      const pnl = side * (price / entry - 1) * 100;
      trades.push(pnl);
      if (pnl > 0) { wins++; grossWin += pnl; }
      else { losses++; grossLoss += Math.abs(pnl); }
      equity += pnl;
      peak = Math.max(peak, equity);
      maxDrawdown = Math.max(maxDrawdown, peak - equity);
      side = 0;
    };
    for (let i = 1; i < candles.length; i++) {
      const row = candles[i], nextSide = directionSeries[i - 1] || 0;
      if (side) {
        const stop = entry * (1 - side * slPercent / 100);
        const target = entry * (1 + side * tpPercent / 100);
        const stopHit = side > 0 ? row[3] <= stop : row[2] >= stop;
        const targetHit = side > 0 ? row[2] >= target : row[3] <= target;
        if (stopHit || targetHit) {
          closeTrade(stopHit ? stop : target);
        } else if (nextSide !== side) {
          closeTrade(row[1]);
        }
      }
      if (!side && nextSide) {
        side = nextSide;
        entry = row[1];
      }
    }
    if (side) closeTrade(candles.at(-1)[4]);
    return {
      trades: trades.length,
      wins,
      total: Number(equity.toFixed(2)),
      dd: Number(maxDrawdown.toFixed(2)),
      pf: grossLoss ? Number((grossWin / grossLoss).toFixed(2)) : grossWin ? 999 : 0,
      history: trades,
    };
  };
  const computeAnalysis = (symbol, tf, candles) => {
    const directions = indicatorDirections(candles);
    const activeMask = get("mask");
    const config = get("conf");
    const selected = directions.map((series, index) =>
      activeMask & (1 << index) ? series.at(-1) : 0);
    const current = selected.filter(Boolean);
    const upward = current.filter((value) => value > 0).length;
    const percentage = current.length ? Math.round(upward * 100 / current.length) : -1;
    const consensus = candles.map((_, candleIndex) => {
      const enabled = directions
        .map((series, index) => activeMask & (1 << index) ? series[candleIndex] : 0)
        .filter(Boolean);
      const up = enabled.filter((value) => value > 0).length;
      const vote = enabled.length ? Math.round(up * 100 / enabled.length) : -1;
      if (vote >= config.th) return 1;
      if (vote >= 0 && vote <= 100 - config.th) return -1;
      return 0;
    });
    const summary = backtest(consensus, candles, config.sl, config.tp);
    const strategyStats = directions.map((series) => {
      const result = backtest(series, candles, config.sl, config.tp);
      return [result.trades, result.wins];
    });
    const markers = consensus.slice(1).map((value, index) =>
      value && value !== consensus[index] ? value : 0);
    return {
      symbol, tf, k: candles, now: selected.map((value) => value > 0), pct: percentage,
      per: strategyStats, m: markers, directions, ...summary,
    };
  };
  const signalFor = async (symbol, tf) => {
    const candles = await fetchCandles(symbol, tf);
    return computeAnalysis(symbol, tf, candles);
  };
  const paperPositions = () => read("paperPositions", []);
  const currentStatus = () => read("status", defaults.status);
  const statusView = () => {
    const status = currentStatus();
    const positions = paperPositions();
    const visible = positions.map((position) => ({
      s: position.symbol, e: position.entry, dir: position.side, p: position.price,
    }));
    const first = visible[0];
    return {
      ...status, pos: visible,
      symbol: first?.s || status.symbol || "",
      entry: first?.e || 0,
      dir: first?.dir || 0,
      price: first?.p || 0,
    };
  };
  let botTimer = null, botBusy = false;
  const appendLog = (message) => {
    const status = currentStatus();
    const logs = [new Date().toLocaleTimeString("fa-IR") + " " + message, ...(status.logs || [])].slice(0, 50);
    set("status", { ...status, logs });
  };
  const updateDemoDrawdown = (demo) => {
    demo.peak = Math.max(demo.peak || demo.start, demo.bal);
    demo.dd = Math.max(demo.dd || 0, demo.peak ? (demo.peak - demo.bal) / demo.peak * 100 : 0);
  };
  const closePaperPosition = (position, price, reason) => {
    const rawPnl = position.side * position.quantity * (price - position.entry);
    const pnl = Math.max(-position.margin, rawPnl);
    const demo = get("demo");
    demo.bal += pnl;
    demo.n++;
    if (pnl > 0) demo.w = (demo.w || 0) + 1;
    updateDemoDrawdown(demo);
    set("demo", demo);
    const today = new Date().toISOString().slice(0, 10);
    const daily = read("dayPnl", { day: today, pnl: 0 });
    daily.pnl = (daily.day === today ? daily.pnl : 0) + pnl;
    daily.day = today;
    set("dayPnl", daily);
    const positions = paperPositions().filter((item) => item.id !== position.id);
    set("paperPositions", positions);
    const history = read("history", []);
    const pnlPercent = position.margin ? pnl / position.margin * 100 : 0;
    const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" });
    history.unshift(`${date} خروج ${position.symbol} [آزمایشی] ${pnlPercent.toFixed(2)}% | ${pnl.toFixed(2)}$ | ${reason}`);
    set("history", history.slice(0, 200));
    const demoLog = read("demoLog", []);
    demoLog.unshift([Date.now(), pnl, demo.bal]);
    set("demoLog", demoLog.slice(0, 200));
    appendLog(`${reason}: ${position.symbol} ${pnl.toFixed(2)} USDT`);
  };
  const openPaperPosition = (symbol, side, price, margin, leverage, tf, config, candleTime) => {
    const demo = get("demo");
    const positions = paperPositions();
    const reserved = positions.reduce((sum, item) => sum + item.margin, 0);
    const free = demo.bal - reserved;
    if (!(price > 0 && margin > 0 && margin <= free) || positions.some((position) => position.symbol === symbol)) return false;
    const position = {
      id: Date.now() + Math.random(),
      symbol, side, entry: price, price,
      margin, leverage, quantity: margin * leverage / price,
      stop: price * (1 - side * config.sl / 100),
      target: price * (1 + side * config.tp / 100),
      trail: config.trail || 0, highWater: price, lowWater: price,
      timeframe: tf, openBar: candleTime, openedAt: Date.now(),
    };
    positions.push(position);
    set("paperPositions", positions);
    appendLog(`ورود آزمایشی ${side > 0 ? "لانگ" : "شورت"} ${symbol} @ ${price}`);
    return true;
  };
  const watchPaperPositions = (symbol, candles) => {
    let positions = paperPositions();
    const candle = candles.at(-1);
    const config = get("conf");
    const breakEven = !!get("breakeven");
    for (const position of positions.filter((item) => item.symbol === symbol)) {
      position.price = candle[4];
      if (candle[0] <= position.openBar) continue;
      const stopHit = position.side > 0 ? candle[3] <= position.stop : candle[2] >= position.stop;
      const targetHit = position.side > 0 ? candle[2] >= position.target : candle[3] <= position.target;
      const liquidation = position.entry * (1 - position.side / position.leverage);
      const liquidationHit = position.side > 0 ? candle[3] <= liquidation : candle[2] >= liquidation;
      if (liquidationHit || stopHit || targetHit) {
        const exitPrice = liquidationHit ? liquidation : stopHit ? position.stop : position.target;
        const reason = liquidationHit ? "لیکویید آزمایشی" : stopHit ? "حد ضرر" : "حد سود";
        closePaperPosition(position, exitPrice, reason);
      } else {
        position.highWater = Math.max(position.highWater, candle[2]);
        position.lowWater = Math.min(position.lowWater, candle[3]);
        if (position.trail > 0) {
          if (position.side > 0) position.stop = Math.max(position.stop, position.highWater * (1 - position.trail / 100));
          else position.stop = Math.min(position.stop, position.lowWater * (1 + position.trail / 100));
        }
        if (breakEven && position.side * (candle[4] / position.entry - 1) * 100 >= config.sl) {
          const breakEvenStop = position.entry * (1 + position.side * .002);
          position.stop = position.side > 0 ? Math.max(position.stop, breakEvenStop) : Math.min(position.stop, breakEvenStop);
        }
      }
    }
    positions = paperPositions();
    set("paperPositions", positions.map((position) =>
      position.symbol === symbol ? { ...position, price: candle[4] } : position));
  };
  const paperCycle = async () => {
    if (botBusy) return;
    const status = currentStatus();
    if (!status.running) return;
    botBusy = true;
    try {
      const watch = new Set((status.symbols || []).concat(paperPositions().map((position) => position.symbol)));
      for (const symbol of watch) {
        const candles = await fetchCandles(symbol, status.tf || "15m");
        watchPaperPositions(symbol, candles);
        const positions = paperPositions();
        if (positions.some((position) => position.symbol === symbol)) continue;
        if (positions.length >= (status.maxOpen || 1)) continue;
        const blacklisted = String(get("blacklist") || "").split(",").filter(Boolean);
        const baseSymbol = symbol.replace(/-SWAP-USDT|USDT/g, "");
        if (blacklisted.includes(baseSymbol)) continue;
        const dayLimit = Number(get("dayLimit")) || 0;
        if (dayLimit > 0) {
          const today = new Date().toISOString().slice(0, 10);
          const daily = read("dayPnl", { day: today, pnl: 0 });
          if (daily.day === today && daily.pnl <= -get("demo").start * dayLimit / 100) {
            if (botTimer) clearInterval(botTimer);
            botTimer = null;
            set("status", { ...currentStatus(), running: false, symbols: [] });
            appendLog("ترمز روزانهٔ ضرر فعال شد؛ ربات متوقف شد.");
            return;
          }
        }
        const analysis = computeAnalysis(symbol, status.tf || "15m", candles);
        const side = analysis.pct >= status.threshold ? 1
          : analysis.pct >= 0 && analysis.pct <= 100 - status.threshold ? -1 : 0;
        if (!side) continue;
        const signals = indicatorDirections(candles);
        const config = get("conf");
        const required = Number(config.req || 0);
        const requiredMatch = signals.every((series, index) =>
          !(required & (1 << index)) || series.at(-1) === side);
        if (!requiredMatch) continue;
        const filterMask = get("filters");
        if ((filterMask & 1) && signals[5].at(-1) !== side) continue;
        if ((filterMask & 2) && signals[13].at(-1) === 0) continue;
        const entered = openPaperPosition(
          symbol, side, candles.at(-1)[4], status.margin, status.leverage, status.tf, config, candles.at(-1)[0],
        );
        if (entered) break;
      }
      const updated = currentStatus();
      set("status", { ...updated, lastCycle: Date.now() });
    } catch (error) {
      appendLog("خطای ربات آزمایشی: " + error.message);
      window.onErr?.("ربات آزمایشی: " + error.message);
    } finally {
      botBusy = false;
    }
  };
  const restoreBotState = currentStatus();
  if (restoreBotState.running) {
    set("status", {
      ...restoreBotState, running: false,
      logs: ["پس از بازشدن دوبارهٔ سایت، ربات متوقف شد.", ...(restoreBotState.logs || [])].slice(0, 50),
    });
  }
  window.AriuEngine = { analyze: computeAnalysis, backtest };
  const app = {
    user: () => read("auth", null)?.user || storage.getItem("ariu.user") || "",
    login: async (user, password) => {
      if (!user.trim() || password.length < 6 || !crypto.subtle) return false;
      const saved = read("auth", null);
      if (!saved) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const key = await deriveKey(password, salt, "encrypt");
        const hash = await crypto.subtle.encrypt({ name: "AES-GCM", iv: salt }, key, new Uint8Array([1]));
        write("auth", { user: user.trim(), salt: toBase64(salt), proof: toBase64(hash) });
        return true;
      }
      if (user.trim() !== saved.user) return false;
      const salt = fromBase64(saved.salt);
      const key = await deriveKey(password, salt, "encrypt");
      const proof = await crypto.subtle.encrypt({ name: "AES-GCM", iv: salt }, key, new Uint8Array([1]));
      return secureEqual(toBase64(proof), saved.proof);
    },
    change: async (oldPassword, newUser, newPassword) => {
      const saved = read("auth", null);
      if (!saved || newPassword && newPassword.length < 6) return false;
      if (!await app.login(saved.user, oldPassword)) return false;
      const password = newPassword || oldPassword;
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const key = await deriveKey(password, salt, "encrypt");
      const proof = await crypto.subtle.encrypt({ name: "AES-GCM", iv: salt }, key, new Uint8Array([1]));
      write("auth", { user: newUser.trim() || saved.user, salt: toBase64(salt), proof: toBase64(proof) });
      return true;
    },
    conf: () => JSON.stringify(get("conf")),
    setConf: (req, th, sl, tp) => {
      set("conf", { ...get("conf"), req, th, sl, tp });
      const status = currentStatus();
      if (status.running) set("status", { ...status, threshold: th });
    },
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
    setDayLimit: (value) => set("dayLimit", value),
    setBlack: (value) => set("blacklist", value),
    setMaxOpen: (value) => set("maxOpen", value),
    setScan: (value) => set("scanCap", value),
    setSmartFilter: (value) => set("smartFilter", value),
    smartFilter: () => !!get("smartFilter"),
    setBreakeven: (value) => set("breakeven", value),
    breakeven: () => !!get("breakeven"),
    setBrake: (value) => set("brake", value),
    brake: () => get("brake") || 0,
    setDemo: (amount) => {
      if (currentStatus().running || paperPositions().length || manualPositionsOpen()) {
        unsupported("پیش از بازنشانی، ربات را خاموش و پوزیشن‌ها را ببندید");
        return;
      }
      set("paperPositions", []);
      set("demo", { bal: amount, start: amount, peak: amount, n: 0, w: 0, dd: 0 });
      set("history", []);
      set("demoLog", []);
      set("dayPnl", { day: new Date().toISOString().slice(0, 10), pnl: 0 });
    },
    demo: () => JSON.stringify(get("demo")),
    demoAdd: (amount) => {
      const demo = get("demo");
      demo.bal += amount;
      demo.n++;
      if (amount > 0) demo.w = (demo.w || 0) + 1;
      updateDemoDrawdown(demo);
      set("demo", demo);
      const log = read("demoLog", []);
      log.unshift([Date.now(), amount, demo.bal]);
      set("demoLog", log.slice(0, 200));
    },
    demoLog: () => JSON.stringify(read("demoLog", [])),
    status: () => JSON.stringify(statusView()),
    history: () => JSON.stringify(read("history", [])),
    stop: () => {
      if (botTimer) clearInterval(botTimer);
      botTimer = null;
      const status = currentStatus();
      set("status", { ...status, running: false, symbols: [] });
      appendLog("ربات آزمایشی متوقف شد؛ پوزیشن‌ها باز می‌مانند.");
    },
    start: (live, requested, margin, tf, leverage) => {
      if (live) {
        unsupported("معاملهٔ واقعی؛ سایت عمومی کلید صرافی را نمی‌گیرد");
        return false;
      }
      if (botTimer) clearInterval(botTimer);
      const entered = String(requested || "").toUpperCase();
      let watch = entered.split(",").map((item) => item.trim()).filter(Boolean);
      if (watch.includes("ALLUSDT")) watch = symbols;
      if (watch.includes("ALL-SWAP-USDT")) watch = ["BTC-SWAP-USDT", "ETH-SWAP-USDT", "BNB-SWAP-USDT", "SOL-SWAP-USDT"];
      watch = [...new Set(watch)].slice(0, 12);
      if (!watch.length) {
        window.onErr?.("برای ربات آزمایشی حداقل یک نماد انتخاب کنید.");
        return false;
      }
      const config = get("conf");
      set("status", {
        running: true,
        symbols: watch,
        symbol: watch[0],
        tf: tf || "15m",
        margin: Math.max(1, Number(margin) || 20),
        leverage: Math.min(25, Math.max(1, Number(leverage) || 1)),
        threshold: Number(config.th) || 70,
        maxOpen: Number(get("maxOpen")) || 1,
        logs: currentStatus().logs || [],
      });
      appendLog("ربات آزمایشی روشن شد: " + watch.join(", "));
      paperCycle();
      botTimer = setInterval(paperCycle, 30000);
      return true;
    },
    closePos: async (key) => {
      const selected = paperPositions().filter((item) =>
        key === "*" || item.symbol === key || String(item.id) === String(key));
      for (const position of selected) {
        try {
          const candles = await fetchCandles(position.symbol, "1m", 1);
          closePaperPosition(position, candles.at(-1)[4], "بستن دستی");
        } catch (error) {
          window.onErr?.(`پوزیشن ${position.symbol} بسته نشد: ${error.message}`);
        }
      }
    },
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
    optimize: async (symbol, tf) => {
      try {
        const candles = await fetchCandles(symbol, tf);
        const directions = indicatorDirections(candles);
        const trainEnd = Math.floor(candles.length * .6);
        const validationEnd = Math.floor(candles.length * .8);
        const mask = get("mask");
        const filters = get("filters");
        const config = get("conf");
        const buildConsensus = (threshold, filterMask) => candles.map((_, i) => {
          const enabled = directions.map((series, index) =>
            mask & (1 << index) ? series[i] : 0).filter(Boolean);
          if (!enabled.length) return 0;
          const vote = enabled.filter((value) => value > 0).length * 100 / enabled.length;
          const side = vote >= threshold ? 1 : vote <= 100 - threshold ? -1 : 0;
          if (side && (filterMask & 1) && directions[5][i] !== side) return 0;
          if (side && (filterMask & 2) && directions[13][i] === 0) return 0;
          return side;
        });
        const stats = (result) => ({
          ret: result.total, n: result.trades, w: result.wins,
        });
        const currentSignals = buildConsensus(config.th, filters);
        const now = stats(backtest(
          currentSignals.slice(validationEnd), candles.slice(validationEnd), config.sl, config.tp,
        ));
        let candidate = null, trainBest = 0, candidateSignals = null;
        for (const threshold of [60, 65, 70, 75, 80, 85]) {
          for (const sl of [1, 1.5, 2, 3]) {
            for (const tp of [2, 3, 4, 6]) {
              for (const filterMask of [0, 1, 2, 3]) {
                const signals = buildConsensus(threshold, filterMask);
                const train = stats(backtest(signals.slice(1, trainEnd), candles.slice(1, trainEnd), sl, tp));
                const validation = stats(backtest(
                  signals.slice(trainEnd, validationEnd),
                  candles.slice(trainEnd, validationEnd), sl, tp,
                ));
                if (train.n >= 5 && validation.n >= 5 && train.ret > 0
                    && (!candidate || validation.ret > candidate.validationReturn)) {
                  candidate = { th: threshold, sl, tp, flt: filterMask, validationReturn: validation.ret };
                  trainBest = train.ret;
                  candidateSignals = signals;
                }
              }
            }
          }
        }
        const test = candidate
          ? stats(backtest(
              candidateSignals.slice(validationEnd), candles.slice(validationEnd),
              candidate.sl, candidate.tp,
            ))
          : null;
        const best = candidate && test ? { ...test, th: candidate.th, sl: candidate.sl, tp: candidate.tp, flt: candidate.flt } : null;
        window.onOpt?.({ s: symbol, tf, now, best, train: trainBest });
      } catch (error) {
        window.onErr?.("بهینه‌سازی انجام نشد: " + error.message);
        window.onOpt?.(null);
      }
    },
    mtf: async (symbol) => {
      const result = [];
      const errors = [];
      for (const tf of ["5m", "15m", "1h", "4h", "1d"]) {
        try { result.push([tf, (await signalFor(symbol, tf)).pct]); }
        catch (error) { result.push([tf, -1]); errors.push(`${tf}: ${error.message}`); }
      }
      window.onMtf?.(result);
      if (errors.length) window.onErr?.("بعض تایم‌فریم‌ها داده نگرفتند: " + errors.join(" | "));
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
    backup: async (password, contents) => {
      if (password.length < 6 || !crypto.subtle) return "";
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password, salt, "encrypt");
      const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv }, key, new TextEncoder().encode(contents),
      );
      return JSON.stringify({ v: 1, salt: toBase64(salt), iv: toBase64(iv), data: toBase64(encrypted) });
    },
    restore: async (backup, password) => {
      try {
        const value = JSON.parse(backup);
        if (value.v !== 1 || !crypto.subtle) return "";
        const salt = fromBase64(value.salt);
        const key = await deriveKey(password, salt, "decrypt");
        const clear = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: fromBase64(value.iv) }, key, fromBase64(value.data),
        );
        return new TextDecoder().decode(clear);
      } catch {
        return "";
      }
    },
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
    banner.textContent = "نسخهٔ وب: بک‌تست، تحلیل چنداستراتژی و ربات آزمایشی خودکار؛ ربات فقط تا وقتی این صفحه باز است اجرا می‌شود. معاملهٔ واقعی/API غیرفعال است.";
    banner.style.cssText = "position:sticky;top:0;z-index:40;background:#6b3b12;color:#fff;padding:8px 12px;border-radius:10px;margin-bottom:8px;text-align:center;font-size:13px";
    document.body.prepend(banner);
  });
})();
