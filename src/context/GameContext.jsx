import { createContext, useContext, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";

const GameContext = createContext(null);
export const useGame = () => useContext(GameContext);

// const marketTimes = () => {
//   const start = dayjs().hour(9).minute(30).second(0).millisecond(0);
//   const end = dayjs().hour(16).minute(0).second(0).millisecond(0);
//   return { start, end };
// };

const marketTimes = () => {
  const start = dayjs().hour(0).minute(0).second(0).millisecond(0); // 12:00 AM
  const end = dayjs().hour(21).minute(0).second(0).millisecond(0); // 9:00 PM
  return { start, end };
};
const fmt = (n) => +n.toFixed(2);

function makeCandle(time, open) {
  const spread = (Math.random() - 0.5) * 0.6;
  const close = Math.max(1, open + spread);
  const high = Math.max(open, close) + Math.random() * 0.2;
  const low = Math.min(open, close) - Math.random() * 0.2;
  return {
    time: Math.floor(time.unix()),
    open: fmt(open),
    high: fmt(high),
    low: fmt(low),
    close: fmt(close),
  };
}

export function GameProvider({ children }) {
  const { start, end } = useMemo(marketTimes, []);
  const [candles, setCandles] = useState([]);
  const [balance, setBalance] = useState(100000); /// start with $100000
  const [position, setPosition] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isOpen, setIsOpen] = useState(
    () => dayjs().isAfter(start) && dayjs().isBefore(end)
  );
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [error, setError] = useState("");

  // --- Seed historical data ---
  useEffect(() => {
    const seed = [];
    const base = 100 + Math.random() * 10; /// Pick a random starting price between 100 and 110.
    const until = dayjs().isAfter(end)
      ? end
      : dayjs().isBefore(start)
      ? start
      : dayjs();
    let lastClose = base;
    for (
      let t = start;
      t.isBefore(until) || t.isSame(until);
      t = t.add(1, "second")
    ) {
      const candle = makeCandle(t, lastClose);
      seed.push(candle);
      lastClose = candle.close;
    }
    setCandles(seed);
  }, [start, end]);

  // --- Live candles ---
  useEffect(() => {
    if (!isOpen) return;
    const id = setInterval(() => {
      const now = dayjs();
      if (!now.isAfter(start) || now.isAfter(end)) {
        clearInterval(id);
        setIsOpen(false);
        setTimeout(() => finalizeDay(), 50);
        return;
      }
      setCandles((prev) => {
        const t = Math.floor(dayjs().unix());
        if (prev.length && prev[prev.length - 1].time === t) {
          // replace the last candle instead of appending
          const updated = [...prev];
          updated[updated.length - 1] = makeCandle(
            dayjs(),
            prev[prev.length - 1].close
          );
          return updated;
        }
        return [...prev, makeCandle(dayjs(), prev[prev.length - 1].close)];
        // const last = prev[prev.length - 1] ?? { close: 100 };
        // const candle = makeCandle(now, last.close);
        // return [...prev.slice(-6000), candle]; // keep last N
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isOpen, start, end]);

  const lastPrice = candles.at(-1)?.close ?? 0;
  const unrealized = position
    ? fmt((lastPrice - position.entryPrice) * position.qty)
    : 0;

  const buy = () => {
    setError("");
    if (!isOpen) return setError("Market is closed");
    if (position) return setError("Already have open position");
    const price = lastPrice;
    const qty = 10;
    const cost = price * qty;
    if (balance < cost) return setError("Insufficient funds to buy");

    setPosition({
      entryPrice: price,
      qty,
      entryTime: Math.floor(dayjs().unix()),
    });
    setBalance((b) => fmt(b - cost));
    setOrders((o) => [
      ...o,
      { side: "BUY", time: Math.floor(dayjs().unix()), price, qty },
    ]);
  };

  const sell = () => {
    setError("");
    if (!position) return setError("No open position to sell");
    const price = lastPrice;
    const { qty, entryPrice } = position;
    const pnl = fmt((price - entryPrice) * qty);
    const proceeds = fmt(price * qty);

    setPosition(null);
    setBalance((b) => fmt(b + proceeds));
    setOrders((o) => [
      ...o,
      { side: "SELL", time: Math.floor(dayjs().unix()), price, qty, pnl },
    ]);
  };

  const finalizeDay = () => {
    if (position) sell();
    setSummaryOpen(true);
  };

  return (
    <GameContext.Provider
      value={{
        start,
        end,
        isOpen,
        candles,
        balance,
        position,
        orders,
        unrealized,
        lastPrice,
        buy,
        sell,
        error,
        setError,
        summaryOpen,
        setSummaryOpen,
        finalizeDay,
        realizedPnL: orders.reduce((acc, o) => acc + (o.pnl ?? 0), 0),
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
