"use client";

import React, { useMemo } from "react";
import { fmt } from "@/lib/explorerData";
import { useExplorerTooltip } from "./TooltipContext";
import { FigureCaption } from "./FigureCaption";

interface LogHistogramProps {
  values: number[];
  bins?: number;
  minLog: number;
  maxLog: number;
  unit: string;
  highlightFrom?: number | null;
  fig: string;
  caption: string;
  ariaLabel: string;
  refs?: { val: number; label: string; color: string; textColor: string }[];
}

function fmtEdge(v: number, unit: string) {
  if (v >= 1000) return `${fmt(v, 0)} ${unit}`;
  if (v >= 10) return `${fmt(v, 0)} ${unit}`;
  if (v >= 1) return `${fmt(v, 1)} ${unit}`;
  if (v >= 0.01) return `${fmt(v, 2)} ${unit}`;
  return `${v.toExponential(1)} ${unit}`;
}

export function LogHistogram({
  values,
  bins = 24,
  minLog,
  maxLog,
  unit,
  highlightFrom = null,
  fig,
  caption,
  ariaLabel,
  refs = [],
}: LogHistogramProps) {
  const { show, hide } = useExplorerTooltip();

  const { counts, edges, maxCount } = useMemo(() => {
    const c = new Array(bins).fill(0) as number[];
    const step = (maxLog - minLog) / bins;
    const e = Array.from({ length: bins + 1 }, (_, i) =>
      Math.pow(10, minLog + i * step)
    );
    values.forEach((v) => {
      if (!(v > 0)) return;
      const lg = Math.log10(v);
      let idx = Math.floor((lg - minLog) / step);
      if (idx < 0) idx = 0;
      if (idx >= bins) idx = bins - 1;
      c[idx]++;
    });
    return { counts: c, edges: e, maxCount: Math.max(1, ...c) };
  }, [values, bins, minLog, maxLog]);

  if (values.length === 0) {
    return <div className="empty-state">No positive values in this slice.</div>;
  }

  const w = 540;
  const h = 300;
  const padL = 44;
  const padR = 16;
  const padT = 26;
  const padB = 46;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const colW = plotW / bins;
  const step = (maxLog - minLog) / bins;

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const tickLogs: number[] = [];
  for (let p = Math.ceil(minLog); p <= Math.floor(maxLog); p++) {
    tickLogs.push(p);
  }

  const tableRows = counts
    .map((c, i) =>
      c > 0
        ? [
            `${fmtEdge(edges[i], unit)} – ${fmtEdge(edges[i + 1], unit)}`,
            fmt(c),
            `${fmt((c / values.length) * 100, 1)} %`,
          ]
        : null
    )
    .filter((r): r is string[] => r !== null);

  return (
    <div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        style={{ width: "100%", height: "auto", display: "block" }}
        role="group"
        aria-label={ariaLabel}
      >
        {yTicks.map((t) => {
          const y = padT + plotH - t * plotH;
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                stroke={t === 0 ? "var(--ink)" : "var(--rule)"}
                strokeWidth={t === 0 ? 1 : 0.75}
              />
              <text
                x={padL - 6}
                y={y + 4}
                textAnchor="end"
                className="svg-micro"
              >
                {fmt(Math.round(t * maxCount))}
              </text>
            </g>
          );
        })}

        {tickLogs.map((p) => {
          const x = padL + ((p - minLog) / (maxLog - minLog)) * plotW;
          const v = Math.pow(10, p);
          const lbl =
            p < 0
              ? `${v.toFixed(Math.abs(p))} ${unit}`
              : v >= 1000
              ? `${v / 1000}k ${unit}`
              : `${v} ${unit}`;
          return (
            <text
              key={p}
              x={x}
              y={h - padB + 18}
              textAnchor="middle"
              className="svg-micro"
            >
              {lbl}
            </text>
          );
        })}

        {refs.map((ref) => {
          if (!(ref.val > 0)) return null;
          const lg = Math.log10(ref.val);
          if (lg < minLog || lg > maxLog) return null;
          const rx = padL + ((lg - minLog) / (maxLog - minLog)) * plotW;
          return (
            <g key={ref.label}>
              <line
                x1={rx}
                y1={padT}
                x2={rx}
                y2={padT + plotH}
                stroke={ref.color}
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <text
                x={Math.min(w - padR - 4, rx + 4)}
                y={padT - 8}
                className="svg-micro"
                style={{ fill: ref.textColor, fontWeight: 600 }}
              >
                {ref.label}
              </text>
            </g>
          );
        })}

        {counts.map((c, i) => {
          const bh = (c / maxCount) * plotH;
          const x = padL + i * colW + 1;
          const bw = Math.max(2, colW - 2);
          const y = padT + plotH - bh;
          const lo = edges[i];
          const hi = edges[i + 1];
          const isHighlight = highlightFrom !== null && lo >= highlightFrom;
          const pct = ((c / values.length) * 100).toFixed(1);
          const rangeLbl = `${fmtEdge(lo, unit)} – ${fmtEdge(hi, unit)}`;
          const info = {
            cat: rangeLbl,
            val: `${fmt(c)} assets`,
            sub: `${pct} % of n = ${fmt(values.length)} (${isHighlight ? "Outlier tail" : "Log₁₀ bin"})`,
          };
          return (
            <rect
              key={i}
              x={x}
              y={c > 0 ? y : padT + plotH}
              width={bw}
              height={c > 0 ? Math.max(2, bh) : 0}
              fill={isHighlight ? "var(--vermilion)" : "var(--violet)"}
              tabIndex={0}
              role="img"
              aria-label={`${rangeLbl}: ${fmt(c)} assets`}
              style={{ cursor: "pointer" }}
              onPointerEnter={(e) => show(e.currentTarget, info, e)}
              onPointerMove={(e) => show(e.currentTarget, info, e)}
              onPointerLeave={hide}
              onFocus={(e) => show(e.currentTarget, info)}
              onBlur={hide}
            />
          );
        })}

        <text x={padL} y={h - 6} className="svg-micro">
          {`Log₁₀ scale (${fmt(values.length)} assets, ${bins} bins, step 10^${step.toFixed(2)})`}
        </text>
      </svg>

      <FigureCaption
        fig={fig}
        caption={caption}
        cols={[
          { label: `Range (${unit})`, num: false },
          { label: "Assets (n)", num: true },
          { label: "Share (%)", num: true },
        ]}
        rows={tableRows}
      />
    </div>
  );
}
