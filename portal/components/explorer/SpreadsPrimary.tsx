"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { fmt, LiveCatalogData, PALETTE } from "@/lib/explorerData";
import { useExplorerTooltip } from "./TooltipContext";
import { FigureCaption } from "./FigureCaption";
import { RotatedBars } from "./RotatedBars";
import { LogHistogram } from "./LogHistogram";

function scaleLinear(d0: number, d1: number, r0: number, r1: number) {
  const span = d1 - d0 || 1;
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0);
}

function CountUpNumber({
  target,
  decimals = 0,
  active,
}: {
  target: number;
  decimals?: number;
  active: boolean;
}) {
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (!active) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVal(target);
      return;
    }
    const dur = 800;
    const t0 = performance.now();
    let rafId = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) rafId = requestAnimationFrame(step);
      else setVal(target);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, active]);

  return <>{fmt(val, decimals)}</>;
}

interface SpreadsPrimaryProps {
  data: LiveCatalogData | null;
  revealedSections: Record<string, boolean>;
  sec05ScrollProgress: number;
}

export function SpreadsPrimary({
  data,
  revealedSections,
  sec05ScrollProgress,
}: SpreadsPrimaryProps) {
  const { show, hide } = useExplorerTooltip();

  const kpis = data?.kpis;
  const heroMatrix = data?.heroMatrix;
  const payloadLayers = data?.payloadLayers;
  const domainSummary = data?.domainSummary;
  const validationPriorities = data?.validationPriorities;
  const massLimits = data?.massLimits;
  const growthLine = data?.growthLine;
  const growthEvents = data?.growthEvents;

  // ---------------- SECTION 01: HERO MATRIX ----------------
  const [matrixMode, setMatrixMode] = useState<
    "all" | "domain" | "assetSize" | "meshes"
  >("all");
  const [highlightRegion, setHighlightRegion] = useState<string | null>(null);
  const [hoveredMatrixGroup, setHoveredMatrixGroup] = useState<string | null>(
    null
  );
  const s01HostRef = useRef<HTMLDivElement | null>(null);
  const [s01W, setS01W] = useState(520);

  useEffect(() => {
    const el = s01HostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setS01W(Math.max(260, el.clientWidth));
    });
    ro.observe(el);
    if (el.clientWidth > 0) setS01W(Math.max(260, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const matrixLayout = useMemo(() => {
    const w = s01W;
    if (!heroMatrix || !kpis) {
      return { w, h: 160, squares: [], labels: [], hits: [] };
    }
    const gap = w < 440 ? 3 : 4;
    const allCols = w >= 520 ? 28 : w >= 380 ? 24 : 20;
    const sq = (w - (allCols - 1) * gap) / allCols;
    const step = sq + gap;

    if (matrixMode === "all") {
      const cols = allCols;
      const rows = Math.ceil(heroMatrix.total / cols);
      const h = rows * step - gap;
      const maxDiag = cols + rows - 2 || 1;
      const squares = Array.from({ length: heroMatrix.total }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        return {
          x: c * step,
          y: r * step,
          size: sq,
          fill: hoveredMatrixGroup === "__all__" ? "var(--ink)" : "var(--ink-3)",
          delay: Math.round(((c + r) / maxDiag) * 900),
        };
      });
      return {
        w,
        h,
        squares,
        labels: [],
        hits: [
          {
            id: "__all__",
            x: 0,
            y: 0,
            width: w,
            height: h,
            label: `All SimReady assets: ${fmt(kpis.nAssets)} models across ${fmt(
              kpis.nFiles
            )} files, ${kpis.totalSizeGb} GB total`,
            info: {
              cat: "SimReady Catalog",
              val: `${fmt(kpis.nAssets)} assets`,
              sub: `${kpis.totalSizeGb} GB · 1 square ≈ ${heroMatrix.unitSize} assets`,
            },
          },
        ],
      };
    }

    const groups = heroMatrix[matrixMode];
    const twoCol = w >= 520;
    const colGap = 24;
    const blockW = twoCol ? (w - colGap) / 2 : w;
    const blockCols = Math.max(10, Math.floor((blockW + gap) / step));
    const bSq = (blockW - (blockCols - 1) * gap) / blockCols;
    const bStep = bSq + gap;

    const squares: {
      x: number;
      y: number;
      size: number;
      fill: string;
      delay: number;
    }[] = [];
    const labels: { x: number; y: number; text: string }[] = [];
    const hits: {
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
      label: string;
      info: { cat: string; val: string; sub: string };
    }[] = [];

    let idxCursor = 0;
    let rowY = 0;
    const rowStride = twoCol ? 2 : 1;
    for (let rowIdx = 0; rowIdx < groups.length; rowIdx += rowStride) {
      const rowGroups = groups.slice(rowIdx, rowIdx + rowStride);
      let maxRowH = 0;
      rowGroups.forEach((grp, colPos) => {
        const gIdx = rowIdx + colPos;
        const color = PALETTE[gIdx % PALETTE.length];
        const baseX = twoCol ? colPos * (blockW + colGap) : 0;
        const share = fmt((grp.actual / heroMatrix.totalAssets) * 100, 1);
        labels.push({
          x: baseX,
          y: rowY + 13,
          text: `${grp.name} · ${fmt(grp.actual)} (${share}%)`,
        });
        const gridTop = rowY + 22;
        const rows = Math.ceil(grp.count / blockCols);
        const blockH = rows * bStep - gap;
        if (blockH > maxRowH) maxRowH = blockH;
        const isDim = Boolean(
          (highlightRegion &&
            matrixMode === "domain" &&
            highlightRegion !== grp.name) ||
            (hoveredMatrixGroup &&
              hoveredMatrixGroup !== "__all__" &&
              hoveredMatrixGroup !== grp.name)
        );
        for (let j = 0; j < grp.count; j++) {
          const c = j % blockCols;
          const r = Math.floor(j / blockCols);
          const delay = Math.min(
            600,
            Math.round(((idxCursor + j) / heroMatrix.total) * 540)
          );
          squares.push({
            x: baseX + c * bStep,
            y: gridTop + r * bStep,
            size: bSq,
            fill: isDim ? "var(--neutral-data)" : color,
            delay,
          });
        }
        hits.push({
          id: grp.name,
          x: baseX,
          y: rowY,
          width: blockW,
          height: 22 + blockH,
          label: `${grp.name}: ${fmt(grp.actual)} assets, ${share} percent of ${fmt(
            heroMatrix.totalAssets
          )}`,
          info: {
            cat:
              matrixMode === "assetSize"
                ? "Size tier"
                : matrixMode === "domain"
                ? "Simulation domain"
                : "Mesh complexity",
            val: `${grp.name}: ${fmt(grp.actual)}`,
            sub: `${share} % of ${fmt(heroMatrix.totalAssets)} assets`,
          },
        });
        idxCursor += grp.count;
      });
      rowY += 22 + maxRowH + 22;
    }

    return { w, h: Math.max(100, rowY - 14), squares, labels, hits };
  }, [s01W, matrixMode, highlightRegion, hoveredMatrixGroup, heroMatrix, kpis]);

  // ---------------- SECTION 02: STACK BAR & DOMAIN TABLE ----------------
  const s02HostRef = useRef<HTMLDivElement | null>(null);
  const [s02W, setS02W] = useState(500);
  const [domSortCol, setDomSortCol] = useState<
    "region" | "n" | "share" | "totalGB" | "medianMass"
  >("n");
  const [domSortDir, setDomSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    const el = s02HostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setS02W(Math.max(260, el.clientWidth));
    });
    ro.observe(el);
    if (el.clientWidth > 0) setS02W(Math.max(260, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const sortedDomains = useMemo(() => {
    if (!domainSummary) return [];
    return [...domainSummary].sort((a, b) => {
      const av = a[domSortCol];
      const bv = b[domSortCol];
      const cmp =
        typeof av === "string" && typeof bv === "string"
          ? av.localeCompare(bv)
          : (av as number) - (bv as number);
      return domSortDir === "asc" ? cmp : -cmp;
    });
  }, [domainSummary, domSortCol, domSortDir]);

  const domainShareMax = useMemo(
    () =>
      Math.max(
        10,
        ...sortedDomains.map((d) => Math.ceil(d.share / 5) * 5)
      ),
    [sortedDomains]
  );

  // ---------------- SECTION 03: DUMBBELL ----------------
  const s03HostRef = useRef<HTMLDivElement | null>(null);
  const [s03W, setS03W] = useState(540);
  const [dumbSort, setDumbSort] = useState<"y2026" | "delta" | "y2024">(
    "y2026"
  );

  useEffect(() => {
    const el = s03HostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setS03W(Math.max(280, el.clientWidth));
    });
    ro.observe(el);
    if (el.clientWidth > 0) setS03W(Math.max(280, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const sortedPriorities = useMemo(() => {
    if (!validationPriorities) return [];
    return [...validationPriorities].sort((a, b) => {
      if (dumbSort === "y2026") return b.y2026 - a.y2026;
      if (dumbSort === "y2024") return b.y2024 - a.y2024;
      return b.y2026 - b.y2024 - (a.y2026 - a.y2024);
    });
  }, [validationPriorities, dumbSort]);

  // ---------------- SECTION 04: MASS TIERS & LOG HISTOGRAM ----------------
  const [massRegion, setMassRegion] = useState<string>("All Catalog");
  const [massView, setMassView] = useState<"tiers" | "hist">("tiers");

  const activeMassRegion =
    massLimits?.regions[massRegion] ? massRegion : "All Catalog";
  const massRegObj = massLimits?.regions[activeMassRegion];

  const massHistValues = useMemo(() => {
    if (!data) return [];
    const subset =
      activeMassRegion === "All Catalog"
        ? data.catalog
        : data.catalog.filter((r) => r.domain === activeMassRegion);
    return subset
      .map((r) => r.massKg)
      .filter((v): v is number => typeof v === "number" && v > 0);
  }, [data, activeMassRegion]);

  // ---------------- SECTION 05: GROWTH LINE & TIMELINE ----------------
  const s05LineHostRef = useRef<HTMLDivElement | null>(null);
  const [s05W, setS05W] = useState(540);
  const [activeEventIdx, setActiveEventIdx] = useState(1);
  const tlSvgRefs = useRef<(SVGGElement | null)[]>([]);
  const tlMobileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const growthPathRef = useRef<SVGPathElement | null>(null);
  const [pathLen, setPathLen] = useState(800);

  useEffect(() => {
    const el = s05LineHostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setS05W(Math.max(280, el.clientWidth));
    });
    ro.observe(el);
    if (el.clientWidth > 0) setS05W(Math.max(280, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const safeEventIdx = growthEvents
    ? Math.min(activeEventIdx, Math.max(0, growthEvents.length - 1))
    : 0;

  const growthGeom = useMemo(() => {
    const w = s05W;
    const h = 290;
    const padL = 44;
    const padR = w < 400 ? 48 : 56;
    const padT = 22;
    const padB = 28;
    const line = growthLine || [];
    const maxDay = Math.max(1, ...line.map((d) => d.day));
    const maxVal = Math.max(100, ...line.map((d) => d.value));
    const yCeil = Math.ceil((maxVal * 1.08) / 500) * 500;
    const xScale = scaleLinear(0, maxDay, padL, w - padR);
    const yScale = scaleLinear(0, yCeil, h - padB, padT);
    const pts = line.map((d) => ({ x: xScale(d.day), y: yScale(d.value), d }));
    const pathD = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    const stepTick = Math.max(500, Math.round(yCeil / 3 / 500) * 500);
    const yTicks: number[] = [0];
    for (let t = stepTick; t <= yCeil; t += stepTick) yTicks.push(t);
    return { w, h, padL, padR, padT, padB, xScale, yScale, pts, pathD, yTicks };
  }, [s05W, growthLine]);

  useEffect(() => {
    if (growthPathRef.current && growthGeom.pathD) {
      setPathLen(growthPathRef.current.getTotalLength() || 800);
    }
  }, [growthGeom.pathD]);

  const s01Rev = Boolean(revealedSections["s01"]);
  const s02Rev = Boolean(revealedSections["s02"]);
  const s03Rev = Boolean(revealedSections["s03"]);
  const s04Rev = Boolean(revealedSections["s04"]);
  const s05Rev = Boolean(revealedSections["s05"]);

  const s02Compact = s02W < 440;
  const s02H = s02Compact ? 48 : 112;
  const s02BarTop = s02Compact ? 0 : 52;
  const s02BarH = 48;

  const s03Stacked = s03W < 460;
  const s03RowH = s03Stacked ? 56 : 44;
  const s03TopPad = s03Stacked ? 28 : 30;
  const s03PlotL = s03Stacked ? 8 : 195;
  const s03PlotR = s03Stacked ? s03W - 12 : s03W - 54;
  const s03XScale = scaleLinear(30, 105, s03PlotL, s03PlotR);
  const s03H = s03TopPad + Math.max(1, sortedPriorities.length) * s03RowH + 34;

  const compactTl = s05W < 560;
  const activeEv = growthEvents?.[safeEventIdx];

  const totalDomainGB = domainSummary
    ? domainSummary.reduce((s, d) => s + d.totalGB, 0)
    : 0;

  return (
    <>
      {/* SECTION 01: OVERVIEW (HERO) */}
      <section
        className={`spread ${s01Rev ? "is-in" : ""}`}
        id="s01"
        aria-labelledby="h01"
        data-sec-index="0"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="hero-masthead">
              <span className="logotype logotype--hero">
                <span className="logotype-brand">simready</span>
                <span className="logotype-rule" />
                <span className="logotype-title">NVIDIA OpenUSD Catalog</span>
                <span className="logotype-year">
                  {data ? data.asOf : "Loading…"}
                </span>
              </span>
              <span className="micro-upper" style={{ color: "var(--ink-3)" }}>
                thisisrick25/nvidia-simready-catalog ·{" "}
                {kpis ? fmt(kpis.nAssets) : "—"} Assets ·{" "}
                {kpis ? kpis.totalSizeGb : "—"} GB · CC-BY-4.0
              </span>
            </div>

            <div className="hero-left">
              <div>
                <p className="kicker">01 — Catalog Overview</p>
                <h1 className="headline-display" id="h01" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">
                      {kpis ? fmt(kpis.nAssets) : "SimReady"} OpenUSD
                    </span>
                  </span>
                  <span className="line">
                    <span className="line-inner">assets tuned for</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">physical AI.</span>
                  </span>
                </h1>
              </div>
              <hr className="rule-strong" style={{ margin: 0 }} />
              <p className="lede">
                An interactive visual audit of the community catalog for NVIDIA’s
                SimReady Assets dataset—spanning{" "}
                {kpis ? kpis.totalSizeGb : "—"} GB,{" "}
                {kpis ? fmt(kpis.nFiles) : "—"} files,{" "}
                {kpis ? fmt(kpis.collisionMeshCount) : "—"} collision meshes,
                and {kpis ? fmt(kpis.validationChecksCount) : "—"}{" "}
                Robotics-Prop validation checks across PhysX, MuJoCo, and Newton
                physics engines.
              </p>
            </div>

            <div className="hero-right">
              <div className="controls-row">
                <span className="h3-sub" style={{ fontSize: "15px" }}>
                  Unit matrix, 1 square ={" "}
                  {heroMatrix ? heroMatrix.unitSize : 10} SimReady assets (
                  {heroMatrix ? heroMatrix.total : "—"} units)
                </span>
                <div
                  className="seg-group"
                  role="group"
                  aria-label="Group catalog assets by"
                >
                  {(
                    [
                      ["all", "All"],
                      ["domain", "Domain"],
                      ["assetSize", "Size tier"],
                      ["meshes", "Meshes"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className="seg-btn"
                      aria-pressed={matrixMode === id}
                      onClick={() => {
                        setHoveredMatrixGroup(null);
                        setMatrixMode(id);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div ref={s01HostRef}>
                {!heroMatrix ? (
                  <div className="empty-state">
                    Loading unit matrix from pipeline data…
                  </div>
                ) : (
                  <svg
                    className={`matrix-svg ${s01Rev ? "is-revealed" : ""}`}
                    viewBox={`0 0 ${matrixLayout.w} ${matrixLayout.h}`}
                    role="group"
                    aria-labelledby="matrixTitle matrixDesc"
                  >
                    <title id="matrixTitle">
                      Unit matrix chart, {heroMatrix.total} units representing{" "}
                      {fmt(heroMatrix.totalAssets)} SimReady assets
                    </title>
                    <desc id="matrixDesc">
                      Interactive unit matrix chart of NVIDIA SimReady OpenUSD
                      assets, switchable by simulation domain, package size
                      tier, and mesh count.
                    </desc>
                    <g className="matrix-labels">
                      {matrixLayout.labels.map((l) => (
                        <text
                          key={l.text}
                          x={l.x}
                          y={l.y}
                          className="svg-label"
                        >
                          {l.text}
                        </text>
                      ))}
                    </g>
                    <g className="matrix-squares">
                      {matrixLayout.squares.map((sq, i) => (
                        <rect
                          key={i}
                          className="matrix-sq"
                          width={sq.size.toFixed(2)}
                          height={sq.size.toFixed(2)}
                          fill={sq.fill}
                          aria-hidden="true"
                          style={{
                            transform: `translate3d(${sq.x.toFixed(
                              2
                            )}px, ${sq.y.toFixed(2)}px, 0)`,
                            transitionDelay:
                              hoveredMatrixGroup || highlightRegion
                                ? "0ms"
                                : `${sq.delay}ms`,
                          }}
                        />
                      ))}
                    </g>
                    <g className="matrix-hits">
                      {matrixLayout.hits.map((h) => (
                        <rect
                          key={h.label}
                          x={h.x}
                          y={h.y}
                          width={h.width}
                          height={h.height}
                          fill="transparent"
                          pointerEvents="all"
                          tabIndex={0}
                          role="img"
                          className="matrix-group-hit"
                          aria-label={h.label}
                          onPointerEnter={(e) => {
                            setHoveredMatrixGroup(h.id);
                            show(e.currentTarget, h.info, e);
                          }}
                          onPointerMove={(e) => show(e.currentTarget, h.info, e)}
                          onPointerLeave={() => {
                            setHoveredMatrixGroup(null);
                            hide();
                          }}
                          onFocus={(e) => {
                            setHoveredMatrixGroup(h.id);
                            show(e.currentTarget, h.info);
                          }}
                          onBlur={() => {
                            setHoveredMatrixGroup(null);
                            hide();
                          }}
                        />
                      ))}
                    </g>
                  </svg>
                )}
              </div>

              {heroMatrix && (
                <FigureCaption
                  fig="FIG. 01"
                  caption={`Unit matrix of ${fmt(
                    heroMatrix.totalAssets
                  )} NVIDIA SimReady assets (1 square ≈ ${
                    heroMatrix.unitSize
                  } assets); select a grouping above to disaggregate.`}
                  cols={[
                    { label: "Group", num: false },
                    { label: "Assets (n)", num: true },
                    { label: "Share (%)", num: true },
                  ]}
                  rows={
                    matrixMode === "all"
                      ? [
                          [
                            "All SimReady assets",
                            fmt(heroMatrix.totalAssets),
                            "100.0 %",
                          ],
                        ]
                      : heroMatrix[matrixMode].map((g) => [
                          g.name,
                          fmt(g.actual),
                          `${fmt(
                            (g.actual / heroMatrix.totalAssets) * 100,
                            1
                          )} %`,
                        ])
                  }
                />
              )}
            </div>

            <div
              className="hero-kpi-strip"
              aria-label="Catalog headline metrics"
            >
              <div className="kpi-cell">
                <span className="kpi-num num">
                  {kpis ? (
                    <CountUpNumber
                      target={kpis.nAssets}
                      decimals={0}
                      active={s01Rev}
                    />
                  ) : (
                    "—"
                  )}
                </span>
                <span className="kpi-cap">
                  OpenUSD assets indexed across{" "}
                  {kpis ? fmt(kpis.nFiles) : "—"} repository files
                </span>
              </div>
              <div className="kpi-cell">
                <span className="kpi-num num">
                  {kpis ? (
                    <>
                      <CountUpNumber
                        target={kpis.totalSizeGb}
                        decimals={2}
                        active={s01Rev}
                      />{" "}
                      GB
                    </>
                  ) : (
                    "—"
                  )}
                </span>
                <span className="kpi-cap">
                  total repository footprint (median{" "}
                  {kpis ? fmt(kpis.medianSizeMb, 1) : "—"} MB per asset)
                </span>
              </div>
              <div className="kpi-cell">
                <span className="kpi-num num">
                  {kpis ? (
                    <>
                      <CountUpNumber
                        target={kpis.validationPassRate}
                        decimals={1}
                        active={s01Rev}
                      />
                      %
                    </>
                  ) : (
                    "—"
                  )}
                </span>
                <span className="kpi-cap">
                  overall Robotics-Prop validation pass rate (
                  {kpis ? fmt(kpis.validationChecksCount) : "—"} checks)
                </span>
              </div>
              <div className="kpi-cell">
                <span className="kpi-num num">
                  {kpis ? (
                    <>
                      <CountUpNumber
                        target={kpis.medianMassKg}
                        decimals={2}
                        active={s01Rev}
                      />{" "}
                      kg
                    </>
                  ) : (
                    "—"
                  )}
                </span>
                <span className="kpi-cap">
                  median asset mass (PhysX / MuJoCo / Newton:{" "}
                  {kpis ? fmt(kpis.engineParityCount) : "—"} assets)
                </span>
                <span className="kpi-delta num">
                  {kpis ? `${kpis.engineParityPct}% engine parity` : "—"}
                </span>
              </div>
            </div>

            <p className="scroll-cue">
              Scroll, or press J / K to explore all 10 catalog visualizations ↓
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 02: STORAGE & DOMAIN BREAKDOWN */}
      <section
        className={`spread spread--spined ${s02Rev ? "is-in" : ""}`}
        id="s02"
        aria-labelledby="h02"
        data-sec-index="1"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-left">
              <h3 className="h3-sub" style={{ marginBottom: "var(--s-3)" }}>
                Repository disk footprint by payload layer (100% stacked bar)
              </h3>
              <div ref={s02HostRef}>
                {!payloadLayers ? (
                  <div className="empty-state">
                    Loading storage composition…
                  </div>
                ) : (
                  <>
                    <svg
                      viewBox={`0 0 ${s02W} ${s02H}`}
                      style={{
                        width: "100%",
                        height: "auto",
                        display: "block",
                        overflow: "visible",
                      }}
                      role="group"
                      aria-labelledby="stackTitle stackDesc"
                    >
                      <title id="stackTitle">
                        Storage composition by payload layer
                      </title>
                      <desc id="stackDesc">
                        Horizontal 100% stacked bar across Textures, Source DCC,
                        Geometry, Thumbs and Other, and Payloads.
                      </desc>
                      <g
                        style={{
                          transformOrigin: `0 ${s02BarTop + s02BarH / 2}px`,
                          transform: `scaleX(${s02Rev ? 1 : 0})`,
                          transition: "transform var(--d-3) var(--ease-out)",
                        }}
                      >
                        {(() => {
                          let x = 0;
                          return payloadLayers.map((seg, idx) => {
                            const segW = (seg.value / 100) * s02W;
                            const curX = x;
                            x += segW;
                            const cx = curX + segW / 2;
                            const stagger =
                              idx === 4
                                ? 14
                                : idx === 3
                                ? 28
                                : idx === 2
                                ? 42
                                : 26;
                            const anchor =
                              idx >= 2
                                ? "end"
                                : idx === 0
                                ? "start"
                                : "middle";
                            const lx =
                              idx === 0
                                ? curX
                                : idx >= 2
                                ? Math.min(s02W, curX + segW)
                                : cx;
                            const info = {
                              cat: "Repository layer",
                              val: `${seg.value} % (${seg.gb} GB)`,
                              sub: seg.name,
                            };
                            return (
                              <g key={seg.name}>
                                <rect
                                  x={curX}
                                  y={s02BarTop}
                                  width={segW}
                                  height={s02BarH}
                                  fill={seg.color}
                                  tabIndex={0}
                                  role="img"
                                  aria-label={`${seg.name}: ${seg.value} percent (${seg.gb} GB)`}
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
                                {segW >= (s02Compact ? 36 : 52) && (
                                  <text
                                    x={curX + (s02Compact ? 5 : 8)}
                                    y={s02BarTop + 30}
                                    style={{
                                      fill: seg.text,
                                      fontSize: s02Compact
                                        ? "11.5px"
                                        : "13px",
                                      fontWeight: 500,
                                      pointerEvents: "none",
                                    }}
                                  >
                                    {s02Compact
                                      ? `${seg.value}%`
                                      : `${seg.value} %`}
                                  </text>
                                )}
                                {!s02Compact && (
                                  <>
                                    <line
                                      x1={cx}
                                      y1={s02BarTop}
                                      x2={cx}
                                      y2={stagger + 4}
                                      stroke="var(--ink-3)"
                                      strokeWidth={1}
                                    />
                                    <text
                                      x={lx}
                                      y={stagger}
                                      textAnchor={anchor}
                                      className="svg-micro"
                                    >
                                      {segW >= 54
                                        ? seg.name
                                        : `${seg.name} ${seg.value}%`}
                                    </text>
                                  </>
                                )}
                              </g>
                            );
                          });
                        })()}
                      </g>
                    </svg>
                    {s02Compact && (
                      <div
                        className="hm-ramp"
                        style={{ marginTop: "var(--s-3)" }}
                      >
                        {payloadLayers.map((seg) => (
                          <span key={seg.name} className="hm-ramp-item">
                            <span
                              className="hm-ramp-box"
                              style={{
                                background: seg.color,
                                width: "10px",
                                height: "10px",
                              }}
                            />
                            {seg.name} {seg.value}%
                          </span>
                        ))}
                      </div>
                    )}
                    <FigureCaption
                      fig="FIG. 02A"
                      caption={`Storage breakdown across the ${kpis?.totalSizeGb} GB SimReady repository by payload layer.`}
                      cols={[
                        { label: "Layer", num: false },
                        { label: "Volume (GB)", num: true },
                        { label: "Share (%)", num: true },
                      ]}
                      rows={payloadLayers.map((i) => [
                        i.name,
                        `${fmt(i.gb, 1)} GB`,
                        `${fmt(i.value, 1)} %`,
                      ])}
                    />
                  </>
                )}
              </div>

              <h3
                className="h3-sub"
                style={{ marginTop: "var(--s-6)", marginBottom: "var(--s-3)" }}
              >
                Sortable simulation domain summary
              </h3>
              {!domainSummary ? (
                <div className="empty-state">Loading domain summary…</div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          {(
                            [
                              {
                                key: "region",
                                label: "Simulation domain",
                                num: false,
                              },
                              { key: "n", label: "Assets", num: true },
                              {
                                key: "share",
                                label: "Catalog share",
                                num: true,
                              },
                              { key: "totalGB", label: "Size (GB)", num: true },
                              {
                                key: "medianMass",
                                label: "Med. mass (kg)",
                                num: true,
                              },
                            ] as const
                          ).map((c) => {
                            const isSorted = domSortCol === c.key;
                            return (
                              <th
                                key={c.key}
                                className={c.num ? "is-num" : ""}
                                scope="col"
                                aria-sort={
                                  isSorted
                                    ? domSortDir === "asc"
                                      ? "ascending"
                                      : "descending"
                                    : "none"
                                }
                              >
                                <button
                                  type="button"
                                  className="sort-btn"
                                  onClick={() => {
                                    if (domSortCol === c.key) {
                                      setDomSortDir((d) =>
                                        d === "desc" ? "asc" : "desc"
                                      );
                                    } else {
                                      setDomSortCol(c.key);
                                      setDomSortDir(
                                        c.key === "region" ? "asc" : "desc"
                                      );
                                    }
                                  }}
                                >
                                  {c.label}{" "}
                                  <span aria-hidden="true">
                                    {isSorted
                                      ? domSortDir === "asc"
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
                        {sortedDomains.map((r) => (
                          <tr
                            key={r.region}
                            tabIndex={0}
                            onPointerEnter={() => setHighlightRegion(r.region)}
                            onPointerLeave={() => setHighlightRegion(null)}
                            onFocus={() => setHighlightRegion(r.region)}
                            onBlur={() => setHighlightRegion(null)}
                          >
                            <td>{r.region}</td>
                            <td className="is-num">{fmt(r.n)}</td>
                            <td className="is-num">
                              <span className="inline-bar-cell">
                                <span
                                  className="inline-bar-track"
                                  aria-hidden="true"
                                >
                                  <span
                                    className="inline-bar-fill"
                                    style={{
                                      width: `${
                                        (r.share / domainShareMax) * 100
                                      }%`,
                                    }}
                                  />
                                </span>
                                <span>{fmt(r.share, 1)} %</span>
                              </span>
                            </td>
                            <td className="is-num">{fmt(r.totalGB, 1)}</td>
                            <td className="is-num">{fmt(r.medianMass, 2)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td>Total catalog</td>
                          <td className="is-num">
                            {kpis ? fmt(kpis.nAssets) : "—"}
                          </td>
                          <td className="is-num">100.0 %</td>
                          <td className="is-num">
                            {fmt(totalDomainGB, 1)} GB
                          </td>
                          <td className="is-num">
                            {kpis ? fmt(kpis.medianMassKg, 2) : "—"}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <div className="fig-caption">
                    <div className="fig-meta">
                      <span className="micro-upper">FIG. 02B</span>
                      <span className="fig-text">
                        Asset counts, storage volume, and median PhysX mass
                        across {sortedDomains.length} simulation domains; hover
                        rows to highlight Section 01.
                      </span>
                      <span className="mono-meta">
                        Source: assets.json (pipeline export), n ={" "}
                        {kpis ? fmt(kpis.nAssets) : "—"}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="page-right page-headline-first">
              <p className="kicker">02 — Storage &amp; Domains</p>
              <h2 className="headline-h2" id="h02" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">Textures and DCC</span>
                </span>
                <span className="line">
                  <span className="line-inner">sources drive{" "}
                    {payloadLayers
                      ? `${Math.round(
                          payloadLayers[0].value + payloadLayers[1].value
                        )}%`
                      : "90%"}
                  </span>
                </span>
                <span className="line">
                  <span className="line-inner">of catalog weight.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <div className="body-cols">
                <div>
                  <p>
                    Although SimReady ships as an OpenUSD simulation catalog,
                    actual USD geometry occupies just{" "}
                    {payloadLayers ? payloadLayers[2].value : "—"} % (
                    {payloadLayers ? payloadLayers[2].gb : "—"} GB) of the{" "}
                    {kpis ? kpis.totalSizeGb : "—"} GB repository, and physics
                    payloads take{" "}
                    {payloadLayers ? payloadLayers[4].value : "—"} % (
                    {payloadLayers ? payloadLayers[4].gb : "—"} GB). Rendered
                    textures ({payloadLayers ? payloadLayers[0].value : "—"} %)
                    and original DCC source files (
                    {payloadLayers ? payloadLayers[1].value : "—"} %) account
                    for over{" "}
                    {payloadLayers
                      ? fmt(
                          Math.floor(payloadLayers[0].gb + payloadLayers[1].gb)
                        )
                      : "—"}{" "}
                    GB.
                  </p>
                  <p>
                    Parsing taxonomy groups and asset schemas reveals{" "}
                    {domainSummary?.length || 8} simulation domains—led by{" "}
                    {domainSummary?.[0]
                      ? `${domainSummary[0].region} (${fmt(
                          domainSummary[0].n
                        )} assets, ${fmt(domainSummary[0].totalGB, 1)} GB)`
                      : "Automotive & Tools"}{" "}
                    and{" "}
                    {domainSummary?.[1]
                      ? `${domainSummary[1].region} (${fmt(
                          domainSummary[1].n
                        )} assets, ${fmt(domainSummary[1].totalGB, 1)} GB)`
                      : "Warehouse & Logistics"}
                    .
                  </p>
                </div>
                <div>
                  <p>
                    Lightweight domains average minimal download footprints and
                    sub-kilogram masses, making them fast to stream into Isaac
                    Sim scenes, whereas clinical and industrial consoles span
                    multi-mesh assemblies.
                  </p>
                  <p>
                    Hover or focus any domain row in the table to cross-highlight
                    its asset squares in Section 01 when grouped by Domain.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03: VALIDATION DUMBBELL COMPARISON */}
      <section
        className={`spread spread--spined ${s03Rev ? "is-in" : ""}`}
        id="s03"
        aria-labelledby="h03"
        data-sec-index="2"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-left">
              <p className="kicker">03 — Validation Gap</p>
              <h2 className="headline-h2" id="h03" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">Core specs pass</span>
                </span>
                <span className="line">
                  <span className="line-inner">while secondary</span>
                </span>
                <span className="line">
                  <span className="line-inner">checks lag behind.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <div className="body-cols">
                <div>
                  <p>
                    Each domain undergoes NVIDIA’s simready-foundation
                    validation suite against the Robotics-Prop profile. Hollow
                    circles mark each domain’s overall pass rate across all
                    feature rows, while filled dots show the core schema check
                    (FET000_CORE).
                  </p>
                  <p>
                    While core structure clears high compliance across almost
                    all domains, overall pass rates settle substantially lower—
                    pulled down by strict material MDL (VM.MDL.001) and neutral
                    alignment (AA.001) requirements.
                  </p>
                </div>
                <div>
                  <p>
                    Computed directly from validation.json ({kpis ? fmt(kpis.validationChecksCount) : "—"} checks), Warehouse &amp; Logistics exhibits large structural racking assets with rigid-body mass-balance warnings (RB.MB.001).
                  </p>
                  <p>
                    Use the sort controls to rank all simulation domains by
                    core compliance, validation spread, or overall pass rate.
                  </p>
                </div>
              </div>
            </div>

            <div className="page-right">
              <div className="controls-row">
                <span className="h3-sub" style={{ fontSize: "15px" }}>
                  Overall pass rate vs FET000_CORE spec compliance (%)
                </span>
                <div
                  className="seg-group"
                  role="group"
                  aria-label="Sort domains by"
                >
                  {(
                    [
                      ["y2026", "By core spec"],
                      ["delta", "By gap (pp)"],
                      ["y2024", "By overall"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className="seg-btn"
                      aria-pressed={dumbSort === id}
                      onClick={() => setDumbSort(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div ref={s03HostRef}>
                {!validationPriorities ? (
                  <div className="empty-state">
                    Loading validation gap data…
                  </div>
                ) : (
                  <svg
                    viewBox={`0 0 ${s03W} ${s03H}`}
                    style={{
                      width: "100%",
                      height: "auto",
                      display: "block",
                      overflow: "visible",
                    }}
                    role="group"
                    aria-labelledby="dumbTitle dumbDesc"
                  >
                    <title id="dumbTitle">
                      Overall pass rate vs core spec compliance by domain
                    </title>
                    <desc id="dumbDesc">
                      Animated dumbbell chart comparing overall Robotics-Prop
                      validation pass rate against FET000_CORE compliance across
                      SimReady domains.
                    </desc>
                    <g>
                      <circle
                        cx={s03PlotL + 5}
                        cy={10}
                        r={4.5}
                        fill="var(--paper)"
                        stroke="var(--ink)"
                        strokeWidth={2}
                      />
                      <text x={s03PlotL + 14} y={14} className="svg-micro">
                        Overall pass
                      </text>
                      <circle
                        cx={s03PlotL + 100}
                        cy={10}
                        r={5}
                        fill="var(--violet)"
                      />
                      <text x={s03PlotL + 110} y={14} className="svg-micro">
                        FET000_CORE
                      </text>
                      {[40, 60, 80, 100].map((tick) => {
                        const x = s03XScale(tick);
                        return (
                          <g key={tick}>
                            <line
                              x1={x}
                              y1={s03TopPad}
                              x2={x}
                              y2={s03H - 24}
                              stroke={
                                tick === 40 ? "var(--ink)" : "var(--rule)"
                              }
                              strokeWidth={tick === 40 ? 1.5 : 1}
                            />
                            <text
                              x={x}
                              y={s03H - 6}
                              textAnchor="middle"
                              className="svg-micro"
                            >
                              {tick}%
                            </text>
                          </g>
                        );
                      })}
                    </g>
                    <g>
                      {sortedPriorities.map((d, rank) => {
                        const y = s03TopPad + rank * s03RowH;
                        const trackY = s03Stacked ? 36 : 22;
                        const textY = s03Stacked ? 15 : 26;
                        const x1 = s03XScale(d.y2024);
                        const x2 = s03XScale(d.y2026);
                        const diff = d.y2026 - d.y2024;
                        const info = {
                          cat: d.item,
                          val: `${d.y2024}% → ${d.y2026}%`,
                          sub: `Overall pass ${d.y2024}% vs FET000_CORE ${d.y2026}% (${
                            diff >= 0 ? "+" : ""
                          }${diff} pp)`,
                        };
                        return (
                          <g
                            key={d.item}
                            tabIndex={0}
                            role="img"
                            aria-label={`${d.item}: overall pass ${d.y2024} percent, FET000_CORE ${d.y2026} percent`}
                            style={{
                              cursor: "pointer",
                              transform: `translate3d(0, ${y}px, 0)`,
                              transition:
                                "transform var(--d-3) var(--ease-in-out)",
                            }}
                            onPointerEnter={(e) =>
                              show(e.currentTarget, info, e)
                            }
                            onPointerMove={(e) =>
                              show(e.currentTarget, info, e)
                            }
                            onPointerLeave={hide}
                            onFocus={(e) => show(e.currentTarget, info)}
                            onBlur={hide}
                          >
                            <rect
                              x={0}
                              y={0}
                              width={s03W}
                              height={s03RowH}
                              fill="transparent"
                            />
                            <text x={0} y={textY} className="svg-label">
                              {d.item}
                            </text>
                            <line
                              x1={Math.min(x1, x2)}
                              x2={Math.max(x1, x2)}
                              y1={trackY}
                              y2={trackY}
                              stroke="var(--violet)"
                              strokeWidth={2}
                              style={{
                                transformOrigin: `${x1}px ${trackY}px`,
                                transform: s03Rev ? "scaleX(1)" : "scaleX(0)",
                                transition: `transform var(--d-3) var(--ease-out) ${
                                  rank * 60 + 120
                                }ms`,
                              }}
                            />
                            <circle
                              cx={x1}
                              cy={trackY}
                              r={5}
                              fill="var(--paper)"
                              stroke="var(--ink)"
                              strokeWidth={2}
                              style={{
                                opacity: s03Rev ? 1 : 0,
                                transition: `opacity var(--d-2) var(--ease-out) ${
                                  rank * 60
                                }ms`,
                              }}
                            />
                            <circle
                              cx={x2}
                              cy={trackY}
                              r={6}
                              fill="var(--violet)"
                              style={{
                                opacity: s03Rev ? 1 : 0,
                                transition: `opacity var(--d-2) var(--ease-out) ${
                                  rank * 60 + 360
                                }ms`,
                              }}
                            />
                            <text
                              x={s03W}
                              y={textY}
                              textAnchor="end"
                              style={{
                                fontSize: "13px",
                                fontWeight: 500,
                                fill: "var(--violet-ink)",
                              }}
                            >
                              {diff >= 0 ? `+${diff}` : diff} pp
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  </svg>
                )}
              </div>

              {validationPriorities && (
                <FigureCaption
                  fig="FIG. 03"
                  caption="Overall validation pass rate vs FET000_CORE spec compliance (%) across SimReady domains."
                  cols={[
                    { label: "Domain", num: false },
                    { label: "Overall (%)", num: true },
                    { label: "FET000_CORE (%)", num: true },
                    { label: "Gap (pp)", num: true },
                  ]}
                  rows={sortedPriorities.map((d) => {
                    const diff = d.y2026 - d.y2024;
                    return [
                      d.item,
                      `${d.y2024} %`,
                      `${d.y2026} %`,
                      `${diff >= 0 ? "+" : ""}${diff} pp`,
                    ];
                  })}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04: MASS TIERS BY DOMAIN */}
      <section
        className={`spread spread--spined ${s04Rev ? "is-in" : ""}`}
        id="s04"
        aria-labelledby="h04"
        data-sec-index="3"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-left spread-04-left">
              <div className="limits-lead-stat" id="limitsLeadStat">
                <span className="micro-upper" id="limitsLeadKicker">
                  Physics mass profile · {activeMassRegion} (n ={" "}
                  {massRegObj ? fmt(massRegObj.n) : "—"})
                </span>
                <span className="limits-lead-num num" id="limitsLeadNum">
                  {massRegObj ? `${massRegObj.values[0]} %` : "—"}
                </span>
                <p
                  className="lede"
                  id="limitsLeadCap"
                  style={{ maxWidth: "34ch" }}
                >
                  {massRegObj
                    ? `weigh under 0.5 kg in ${activeMassRegion}, while ${massRegObj.values[1]} % span 0.5–10 kg and ${massRegObj.values[2]} % exceed 10 kg.`
                    : "Loading physics mass profile…"}
                </p>
              </div>
              <div>
                <hr className="rule-strong" style={{ marginTop: 0 }} />
                <div className="body-cols">
                  <div>
                    <p>
                      Per-asset mass sums PhysX rigid-body masses exported to
                      assets.json. Across the full catalog, the typical object
                      is light (median{" "}
                      {kpis ? fmt(kpis.medianMassKg, 2) : "—"} kg, from a{" "}
                      {kpis ? fmt(kpis.minMassGrams, 2) : "—"} g part up),
                      making it ideal for tabletop robotic manipulation.
                    </p>
                    <p>
                      However, {kpis ? fmt(kpis.massOutliersCount) : "—"}{" "}
                      structural and automotive outliers (
                      {kpis ? kpis.massOutliersPct : "—"} %) report masses above{" "}
                      {kpis ? fmt(kpis.massOutlierThresholdKg) : "5,000"} kg—peaking
                      at {kpis ? fmt(kpis.maxMassKg, 0) : "—"} kg (
                      {kpis ? kpis.heaviestAssetName : "—"})—which skews the
                      raw catalog mean to{" "}
                      {kpis ? fmt(kpis.meanMassKg, 1) : "—"} kg.
                    </p>
                  </div>
                  <div>
                    <p>
                      Switch between simulation domains to inspect how mass
                      profiles shift across Food &amp; Grocery, Warehouse &amp;
                      Logistics, Automotive &amp; Tools, and Hospital &amp;
                      Medical props.
                    </p>
                    <p>
                      Toggle between tiered summary bars and the 24-bin log₁₀
                      mass histogram spanning milligram fasteners up to
                      multi-tonne structures across all eight themes.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="page-right">
              <p className="kicker">04 — Mass Distribution</p>
              <h2 className="headline-h2" id="h04" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">Inspect tuned mass</span>
                </span>
                <span className="line">
                  <span className="line-inner">profiles across every</span>
                </span>
                <span className="line">
                  <span className="line-inner">simulation domain.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <div className="controls-row">
                <div
                  className="seg-group"
                  role="group"
                  aria-label="Filter mass distribution by domain"
                >
                  {(massLimits?.regionOrder || ["All Catalog"]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="seg-btn"
                      aria-pressed={activeMassRegion === id}
                      onClick={() => setMassRegion(id)}
                    >
                      {id === "All Catalog" ? id : id.split(" ")[0]}
                    </button>
                  ))}
                </div>
                <div
                  className="seg-group"
                  role="group"
                  aria-label="Mass chart view"
                >
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={massView === "tiers"}
                    onClick={() => setMassView("tiers")}
                  >
                    Mass tiers
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={massView === "hist"}
                    onClick={() => setMassView("hist")}
                  >
                    Log₁₀ histogram
                  </button>
                </div>
              </div>

              {!massLimits || !massRegObj ? (
                <div className="empty-state">
                  Loading physics mass records…
                </div>
              ) : massView === "tiers" ? (
                <>
                  <RotatedBars
                    labels={massLimits.labels}
                    colors={massLimits.colors}
                    onColors={massLimits.onColors}
                    values={massRegObj.values}
                    maxVal={massLimits.maxAll}
                    revealed={s04Rev}
                    ariaLabel="Mass distribution bars by domain"
                    getTooltip={(idx, val) => {
                      const nEst = Math.round((val / 100) * massRegObj.n);
                      const globalVal =
                        massLimits.regions["All Catalog"].values[idx];
                      const diff = val - globalVal;
                      const diffTxt =
                        activeMassRegion === "All Catalog"
                          ? "Catalog baseline"
                          : `${diff >= 0 ? "+" : "−"}${Math.abs(
                              diff
                            )} pp vs Catalog`;
                      return {
                        cat: `${activeMassRegion} · ${massLimits.labels[idx]}`,
                        val: `${val} %`,
                        sub: `n ≈ ${fmt(nEst)} assets (${diffTxt})`,
                      };
                    }}
                  />
                  <FigureCaption
                    fig="FIG. 04"
                    caption="PhysX per-asset mass tier split (%) across simulation domains."
                    cols={[
                      { label: "Domain", num: false },
                      { label: "< 0.5 kg (%)", num: true },
                      { label: "0.5–10 kg (%)", num: true },
                      { label: "> 10 kg (%)", num: true },
                      { label: "n", num: true },
                    ]}
                    rows={Object.entries(massLimits.regions).map(
                      ([name, obj]) => [
                        name,
                        `${obj.values[0]} %`,
                        `${obj.values[1]} %`,
                        `${obj.values[2]} %`,
                        fmt(obj.n),
                      ]
                    )}
                  />
                </>
              ) : (
                <LogHistogram
                  values={massHistValues}
                  bins={24}
                  minLog={-4}
                  maxLog={6}
                  unit="kg"
                  highlightFrom={kpis?.massOutlierThresholdKg ?? 5000}
                  fig="FIG. 04B"
                  caption={`24-bin log₁₀ PhysX mass distribution for ${activeMassRegion} (n = ${fmt(
                    massHistValues.length
                  )}). Coral bars highlight the >${fmt(
                    kpis?.massOutlierThresholdKg ?? 5000
                  )} kg outlier tail.`}
                  ariaLabel={`Log10 mass histogram for ${activeMassRegion}`}
                  refs={[
                    {
                      val: kpis?.medianMassKg ?? 0.9,
                      label: `${fmt(kpis?.medianMassKg ?? 0.9, 2)} kg med`,
                      color: "var(--ink)",
                      textColor: "var(--ink)",
                    },
                    {
                      val: kpis?.massOutlierThresholdKg ?? 5000,
                      label: `${fmt(
                        kpis?.massOutlierThresholdKg ?? 5000
                      )} kg outlier`,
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

      {/* SECTION 05: SCROLL-DRAWN PACKAGING TIMELINE */}
      <section
        className={`spread spread--spined ${s05Rev ? "is-in" : ""}`}
        id="s05"
        aria-labelledby="h05"
        data-sec-index="4"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-left">
              <p className="kicker">05 — Packaging Timeline</p>
              <h2 className="headline-h2" id="h05" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">
                    From{" "}
                    {growthLine?.[0] ? fmt(growthLine[0].value) : "seed"}
                  </span>
                </span>
                <span className="line">
                  <span className="line-inner">
                    assets to {kpis ? fmt(kpis.nOk) : "—"}
                  </span>
                </span>
                <span className="line">
                  <span className="line-inner">packaged models.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <div className="body-cols">
                <div>
                  <p>
                    Packaging timestamps tracked in stats.json (
                    {kpis?.dateMin || "—"} to {kpis?.dateMax || "—"}) trace how
                    the dataset assembled across successive packaging waves.
                  </p>
                  <p>
                    Subsequent waves steadily expanded Isaac Sim core fixtures,
                    kitchen props, and updated validation exports over the
                    following weeks.
                  </p>
                </div>
                <div>
                  <p>
                    Click any square milestone on the timeline track—or step
                    across nodes with the Left and Right arrow keys—to inspect
                    batch volumes and domain composition at each stage.
                  </p>
                  <p>
                    Note that {kpis ? fmt(kpis.nNoPayloads) : "—"} assets ship
                    without packaging payloads, bringing the full repository
                    total to {kpis ? fmt(kpis.nAssets) : "—"} models.
                  </p>
                </div>
              </div>

              {activeEv && (
                <div
                  className="timeline-detail"
                  id="timelineDetail"
                  aria-live="polite"
                >
                  <span
                    className="micro-upper"
                    style={{ color: "var(--vermilion-ink)" }}
                  >
                    {activeEv.date}
                  </span>
                  <h3>{activeEv.title}</h3>
                  <p>{activeEv.summary}</p>
                  <p className="timeline-why">{activeEv.why}</p>
                </div>
              )}
            </div>

            <div className="page-right">
              <h3
                className="h3-sub"
                style={{ fontSize: "15px", marginBottom: "var(--s-3)" }}
              >
                Cumulative packaged assets ({kpis?.dateMin || "—"} –{" "}
                {kpis?.dateMax || "—"})
              </h3>
              <div ref={s05LineHostRef}>
                {!growthLine || !growthEvents ? (
                  <div className="empty-state">
                    Loading packaging timeline…
                  </div>
                ) : (
                  <svg
                    viewBox={`0 0 ${growthGeom.w} ${growthGeom.h}`}
                    style={{
                      width: "100%",
                      height: "auto",
                      display: "block",
                      overflow: "visible",
                    }}
                    role="group"
                    aria-labelledby="regTitle regDesc"
                  >
                    <title id="regTitle">
                      Cumulative packaged SimReady assets
                    </title>
                    <desc id="regDesc">
                      Scroll-drawn line chart tracking cumulative packaged
                      SimReady assets from stats.json.
                    </desc>
                    <g>
                      {growthGeom.yTicks.map((tick) => {
                        const y = growthGeom.yScale(tick);
                        return (
                          <g key={tick}>
                            <line
                              x1={growthGeom.padL}
                              y1={y}
                              x2={growthGeom.w - growthGeom.padR}
                              y2={y}
                              stroke={
                                tick === 0 ? "var(--ink)" : "var(--rule)"
                              }
                              strokeWidth={tick === 0 ? 1.5 : 1}
                            />
                            <text
                              x={growthGeom.padL - 8}
                              y={y + 4}
                              textAnchor="end"
                              className="svg-micro"
                            >
                              {fmt(tick)}
                            </text>
                          </g>
                        );
                      })}
                      {growthGeom.pts
                        .filter(
                          (_, idx) =>
                            idx === 0 ||
                            idx === growthGeom.pts.length - 1 ||
                            idx % Math.max(1, Math.floor(growthGeom.pts.length / 4)) === 0
                        )
                        .map((p) => (
                          <text
                            key={p.d.label}
                            x={p.x}
                            y={growthGeom.h - 8}
                            textAnchor="middle"
                            className="svg-micro"
                          >
                            {p.d.label}
                          </text>
                        ))}
                    </g>
                    <g>
                      <path
                        ref={growthPathRef}
                        d={growthGeom.pathD}
                        fill="none"
                        stroke="var(--ink)"
                        strokeWidth={2.5}
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                        strokeDasharray={pathLen}
                        strokeDashoffset={pathLen * (1 - sec05ScrollProgress)}
                      />
                    </g>
                    <g>
                      {growthGeom.pts.map((p, idx) => {
                        const frac =
                          growthGeom.pts.length > 1
                            ? idx / (growthGeom.pts.length - 1)
                            : 1;
                        const vis = sec05ScrollProgress >= frac - 0.03 ? 1 : 0;
                        const info = {
                          cat: "Cumulative packaged",
                          val: `${fmt(p.d.value)} assets`,
                          sub: p.d.label,
                        };
                        return (
                          <g key={p.d.label}>
                            <rect
                              x={p.x - 3}
                              y={p.y - 3}
                              width={6}
                              height={6}
                              fill="var(--violet)"
                              tabIndex={0}
                              role="img"
                              aria-label={`${p.d.label}: ${fmt(
                                p.d.value
                              )} cumulative packaged assets`}
                              style={{
                                cursor: "pointer",
                                opacity: vis,
                                transition: "opacity 180ms var(--ease-out)",
                              }}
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
                            {idx === growthGeom.pts.length - 1 && (
                              <text
                                x={p.x + 10}
                                y={p.y + 6}
                                style={{
                                  fontSize:
                                    growthGeom.w < 400 ? "18px" : "22px",
                                  fontWeight: 500,
                                  letterSpacing: "-0.015em",
                                  fill: "var(--ink)",
                                  opacity: vis,
                                  transition: "opacity 200ms",
                                }}
                              >
                                {fmt(p.d.value)}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  </svg>
                )}
              </div>

              {growthEvents && growthLine && (
                <>
                  <div className="timeline-axis-wrap">
                    <svg
                      viewBox={`0 0 ${growthGeom.w} ${compactTl ? 34 : 166}`}
                      style={{
                        width: "100%",
                        height: "auto",
                        display: "block",
                        overflow: "visible",
                      }}
                      role="group"
                      aria-label="Packaging milestones"
                    >
                      {compactTl ? (
                        <>
                          <line
                            x1={growthGeom.padL}
                            y1={16}
                            x2={growthGeom.w - growthGeom.padR}
                            y2={16}
                            stroke="var(--ink)"
                            strokeWidth={1.5}
                          />
                          {growthEvents.map((ev, idx) => {
                            const x = growthGeom.xScale(ev.pos);
                            return (
                              <g
                                key={ev.id}
                                ref={(el) => {
                                  tlSvgRefs.current[idx] = el;
                                }}
                                role="button"
                                tabIndex={idx === safeEventIdx ? 0 : -1}
                                aria-pressed={idx === safeEventIdx}
                                aria-label={`${ev.date}: ${ev.title}`}
                                style={{ cursor: "pointer" }}
                                onClick={() => setActiveEventIdx(idx)}
                                onFocus={() => setActiveEventIdx(idx)}
                              >
                                <rect
                                  x={x - 10}
                                  y={4}
                                  width={20}
                                  height={24}
                                  fill="transparent"
                                />
                                <rect
                                  x={x - 5}
                                  y={11}
                                  width={10}
                                  height={10}
                                  fill={
                                    idx === safeEventIdx
                                      ? "var(--vermilion)"
                                      : "var(--ink)"
                                  }
                                />
                              </g>
                            );
                          })}
                        </>
                      ) : (
                        <>
                          <line
                            x1={growthGeom.padL}
                            y1={18}
                            x2={growthGeom.w - growthGeom.padR}
                            y2={18}
                            stroke="var(--ink)"
                            strokeWidth={1.5}
                          />
                          {growthEvents.map((ev, idx) => {
                            const x = growthGeom.xScale(ev.pos);
                            const stack = idx % 2;
                            const tickY = 18 + stack * 54;
                            const anchor =
                              idx === growthEvents.length - 1
                                ? "end"
                                : ev.pos <= 2
                                ? "start"
                                : "middle";
                            const tx =
                              anchor === "start"
                                ? x - 6
                                : anchor === "end"
                                ? x + 6
                                : x;
                            return (
                              <g key={ev.id}>
                                {stack > 0 && (
                                  <line
                                    x1={x}
                                    y1={18}
                                    x2={x}
                                    y2={tickY}
                                    stroke="var(--rule)"
                                    strokeWidth={1}
                                  />
                                )}
                                <g
                                  ref={(el) => {
                                    tlSvgRefs.current[idx] = el;
                                  }}
                                  role="button"
                                  tabIndex={idx === safeEventIdx ? 0 : -1}
                                  aria-pressed={idx === safeEventIdx}
                                  aria-label={`${ev.date}: ${ev.title}`}
                                  style={{ cursor: "pointer" }}
                                  onClick={() => setActiveEventIdx(idx)}
                                  onFocus={() => setActiveEventIdx(idx)}
                                  onKeyDown={(e) => {
                                    if (e.key === "ArrowRight") {
                                      e.preventDefault();
                                      const next =
                                        (idx + 1) % growthEvents.length;
                                      setActiveEventIdx(next);
                                      tlSvgRefs.current[next]?.focus();
                                    } else if (e.key === "ArrowLeft") {
                                      e.preventDefault();
                                      const prev =
                                        (idx - 1 + growthEvents.length) %
                                        growthEvents.length;
                                      setActiveEventIdx(prev);
                                      tlSvgRefs.current[prev]?.focus();
                                    } else if (
                                      e.key === "Enter" ||
                                      e.key === " "
                                    ) {
                                      e.preventDefault();
                                      setActiveEventIdx(idx);
                                    }
                                  }}
                                >
                                  <rect
                                    x={x - 12}
                                    y={tickY - 12}
                                    width={24}
                                    height={24}
                                    fill="transparent"
                                  />
                                  <rect
                                    x={x - 6}
                                    y={tickY - 6}
                                    width={12}
                                    height={12}
                                    fill={
                                      idx === safeEventIdx
                                        ? "var(--vermilion)"
                                        : "var(--ink)"
                                    }
                                  />
                                  <text
                                    x={tx}
                                    y={tickY + 20}
                                    textAnchor={anchor}
                                    className="svg-micro"
                                  >
                                    {ev.date}
                                  </text>
                                  <text
                                    x={tx}
                                    y={tickY + 34}
                                    textAnchor={anchor}
                                    style={{
                                      fontSize: "11px",
                                      fontWeight: 500,
                                      fill: "var(--ink)",
                                    }}
                                  >
                                    {ev.short}
                                  </text>
                                </g>
                              </g>
                            );
                          })}
                        </>
                      )}
                    </svg>

                    {compactTl && (
                      <div
                        className="tl-mobile-list"
                        role="group"
                        aria-label="Packaging milestones"
                      >
                        {growthEvents.map((ev, idx) => (
                          <button
                            key={ev.id}
                            ref={(el) => {
                              tlMobileRefs.current[idx] = el;
                            }}
                            type="button"
                            className="tl-mobile-btn"
                            aria-pressed={idx === safeEventIdx}
                            onClick={() => setActiveEventIdx(idx)}
                            onKeyDown={(e) => {
                              if (
                                e.key === "ArrowRight" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                                const next = (idx + 1) % growthEvents.length;
                                setActiveEventIdx(next);
                                tlMobileRefs.current[next]?.focus();
                              } else if (
                                e.key === "ArrowLeft" ||
                                e.key === "ArrowUp"
                              ) {
                                e.preventDefault();
                                const prev =
                                  (idx - 1 + growthEvents.length) %
                                  growthEvents.length;
                                setActiveEventIdx(prev);
                                tlMobileRefs.current[prev]?.focus();
                              }
                            }}
                          >
                            <span className="tl-mobile-sq" aria-hidden="true" />
                            <span className="tl-mobile-date">{ev.date}</span>
                            <span className="tl-mobile-title">{ev.short}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <FigureCaption
                    fig="FIG. 05"
                    caption={`Scroll-scrubbed cumulative packaging trajectory paired with ${growthEvents.length} interactive batch milestones.`}
                    cols={[
                      { label: "Date", num: false },
                      { label: "Cumulative packaged assets", num: true },
                    ]}
                    rows={growthLine.map((d) => [d.label, fmt(d.value)])}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
