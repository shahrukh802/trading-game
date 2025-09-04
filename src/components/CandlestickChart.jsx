import { useEffect, useRef } from "react";
import { createChart, CandlestickSeries } from "lightweight-charts";
import { useGame } from "../context/GameContext";

const chartOptions = {
  layout: {
    textColor: "black",
    background: { type: "solid", color: "white" },
  },
  timeScale: { timeVisible: true, secondsVisible: true },
  height: 400,
};

export default function CandlestickChart() {
  const { candles } = useGame();
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const lastCountRef = useRef(0);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, chartOptions);
    const series = chart.addSeries(CandlestickSeries);
    chartRef.current = chart;
    seriesRef.current = series;
    const ro = new ResizeObserver(() =>
      chart.applyOptions({ width: containerRef.current.clientWidth })
    );
    ro.observe(containerRef.current);
    return () => {
      ro.disconnect();
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!seriesRef.current || !candles.length) return;
    seriesRef.current.setData(candles);
    chartRef.current?.timeScale().scrollToRealTime(); // auto-scroll
  }, [candles]);

  return <div ref={containerRef} style={{ width: "100%" }} />;
}
