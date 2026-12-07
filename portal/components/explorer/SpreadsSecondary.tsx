"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { fmt, LiveCatalogData, ScatterShape } from "@/lib/explorerData";
import { useExplorerTooltip } from "./TooltipContext";
import { FigureCaption } from "./FigureCaption";
import { AnimatedRotNum } from "./RotatedBars";
import { LogHistogram } from "./LogHistogram";

function scaleLinear(d0: number, d1: number, r0: number, r1: number) {
  const span = d1 - d0 || 1;
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0);
}

function wrapWords(str: string, maxChars: number) {
  const words = str.split(" ");
  const lines: string[] = [];
  let cur = "";
  words.forEach((word) => {
    const next = cur ? `${cur} ${word}` : word;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  });
  if (cur) lines.push(cur);
  return lines;
}

function hmBinStyle(v: number) {
  if (v >= 80) return { bg: "var(--violet-600)", fg: "var(--white)" };
  if (v >= 65) return { bg: "var(--violet-500)", fg: "var(--white)" };
  if (v >= 45) return { bg: "var(--violet-400)", fg: "var(--ink)" };
  if (v >= 25) return { bg: "var(--violet-300)", fg: "var(--ink)" };
  if (v >= 10) return { bg: "var(--violet-200)", fg: "var(--ink)" };
  return { bg: "var(--violet-100)", fg: "var(--ink)" };
}

