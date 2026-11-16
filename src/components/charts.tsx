"use client";

import { useMemo, useState } from "react";
import { series, mulberry32 } from "@/lib/rng";
import { Segmented } from "./ui-client";
import { cx } from "./ui";

function PctPnl({ value, suffix }: { value: number; suffix?: string }) {
  const up = value > 0;
  const flat = value === 0;
  return (
    <div className={cx("font-mono text-base font-bold tabular", flat ? "text-text-tertiary" : up ? "text-gain" : "text-loss")}>
      {up ? "+" : flat ? "" : "−"}
      {Math.abs(value).toFixed(2)}
      {suffix ?? "%"}
    </div>
  );
}

/* ------------------------------ Equity chart ------------------------------- */

export type EquityRange = "1W" | "1M" | "3M" | "1Y" | "All";
export type EquitySeriesMap = Partial<Record<EquityRange, { portfolio: number[]; spy: number[] }>>;

const RANGE_POINTS: Record<EquityRange, number> = { "1W": 7, "1M": 22, "3M": 66, "1Y": 52, All: 80 };
const RANGE_SEED: Record<EquityRange, number> = { "1W": 11, "1M": 22, "3M": 33, "1Y": 44, All: 55 };

function buildSyntheticEquitySeries(range: EquityRange) {
  const n = RANGE_POINTS[range];
  const seed = RANGE_SEED[range];
  const portfolio = series(n, seed, 2.6, 0.18);
  const spy = series(n, seed + 500, 1.6, 0.07);
  return { portfolio, spy };
}

