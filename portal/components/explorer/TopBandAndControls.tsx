"use client";

import React, { useEffect, useRef, useState } from "react";
import { SECTIONS, THEMES, ThemeId } from "@/lib/explorerData";

interface TopBandAndControlsProps {
  activeSection: number;
  scrollProgress: number;
  gridOpen: boolean;
  onJumpTo: (idx: number) => void;
  onPanelOpenChange?: (open: boolean) => void;
}

const STORAGE_KEY = "folio.theme.v1";
const DEFAULT_THEME: ThemeId = "lavender-press";

export function TopBandAndControls({
  activeSection,
  scrollProgress,
  gridOpen,
  onJumpTo,
  onPanelOpenChange,
}: TopBandAndControlsProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [storageOk, setStorageOk] = useState(true);
  const [statusText, setStatusText] = useState("");
  const [circleStyle, setCircleStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 24,
  });

  const pagerListRef = useRef<HTMLOListElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const bandInnerRef = useRef<HTMLDivElement | null>(null);
  const bandRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const dialogInnerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const themeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const curSec = SECTIONS[activeSection] || SECTIONS[0];

  // Hydrate initial theme from documentElement dataset
  useEffect(() => {
    try {
      const testKey = "folio.theme.test";
      localStorage.setItem(testKey, "1");
      localStorage.removeItem(testKey);
    } catch {
      setStorageOk(false);
    }
    const attr = document.documentElement.dataset.theme as ThemeId | undefined;
    if (attr && THEMES.some((t) => t.id === attr)) {
      setTheme(attr);
    }
  }, []);

  // Update sliding active circle around current pager number
  useEffect(() => {
    const updateCircle = () => {
      const list = pagerListRef.current;
      const activeEl = linkRefs.current[activeSection];
      if (!list || !activeEl) return;
      const listRect = list.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      setCircleStyle({
        left: Math.round(elRect.left - listRect.left),
        width: Math.round(elRect.width),
      });
    };
    updateCircle();
    window.addEventListener("resize", updateCircle, { passive: true });
    return () => window.removeEventListener("resize", updateCircle);
  }, [activeSection]);

  // Responsive band label/folio overflow check for 768-1023px viewports
  useEffect(() => {
    const fitBand = () => {
      const bandEl = bandRef.current;
      const inner = bandInnerRef.current;
      if (!bandEl || !inner) return;
      bandEl.classList.remove("band--hide-label", "band--hide-folio");
      const vw = window.innerWidth;
      if (vw >= 768 && vw <= 1023) {
        if (inner.scrollWidth > inner.clientWidth) {
          bandEl.classList.add("band--hide-label");
        }
        if (inner.scrollWidth > inner.clientWidth) {
          bandEl.classList.add("band--hide-folio");
        }
      }
    };
    fitBand();
    const ro = bandInnerRef.current
      ? new ResizeObserver(() => requestAnimationFrame(fitBand))
      : null;
    if (ro && bandInnerRef.current) ro.observe(bandInnerRef.current);
    window.addEventListener("resize", fitBand, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", fitBand);
    };
  }, [activeSection]);

  // Close mobile dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        dropdownRef.current?.contains(target) ||
        toggleBtnRef.current?.contains(target)
      ) {
        return;
      }
      setDropdownOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [dropdownOpen]);

  const applyTheme = (id: ThemeId, removeStorage = false) => {
    const valid = THEMES.find((t) => t.id === id) ? id : DEFAULT_THEME;
    const doApply = () => {
      document.documentElement.dataset.theme = valid;
      setTheme(valid);
      const themeObj = THEMES.find((t) => t.id === valid);
      if (themeObj) {
        setStatusText(`Theme: ${themeObj.name}`);
      }
      if (storageOk) {
        try {
          if (removeStorage) localStorage.removeItem(STORAGE_KEY);
          else localStorage.setItem(STORAGE_KEY, valid);
        } catch {
          setStorageOk(false);
        }
      }
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      doApply();
      return;
    }

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (typeof docWithVT.startViewTransition === "function") {
      try {
        docWithVT.startViewTransition(doApply);
        return;
      } catch {
        // fallback below
      }
    }
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    document.documentElement.classList.add("theme-fading");
    doApply();
    fadeTimerRef.current = window.setTimeout(() => {
      document.documentElement.classList.remove("theme-fading");
    }, 450);
  };

  const openPanel = () => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    setDropdownOpen(false);
    document.documentElement.classList.add("panel-open");
    if (!dlg.open) dlg.showModal();
    setPanelOpen(true);
    onPanelOpenChange?.(true);
    requestAnimationFrame(() => {
      dlg.classList.add("is-open");
      const checked = dlg.querySelector<HTMLInputElement>(".theme-radio:checked");
      checked?.focus({ preventScroll: true });
    });
  };

  const closePanel = () => {
    const dlg = dialogRef.current;
    if (!dlg || !dlg.open) return;
    dlg.classList.remove("is-open");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        if (dlg.open) dlg.close();
        document.documentElement.classList.remove("panel-open");
        setPanelOpen(false);
        onPanelOpenChange?.(false);
        themeBtnRef.current?.focus();
      },
      reduced ? 140 : 280
    );
  };

  return (
    <>
      <header className="band" role="banner" ref={bandRef}>
        <div className="band-inner" ref={bandInnerRef}>
          <div className="band-left">
            <span className="band-folio num" id="bandFolioLeft">
              {curSec.folioL}
            </span>
            <span className="band-running" id="bandTitle">
              {curSec.short}
            </span>
          </div>

          <div className="band-logo-wrap" aria-hidden="true">
            <span className="logotype logotype--band">
              <span className="logotype-brand">simready</span>
              <span className="logotype-rule" />
              <span className="logotype-title">
                NVIDIA OpenUSD Asset Explorer
              </span>
              <span className="logotype-year">2026</span>
            </span>
          </div>

          <div className="band-right">
            <nav
              className="pager-nav"
              aria-label="Sections"
              aria-keyshortcuts="j k 1 2 3 4 5 6 7 8 9 0 g Escape"
            >
              <span className="pager-label">Section</span>
              <ol className="pager-list pager-desktop" id="pagerList" ref={pagerListRef}>
                <span
                  className="pager-circle"
                  id="pagerCircle"
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${circleStyle.left}px, 0, 0)`,
                    width: `${circleStyle.width}px`,
                  }}
                />
                {SECTIONS.map((s, idx) => (
                  <li key={s.id}>
                    <a
                      ref={(el) => {
                        linkRefs.current[idx] = el;
                      }}
                      className="pager-link"
                      href={`#${s.id}`}
                      data-sec={idx}
                      aria-label={`Section ${idx + 1}: ${s.short}`}
                      aria-current={idx === activeSection ? "true" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onJumpTo(idx);
                      }}
                    >
                      {s.num}
                    </a>
                  </li>
                ))}
              </ol>

              <div className="pager-mobile">
                <button
                  type="button"
                  className="pager-step"
                  id="pagerPrev"
                  aria-label="Previous section"
                  disabled={activeSection <= 0}
                  onClick={() => onJumpTo(Math.max(0, activeSection - 1))}
                >
                  ←
                </button>
                <button
                  type="button"
                  ref={toggleBtnRef}
                  className="pager-toggle"
                  id="pagerToggle"
                  aria-expanded={dropdownOpen}
                  aria-controls="pagerMenu"
                  onClick={() => setDropdownOpen((v) => !v)}
                >
                  Section{" "}
                  <span className="num" id="pagerMobileNum">
                    {curSec.num}
                  </span>{" "}
                  / 10
                </button>
                <button
                  type="button"
                  className="pager-step"
                  id="pagerNext"
                  aria-label="Next section"
                  disabled={activeSection >= SECTIONS.length - 1}
                  onClick={() =>
                    onJumpTo(Math.min(SECTIONS.length - 1, activeSection + 1))
                  }
                >
                  →
                </button>
              </div>
            </nav>

            <span className="band-folio num" id="bandFolioRight">
              {curSec.folioR}
            </span>
            <span className="band-sep" aria-hidden="true" />
            <button
              type="button"
              ref={themeBtnRef}
              className="band-btn"
              id="themePanelBtn"
              aria-expanded={panelOpen}
              aria-controls="themePanel"
              aria-haspopup="dialog"
              onClick={() => (panelOpen ? closePanel() : openPanel())}
            >
              <span className="band-btn-glyph" aria-hidden="true" />
              <span className="band-btn-label">Control panel</span>
            </button>
          </div>
        </div>
        <div
          className="scroll-progress"
          id="scrollProgress"
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
        />
      </header>

      <div
        className="pager-dropdown"
        id="pagerMenu"
        ref={dropdownRef}
        hidden={!dropdownOpen}
      >
        <ol id="pagerDropdownList">
          {SECTIONS.map((s, idx) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={idx === activeSection ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setDropdownOpen(false);
                  onJumpTo(idx);
                }}
              >
                <span className="num">{s.num}</span>
                <span>{s.short}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      <div
        className={`grid-overlay ${gridOpen ? "is-on" : ""}`}
        id="gridOverlay"
        aria-hidden="true"
      >
        <div className="grid-overlay-inner">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="grid-overlay-col" />
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id="themePanel"
        className="theme-panel"
        aria-labelledby="themePanelTitle"
        onCancel={(e) => {
          e.preventDefault();
          closePanel();
        }}
        onClick={(e) => {
          if (e.target !== dialogRef.current || !dialogInnerRef.current) return;
          const rect = dialogInnerRef.current.getBoundingClientRect();
          const outside =
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom;
          if (outside) closePanel();
        }}
      >
        <div className="theme-panel-inner" id="themePanelInner" ref={dialogInnerRef}>
          <div className="theme-panel-band">
            <div className="theme-panel-band-left">
              <span className="band-folio num">CP</span>
              <h2 id="themePanelTitle">Control panel</h2>
            </div>
            <button
              type="button"
              ref={closeBtnRef}
              className="band-btn"
              id="themePanelClose"
              onClick={closePanel}
            >
              <span>Close</span>
              <span className="band-close-x" aria-hidden="true" />
            </button>
          </div>
          <div className="theme-panel-body">
            <p className="mono-meta">Colour theme</p>
            <p className="theme-panel-lede">
              Recolours every page, chart and control. Layout stays the same.
            </p>
            <fieldset className="theme-list" id="themeList">
              <legend className="sr-only">Colour theme</legend>
              {THEMES.map((t) => (
                <label key={t.id} className="theme-opt">
                  <input
                    type="radio"
                    name="folio-theme"
                    className="theme-radio"
                    value={t.id}
                    checked={theme === t.id}
                    onChange={() => applyTheme(t.id)}
                  />
                  <span className="theme-opt-body">
                    <span
                      className="theme-swatch"
                      data-swatch={t.id}
                      aria-hidden="true"
                    >
                      <span className="sw-band" />
                      <span className="sw-mid">
                        <span className="sw-line" />
                        <span className="sw-bars">
                          <i />
                          <i />
                          <i />
                        </span>
                      </span>
                      <span className="sw-ramp">
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    </span>
                    <span className="theme-opt-text">
                      <span className="theme-opt-name">{t.name}</span>
                      <span className="theme-opt-desc">{t.desc}</span>
                    </span>
                    <span className="theme-opt-mark" aria-hidden="true" />
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
          <div className="theme-panel-footer">
            <button
              type="button"
              className="seg-btn"
              id="themeReset"
              disabled={theme === DEFAULT_THEME}
              onClick={() => applyTheme(DEFAULT_THEME, true)}
            >
              Reset to default
            </button>
            <span className="mono-meta" id="themeStorageNote">
              {storageOk ? "Saved on this device" : "Not saved: storage unavailable"}
            </span>
          </div>
          <p id="themeStatus" role="status" aria-live="polite" className="sr-only">
            {statusText}
          </p>
        </div>
      </dialog>
    </>
  );
}