export function SpreadsSecondary({
  data,
  revealedSections,
}: {
  data: LiveCatalogData | null;
  revealedSections: Record<string, boolean>;
}) {
  const { show, hide } = useExplorerTooltip();

  const s06Rev = Boolean(revealedSections["s06"]);
  const s07Rev = Boolean(revealedSections["s07"]);
  const s08Rev = Boolean(revealedSections["s08"]);
  const s09Rev = Boolean(revealedSections["s09"]);

  const kpis = data?.kpis;
  const volumeWaves = data?.volumeWaves;
  const exposureHeatmap = data?.exposureHeatmap;
  const waffleData = data?.waffleData;
  const waffleKeys = data?.waffleKeys || ["All Catalog"];
  const likertData = data?.likertData;
  const failingRules = data?.failingRules;
  const pricingScatter = data?.pricingScatter;

  // ---------------- SECTION 06: SCROLLYTELLING PACKAGING WAVES ----------------
  const [stepIdx, setStepIdx] = useState(0);
  const [volMode, setVolMode] = useState<"abs" | "share">("abs");
  const [activeVolKeys, setActiveVolKeys] = useState<string[]>([
    "auto",
    "wf",
    "km",
    "hi",
  ]);
  const [s06CrosshairX, setS06CrosshairX] = useState<number | null>(null);
  const s06HostRef = useRef<HTMLDivElement | null>(null);
  const [s06W, setS06W] = useState(540);
  const stepBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const colHitRefs = useRef<(SVGRectElement | null)[]>([]);

  useEffect(() => {
    const el = s06HostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setS06W(Math.max(280, el.clientWidth));
    });
    ro.observe(el);
    if (el.clientWidth > 0) setS06W(Math.max(280, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const btns = stepBtnRefs.current.filter(
      (b): b is HTMLButtonElement => b !== null
    );
    if (!btns.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (window.innerWidth < 768) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step"));
            if (!Number.isNaN(idx)) setStepIdx(idx);
          }
        });
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    );
    btns.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  const isVolSeriesHighlighted = (key: string) => {
    if (stepIdx === 0) return key === "auto";
    if (stepIdx === 1) return key === "wf";
    return true;
  };

  const s06Geom = useMemo(() => {
    const w = s06W;
    const h = 360;
    const padL = 48;
    const padR = w < 400 ? 18 : 12;
    const padT = 34;
    const padB = 44;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const years = volumeWaves?.years || [];
    const series = volumeWaves?.series || [];
    const maxVal =
      volMode === "share"
        ? 100
        : Math.max(
            100,
            ...years.map((yr) =>
              series
                .filter((s) => activeVolKeys.includes(s.key))
                .reduce((a, s) => a + yr[s.key], 0)
            )
          );
    const yMax = volMode === "share" ? 100 : Math.ceil(maxVal / 500) * 500 || 500;
    const yScale = scaleLinear(0, yMax, padT + plotH, padT);
    const stepTick = Math.max(250, Math.round(yMax / 4 / 250) * 250);
    const ticks: number[] =
      volMode === "share" ? [0, 25, 50, 75, 100] : [0];
    if (volMode !== "share") {
      for (let t = stepTick; t <= yMax + 50; t += stepTick) ticks.push(t);
    }
    const slotW = plotW / Math.max(1, years.length);
    const barW = Math.max(18, Math.min(48, slotW * 0.68));
    const compact = slotW < 46;
    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      yScale,
      ticks,
      slotW,
      barW,
      compact,
    };
  }, [s06W, volMode, activeVolKeys, volumeWaves]);

  // ---------------- SECTION 07: FEATURE HEATMAP ----------------
  const [hmSortCol, setHmSortCol] = useState<number | null>(null);
  const [hmSortDir, setHmSortDir] = useState<"asc" | "desc">("desc");
  const [hmThreshold, setHmThreshold] = useState(0);
  const [hmFocusCell, setHmFocusCell] = useState<{
    r: number;
    c: number;
  } | null>(null);
  const hmBtnRefs = useRef<(HTMLButtonElement | null)[][]>([]);

  const sortedHmRows = useMemo(() => {
    if (!exposureHeatmap) return [];
    const rows = [...exposureHeatmap.rows];
    if (hmSortCol !== null) {
      rows.sort((a, b) =>
        hmSortDir === "desc"
          ? b.vals[hmSortCol] - a.vals[hmSortCol]
          : a.vals[hmSortCol] - b.vals[hmSortCol]
      );
    }
    return rows;
  }, [exposureHeatmap, hmSortCol, hmSortDir]);

  const hmTotalCells =
    (exposureHeatmap?.rows.length || 0) * (exposureHeatmap?.cols.length || 0);

  const hmThresholdCount = useMemo(() => {
    if (!exposureHeatmap) return 0;
    let cnt = 0;
    exposureHeatmap.rows.forEach((r) =>
      r.vals.forEach((v) => {
        if (v >= hmThreshold) cnt++;
      })
    );
    return cnt;
  }, [exposureHeatmap, hmThreshold]);

  // ---------------- SECTION 08: WAFFLE + DIVERGING BARS + RULES ----------------
  const [waffleSeg, setWaffleSeg] = useState<string>("All Catalog");
  const [likertSort, setLikertSort] = useState<"original" | "agree">("original");
  const [s08bMode, setS08bMode] = useState<"domain" | "rules">("domain");
  const s08bHostRef = useRef<HTMLDivElement | null>(null);
  const [s08bW, setS08bW] = useState(540);

  useEffect(() => {
    const el = s08bHostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setS08bW(Math.max(280, el.clientWidth));
    });
    ro.observe(el);
    if (el.clientWidth > 0) setS08bW(Math.max(280, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const activeWaffleSeg = waffleData?.[waffleSeg] ? waffleSeg : "All Catalog";
  const waffleObj = waffleData?.[activeWaffleSeg];
  const waffleGridSize = 10 * 24 - 4;

  const sortedLikert = useMemo(() => {
    if (!likertData) return [];
    const list = [...likertData];
    if (likertSort === "agree") {
      list.sort((a, b) => b.vals[3] + b.vals[4] - (a.vals[3] + a.vals[4]));
    }
    return list;
  }, [likertData, likertSort]);

  const likertCats = [
    { label: "< 30% (Fail)", color: "var(--vermilion)" },
    { label: "30–49% (Low)", color: "var(--vermilion-tint)" },
    { label: "50–59% (Mid)", color: "var(--neutral-data)" },
    { label: "60–74% (Good)", color: "var(--violet-tint)" },
    { label: "75–100% (High)", color: "var(--violet)" },
  ];

  const likertGeom = useMemo(() => {
    const w = s08bW;
    const isCompact = w < 460;
    const topPad = 8;
    const sidePad = isCompact ? 36 : 42;
    const chartW = w - sidePad * 2;
    const cx = w / 2;
    const pxPerPct = chartW / 170;
    const maxChars = Math.max(32, Math.floor(w / 6.8));
    let yCursor = topPad;
    const items = sortedLikert.map((row) => {
      const lines = isCompact ? wrapWords(row.text, maxChars) : [row.text];
      const labelH = lines.length > 1 ? 34 : 20;
      const rH = labelH + 40;
      const yTop = yCursor;
      yCursor += rH;
      const [sd, d, n, a, sa] = row.vals;
      const leftStart = cx - (sd + d + n / 2) * pxPerPct;
      const disNet = sd + d;
      const agrNet = a + sa;
      return { row, lines, labelH, rH, yTop, leftStart, disNet, agrNet };
    });
    return { w, isCompact, cx, pxPerPct, items, totalH: yCursor + 6 };
  }, [s08bW, sortedLikert]);

  const rulesTotalFailures = useMemo(
    () => (failingRules || []).reduce((s, r) => s + r.count, 0),
    [failingRules]
  );

  // ---------------- SECTION 09: SCATTER + OLS + LOG HISTOGRAM ----------------
  const [s09View, setS09View] = useState<"scatter" | "hist">("scatter");
  const [activeSectors, setActiveSectors] = useState<string[]>([
    "Automotive & Tools",
    "Hospital & Medical",
    "Warehouse & Logistics",
    "Isaac & Core Sim",
    "Kitchen & Dining",
  ]);
  const [minTexScore, setMinTexScore] = useState(0);
  const [showTrend, setShowTrend] = useState(true);
  const s09HostRef = useRef<HTMLDivElement | null>(null);
  const [s09W, setS09W] = useState(540);
  const scatterPtRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const el = s09HostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setS09W(Math.max(280, el.clientWidth));
    });
    ro.observe(el);
    if (el.clientWidth > 0) setS09W(Math.max(280, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const sectorMap = useMemo(
    () =>
      Object.fromEntries(
        (pricingScatter?.sectors || []).map((s) => [s.name, s])
      ),
    [pricingScatter]
  );

  const visibleDeals = useMemo(
    () =>
      (pricingScatter?.deals || []).filter(
        (d) => activeSectors.includes(d.sector) && d.score >= minTexScore
      ),
    [pricingScatter, activeSectors, minTexScore]
  );

  const ols = useMemo(() => {
    const n = visibleDeals.length;
    if (n < 2) return null;
    let sx = 0,
      sy = 0,
      sxx = 0,
      sxy = 0;
    visibleDeals.forEach((p) => {
      sx += p.score;
      sy += p.bps;
      sxx += p.score * p.score;
      sxy += p.score * p.bps;
    });
    const mx = sx / n;
    const my = sy / n;
    const den = sxx - n * mx * mx;
    if (Math.abs(den) < 1e-9) return null;
    const slope = (sxy - n * mx * my) / den;
    const intercept = my - slope * mx;
    let ssRes = 0,
      ssTot = 0;
    visibleDeals.forEach((p) => {
      const pred = slope * p.score + intercept;
      ssRes += (p.bps - pred) ** 2;
      ssTot += (p.bps - my) ** 2;
    });
    const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 1;
    return { slope, intercept, r2 };
  }, [visibleDeals]);

  const s09Geom = useMemo(() => {
    const w = s09W;
    const h = 360;
    const padL = 48;
    const padR = 18;
    const padT = 20;
    const padB = 40;
    const xScale = scaleLinear(0, 260, padL, w - padR);
    const yScale = scaleLinear(0, 520, h - padB, padT);
    return { w, h, padL, padR, padT, padB, xScale, yScale };
  }, [s09W]);

  const sizeHistValues = useMemo(() => {
    if (!data) return [];
    return data.catalog
      .map((r) => r.sizeMB)
      .filter((v): v is number => typeof v === "number" && v > 0);
  }, [data]);

  function renderScatterShape(
    shape: ScatterShape,
    cx: number,
    cy: number,
    color: string,
    active: boolean
  ) {
    const fill =
      shape === "hollow"
        ? "var(--paper)"
        : active
        ? color
        : "var(--neutral-data)";
    const stroke =
      shape === "hollow"
        ? active
          ? "var(--ink-3)"
          : "var(--neutral-data)"
        : "none";
    if (shape === "circle" || shape === "hollow") {
      return (
        <circle
          cx={cx}
          cy={cy}
          r={5}
          fill={fill}
          stroke={stroke}
          strokeWidth={shape === "hollow" ? 2 : 0}
        />
      );
    }
    if (shape === "square") {
      return <rect x={cx - 5} y={cy - 5} width={10} height={10} fill={fill} />;
    }
    if (shape === "triangle") {
      const pts = `${cx},${cy - 6} ${cx + 5.5},${cy + 4.5} ${cx - 5.5},${cy + 4.5}`;
      return <polygon points={pts} fill={fill} />;
    }
    const pts = `${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`;
    return <polygon points={pts} fill={fill} />;
  }

  return (
    <>
      {/* SECTION 06: SCROLLYTELLING PACKAGING WAVES */}
      <section
        className={`spread spread--spined ${s06Rev ? "is-in" : ""}`}
        id="s06"
        aria-labelledby="h06"
        data-sec-index="5"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid scrolly-grid-mid">
            <div className="page-left">
              <p className="kicker">06 — Packaging Waves</p>
              <h2 className="headline-h2" id="h06" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">
                    {volumeWaves?.years.length || 6} ingestion
                  </span>
                </span>
                <span className="line">
                  <span className="line-inner">waves shifted</span>
                </span>
                <span className="line">
                  <span className="line-inner">domain mix.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <p className="body-single">
                Scroll or select each step to trace how Automotive, Warehouse
                &amp; Food, Kitchen &amp; Marbles, and Isaac &amp; Hospital
                domains arrived across {volumeWaves?.years.length || 6} packaging
                waves.
              </p>
              <div className="scrolly-mobile-tabs">
                <div
                  className="seg-group"
                  role="group"
                  aria-label="Packaging wave narrative steps"
                >
                  {[
                    ["Wave 1", 0],
                    ["Wave 2", 1],
                    ["Later", 2],
                  ].map(([lbl, idx]) => (
                    <button
                      key={lbl}
                      type="button"
                      className="seg-btn"
                      aria-pressed={stepIdx === idx}
                      onClick={() => setStepIdx(Number(idx))}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="scrolly-steps" id="scrollySteps">
                {[
                  {
                    kicker: "Step 01 · Industrial & Automotive import",
                    title: "Automotive & Tools anchored the initial launch",
                    body: "Highlight Automotive & Tools across all packaging waves to see how early industrial assets entered the catalog.",
                  },
                  {
                    kicker: "Step 02 · Consumer & logistics expansion",
                    title: "Warehouse & Food props surged",
                    body: "Highlight Warehouse & Logistics alongside Food & Grocery props that established dense pick-and-place tabletop and bin-picking benchmarks.",
                  },
                  {
                    kicker: "Step 03 · Full domain stack",
                    title: "All domain groups across waves",
                    body: "View all simulation domains together or toggle Share of Wave to compare proportions cleanly across the pipeline timeline.",
                  },
                ].map((step, i) => (
                  <button
                    key={step.kicker}
                    ref={(el) => {
                      stepBtnRefs.current[i] = el;
                    }}
                    type="button"
                    className={`scrolly-step ${
                      stepIdx === i ? "is-active" : ""
                    }`}
                    data-step={i}
                    aria-pressed={stepIdx === i}
                    onClick={() => {
                      setStepIdx(i);
                      if (window.innerWidth >= 1024) {
                        stepBtnRefs.current[i]?.scrollIntoView({
                          behavior: window.matchMedia(
                            "(prefers-reduced-motion: reduce)"
                          ).matches
                            ? "auto"
                            : "smooth",
                          block: "center",
                        });
                      }
                    }}
                  >
                    <span className="micro-upper">{step.kicker}</span>
                    <span className="scrolly-step-title">{step.title}</span>
                    <span className="scrolly-step-body">{step.body}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="page-right">
              <div className="scrolly-sticky">
                {!volumeWaves ? (
                  <div className="empty-state">Loading packaging waves…</div>
                ) : (
                  <>
                    <div className="controls-row">
                      <div
                        id="volumeLegend"
                        className="seg-group"
                        style={{ gap: "6px" }}
                        role="group"
                        aria-label="Toggle domain series"
                      >
                        {volumeWaves.series.map((s) => {
                          const active = activeVolKeys.includes(s.key);
                          return (
                            <button
                              key={s.key}
                              type="button"
                              className="seg-btn"
                              aria-pressed={active}
                              onClick={() => {
                                if (active && activeVolKeys.length === 1)
                                  return;
                                setActiveVolKeys((prev) =>
                                  active
                                    ? prev.filter((k) => k !== s.key)
                                    : [...prev, s.key]
                                );
                              }}
                            >
                              <span
                                className="legend-swatch"
                                style={{ background: s.color }}
                              />
                              <span>{s.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div
                        className="seg-group"
                        role="group"
                        aria-label="Column display mode"
                      >
                        <button
                          type="button"
                          className="seg-btn"
                          aria-pressed={volMode === "abs"}
                          onClick={() => setVolMode("abs")}
                        >
                          Asset count
                        </button>
                        <button
                          type="button"
                          className="seg-btn"
                          aria-pressed={volMode === "share"}
                          onClick={() => setVolMode("share")}
                        >
                          Share of wave
                        </button>
                      </div>
                    </div>

                    <div ref={s06HostRef}>
                      <svg
                        viewBox={`0 0 ${s06Geom.w} ${s06Geom.h}`}
                        style={{
                          width: "100%",
                          height: "auto",
                          display: "block",
                          overflow: "visible",
                        }}
                        role="group"
                        aria-labelledby="volTitle volDesc"
                      >
                        <title id="volTitle">
                          Packaging waves by domain group
                        </title>
                        <desc id="volDesc">
                          Stacked column chart of packaged SimReady assets
                          across packaging waves split by domain group.
                        </desc>
                        <g>
                          {s06Geom.ticks.map((t) => {
                            const y = s06Geom.yScale(t);
                            return (
                              <g key={t}>
                                <line
                                  x1={s06Geom.padL}
                                  y1={y}
                                  x2={s06Geom.w - s06Geom.padR}
                                  y2={y}
                                  stroke={
                                    t === 0 ? "var(--ink)" : "var(--rule)"
                                  }
                                  strokeWidth={t === 0 ? 1.5 : 1}
                                />
                                <text
                                  x={s06Geom.padL - 8}
                                  y={y + 4}
                                  textAnchor="end"
                                  className="svg-micro"
                                >
                                  {volMode === "share" ? `${t}%` : fmt(t)}
                                </text>
                              </g>
                            );
                          })}
                        </g>

                        <g>
                          {volumeWaves.years.map((yr, idx) => {
                            const cx =
                              s06Geom.padL +
                              s06Geom.slotW * idx +
                              s06Geom.slotW / 2;
                            const x = cx - s06Geom.barW / 2;
                            const activeSum = volumeWaves.series
                              .filter((s) => activeVolKeys.includes(s.key))
                              .reduce((a, s) => a + yr[s.key], 0);
                            const topY = s06Geom.yScale(
                              volMode === "share" ? 100 : activeSum
                            );
                            const shortWave = s06Geom.compact
                              ? yr.year
                                  .replace("Oct ", "O")
                                  .replace("Nov ", "N")
                              : yr.year;
                            const waveShare = fmt(
                              (activeSum / Math.max(1, kpis?.nOk || 1)) * 100,
                              1
                            );
                            const info = {
                              cat: `${yr.year} · ${waveShare} % of packaged catalog`,
                              val: `${fmt(activeSum)} assets`,
                              sub: volumeWaves.series
                                .filter((s) => activeVolKeys.includes(s.key))
                                .map((s) => `${s.label}: ${fmt(yr[s.key])}`)
                                .join(" | "),
                            };

                            let acc = 0;
                            const segs = volumeWaves.series.map((s) => {
                              if (!activeVolKeys.includes(s.key)) return null;
                              const raw = yr[s.key];
                              if (raw <= 0) return null;
                              const val =
                                volMode === "share"
                                  ? activeSum > 0
                                    ? (raw / activeSum) * 100
                                    : 0
                                  : raw;
                              const yTop = s06Geom.yScale(acc + val);
                              const yBot = s06Geom.yScale(acc);
                              const segH = Math.max(0, yBot - yTop);
                              acc += val;
                              const hi = isVolSeriesHighlighted(s.key);
                              return (
                                <rect
                                  key={s.key}
                                  x={x}
                                  y={yTop}
                                  width={s06Geom.barW}
                                  height={segH}
                                  fill={hi ? s.color : "var(--neutral-data)"}
                                />
                              );
                            });

                            return (
                              <g key={yr.year}>
                                <g
                                  style={{
                                    transformOrigin: `${cx}px ${
                                      s06Geom.padT + s06Geom.plotH
                                    }px`,
                                    transform: `scaleY(${s06Rev ? 1 : 0})`,
                                    transition: `transform var(--d-3) var(--ease-out) ${
                                      idx * 45
                                    }ms`,
                                  }}
                                >
                                  {segs}
                                </g>
                                <text
                                  x={cx}
                                  y={topY - 7}
                                  textAnchor="middle"
                                  className="svg-label"
                                  style={{
                                    fontSize: s06Geom.compact
                                      ? "10px"
                                      : "12px",
                                  }}
                                >
                                  {volMode === "share"
                                    ? "100%"
                                    : fmt(activeSum)}
                                </text>
                                <text
                                  x={cx}
                                  y={s06Geom.padT + s06Geom.plotH + 18}
                                  textAnchor="middle"
                                  className="svg-micro"
                                  style={
                                    s06Geom.compact
                                      ? { fontSize: "9.5px" }
                                      : undefined
                                  }
                                >
                                  {shortWave}
                                </text>
                                <rect
                                  ref={(el) => {
                                    colHitRefs.current[idx] = el;
                                  }}
                                  x={s06Geom.padL + s06Geom.slotW * idx}
                                  y={s06Geom.padT}
                                  width={s06Geom.slotW}
                                  height={s06Geom.plotH}
                                  fill="transparent"
                                  tabIndex={0}
                                  role="img"
                                  aria-label={`${yr.year}: ${fmt(
                                    activeSum
                                  )} packaged assets (${waveShare} percent)`}
                                  style={{ cursor: "pointer" }}
                                  onPointerEnter={(e) => {
                                    setS06CrosshairX(cx);
                                    show(e.currentTarget, info, e);
                                  }}
                                  onPointerMove={(e) =>
                                    show(e.currentTarget, info, e)
                                  }
                                  onPointerLeave={() => {
                                    setS06CrosshairX(null);
                                    hide();
                                  }}
                                  onFocus={(e) => {
                                    setS06CrosshairX(cx);
                                    show(e.currentTarget, info);
                                  }}
                                  onBlur={() => {
                                    setS06CrosshairX(null);
                                    hide();
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "ArrowRight") {
                                      e.preventDefault();
                                      const next =
                                        (idx + 1) % volumeWaves.years.length;
                                      colHitRefs.current[next]?.focus();
                                    } else if (e.key === "ArrowLeft") {
                                      e.preventDefault();
                                      const prev =
                                        (idx - 1 + volumeWaves.years.length) %
                                        volumeWaves.years.length;
                                      colHitRefs.current[prev]?.focus();
                                    }
                                  }}
                                />
                              </g>
                            );
                          })}
                        </g>

                        {s06CrosshairX !== null && (
                          <line
                            x1={s06CrosshairX}
                            x2={s06CrosshairX}
                            y1={s06Geom.padT}
                            y2={s06Geom.padT + s06Geom.plotH}
                            stroke="var(--ink)"
                            strokeWidth={1}
                            strokeDasharray="3 3"
                            style={{ pointerEvents: "none" }}
                          />
                        )}
                      </svg>
                    </div>

                    <FigureCaption
                      fig="FIG. 06"
                      caption={`Packaged asset volume across ${
                        volumeWaves.years.length
                      } ingestion waves split by simulation domain group (n = ${fmt(
                        kpis?.nOk || 0
                      )} packaged assets).`}
                      cols={[
                        { label: "Packaging wave", num: false },
                        ...volumeWaves.series.map((s) => ({
                          label: s.label,
                          num: true,
                        })),
                        { label: "Total", num: true },
                      ]}
                      rows={volumeWaves.years.map((yr) => {
                        const sum = volumeWaves.series
                          .filter((s) => activeVolKeys.includes(s.key))
                          .reduce((a, s) => a + yr[s.key], 0);
                        return [
                          yr.year,
                          ...volumeWaves.series.map((s) =>
                            activeVolKeys.includes(s.key)
                              ? fmt(yr[s.key])
                              : "—"
                          ),
                          fmt(sum),
                        ];
                      })}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07: INTERACTIVE HEATMAP */}
      <section
        className={`spread ${s07Rev ? "is-in" : ""}`}
        id="s07"
        aria-labelledby="h07"
        data-sec-index="6"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-full">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit,minmax(min(100%,300px),1fr))",
                  gap: "var(--s-6)",
                  alignItems: "end",
                }}
              >
                <div>
                  <p className="kicker">07 — Feature Validation Matrix</p>
                  <h2 className="headline-h2" id="h07" tabIndex={-1}>
                    <span className="line">
                      <span className="line-inner">Robotics-Prop checks</span>
                    </span>
                    <span className="line">
                      <span className="line-inner">across 8 domains</span>
                    </span>
                    <span className="line">
                      <span className="line-inner">and 7 features.</span>
                    </span>
                  </h2>
                </div>
                <div className="body-cols">
                  <div>
                    <p>
                      The matrix summarizes pass rates from{" "}
                      {kpis ? fmt(kpis.validationChecksCount) : "—"} validation
                      rows across 8 domains: seven feature checks plus an
                      overall score. Neutral and PhysX base features (FET003)
                      have near-universal compliance, while the FET001 neutral
                      check has lower pass rates, largely due to asset-alignment
                      rule AA.001.
                    </p>
                  </div>
                  <div>
                    <p>
                      Sort by any feature column to spot domain bottlenecks or
                      drag the threshold slider to highlight compliant cells.
                    </p>
                  </div>
                </div>
              </div>

              <hr className="rule-strong" />

              <div className="controls-row">
                <label className="range-control" htmlFor="hmThreshold">
                  <span>
                    Highlight pass rate at least{" "}
                    <strong id="hmThresholdVal" className="num">
                      {hmThreshold}
                    </strong>{" "}
                    %
                  </span>
                  <input
                    type="range"
                    id="hmThreshold"
                    min={0}
                    max={95}
                    step={5}
                    value={hmThreshold}
                    onChange={(e) => setHmThreshold(Number(e.target.value))}
                  />
                </label>
                <span className="mono-meta num" aria-live="polite">
                  {hmThresholdCount} of {hmTotalCells || 64} cells
                </span>
              </div>

              {!exposureHeatmap ? (
                <div className="empty-state">
                  Loading feature validation matrix…
                </div>
              ) : (
                <>
                  <div className="heatmap-scroll">
                    <table
                      className="heatmap-table"
                      role="grid"
                      aria-label="Interactive Robotics-Prop feature validation matrix by simulation domain"
                    >
                      <thead>
                        <tr>
                          <th className="hm-sector-col" scope="col">
                            Domain
                          </th>
                          {exposureHeatmap.cols.map((c, cIdx) => {
                            const sorted = hmSortCol === cIdx;
                            const overallIdx =
                              exposureHeatmap.cols.length - 1;
                            return (
                              <th
                                key={c}
                                scope="col"
                                aria-sort={
                                  sorted
                                    ? hmSortDir === "asc"
                                      ? "ascending"
                                      : "descending"
                                    : "none"
                                }
                                className={
                                  cIdx === overallIdx ? "hm-global-col" : ""
                                }
                              >
                                <button
                                  type="button"
                                  className="sort-btn"
                                  onClick={() => {
                                    if (hmSortCol === cIdx) {
                                      setHmSortDir((d) =>
                                        d === "desc" ? "asc" : "desc"
                                      );
                                    } else {
                                      setHmSortCol(cIdx);
                                      setHmSortDir("desc");
                                    }
                                  }}
                                >
                                  {c === "Overall"
                                    ? "Overall (all checks)"
                                    : c}{" "}
                                  <span aria-hidden="true">
                                    {sorted
                                      ? hmSortDir === "asc"
                                        ? "↑"
                                        : "↓"
                                      : "↕"}
                                  </span>
                                </button>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody>
                        {sortedHmRows.map((r, rIdx) => {
                          const overallIdx = exposureHeatmap.cols.length - 1;
                          return (
                            <tr key={r.sector}>
                              <th scope="row" className="hm-row-label">
                                {r.sector}
                              </th>
                              {r.vals.map((v, cIdx) => {
                                const st = hmBinStyle(v);
                                const diff = v - r.vals[overallIdx];
                                const isOverall = cIdx === overallIdx;
                                const isDim =
                                  hmFocusCell !== null &&
                                  hmFocusCell.r !== rIdx &&
                                  hmFocusCell.c !== cIdx;
                                const info = {
                                  cat: `${r.sector} · ${exposureHeatmap.cols[cIdx]}`,
                                  val: `${v} % pass rate`,
                                  sub: isOverall
                                    ? "Domain overall Robotics-Prop pass rate"
                                    : `${diff >= 0 ? "+" : "−"}${Math.abs(
                                        diff
                                      )} pp vs Overall (${
                                        r.vals[overallIdx]
                                      } %)`,
                                };
                                return (
                                  <td
                                    key={cIdx}
                                    className={isOverall ? "hm-global-col" : ""}
                                  >
                                    <button
                                      ref={(el) => {
                                        if (!hmBtnRefs.current[rIdx])
                                          hmBtnRefs.current[rIdx] = [];
                                        hmBtnRefs.current[rIdx][cIdx] = el;
                                      }}
                                      type="button"
                                      className={`hm-cell-btn ${
                                        v < hmThreshold ? "is-below" : ""
                                      } ${isDim ? "is-dim" : ""}`}
                                      style={{
                                        background: st.bg,
                                        color: st.fg,
                                      }}
                                      tabIndex={
                                        rIdx === 0 && cIdx === 0 ? 0 : -1
                                      }
                                      aria-label={`${r.sector}, ${exposureHeatmap.cols[cIdx]}: ${v} percent pass rate`}
                                      onPointerEnter={(e) => {
                                        setHmFocusCell({ r: rIdx, c: cIdx });
                                        show(e.currentTarget, info, e);
                                      }}
                                      onPointerMove={(e) =>
                                        show(e.currentTarget, info, e)
                                      }
                                      onPointerLeave={() => {
                                        setHmFocusCell(null);
                                        hide();
                                      }}
                                      onFocus={(e) => {
                                        setHmFocusCell({ r: rIdx, c: cIdx });
                                        show(e.currentTarget, info);
                                      }}
                                      onBlur={() => {
                                        setHmFocusCell(null);
                                        hide();
                                      }}
                                      onKeyDown={(e) => {
                                        let nr = rIdx;
                                        let nc = cIdx;
                                        const maxC =
                                          exposureHeatmap.cols.length - 1;
                                        const maxR = sortedHmRows.length - 1;
                                        if (e.key === "ArrowRight")
                                          nc = Math.min(maxC, cIdx + 1);
                                        else if (e.key === "ArrowLeft")
                                          nc = Math.max(0, cIdx - 1);
                                        else if (e.key === "ArrowDown")
                                          nr = Math.min(maxR, rIdx + 1);
                                        else if (e.key === "ArrowUp")
                                          nr = Math.max(0, rIdx - 1);
                                        else if (e.key === "Home") nc = 0;
                                        else if (e.key === "End") nc = maxC;
                                        else return;
                                        e.preventDefault();
                                        hmBtnRefs.current[nr]?.[nc]?.focus();
                                      }}
                                    >
                                      {v}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="mono-meta hm-mobile-cue">
                    Swipe table horizontally to compare all features →
                  </p>

                  <div className="hm-ramp" aria-label="Heatmap colour scale">
                    <span
                      className="micro-upper"
                      style={{ marginRight: "var(--s-1)" }}
                    >
                      Pass rate
                    </span>
                    {[
                      ["var(--violet-100)", "0–9 %"],
                      ["var(--violet-200)", "10–24 %"],
                      ["var(--violet-300)", "25–44 %"],
                      ["var(--violet-400)", "45–64 %"],
                      ["var(--violet-500)", "65–79 %"],
                      ["var(--violet-600)", "80+ %"],
                    ].map(([bg, lbl]) => (
                      <span key={lbl} className="hm-ramp-item">
                        <span
                          className="hm-ramp-box"
                          style={{ background: bg }}
                        />
                        {lbl}
                      </span>
                    ))}
                  </div>

                  <FigureCaption
                    fig="FIG. 07"
                    caption="Robotics-Prop pass rates across 8 domains, with 7 feature checks plus an overall score; sort columns or filter by threshold."
                    cols={[
                      { label: "Domain", num: false },
                      ...exposureHeatmap.cols.map((c) => ({
                        label: `${c} (%)`,
                        num: true,
                      })),
                    ]}
                    rows={sortedHmRows.map((r) => [
                      r.sector,
                      ...r.vals.map((v) => `${v} %`),
                    ])}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 08: WAFFLE & DIVERGING READINESS */}
      <section
        className={`spread spread--spined ${s08Rev ? "is-in" : ""}`}
        id="s08"
        aria-labelledby="h08"
        data-sec-index="7"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-left">
              <div className="controls-row">
                <h3 className="h3-sub" style={{ fontSize: "15px" }}>
                  10×10 validation readiness waffle
                </h3>
                <div
                  className="seg-group"
                  role="group"
                  aria-label="Filter waffle by domain"
                >
                  {waffleKeys.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="seg-btn"
                      aria-pressed={activeWaffleSeg === id}
                      onClick={() => setWaffleSeg(id)}
                    >
                      {id === "All Catalog" ? "All" : id.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {!waffleObj || !waffleData ? (
                <div className="empty-state">Loading validation waffle…</div>
              ) : (
                <>
                  <div className="waffle-stage">
                    <div>
                      <svg
                        viewBox={`0 0 ${waffleGridSize} ${waffleGridSize}`}
                        style={{
                          width: "100%",
                          maxWidth: "260px",
                          height: "auto",
                          display: "block",
                          overflow: "visible",
                        }}
                        role="group"
                        aria-labelledby="waffleTitle waffleDesc"
                      >
                        <title id="waffleTitle">
                          10x10 validation readiness waffle chart
                        </title>
                        <desc id="waffleDesc">
                          10 by 10 waffle chart of 100 assets split into high
                          pass (65% or higher), partial pass (40 to 64%), and
                          low pass (under 40%) tiers.
                        </desc>
                        <defs>
                          <pattern
                            id="waffle-hatch"
                            width={5}
                            height={5}
                            patternUnits="userSpaceOnUse"
                            patternTransform="rotate(45)"
                          >
                            <rect width={5} height={5} fill="var(--paper)" />
                            <line
                              x1={0}
                              y1={0}
                              x2={0}
                              y2={5}
                              stroke="var(--violet)"
                              strokeWidth={2}
                            />
                          </pattern>
                        </defs>
                        <g>
                          {Array.from({ length: 100 }, (_, idx) => {
                            const c = Math.floor(idx / 10);
                            const r = idx % 10;
                            const yRow = 9 - r;
                            const isHigh = idx < waffleObj.verified;
                            const isMid =
                              !isHigh &&
                              idx < waffleObj.verified + waffleObj.estimated;
                            return (
                              <rect
                                key={idx}
                                x={c * 24}
                                y={yRow * 24}
                                width={20}
                                height={20}
                                fill={
                                  isHigh
                                    ? "var(--violet)"
                                    : isMid
                                    ? "url(#waffle-hatch)"
                                    : "var(--paper)"
                                }
                                stroke={
                                  isHigh || isMid
                                    ? "var(--violet)"
                                    : "var(--ink-3)"
                                }
                                strokeWidth={1}
                                style={{
                                  transition: `fill 120ms linear ${
                                    idx * 4
                                  }ms, stroke 120ms linear ${idx * 4}ms`,
                                }}
                              />
                            );
                          })}
                        </g>
                        <rect
                          x={0}
                          y={0}
                          width={waffleGridSize}
                          height={waffleGridSize}
                          fill="transparent"
                          tabIndex={0}
                          role="img"
                          aria-label={`${activeWaffleSeg}: ${waffleObj.verified} high pass, ${waffleObj.estimated} partial pass, ${waffleObj.none} low pass per 100 assets`}
                          style={{ cursor: "pointer" }}
                          onPointerEnter={(e) =>
                            show(
                              e.currentTarget,
                              {
                                cat: activeWaffleSeg,
                                val: `${waffleObj.verified} / 100 high pass`,
                                sub: `${waffleObj.estimated} partial (40–64%) · ${waffleObj.none} low (<40%)`,
                              },
                              e
                            )
                          }
                          onPointerMove={(e) =>
                            show(
                              e.currentTarget,
                              {
                                cat: activeWaffleSeg,
                                val: `${waffleObj.verified} / 100 high pass`,
                                sub: `${waffleObj.estimated} partial (40–64%) · ${waffleObj.none} low (<40%)`,
                              },
                              e
                            )
                          }
                          onPointerLeave={hide}
                          onFocus={(e) =>
                            show(e.currentTarget, {
                              cat: activeWaffleSeg,
                              val: `${waffleObj.verified} / 100 high pass`,
                              sub: `${waffleObj.estimated} partial (40–64%) · ${waffleObj.none} low (<40%)`,
                            })
                          }
                          onBlur={hide}
                        />
                      </svg>

                      <div className="hm-ramp">
                        <span className="hm-ramp-item">
                          <span
                            className="hm-ramp-box"
                            style={{
                              background: "var(--violet)",
                              border: "1px solid var(--violet)",
                              width: "12px",
                              height: "12px",
                            }}
                          />
                          High pass (≥65%) {waffleObj.verified}
                        </span>
                        <span className="hm-ramp-item">
                          <svg
                            width={12}
                            height={12}
                            viewBox="0 0 12 12"
                            aria-hidden="true"
                          >
                            <rect
                              x={0.5}
                              y={0.5}
                              width={11}
                              height={11}
                              fill="var(--paper)"
                              stroke="var(--violet)"
                              strokeWidth={1}
                            />
                            <line
                              x1={0}
                              y1={6}
                              x2={6}
                              y2={0}
                              stroke="var(--violet)"
                              strokeWidth={1.5}
                            />
                            <line
                              x1={0}
                              y1={12}
                              x2={12}
                              y2={0}
                              stroke="var(--violet)"
                              strokeWidth={1.5}
                            />
                            <line
                              x1={6}
                              y1={12}
                              x2={12}
                              y2={6}
                              stroke="var(--violet)"
                              strokeWidth={1.5}
                            />
                          </svg>
                          Partial (40–64%) {waffleObj.estimated}
                        </span>
                        <span className="hm-ramp-item">
                          <span
                            className="hm-ramp-box"
                            style={{
                              background: "var(--paper)",
                              border: "1px solid var(--ink-3)",
                              width: "12px",
                              height: "12px",
                            }}
                          />
                          Low (&lt;40%) {waffleObj.none}
                        </span>
                      </div>
                    </div>

                    <div className="waffle-stat-box">
                      <div className="waffle-rot-frame">
                        <AnimatedRotNum
                          valueText={String(waffleObj.verified)}
                        />
                      </div>
                      <p className="fig-text" style={{ maxWidth: "20ch" }}>
                        in 100 assets pass ≥65 % of Robotics-Prop feature checks
                      </p>
                    </div>
                  </div>

                  <FigureCaption
                    fig="FIG. 08A"
                    caption="10×10 waffle lattice showing high-pass (≥65 %), partial (40–64 %), and low-pass (<40 %) validation rates per 100 assets."
                    cols={[
                      { label: "Domain", num: false },
                      { label: "High ≥65% (%)", num: true },
                      { label: "Partial 40–64% (%)", num: true },
                      { label: "Low <40% (%)", num: true },
                    ]}
                    rows={Object.entries(waffleData).map(([k, v]) => [
                      k,
                      `${v.verified} %`,
                      `${v.estimated} %`,
                      `${v.none} %`,
                    ])}
                  />
                </>
              )}

              <div className="controls-row" style={{ marginTop: "var(--s-6)" }}>
                <h3 className="h3-sub" style={{ fontSize: "15px" }}>
                  {s08bMode === "rules"
                    ? `Top failing Robotics-Prop requirement codes (n = ${fmt(
                        rulesTotalFailures
                      )})`
                    : "Diverging validation score distribution by domain"}
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "var(--s-2)",
                    alignItems: "center",
                  }}
                >
                  <div
                    className="seg-group"
                    role="group"
                    aria-label="Validation view mode"
                  >
                    <button
                      type="button"
                      className="seg-btn"
                      aria-pressed={s08bMode === "domain"}
                      onClick={() => setS08bMode("domain")}
                    >
                      By domain
                    </button>
                    <button
                      type="button"
                      className="seg-btn"
                      aria-pressed={s08bMode === "rules"}
                      onClick={() => setS08bMode("rules")}
                    >
                      Top failing rules
                    </button>
                  </div>
                  {s08bMode === "domain" && (
                    <div
                      className="seg-group"
                      role="group"
                      aria-label="Sort domains by readiness"
                    >
                      <button
                        type="button"
                        className="seg-btn"
                        aria-pressed={likertSort === "original"}
                        onClick={() => setLikertSort("original")}
                      >
                        By volume
                      </button>
                      <button
                        type="button"
                        className="seg-btn"
                        aria-pressed={likertSort === "agree"}
                        onClick={() => setLikertSort("agree")}
                      >
                        By high-pass
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div ref={s08bHostRef}>
                {!likertData || !failingRules ? (
                  <div className="empty-state">
                    Loading validation distribution…
                  </div>
                ) : s08bMode === "domain" ? (
                  <>
                    <div
                      className="hm-ramp"
                      style={{ marginTop: 0, marginBottom: "var(--s-3)" }}
                    >
                      {likertCats.map((c) => (
                        <span key={c.label} className="hm-ramp-item">
                          <span
                            className="hm-ramp-box"
                            style={{ background: c.color }}
                          />
                          {c.label}
                        </span>
                      ))}
                    </div>
                    <svg
                      viewBox={`0 0 ${likertGeom.w} ${likertGeom.totalH}`}
                      style={{
                        width: "100%",
                        height: "auto",
                        display: "block",
                        overflow: "visible",
                      }}
                      role="group"
                      aria-labelledby="likertTitle likertDesc"
                    >
                      <title id="likertTitle">
                        Diverging Robotics-Prop validation score distribution
                      </title>
                      <desc id="likertDesc">
                        Diverging stacked bar chart of simulation domains
                        centred on the 50 to 59 percent validation tier.
                      </desc>
                      <g>
                        {likertGeom.items.map((item, rIdx) => {
                          const barY = item.yTop + item.labelH;
                          const barH = 22;
                          let xCur = item.leftStart;
                          return (
                            <g key={item.row.id}>
                              <text
                                x={0}
                                y={item.yTop + 14}
                                className="svg-label"
                                style={{
                                  fontSize: likertGeom.isCompact
                                    ? "12px"
                                    : "12.5px",
                                }}
                              >
                                {item.lines.length === 1
                                  ? item.lines[0]
                                  : item.lines.map((ln, li) => (
                                      <tspan
                                        key={ln}
                                        x={0}
                                        dy={li === 0 ? "0" : "15"}
                                      >
                                        {ln}
                                      </tspan>
                                    ))}
                              </text>
                              <g
                                style={{
                                  transformOrigin: `${likertGeom.cx}px ${
                                    barY + barH / 2
                                  }px`,
                                  transform: `scaleX(${s08Rev ? 1 : 0})`,
                                  transition: `transform var(--d-3) var(--ease-out) ${
                                    rIdx * 60
                                  }ms`,
                                }}
                              >
                                {item.row.vals.map((val, cIdx) => {
                                  const segW = val * likertGeom.pxPerPct;
                                  const rx = xCur;
                                  xCur += segW;
                                  const info = {
                                    cat: likertCats[cIdx].label,
                                    val: `${val} %`,
                                    sub: `${item.row.text} (≥60% pass: ${item.agrNet} %, <50% pass: ${item.disNet} %)`,
                                  };
                                  return (
                                    <rect
                                      key={cIdx}
                                      x={rx}
                                      y={barY}
                                      width={segW}
                                      height={barH}
                                      fill={likertCats[cIdx].color}
                                      tabIndex={0}
                                      role="img"
                                      aria-label={`${item.row.text}: ${likertCats[cIdx].label} ${val} percent`}
                                      style={{ cursor: "pointer" }}
                                      onPointerEnter={(e) =>
                                        show(e.currentTarget, info, e)
                                      }
                                      onPointerMove={(e) =>
                                        show(e.currentTarget, info, e)
                                      }
                                      onPointerLeave={hide}
                                      onFocus={(e) =>
                                        show(e.currentTarget, info)
                                      }
                                      onBlur={hide}
                                    />
                                  );
                                })}
                              </g>
                              <line
                                x1={likertGeom.cx}
                                x2={likertGeom.cx}
                                y1={barY - 3}
                                y2={barY + barH + 3}
                                stroke="var(--ink)"
                                strokeWidth={1.5}
                                style={{ pointerEvents: "none" }}
                              />
                              <text
                                x={item.leftStart - 6}
                                y={barY + 15}
                                textAnchor="end"
                                className="svg-micro"
                                style={{
                                  fill: "var(--vermilion-ink)",
                                  fontWeight: 500,
                                }}
                              >
                                {item.disNet}%
                              </text>
                              <text
                                x={xCur + 6}
                                y={barY + 15}
                                textAnchor="start"
                                className="svg-micro"
                                style={{
                                  fill: "var(--violet-ink)",
                                  fontWeight: 500,
                                }}
                              >
                                {item.agrNet}%
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                    <FigureCaption
                      fig="FIG. 08B"
                      caption="Diverging 5-tier Robotics-Prop validation score distribution (%) centred on the 50–59 % midpoint."
                      cols={[
                        { label: "Domain", num: false },
                        { label: "<30% (%)", num: true },
                        { label: "30–49% (%)", num: true },
                        { label: "50–59% (%)", num: true },
                        { label: "60–74% (%)", num: true },
                        { label: "75+% (%)", num: true },
                      ]}
                      rows={sortedLikert.map((d) => [
                        d.text,
                        ...d.vals.map((v) => `${v} %`),
                      ])}
                    />
                  </>
                ) : (
                  <>
                    <svg
                      viewBox={`0 0 ${s08bW} ${
                        12 + failingRules.length * 34 + 8
                      }`}
                      style={{
                        width: "100%",
                        height: "auto",
                        display: "block",
                        overflow: "visible",
                      }}
                      role="group"
                      aria-label="Top failing Robotics-Prop validation requirement codes"
                    >
                      {(() => {
                        const padL = s08bW < 440 ? 96 : 112;
                        const padR = 64;
                        const maxCnt = Math.max(
                          1,
                          ...failingRules.map((r) => r.count)
                        );
                        const xScale = scaleLinear(
                          0,
                          maxCnt,
                          padL,
                          s08bW - padR
                        );
                        return failingRules.map((rule, idx) => {
                          const y = 12 + idx * 34;
                          const share = (
                            (rule.count / Math.max(1, rulesTotalFailures)) *
                            100
                          ).toFixed(1);
                          const barW = Math.max(3, xScale(rule.count) - padL);
                          const info = {
                            cat: `${rule.code} · ${rule.feat}`,
                            val: `${fmt(rule.count)} failures (${share} %)`,
                            sub: rule.desc,
                          };
                          return (
                            <g key={rule.code}>
                              <text
                                x={padL - 8}
                                y={y + 16}
                                textAnchor="end"
                                className="svg-label"
                                style={{
                                  fontFamily: "var(--font-mono)",
                                  fontSize: "12px",
                                  fontWeight: 500,
                                }}
                              >
                                {rule.code}
                              </text>
                              <rect
                                x={padL}
                                y={y + 5}
                                width={barW}
                                height={18}
                                fill={
                                  idx < 3
                                    ? "var(--vermilion)"
                                    : "var(--violet)"
                                }
                                tabIndex={0}
                                role="img"
                                aria-label={`${rule.code} (${rule.feat}): ${fmt(
                                  rule.count
                                )} failures, ${share} percent`}
                                style={{ cursor: "pointer" }}
                                onPointerEnter={(e) =>
                                  show(e.currentTarget, info, e)
                                }
                                onPointerMove={(e) =>
                                  show(e.currentTarget, info, e)
                                }
                                onPointerLeave={hide}
                                onFocus={(e) => show(e.currentTarget, info)}
                                onBlur={hide}
                              />
                              <text
                                x={padL + barW + 6}
                                y={y + 17}
                                textAnchor="start"
                                className="svg-micro"
                                style={{
                                  fill: "var(--ink)",
                                  fontWeight: 500,
                                }}
                              >
                                {fmt(rule.count)} ({share}%)
                              </text>
                            </g>
                          );
                        });
                      })()}
                    </svg>
                    <FigureCaption
                      fig="FIG. 08C"
                      caption={`Top failing Robotics-Prop requirement codes aggregated across ${fmt(
                        kpis?.validationChecksCount || 0
                      )} rows in validation.json.`}
                      cols={[
                        { label: "Code", num: false },
                        { label: "Feature", num: false },
                        { label: "Failures", num: true },
                        { label: "Share (%)", num: true },
                      ]}
                      rows={failingRules.map((r) => [
                        r.code,
                        r.feat,
                        fmt(r.count),
                        `${(
                          (r.count / Math.max(1, rulesTotalFailures)) *
                          100
                        ).toFixed(1)} %`,
                      ])}
                    />
                  </>
                )}
              </div>
            </div>

            <div className="page-right page-headline-first">
              <p className="kicker">08 — Validation Readiness</p>
              <h2 className="headline-h2" id="h08" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">Where assets pass</span>
                </span>
                <span className="line">
                  <span className="line-inner">and which rules</span>
                </span>
                <span className="line">
                  <span className="line-inner">trigger failures.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <div className="body-cols">
                <div>
                  <p>
                    Across the full catalog,{" "}
                    {waffleData?.["All Catalog"]?.verified ?? "—"} in 100 assets
                    achieve high validation readiness (≥65 % checks passed),{" "}
                    {waffleData?.["All Catalog"]?.estimated ?? "—"} reach
                    partial readiness (40–64 %), and{" "}
                    {waffleData?.["All Catalog"]?.none ?? "—"} score below 40 %.
                  </p>
                  <p>
                    The diverging bar breakdown below centers on the 50–59 %
                    median tier across the top 6 domains by asset volume.
                  </p>
                </div>
                <div>
                  <p>
                    Just three requirement codes account for{" "}
                    {kpis ? kpis.top3FailureSharePct : "—"} % of all{" "}
                    {kpis ? fmt(kpis.totalRuleFailures) : "—"} recorded
                    failures:{" "}
                    {failingRules
                      ?.slice(0, 3)
                      .map((r) => `${r.code} (${fmt(r.count)})`)
                      .join(", ") || "—"}
                    .
                  </p>
                  <p>
                    Meanwhile, geometry-to-physics alignment and SDF collision
                    approximations are nearly universal across all{" "}
                    {kpis ? fmt(kpis.collisionMeshCount) : "—"} parsed collision
                    meshes.
                  </p>
                </div>
              </div>

              <div
                className="evidence-summary-strip"
                aria-label="Top validation & collision indicators"
              >
                <div>
                  <span
                    className="h3-sub num"
                    style={{
                      fontSize: "36px",
                      fontWeight: 400,
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    {kpis ? `${kpis.sdfPct} %` : "—"}
                  </span>
                  <span className="fig-text">
                    of {kpis ? fmt(kpis.collisionMeshCount) : "—"} collision
                    meshes use SDF approximation
                  </span>
                </div>
                <div>
                  <span
                    className="h3-sub num"
                    style={{
                      fontSize: "36px",
                      fontWeight: 400,
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    {kpis ? fmt(kpis.topRuleCount) : "—"}
                  </span>
                  <span className="fig-text">
                    occurrences of top failing rule{" "}
                    {kpis ? kpis.topRuleCode : "—"}
                  </span>
                </div>
                <div>
                  <span
                    className="h3-sub num"
                    style={{
                      fontSize: "36px",
                      fontWeight: 400,
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    {kpis ? fmt(kpis.articulatedCount) : "—"}
                  </span>
                  <span className="fig-text">
                    articulated assets ({kpis ? kpis.articulatedPct : "—"} %);{" "}
                    {kpis ? (100 - kpis.articulatedPct).toFixed(1) : "—"} % are
                    rigid props
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09: SCATTER & OLS REGRESSION */}
      <section
        className={`spread spread--spined ${s09Rev ? "is-in" : ""}`}
        id="s09"
        aria-labelledby="h09"
        data-sec-index="8"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-left">
              <p className="kicker">09 — Size Correlation</p>
              <h2 className="headline-h2" id="h09" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">Texture size</span>
                </span>
                <span className="line">
                  <span className="line-inner">tracks total</span>
                </span>
                <span className="line">
                  <span className="line-inner">package size.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <div className="body-cols">
                <div>
                  <p>
                    For the {pricingScatter?.deals.length || 40} assets in the
                    current selection, texture size closely tracks total
                    download size (R² = {ols ? fmt(ols.r2, 2) : "—"}).
                    Each additional 1 MB of PBR textures is associated with
                    about{" "}
                    <strong>
                      {ols ? `${fmt(Math.abs(ols.slope), 1)} MB` : "—"}
                    </strong>{" "}
                    of total asset size in this sample.
                  </p>
                  <p>
                    Many assets include both rendered textures and matching DCC
                    source textures in source_assets/. Together, these files
                    contribute substantially to repository size; mesh polygon
                    count alone does not capture that storage.
                  </p>
                </div>
                <div>
                  <p>
                    Toggle individual domains or slide the minimum texture
                    threshold to recompute the ordinary least-squares (OLS)
                    slope and R² goodness-of-fit in real time.
                  </p>
                  <p>
                    Tab into the scatter canvas and use arrow keys to step
                    spatially across individual SimReady asset records.
                  </p>
                </div>
              </div>

              <div
                style={{
                  marginTop: "var(--s-6)",
                  paddingTop: "var(--s-4)",
                  borderTop: "1px solid var(--rule)",
                  display: "flex",
                  gap: "var(--s-6)",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span
                    className="micro-upper"
                    style={{ display: "block", marginBottom: "4px" }}
                  >
                    OLS Slope
                  </span>
                  <span className="h3-sub num" id="scatterSlopeReadout">
                    {ols
                      ? `${ols.slope < 0 ? "−" : "+"}${fmt(
                          Math.abs(ols.slope),
                          1
                        )} MB per MB texture`
                      : "Insufficient points"}
                  </span>
                </div>
                <div>
                  <span
                    className="micro-upper"
                    style={{ display: "block", marginBottom: "4px" }}
                  >
                    Fit
                  </span>
                  <span className="h3-sub num" id="scatterR2Readout">
                    {ols ? `R² ${fmt(ols.r2, 2)}` : "R² —"}
                  </span>
                </div>
              </div>
            </div>

            <div className="page-right">
              <div className="controls-row">
                <span className="h3-sub" style={{ fontSize: "15px" }}>
                  {s09View === "hist"
                    ? `Total package footprint log₁₀ distribution across ${fmt(
                        sizeHistValues.length
                      )} catalog assets`
                    : `Total package size (MB) vs texture payload (MB), ${
                        pricingScatter?.deals.length || 40
                      } sampled assets`}
                </span>
                <div
                  className="seg-group"
                  role="group"
                  aria-label="Size distribution view"
                >
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={s09View === "scatter"}
                    onClick={() => setS09View("scatter")}
                  >
                    Scatter + OLS
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={s09View === "hist"}
                    onClick={() => setS09View("hist")}
                  >
                    Log₁₀ size histogram
                  </button>
                </div>
              </div>

              {!pricingScatter ? (
                <div className="empty-state">
                  Loading package size correlation…
                </div>
              ) : s09View === "scatter" ? (
                <>
                  <div className="controls-row">
                    <div
                      className="seg-group"
                      role="group"
                      aria-label="Toggle domain series"
                    >
                      {pricingScatter.sectors.map((s) => {
                        const active = activeSectors.includes(s.name);
                        const swatchCls =
                          s.shape === "hollow"
                            ? "legend-swatch legend-swatch--hollow"
                            : s.name === "Isaac & Core Sim"
                            ? "legend-swatch legend-swatch--ink"
                            : "legend-swatch";
                        return (
                          <button
                            key={s.name}
                            type="button"
                            className="seg-btn"
                            aria-pressed={active}
                            onClick={() => {
                              if (active && activeSectors.length === 1) return;
                              setActiveSectors((prev) =>
                                active
                                  ? prev.filter((x) => x !== s.name)
                                  : [...prev, s.name]
                              );
                            }}
                          >
                            <span
                              className={swatchCls}
                              style={{
                                background:
                                  s.shape === "hollow"
                                    ? "transparent"
                                    : s.color,
                                border:
                                  s.shape === "hollow"
                                    ? "2px solid var(--ink-3)"
                                    : "none",
                                borderRadius:
                                  s.shape === "circle" || s.shape === "hollow"
                                    ? "50%"
                                    : "0",
                              }}
                            />
                            <span>{s.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    <label className="range-control" htmlFor="scatterMinScore">
                      <span>
                        Min texture{" "}
                        <strong id="scatterMinVal" className="num">
                          {minTexScore}
                        </strong>{" "}
                        MB
                      </span>
                      <input
                        type="range"
                        id="scatterMinScore"
                        min={0}
                        max={150}
                        step={10}
                        value={minTexScore}
                        onChange={(e) => setMinTexScore(Number(e.target.value))}
                      />
                    </label>

                    <label
                      className="check-control"
                      htmlFor="scatterTrendToggle"
                    >
                      <input
                        type="checkbox"
                        id="scatterTrendToggle"
                        checked={showTrend}
                        onChange={(e) => setShowTrend(e.target.checked)}
                      />
                      <span>Show OLS line</span>
                    </label>
                  </div>

                  <div ref={s09HostRef}>
                    <svg
                      viewBox={`0 0 ${s09Geom.w} ${s09Geom.h}`}
                      style={{
                        width: "100%",
                        height: "auto",
                        display: "block",
                        overflow: "visible",
                      }}
                      role="group"
                      aria-labelledby="scatTitle scatDesc"
                    >
                      <title id="scatTitle">
                        Total package size vs texture payload scatter plot
                      </title>
                      <desc id="scatDesc">
                        Interactive scatter plot of sampled SimReady assets across
                        5 simulation domains with live OLS linear regression line.
                      </desc>
                      <g>
                        {[0, 100, 200, 300, 400, 500].map((tick) => {
                          const y = s09Geom.yScale(tick);
                          return (
                            <g key={`y-${tick}`}>
                              <line
                                x1={s09Geom.padL}
                                y1={y}
                                x2={s09Geom.w - s09Geom.padR}
                                y2={y}
                                stroke={
                                  tick === 0 ? "var(--ink)" : "var(--rule)"
                                }
                                strokeWidth={tick === 0 ? 1.5 : 1}
                              />
                              <text
                                x={s09Geom.padL - 8}
                                y={y + 4}
                                textAnchor="end"
                                className="svg-micro"
                              >
                                {tick}
                              </text>
                            </g>
                          );
                        })}
                        {[0, 50, 100, 150, 200, 250].map((tick) => {
                          const x = s09Geom.xScale(tick);
                          return (
                            <g key={`x-${tick}`}>
                              <line
                                x1={x}
                                y1={s09Geom.padT}
                                x2={x}
                                y2={s09Geom.h - s09Geom.padB}
                                stroke={
                                  tick === 0 ? "var(--ink)" : "var(--rule)"
                                }
                                strokeWidth={tick === 0 ? 1.5 : 1}
                              />
                              <text
                                x={x}
                                y={s09Geom.h - 22}
                                textAnchor="middle"
                                className="svg-micro"
                              >
                                {tick}
                              </text>
                            </g>
                          );
                        })}
                        <text x={s09Geom.padL} y={12} className="svg-micro">
                          Total size (MB)
                        </text>
                        <text
                          x={s09Geom.w - s09Geom.padR}
                          y={s09Geom.h - 4}
                          textAnchor="end"
                          className="svg-micro"
                        >
                          Textures (MB) →
                        </text>
                      </g>

                      {ols && showTrend && (() => {
                        const xs = visibleDeals.map((d) => d.score);
                        const x0 = Math.min(...xs);
                        const x1 = Math.max(...xs);
                        const clampY = (val: number) =>
                          Math.max(0, Math.min(520, val));
                        return (
                          <line
                            x1={s09Geom.xScale(x0)}
                            y1={s09Geom.yScale(
                              clampY(ols.slope * x0 + ols.intercept)
                            )}
                            x2={s09Geom.xScale(x1)}
                            y2={s09Geom.yScale(
                              clampY(ols.slope * x1 + ols.intercept)
                            )}
                            stroke="var(--ink)"
                            strokeWidth={1.5}
                            strokeDasharray="5 4"
                          />
                        );
                      })()}

                      <g>
                        {pricingScatter.deals.map((d, i) => {
                          const cx = s09Geom.xScale(d.score);
                          const cy = s09Geom.yScale(d.bps);
                          const active =
                            activeSectors.includes(d.sector) &&
                            d.score >= minTexScore;
                          const spec = sectorMap[d.sector];
                          if (!spec) return null;
                          const info = {
                            cat: `${d.asset} · ${d.sector}`,
                            val: `${fmt(d.bps, 1)} MB total`,
                            sub: `Textures: ${fmt(d.score, 1)} MB · ${
                              d.meshes
                            } ${d.meshes === 1 ? "mesh" : "meshes"} · ${fmt(
                              d.massKg,
                              2
                            )} kg${active ? "" : " (filtered out)"}`,
                          };
                          return (
                            <g
                              key={d.id}
                              ref={(el) => {
                                scatterPtRefs.current[i] = el;
                              }}
                              style={{
                                opacity: active ? 1 : 0.4,
                                cursor: "pointer",
                              }}
                              tabIndex={active ? 0 : -1}
                              role="img"
                              aria-label={`${d.asset}, ${d.sector}: ${fmt(
                                d.score,
                                1
                              )} MB textures, ${fmt(d.bps, 1)} MB total, ${
                                d.meshes
                              } meshes`}
                              onPointerEnter={(e) =>
                                show(e.currentTarget, info, e)
                              }
                              onPointerMove={(e) =>
                                show(e.currentTarget, info, e)
                              }
                              onPointerLeave={hide}
                              onFocus={(e) => show(e.currentTarget, info)}
                              onBlur={hide}
                              onKeyDown={(e) => {
                                if (!active) return;
                                let dirX = 0;
                                let dirY = 0;
                                if (e.key === "ArrowRight") dirX = 1;
                                else if (e.key === "ArrowLeft") dirX = -1;
                                else if (e.key === "ArrowDown") dirY = 1;
                                else if (e.key === "ArrowUp") dirY = -1;
                                else return;
                                e.preventDefault();
                                let bestIdx = -1;
                                let bestScore = Infinity;
                                pricingScatter.deals.forEach((cand, ci) => {
                                  if (ci === i) return;
                                  if (
                                    !activeSectors.includes(cand.sector) ||
                                    cand.score < minTexScore
                                  )
                                    return;
                                  const dx = s09Geom.xScale(cand.score) - cx;
                                  const dy = s09Geom.yScale(cand.bps) - cy;
                                  const proj = dx * dirX + dy * dirY;
                                  if (proj <= 1) return;
                                  const perp = Math.abs(
                                    dx * dirY - dy * dirX
                                  );
                                  const dist = proj + perp * 1.8;
                                  if (dist < bestScore) {
                                    bestScore = dist;
                                    bestIdx = ci;
                                  }
                                });
                                if (bestIdx >= 0) {
                                  scatterPtRefs.current[bestIdx]?.focus();
                                }
                              }}
                            >
                              <circle
                                cx={cx}
                                cy={cy}
                                r={12}
                                fill="transparent"
                              />
                              {renderScatterShape(
                                spec.shape,
                                cx,
                                cy,
                                spec.color,
                                active
                              )}
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                  </div>

                  <FigureCaption
                    fig="FIG. 09"
                    caption={`Total package footprint (MB, y) plotted against texture payload (MB, x) across ${pricingScatter.deals.length} sampled SimReady assets with live OLS regression.`}
                    cols={[
                      { label: "Asset", num: false },
                      { label: "Domain", num: false },
                      { label: "Textures (MB)", num: true },
                      { label: "Total size (MB)", num: true },
                      { label: "Meshes", num: true },
                    ]}
                    rows={visibleDeals.map((d) => [
                      d.asset,
                      d.sector,
                      fmt(d.score, 1),
                      fmt(d.bps, 1),
                      String(d.meshes),
                    ])}
                  />
                </>
              ) : (
                <LogHistogram
                  values={sizeHistValues}
                  bins={24}
                  minLog={-1}
                  maxLog={3.5}
                  unit="MB"
                  highlightFrom={500}
                  fig="FIG. 09B"
                  caption={`24-bin log₁₀ download footprint distribution across all ${fmt(
                    sizeHistValues.length
                  )} SimReady assets.`}
                  ariaLabel="Log10 total download size histogram across all SimReady assets"
                  refs={[
                    {
                      val: kpis?.medianSizeMb ?? 74.3,
                      label: `${fmt(kpis?.medianSizeMb ?? 74.3, 1)} MB med`,
                      color: "var(--ink)",
                      textColor: "var(--ink)",
                    },
                    {
                      val: 500,
                      label: "500 MB+",
                      color: "var(--vermilion)",
                      textColor: "var(--vermilion-ink)",
                    },
                  ]}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