export function EquityChart({
  ranges = ["1W", "1M", "3M", "1Y", "All"],
  defaultRange = "1M",
  showRangeStats = true,
  data,
}: {
  ranges?: EquityRange[];
  defaultRange?: EquityRange;
  showRangeStats?: boolean;
  /** Real portfolio-history data, keyed by range. Falls back to a synthetic walk for any range not present. */
  data?: EquitySeriesMap;
}) {
  const [range, setRange] = useState<EquityRange>(defaultRange);
  const { pD, sD, areaD, retPort, retSpy } = useMemo(() => {
    const w = 760,
      h = 220,
      pad = 10;
    const { portfolio, spy } = data?.[range] ?? buildSyntheticEquitySeries(range);
    const all = portfolio.concat(spy);
    const min = Math.min(...all);
    const max = Math.max(...all);
    const spanV = max - min || 1;
    const toPts = (vals: number[]) => {
      const step = (w - pad * 2) / (vals.length - 1);
      return vals.map((v, i) => [pad + i * step, pad + (h - pad * 2) * (1 - (v - min) / spanV)] as const);
    };
    const pPts = toPts(portfolio);
    const sPts = toPts(spy);
    const toD = (pts: readonly (readonly [number, number])[]) => "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L");
    const pD = toD(pPts);
    const sD = toD(sPts);
    const areaD = `${pD} L${pPts[pPts.length - 1][0].toFixed(1)},${h - pad} L${pPts[0][0].toFixed(1)},${h - pad} Z`;
    const retPort = ((portfolio[portfolio.length - 1] - portfolio[0]) / portfolio[0]) * 100;
    const retSpy = ((spy[spy.length - 1] - spy[0]) / spy[0]) * 100;
    return { portfolio, spy, pD, sD, areaD, retPort, retSpy, w, h, pad };
  }, [range, data]);

  const w = 760,
    h = 220,
    pad = 10;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-5 text-xs text-text-secondary">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 rounded-sm bg-accent" /> Portfolio
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 rounded-sm" style={{ background: "repeating-linear-gradient(to right, var(--benchmark) 0 4px, transparent 4px 7px)" }} /> SPY
          </span>
        </div>
        <Segmented size="sm" value={range} onChange={setRange} options={ranges.map((r) => ({ value: r, label: r }))} />
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" role="img" aria-label="Portfolio vs SPY equity curve, rebased to 100">
        <defs>
          <linearGradient id="eqfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[1, 2, 3].map((g) => (
          <line key={g} x1={pad} x2={w - pad} y1={pad + ((h - pad * 2) * g) / 4} y2={pad + ((h - pad * 2) * g) / 4} stroke="var(--grid-line)" />
        ))}
        <path d={areaD} fill="url(#eqfill)" stroke="none" />
        <path d={sD} fill="none" stroke="var(--benchmark)" strokeWidth={1.75} strokeDasharray="4 4" strokeLinecap="round" />
        <path d={pD} fill="none" stroke="var(--accent)" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {showRangeStats && (
        <div className="mt-4 flex gap-8 border-t border-border pt-4">
          <div>
            <PctPnl value={retPort} />
            <div className="text-[11px] text-text-tertiary">Return ({range})</div>
          </div>
          <div>
            <PctPnl value={retPort - retSpy} suffix=" pts" />
            <div className="text-[11px] text-text-tertiary">vs SPY</div>
          </div>
          <div>
            <div className="font-mono text-base font-bold tabular">
              100 → {(100 + retPort).toFixed(1)}
            </div>
            <div className="text-[11px] text-text-tertiary">Rebased to 100</div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------- Candlestick chart ------------------------------ */

export type CandleRange = "1D" | "1W" | "1M" | "3M" | "1Y" | "5Y";
export type CandleBar = { o: number; h: number; l: number; c: number; v: number };
export type CandleDataMap = Partial<Record<CandleRange, CandleBar[]>>;

const CANDLE_COUNT: Record<CandleRange, number> = { "1D": 48, "1W": 28, "1M": 46, "3M": 64, "1Y": 52, "5Y": 60 };

export function CandlestickChart({ defaultRange = "1M", data }: { defaultRange?: CandleRange; data?: CandleDataMap }) {
  const [range, setRange] = useState<CandleRange>(defaultRange);
  const svg = useMemo(() => {
    const real = data?.[range];
    return real && real.length > 0 ? renderCandleSvg(real) : buildCandles(CANDLE_COUNT[range]);
  }, [range, data]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-5 text-xs text-text-secondary">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 rounded-sm bg-gain" /> Up bar
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 rounded-sm bg-loss" /> Down bar
          </span>
          <span className="text-text-tertiary">Volume below</span>
        </div>
        <Segmented size="sm" value={range} onChange={setRange} options={(["1D", "1W", "1M", "3M", "1Y", "5Y"] as CandleRange[]).map((r) => ({ value: r, label: r }))} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}

function buildCandles(n: number) {
  const rnd = mulberry32(99 + n);
  let price = 182;
  const bars: CandleBar[] = [];
  for (let i = 0; i < n; i++) {
    const o = price;
    const chg = (rnd() - 0.48) * 4.2;
    const c = o + chg;
    const hi = Math.max(o, c) + rnd() * 1.8;
    const lo = Math.min(o, c) - rnd() * 1.8;
    bars.push({ o, c, h: hi, l: lo, v: 20 + rnd() * 80 });
    price = c;
  }
  return renderCandleSvg(bars);
}

function renderCandleSvg(bars: CandleBar[]) {
  const n = bars.length;
  const w = 760,
    h = 260,
    padTop = 10,
    priceH = 170,
    volTop = 192,
    volH = 56;
  const allHi = Math.max(...bars.map((b) => b.h));
  const allLo = Math.min(...bars.map((b) => b.l));
  const spanV = allHi - allLo || 1;
  const maxVol = Math.max(...bars.map((b) => b.v));
  const slot = (w - 20) / n;
  const bw = Math.max(2.5, slot * 0.56);
  const y = (v: number) => padTop + priceH * (1 - (v - allLo) / spanV);

  let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" role="img" aria-label="Candlestick price chart with volume">`;
  for (let gl = 0; gl < 4; gl++) {
    const gy = padTop + (priceH * gl) / 3;
    svg += `<line x1="10" x2="${w - 10}" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}" stroke="var(--grid-line)"/>`;
  }
  bars.forEach((b, i) => {
    const cx = 10 + i * slot + slot / 2;
    const up = b.c >= b.o;
    const col = up ? "var(--gain)" : "var(--loss)";
    svg += `<line x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${y(b.h).toFixed(1)}" y2="${y(b.l).toFixed(1)}" stroke="${col}" stroke-width="1"/>`;
    const yo = y(b.o),
      yc = y(b.c);
    const top = Math.min(yo, yc);
    const bh = Math.max(1.2, Math.abs(yo - yc));
    svg += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}" rx="1"/>`;
    const vh = (b.v / maxVol) * volH;
    svg += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${(volTop + volH - vh).toFixed(1)}" width="${bw.toFixed(1)}" height="${vh.toFixed(1)}" fill="${col}" opacity="0.35" rx="1"/>`;
  });
  svg += "</svg>";
  return svg;
}

/* ------------------------------ Drawdown chart -------------------------------- */

function buildSyntheticDrawdown() {
  const rnd = mulberry32(321);
  const n = 90;
  let peak = 100;
  let v = 100;
  const vals: number[] = [];
  for (let i = 0; i < n; i++) {
    v = v + (rnd() - 0.46) * 2.1;
    peak = Math.max(peak, v);
    vals.push(((v - peak) / peak) * 100);
  }
  return vals;
}

export function DrawdownChart({ data }: { data?: number[] }) {
  const svg = useMemo(() => {
    const w = 760,
      h = 140,
      pad = 10;
    const vals = data && data.length > 1 ? data : buildSyntheticDrawdown();
    const min = Math.min(...vals);
    const step = (w - pad * 2) / (vals.length - 1);
    const pts = vals.map((val, i) => [pad + i * step, pad + (h - pad * 2) * (val / (min || -1))] as const);
    const d = "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L");
    const areaD = `${d} L${pts[pts.length - 1][0].toFixed(1)},${pad} L${pts[0][0].toFixed(1)},${pad} Z`;
    return { d, areaD, w, h, pad, min };
  }, [data]);

  return (
    <div>
      <svg viewBox={`0 0 ${svg.w} ${svg.h}`} width="100%" height={svg.h} preserveAspectRatio="none" role="img" aria-label="Drawdown from peak equity over time">
        <line x1={svg.pad} x2={svg.w - svg.pad} y1={svg.pad} y2={svg.pad} stroke="var(--grid-line)" />
        <path d={svg.areaD} fill="var(--loss)" opacity={0.14} />
        <path d={svg.d} fill="none" stroke="var(--loss)" strokeWidth={1.75} strokeLinecap="round" />
      </svg>
    </div>
  );
}
