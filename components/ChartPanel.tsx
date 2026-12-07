"use client";

// TradingView Lightweight Charts preview (official lightweight-charts package).
// This is the DEMO preview engine with deterministic fixture candles.
// Advanced Charts is a separate, larger integration — recorded as SETUP_REQUIRED.

import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  HistogramSeries,
  LineSeries,
  createChart,
  type IChartApi,
  type ISeriesApi,
} from "lightweight-charts";
import { getBars, RESOLUTIONS, type Resolution } from "@/lib/charts";
import type { Token } from "@/lib/types";

export default function ChartPanel({ token }: { token: Token }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | ISeriesApi<"Line"> | null>(null);
  const volumeRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const [resolution, setResolution] = useState<Resolution>("1h");
  const [mode, setMode] = useState<"candle" | "line">("candle");

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: "#ffffff" }, textColor: "#6b7280" },
      grid: { vertLines: { color: "#f4f4f6" }, horzLines: { color: "#f4f4f6" } },
      width: containerRef.current.clientWidth,
      height: 360,
      timeScale: { timeVisible: true },
    });
    chartRef.current = chart;
    const onResize = () => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth });
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    if (seriesRef.current) {
      chart.removeSeries(seriesRef.current);
      seriesRef.current = null;
    }
    if (volumeRef.current) {
      chart.removeSeries(volumeRef.current);
      volumeRef.current = null;
    }
    const bars = getBars(token, resolution);
    const volume = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "",
    });
    volume.priceScale().applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
    volume.setData(
      bars.map((b) => ({
        time: b.time as never,
        value: b.volume,
        color: b.close >= b.open ? "#15803d55" : "#b91c1c55",
      }))
    );
    volumeRef.current = volume;
    if (mode === "candle") {
      const s = chart.addSeries(CandlestickSeries, {
        upColor: "#15803d",
        downColor: "#b91c1c",
        wickUpColor: "#15803d",
        wickDownColor: "#b91c1c",
        borderVisible: false,
      });
      s.setData(bars.map((b) => ({ ...b, time: b.time as never })));
      seriesRef.current = s;
    } else {
      const s = chart.addSeries(LineSeries, { color: "#6d28d9", lineWidth: 2 });
      s.setData(bars.map((b) => ({ time: b.time as never, value: b.close })));
      seriesRef.current = s;
    }
    chart.timeScale().fitContent();
  }, [token, resolution, mode]);

  return (
    <div>
      <div className="toolbar" style={{ marginTop: 0 }}>
        <span className="small">
          <strong>Lightweight Charts preview</strong> — DEMO candles for {token.symbol}. Advanced
          Charts: setup required.
        </span>
        <span style={{ flex: 1 }} />
        <div className="chip-row" role="group" aria-label="Resolution">
          {RESOLUTIONS.map((r) => (
            <button
              key={r}
              className={`chip${resolution === r ? " active" : ""}`}
              onClick={() => setResolution(r)}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="chip-row" role="group" aria-label="Chart type">
          <button className={`chip${mode === "candle" ? " active" : ""}`} onClick={() => setMode("candle")}>
            Candles
          </button>
          <button className={`chip${mode === "line" ? " active" : ""}`} onClick={() => setMode("line")}>
            Line
          </button>
        </div>
      </div>
      <div ref={containerRef} style={{ width: "100%", height: 360 }} aria-label={`Price chart for ${token.name}`} />
      <p className="small muted" style={{ marginTop: 6 }}>
        Source: DEMO fixture data for {token.symbol} on GIWA Sepolia (chain 91342). Times are UTC.
        TradingView Lightweight Charts — see attribution in the chart library license.
      </p>
    </div>
  );
}
