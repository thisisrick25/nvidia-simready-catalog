"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CatalogAsset,
  fmt,
  LiveCatalogData,
  makeSnippets,
} from "@/lib/explorerData";
import { FigureCaption } from "./FigureCaption";
import { RotatedBars } from "./RotatedBars";

function AssetThumbnail({
  src,
  alt,
  className = "asset-thumb",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <span
        className={className}
        aria-hidden="true"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-mono)",
          fontSize: "9px",
          color: "var(--ink-3)",
        }}
      >
        USD
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function AssetSchematicSvg({ m }: { m: CatalogAsset }) {
  const tot = Math.max(0.1, m.sizeMB);
  const texPct = Math.round((m.texMB / tot) * 100);
  const srcPct = Math.round((m.srcMB / tot) * 100);
  const geomPct = Math.max(0, 100 - texPct - srcPct);
  const w = 480;
  const h = 132;
  const bodies = Math.min(4, Math.max(1, m.rb || m.meshes || 1));
  const barW = 184;
  const tw = (m.texMB / tot) * barW;
  const sw = (m.srcMB / tot) * barW;
  const gw = Math.max(0, barW - tw - sw);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label={`Engineering schematic for ${m.asset}: ${m.meshes} meshes, ${m.rb} rigid bodies, ${m.art ? "articulated joints" : "rigid prop"}`}
    >
      {[20, 60, 100, 140, 180, 220, 260, 300, 340, 380, 420, 460].map((x) => (
        <line
          key={`vx-${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={h}
          stroke="var(--rule)"
          strokeWidth={0.6}
          strokeOpacity={0.5}
        />
      ))}
      {[20, 50, 80, 110].map((y) => (
        <line
          key={`hy-${y}`}
          x1={0}
          y1={y}
          x2={w}
          y2={y}
          stroke="var(--rule)"
          strokeWidth={0.6}
          strokeOpacity={0.5}
        />
      ))}
      <line
        x1={30}
        y1={98}
        x2={30}
        y2={46}
        stroke="var(--violet-ink)"
        strokeWidth={1.8}
      />
      <line
        x1={30}
        y1={98}
        x2={72}
        y2={98}
        stroke="var(--vermilion-ink)"
        strokeWidth={1.8}
      />
      <line
        x1={30}
        y1={98}
        x2={52}
        y2={80}
        stroke="var(--magenta)"
        strokeWidth={1.5}
      />
      <text x={26} y={40} className="svg-micro">
        +Z up
      </text>
      <text x={76} y={101} className="svg-micro">
        +X
      </text>
      <text x={18} y={118} className="svg-micro">
        {m.metersPerUnit ?? 1.0} m/unit
      </text>

      <rect
        x={135}
        y={22}
        width={112}
        height={78}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={1.5}
        strokeDasharray="4 3"
      />
      {Array.from({ length: bodies }, (_, i) => {
        const inset = 10 + i * 7;
        return (
          <rect
            key={i}
            x={135 + inset}
            y={22 + inset * 0.65}
            width={Math.max(18, 112 - inset * 2)}
            height={Math.max(16, 78 - inset * 1.3)}
            fill={i === 0 ? "var(--violet-100)" : "none"}
            stroke={i === 0 ? "var(--violet-ink)" : "var(--ink-2)"}
            strokeWidth={1.2}
          />
        );
      })}
      {m.art && (
        <>
          <circle
            cx={191}
            cy={61}
            r={10}
            fill="var(--vermilion)"
            stroke="var(--ink)"
            strokeWidth={1.5}
          />
          <path
            d="M 173 61 A 18 18 0 0 1 209 61"
            fill="none"
            stroke="var(--vermilion-ink)"
            strokeWidth={1.5}
          />
        </>
      )}
      <text x={191} y={116} textAnchor="middle" className="svg-micro">
        {m.art ? "SDF + Articulated Joints" : "SDF Collision Mesh"}
      </text>

      <text
        x={276}
        y={30}
        className="svg-label"
        style={{ fontSize: "12px", fontWeight: 600 }}
      >
        {fmt(m.meshes)} meshes · {fmt(m.rb)} rigid bodies
      </text>
      <text x={276} y={48} className="svg-micro">
        Shader bindings: {fmt(m.mats)} ({m.sh || "opaque"})
      </text>
      <text x={276} y={66} className="svg-micro">
        Pass ratio: {m.fp}/{m.ft} checks ({m.passPct} %)
      </text>
      <rect x={276} y={80} width={tw} height={12} fill="var(--violet)" />
      <rect
        x={276 + tw}
        y={80}
        width={sw}
        height={12}
        fill="var(--vermilion)"
      />
      <rect
        x={276 + tw + sw}
        y={80}
        width={gw}
        height={12}
        fill="var(--magenta)"
      />
      <text x={276} y={108} className="svg-micro">
        Tex {texPct}% · Source {srcPct}% · Geom {geomPct}%
      </text>
    </svg>
  );
}

type SortKey =
  | "asset"
  | "domain"
  | "meshes"
  | "massKg"
  | "sizeMB"
  | "texMB"
  | "passPct";

export function AssetExplorerSection({
  data,
  revealed,
  onInspectorOpenChange,
}: {
  data: LiveCatalogData | null;
  revealed: boolean;
  onInspectorOpenChange?: (open: boolean) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [passFilter, setPassFilter] = useState("all");
  const [onlyArticulated, setOnlyArticulated] = useState(false);
  const [onlyOutliers, setOnlyOutliers] = useState(false);
  const [sortCol, setSortCol] = useState<SortKey>("sizeMB");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 50;

  const [inspected, setInspected] = useState<CatalogAsset | null>(null);
  const [activeSnip, setActiveSnip] = useState<"openusd" | "isaac" | "mujoco">(
    "openusd"
  );
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const dialogInnerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const allRows = data?.catalog || [];
  const outlookBars = data?.outlookBars;
  const kpis = data?.kpis;
  const domainsList = useMemo(
    () => (data?.domainSummary || []).map((d) => d.region),
    [data]
  );

  const maxTexMB = useMemo(
    () => Math.max(1, ...allRows.map((r) => r.texMB)),
    [allRows]
  );

  const filteredSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const outlierThresh = kpis?.massOutlierThresholdKg ?? 5000;
    return allRows
      .filter((m) => domainFilter === "All" || m.domain === domainFilter)
      .filter((m) => {
        if (passFilter === "high") return m.passPct >= 65;
        if (passFilter === "mid") return m.passPct >= 40 && m.passPct < 65;
        if (passFilter === "low") return m.passPct < 40;
        return true;
      })
      .filter((m) => !onlyArticulated || m.art)
      .filter(
        (m) => !onlyOutliers || (m.massKg !== null && m.massKg > outlierThresh)
      )
      .filter((m) => {
        if (!q) return true;
        return (
          m.asset.toLowerCase().includes(q) ||
          m.domain.toLowerCase().includes(q) ||
          m.tg.toLowerCase().includes(q) ||
          m.tk.toLowerCase().includes(q) ||
          m.mt.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const av = a[sortCol];
        const bv = b[sortCol];
        if (av === null && bv === null) return 0;
        if (av === null) return 1;
        if (bv === null) return -1;
        const cmp =
          typeof av === "string" && typeof bv === "string"
            ? av.localeCompare(bv)
            : (av as number) - (bv as number);
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [
    allRows,
    domainFilter,
    passFilter,
    onlyArticulated,
    onlyOutliers,
    searchQuery,
    sortCol,
    sortDir,
    kpis?.massOutlierThresholdKg,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredSorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRows = filteredSorted.slice(startIdx, startIdx + pageSize);

  const openInspector = (m: CatalogAsset, triggerEl: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl;
    setInspected(m);
    setActiveSnip("openusd");
    setCopied(false);
    const dlg = dialogRef.current;
    if (!dlg) return;
    document.documentElement.classList.add("panel-open");
    if (!dlg.open) dlg.showModal();
    onInspectorOpenChange?.(true);
    requestAnimationFrame(() => {
      dlg.classList.add("is-open");
      closeBtnRef.current?.focus({ preventScroll: true });
    });
  };

  const closeInspector = () => {
    const dlg = dialogRef.current;
    if (!dlg || !dlg.open) return;
    dlg.classList.remove("is-open");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        if (dlg.open) dlg.close();
        document.documentElement.classList.remove("panel-open");
        onInspectorOpenChange?.(false);
        lastTriggerRef.current?.focus();
      },
      reduced ? 140 : 280
    );
  };

  const handleDownloadCsv = () => {
    const header = [
      "Asset",
      "Domain",
      "Taxonomy Group",
      "Meshes",
      "Rigid Bodies",
      "Mass (kg)",
      "Articulated",
      "Total Size (MB)",
      "Textures (MB)",
      "USD Geometry (MB)",
      "Robotics-Prop Pass (%)",
      "Failing Features",
      "Semantic Tokens",
    ];
    const lines = [header.join(",")].concat(
      filteredSorted.map((m) =>
        [
          `"${m.asset}"`,
          `"${m.domain}"`,
          `"${m.tg}"`,
          m.meshes,
          m.rb,
          m.massKg === null ? "" : m.massKg.toFixed(3),
          m.art,
          m.sizeMB.toFixed(1),
          m.texMB.toFixed(1),
          m.geomMB.toFixed(2),
          m.passPct,
          `"${(m.ff || "").replace(/"/g, '""')}"`,
          `"${(m.tk || "").replace(/"/g, '""')}"`,
        ].join(",")
      )
    );
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nvidia-simready-catalog-${filteredSorted.length}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopySnippet = (code: string) => {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      });
    }
  };

  const snippets = inspected ? makeSnippets(inspected) : null;

  return (
    <>
      <section
        className={`spread spread--spined spread--compact ${revealed ? "is-in" : ""}`}
        id="s10"
        aria-labelledby="h10"
        data-sec-index="9"
        data-reveal
      >
        <div className="spread-container">
          <div className="spread-grid">
            <div className="page-left">
              <h3
                className="h3-sub"
                style={{ fontSize: "15px", marginBottom: "var(--s-4)" }}
              >
                Material semantics across{" "}
                {kpis ? fmt(kpis.materialsCount) : "—"} SimReady shader
                bindings…
              </h3>
              {outlookBars && kpis ? (
                <>
                  <RotatedBars
                    labels={outlookBars.labels}
                    colors={outlookBars.colors}
                    onColors={outlookBars.onColors}
                    values={outlookBars.values}
                    maxVal={outlookBars.maxAll}
                    compact
                    revealed={revealed}
                    ariaLabel={`Material shader binding share across ${fmt(
                      kpis.materialsCount
                    )} definitions`}
                    getTooltip={(idx, val) => ({
                      cat: `Material family · ${outlookBars.labels[idx]}`,
                      val: `${val} %`,
                      sub: `n ≈ ${fmt(
                        Math.round((val / 100) * kpis.materialsCount)
                      )} of ${fmt(kpis.materialsCount)} shader bindings`,
                    })}
                  />
                  <FigureCaption
                    fig="FIG. 10A"
                    caption={`Top physical material categories across ${fmt(
                      kpis.materialsCount
                    )} parsed shader bindings in materials.json.`}
                    cols={[
                      { label: "Material category", num: false },
                      { label: "Share (%)", num: true },
                    ]}
                    rows={outlookBars.labels.map((l, i) => [
                      l,
                      `${outlookBars.values[i]} %`,
                    ])}
                  />
                </>
              ) : (
                <div className="empty-state">Loading material semantics…</div>
              )}
            </div>

            <div className="page-right page-headline-first">
              <p className="kicker">10 — Asset Explorer &amp; CSV</p>
              <h2 className="headline-h2" id="h10" tabIndex={-1}>
                <span className="line">
                  <span className="line-inner">Search, sort and</span>
                </span>
                <span className="line">
                  <span className="line-inner">export real catalog</span>
                </span>
                <span className="line">
                  <span className="line-inner">records to CSV.</span>
                </span>
              </h2>
              <hr className="rule-strong" />
              <div className="body-cols">
                <div>
                  <p>
                    Across {kpis ? fmt(kpis.materialsCount) : "—"} material
                    definitions parsed from materials.json, Metal (
                    {outlookBars ? outlookBars.values[0] : "—"} %) and Plastic (
                    {outlookBars ? outlookBars.values[1] : "—"} %) dominate
                    physical surfaces, followed by Rubber, Paper, Cardboard,
                    Glass, Organic, and Wood (
                    {outlookBars ? outlookBars.values[2] : "—"} % combined)—with{" "}
                    {kpis ? kpis.opaquePct : "—"} % using opaque shaders.
                  </p>
                </div>
                <div>
                  <p>
                    Explore the complete {kpis ? fmt(kpis.nAssets) : "—"}-asset
                    SimReady catalog across all {domainsList.length || 8}{" "}
                    simulation domains below. Search by asset name, material
                    token, or domain; filter articulated assemblies (
                    {kpis ? fmt(kpis.articulatedCount) : "—"}) or mass outliers
                    (&gt;{" "}
                    {kpis ? fmt(kpis.massOutlierThresholdKg) : "5,000"} kg,{" "}
                    {kpis ? fmt(kpis.massOutliersCount) : "—"}); click any row
                    for full validation details and copyable OpenUSD, Isaac Sim,
                    and MuJoCo snippets.
                  </p>
                </div>
              </div>
            </div>

            <div
              className="page-full"
              style={{
                marginTop: "var(--s-6)",
                marginBottom: "calc(-1 * var(--s-6))",
                paddingTop: "var(--s-6)",
                paddingBottom: "var(--s-6)",
                borderTop: "1px solid var(--ink)",
                background: "var(--paper)",
                position: "relative",
                zIndex: 2,
              }}
            >
              <div className="controls-row">
                <div>
                  <h3 className="h3-sub">
                    Interactive Asset Index — {kpis ? fmt(kpis.nAssets) : "—"}{" "}
                    NVIDIA SimReady OpenUSD models
                  </h3>
                  <p
                    className="mono-meta num"
                    id="marketCount"
                    aria-live="polite"
                    style={{ marginTop: "4px" }}
                  >
                    {!data
                      ? "Loading pipeline catalog records…"
                      : filteredSorted.length
                      ? `Showing ${fmt(startIdx + 1)}–${fmt(
                          startIdx + pageRows.length
                        )} of ${fmt(filteredSorted.length)} matching assets (${fmt(
                          allRows.length
                        )} total) · Click any row to inspect`
                      : `0 matching assets of ${fmt(allRows.length)} total`}
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "var(--s-2)",
                    alignItems: "center",
                  }}
                >
                  <label className="sr-only" htmlFor="marketSearch">
                    Search assets
                  </label>
                  <input
                    type="search"
                    id="marketSearch"
                    className="text-input"
                    placeholder="Search asset name, domain, material…"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                  />

                  <label className="sr-only" htmlFor="marketDomainSelect">
                    Filter by domain
                  </label>
                  <select
                    id="marketDomainSelect"
                    className="select-input"
                    aria-label="Filter by domain"
                    value={domainFilter}
                    onChange={(e) => {
                      setDomainFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="All">
                      All domains ({domainsList.length || 8})
                    </option>
                    {domainsList.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>

                  <label className="sr-only" htmlFor="marketPassSelect">
                    Filter by validation readiness
                  </label>
                  <select
                    id="marketPassSelect"
                    className="select-input"
                    aria-label="Filter by validation readiness"
                    value={passFilter}
                    onChange={(e) => {
                      setPassFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="all">All validation scores</option>
                    <option value="high">High pass (≥ 65 %)</option>
                    <option value="mid">Partial (40–64 %)</option>
                    <option value="low">Low (&lt; 40 %)</option>
                  </select>

                  <label className="check-control" htmlFor="filterArticulated">
                    <input
                      type="checkbox"
                      id="filterArticulated"
                      checked={onlyArticulated}
                      onChange={(e) => {
                        setOnlyArticulated(e.target.checked);
                        setCurrentPage(1);
                      }}
                    />
                    <span>
                      Articulated ({kpis ? fmt(kpis.articulatedCount) : "—"})
                    </span>
                  </label>

                  <label className="check-control" htmlFor="filterOutliers">
                    <input
                      type="checkbox"
                      id="filterOutliers"
                      checked={onlyOutliers}
                      onChange={(e) => {
                        setOnlyOutliers(e.target.checked);
                        setCurrentPage(1);
                      }}
                    />
                    <span>
                      Mass &gt;{" "}
                      {kpis ? fmt(kpis.massOutlierThresholdKg) : "5,000"} kg (
                      {kpis ? fmt(kpis.massOutliersCount) : "—"})
                    </span>
                  </label>

                  <button
                    type="button"
                    className="fig-table-btn"
                    id="downloadCsvBtn"
                    disabled={!data}
                    onClick={handleDownloadCsv}
                  >
                    Download CSV ↓
                  </button>
                </div>
              </div>

              {!data ? (
                <div className="empty-state">
                  Loading OpenUSD assets from pipeline…
                </div>
              ) : pageRows.length === 0 ? (
                <div className="empty-state">
                  <span>No assets match the current filter slice.</span>
                  <button
                    type="button"
                    className="fig-table-btn"
                    onClick={() => {
                      setSearchQuery("");
                      setDomainFilter("All");
                      setPassFilter("all");
                      setOnlyArticulated(false);
                      setOnlyOutliers(false);
                      setCurrentPage(1);
                    }}
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <>
                  <div
                    className="market-table-scroll"
                    tabIndex={0}
                    role="region"
                    aria-label="Interactive SimReady Asset Index table"
                  >
                    <table className="data-table">
                      <thead>
                        <tr>
                          {(
                            [
                              { key: "asset", label: "Asset", num: false },
                              { key: "domain", label: "Domain", num: false },
                              { key: "meshes", label: "Meshes", num: true },
                              { key: "massKg", label: "Mass (kg)", num: true },
                              { key: "sizeMB", label: "Total (MB)", num: true },
                              {
                                key: "texMB",
                                label: "Textures (MB)",
                                num: true,
                              },
                              { key: "passPct", label: "Pass (%)", num: true },
                            ] as const
                          ).map((c) => {
                            const isSorted = sortCol === c.key;
                            return (
                              <th
                                key={c.key}
                                className={c.num ? "is-num" : ""}
                                scope="col"
                                aria-sort={
                                  isSorted
                                    ? sortDir === "asc"
                                      ? "ascending"
                                      : "descending"
                                    : "none"
                                }
                              >
                                <button
                                  type="button"
                                  className="sort-btn"
                                  onClick={() => {
                                    if (sortCol === c.key) {
                                      setSortDir((d) =>
                                        d === "desc" ? "asc" : "desc"
                                      );
                                    } else {
                                      setSortCol(c.key);
                                      setSortDir(
                                        c.key === "asset" || c.key === "domain"
                                          ? "asc"
                                          : "desc"
                                      );
                                    }
                                    setCurrentPage(1);
                                  }}
                                >
                                  {c.label}{" "}
                                  <span aria-hidden="true">
                                    {isSorted
                                      ? sortDir === "asc"
                                        ? "↑"
                                        : "↓"
                                      : "↕"}
                                  </span>
                                </button>
                              </th>
                            );
                          })}
                          <th scope="col">Payload split</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageRows.map((m) => {
                          const massDisplay =
                            m.massKg === null
                              ? "—"
                              : fmt(m.massKg, m.massKg < 10 ? 2 : 1);
                          const isOutlier =
                            m.massKg !== null &&
                            m.massKg > (kpis?.massOutlierThresholdKg ?? 5000);
                          const tot = Math.max(0.1, m.sizeMB);
                          const texW = (m.texMB / tot) * 96;
                          const geomW = (m.geomMB / tot) * 96;
                          const otherW = Math.max(0, 96 - texW - geomW);
                          return (
                            <tr
                              key={m.asset}
                              className="asset-row"
                              tabIndex={0}
                              role="button"
                              aria-label={`Inspect ${m.asset} (${m.domain}): ${fmt(m.sizeMB, 1)} MB, ${m.meshes} meshes, ${massDisplay} kg, ${m.passPct} percent validation pass rate`}
                              onClick={(e) =>
                                openInspector(m, e.currentTarget)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  openInspector(m, e.currentTarget);
                                }
                              }}
                            >
                              <td
                                style={{
                                  fontFamily: "var(--font-mono)",
                                  fontSize: "12px",
                                  fontWeight: 500,
                                }}
                              >
                                <span className="asset-cell-wrap">
                                  <AssetThumbnail
                                    src={m.thumbUrl}
                                    alt={`${m.asset} preview`}
                                  />
                                  <span>{m.asset}</span>
                                  {m.art && (
                                    <span className="asset-tag asset-tag--accent">
                                      ART
                                    </span>
                                  )}
                                </span>
                              </td>
                              <td style={{ color: "var(--ink-2)" }}>
                                {m.domain}
                              </td>
                              <td className="is-num">{fmt(m.meshes)}</td>
                              <td
                                className="is-num"
                                style={
                                  isOutlier
                                    ? {
                                        color: "var(--vermilion-ink)",
                                        fontWeight: 600,
                                      }
                                    : undefined
                                }
                              >
                                {massDisplay}
                              </td>
                              <td
                                className="is-num"
                                style={{ fontWeight: 500 }}
                              >
                                {fmt(m.sizeMB, 1)}
                              </td>
                              <td className="is-num">
                                <span className="inline-bar-cell">
                                  <span
                                    className="inline-bar-track"
                                    aria-hidden="true"
                                  >
                                    <span
                                      className="inline-bar-fill"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          (m.texMB / maxTexMB) * 100
                                        ).toFixed(1)}%`,
                                      }}
                                    />
                                  </span>
                                  <span>{fmt(m.texMB, 1)}</span>
                                </span>
                              </td>
                              <td className="is-num">
                                <span className="inline-bar-cell">
                                  <span
                                    className="inline-bar-track"
                                    aria-hidden="true"
                                  >
                                    <span
                                      className="inline-bar-fill"
                                      style={{ width: `${m.passPct}%` }}
                                    />
                                  </span>
                                  <span
                                    style={
                                      m.passPct >= 65
                                        ? {
                                            color: "var(--violet-ink)",
                                            fontWeight: 500,
                                          }
                                        : undefined
                                    }
                                  >
                                    {m.passPct}
                                  </span>
                                </span>
                              </td>
                              <td>
                                <svg
                                  width={96}
                                  height={14}
                                  viewBox="0 0 96 14"
                                  role="img"
                                  aria-label={`Textures ${fmt(
                                    (m.texMB / tot) * 100,
                                    0
                                  )}%, USD geometry ${fmt(
                                    (m.geomMB / tot) * 100,
                                    0
                                  )}%, source and physics ${fmt(
                                    (Math.max(0, tot - m.texMB - m.geomMB) /
                                      tot) *
                                      100,
                                    0
                                  )}%`}
                                  style={{ display: "block" }}
                                >
                                  <rect
                                    x={0}
                                    y={2}
                                    width={texW}
                                    height={10}
                                    fill="var(--violet)"
                                  />
                                  <rect
                                    x={texW}
                                    y={2}
                                    width={geomW}
                                    height={10}
                                    fill="var(--magenta)"
                                  />
                                  <rect
                                    x={texW + geomW}
                                    y={2}
                                    width={otherW}
                                    height={10}
                                    fill="var(--vermilion)"
                                  />
                                </svg>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div id="marketPager" className="table-pager">
                    <span className="mono-meta num">
                      Page {fmt(safePage)} of {fmt(totalPages)} · {pageSize} rows
                      per page
                    </span>
                    <div className="seg-group">
                      <button
                        type="button"
                        className="seg-btn"
                        disabled={safePage <= 1}
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                      >
                        ← Previous
                      </button>
                      <button
                        type="button"
                        className="seg-btn"
                        disabled={safePage >= totalPages}
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        id="assetPanel"
        className="theme-panel asset-inspector"
        aria-labelledby="assetPanelTitle"
        onCancel={(e) => {
          e.preventDefault();
          closeInspector();
        }}
        onClick={(e) => {
          if (e.target !== dialogRef.current || !dialogInnerRef.current) return;
          const rect = dialogInnerRef.current.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          ) {
            closeInspector();
          }
        }}
      >
        <div
          className="theme-panel-inner"
          id="assetPanelInner"
          ref={dialogInnerRef}
        >
          <div className="theme-panel-band">
            <div className="theme-panel-band-left">
              <span className="band-folio num" id="assetPanelFolio">
                {inspected ? inspected.domain.slice(0, 3).toUpperCase() : "USD"}
              </span>
              <h2 id="assetPanelTitle">
                {inspected ? inspected.asset : "Asset Inspector"}
              </h2>
            </div>
            <button
              type="button"
              ref={closeBtnRef}
              className="band-btn"
              id="assetPanelClose"
              onClick={closeInspector}
            >
              <span>Close</span>
              <span className="band-close-x" aria-hidden="true" />
            </button>
          </div>

          <div className="theme-panel-body" id="assetPanelBody">
            {inspected && (
              <>
                <div
                  className="inspector-section"
                  style={{ borderTop: 0, paddingTop: 0 }}
                >
                  <p className="micro-upper">
                    {inspected.domain} · {inspected.tg}
                    {inspected.pd ? ` · Packaged ${inspected.pd}` : ""}
                  </p>
                  <div className="asset-tag-list" style={{ marginTop: "8px" }}>
                    <span className="asset-tag">
                      {inspected.upAxis || "Z"}-up ·{" "}
                      {inspected.metersPerUnit ?? 1.0} m/unit
                    </span>
                    <span className="asset-tag">
                      {inspected.art
                        ? `Articulated (${inspected.jt || "joints"})`
                        : "Rigid Prop"}
                    </span>
                    <span className="asset-tag">
                      {inspected.passPct}% pass ({inspected.fp}/{inspected.ft})
                    </span>
                    {inspected.variants.length > 0 && (
                      <span className="asset-tag">
                        {inspected.variants.length} variant(s)
                      </span>
                    )}
                  </div>

                  {inspected.massKg !== null &&
                    inspected.massKg >
                      (kpis?.massOutlierThresholdKg ?? 5000) && (
                      <div className="inspector-alert">
                        Physics mass outlier ({fmt(inspected.massKg, 1)} kg &gt;{" "}
                        {fmt(kpis?.massOutlierThresholdKg ?? 5000)} kg
                        threshold): verify unit scale or PhysX density override
                        before tabletop manipulation.
                      </div>
                    )}

                  <div className="inspector-media">
                    <div className="inspector-thumb-box">
                      <AssetThumbnail
                        src={inspected.thumbUrl}
                        alt={`${inspected.asset} render preview`}
                        className=""
                      />
                    </div>
                  </div>
                </div>

                <div className="inspector-section">
                  <p className="micro-upper">Physics &amp; Package Breakdown</p>
                  <div className="inspector-kv-grid">
                    <div className="inspector-kv-item">
                      <span className="mono-meta">PhysX mass</span>
                      <span className="inspector-kv-val">
                        {inspected.massKg === null
                          ? "Not authored"
                          : `${fmt(
                              inspected.massKg,
                              inspected.massKg < 10 ? 3 : 1
                            )} kg`}
                      </span>
                    </div>
                    <div className="inspector-kv-item">
                      <span className="mono-meta">Meshes / Rigid bodies</span>
                      <span className="inspector-kv-val">
                        {fmt(inspected.meshes)} / {fmt(inspected.rb)}
                      </span>
                    </div>
                    <div className="inspector-kv-item">
                      <span className="mono-meta">Total download size</span>
                      <span className="inspector-kv-val">
                        {fmt(inspected.sizeMB, 1)} MB
                      </span>
                    </div>
                    <div className="inspector-kv-item">
                      <span className="mono-meta">PBR textures</span>
                      <span className="inspector-kv-val">
                        {fmt(inspected.texMB, 1)} MB
                      </span>
                    </div>
                    <div className="inspector-kv-item">
                      <span className="mono-meta">USD geometry</span>
                      <span className="inspector-kv-val">
                        {fmt(inspected.geomMB, 2)} MB
                      </span>
                    </div>
                    <div className="inspector-kv-item">
                      <span className="mono-meta">Source files / Payloads</span>
                      <span className="inspector-kv-val">
                        {fmt(inspected.srcMB, 1)} / {fmt(inspected.pyMB, 2)} MB
                      </span>
                    </div>
                  </div>
                </div>

                <div className="inspector-section">
                  <p className="micro-upper">Engineering Schematic</p>
                  <div className="inspector-schematic-box">
                    <AssetSchematicSvg m={inspected} />
                  </div>
                </div>

                <div className="inspector-section">
                  <p className="micro-upper">
                    Robotics-Prop Validation &amp; Material Semantics
                  </p>
                  <div style={{ marginTop: "8px" }}>
                    <span className="mono-meta">Failing features:</span>
                    <div className="asset-tag-list" style={{ marginTop: "4px" }}>
                      {(() => {
                        const fails = (inspected.ff || "")
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean);
                        return fails.length ? (
                          fails.map((f) => (
                            <span
                              key={f}
                              className="asset-tag asset-tag--alert"
                            >
                              {f}
                            </span>
                          ))
                        ) : (
                          <span className="asset-tag asset-tag--accent">
                            No failing FET flags recorded
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                  <div style={{ marginTop: "10px" }}>
                    <span className="mono-meta">
                      Material semantics ({fmt(inspected.mats)} bindings):
                    </span>
                    <div className="asset-tag-list" style={{ marginTop: "4px" }}>
                      {(() => {
                        const tokens = (inspected.tk || "")
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean);
                        return (tokens.length ? tokens : ["untagged"]).map(
                          (t) => (
                            <span key={t} className="asset-tag">
                              {t}
                            </span>
                          )
                        );
                      })()}
                    </div>
                  </div>
                  {inspected.mt && (
                    <div style={{ marginTop: "10px" }}>
                      <span className="mono-meta">Top shader bindings:</span>
                      <div
                        className="asset-tag-list"
                        style={{ marginTop: "4px" }}
                      >
                        {inspected.mt
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .map((mt) => (
                            <span key={mt} className="asset-tag">
                              {mt}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}
                </div>

                {snippets && (
                  <div className="inspector-section">
                    <p className="micro-upper">Python Integration Snippets</p>
                    <div className="inspector-code-wrap">
                      <div className="inspector-code-bar">
                        <div
                          className="seg-group"
                          role="group"
                          aria-label="Runtime integration snippet"
                        >
                          {(["openusd", "isaac", "mujoco"] as const).map(
                            (k) => (
                              <button
                                key={k}
                                type="button"
                                className="seg-btn"
                                style={{
                                  height: "26px",
                                  fontSize: "12px",
                                  padding: "0 10px",
                                }}
                                aria-pressed={activeSnip === k}
                                onClick={() => {
                                  setActiveSnip(k);
                                  setCopied(false);
                                }}
                              >
                                {snippets[k].label}
                              </button>
                            )
                          )}
                        </div>
                        <button
                          type="button"
                          className="fig-table-btn"
                          style={{ height: "26px", fontSize: "12px" }}
                          onClick={() =>
                            handleCopySnippet(snippets[activeSnip].code)
                          }
                        >
                          {copied ? "Copied ✓" : "Copy code"}
                        </button>
                      </div>
                      <pre className="inspector-code">
                        {snippets[activeSnip].code}
                      </pre>
                    </div>
                  </div>
                )}

                <div className="inspector-section inspector-links">
                  <a
                    className="inspector-link"
                    href="https://huggingface.co/nvidia/simready-assets"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    nvidia/simready-assets (HF) ↗
                  </a>
                  <a
                    className="inspector-link"
                    href="https://github.com/thisisrick25/nvidia-simready-catalog"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Catalog Portal (GitHub) ↗
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="theme-panel-footer">
            <span className="mono-meta" id="assetPanelUuid">
              {inspected?.id ? `UUID ${inspected.id}` : "UUID —"}
            </span>
            <button
              type="button"
              className="seg-btn"
              id="assetPanelDone"
              onClick={closeInspector}
            >
              Done
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
