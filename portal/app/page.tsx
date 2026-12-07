"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LiveCatalogData, SECTIONS } from "@/lib/explorerData";
import { loadLiveCatalog } from "@/lib/catalogLoader";
import { ExplorerTooltipProvider } from "@/components/explorer/TooltipContext";
import { TopBandAndControls } from "@/components/explorer/TopBandAndControls";
import { SpreadsPrimary } from "@/components/explorer/SpreadsPrimary";
import { SpreadsSecondary } from "@/components/explorer/SpreadsSecondary";
import { AssetExplorerSection } from "@/components/explorer/AssetExplorerSection";
import { ColophonFooter } from "@/components/explorer/ColophonFooter";

function ExplorerShell() {
  const [liveData, setLiveData] = useState<LiveCatalogData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [sec05ScrollProgress, setSec05ScrollProgress] = useState(0);
  const [gridOpen, setGridOpen] = useState(false);
  const [revealedSections, setRevealedSections] = useState<
    Record<string, boolean>
  >({ s01: true });
  const [liveMsg, setLiveMsg] = useState("");

  const themePanelOpenRef = useRef(false);
  const assetInspectorOpenRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    loadLiveCatalog()
      .then((d) => {
        if (mounted) setLiveData(d);
      })
      .catch((err) => {
        if (mounted) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load pipeline JSON"
          );
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const jumpTo = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(SECTIONS.length - 1, idx));
    const secDef = SECTIONS[clamped];
    const target = document.getElementById(secDef.id);
    if (!target) return;
    setActiveSection(clamped);
    setRevealedSections((prev) =>
      prev[secDef.id] ? prev : { ...prev, [secDef.id]: true }
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
    const heading = target.querySelector<HTMLElement>("h1, h2");
    if (heading) {
      window.setTimeout(
        () => heading.focus({ preventScroll: true }),
        reduced ? 20 : 380
      );
    }
    setLiveMsg(`Section ${secDef.num}: ${secDef.short}`);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const all: Record<string, boolean> = {};
      SECTIONS.forEach((s) => {
        all[s.id] = true;
      });
      setRevealedSections(all);
      setSec05ScrollProgress(1);
    }

    const sectionEls = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (!sectionEls.length) return;

    const navIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number(entry.target.getAttribute("data-sec-index"));
          if (!Number.isNaN(idx)) setActiveSection(idx);
        });
      },
      { threshold: 0, rootMargin: "-45% 0px -45% 0px" }
    );

    const revealIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          if (id) {
            setRevealedSections((prev) =>
              prev[id] ? prev : { ...prev, [id]: true }
            );
          }
          revealIo.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    sectionEls.forEach((el) => {
      navIo.observe(el);
      if (!reduced) revealIo.observe(el);
    });

    return () => {
      navIo.disconnect();
      revealIo.disconnect();
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const frame = () => {
      ticking = false;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(p);

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduced) {
        setSec05ScrollProgress(1);
        return;
      }
      const sec05 = document.getElementById("s05");
      if (sec05) {
        const r = sec05.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.85;
        const end = vh * 0.35;
        const next = Math.max(0, Math.min(1, (start - r.top) / (start - end)));
        setSec05ScrollProgress(next);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    frame();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (themePanelOpenRef.current || assetInspectorOpenRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();
      if (key === "j") {
        e.preventDefault();
        jumpTo(Math.min(SECTIONS.length - 1, activeSection + 1));
      } else if (key === "k") {
        e.preventDefault();
        jumpTo(Math.max(0, activeSection - 1));
      } else if (key === "g") {
        e.preventDefault();
        setGridOpen((v) => !v);
      } else if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const idx = e.key === "0" ? 9 : parseInt(e.key, 10) - 1;
        jumpTo(idx);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeSection, jumpTo]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <TopBandAndControls
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        gridOpen={gridOpen}
        onJumpTo={jumpTo}
        onPanelOpenChange={(open) => {
          themePanelOpenRef.current = open;
        }}
      />

      <main id="main">
        {loadError ? (
          <section className="spread" id="s01" data-sec-index="0">
            <div className="spread-container">
              <div className="empty-state">
                Unable to load pipeline catalog data: {loadError}
              </div>
            </div>
          </section>
        ) : (
          <>
            <SpreadsPrimary
              data={liveData}
              revealedSections={revealedSections}
              sec05ScrollProgress={sec05ScrollProgress}
            />
            <SpreadsSecondary
              data={liveData}
              revealedSections={revealedSections}
            />
            <AssetExplorerSection
              data={liveData}
              revealed={Boolean(revealedSections["s10"])}
              onInspectorOpenChange={(open) => {
                assetInspectorOpenRef.current = open;
              }}
            />
          </>
        )}
      </main>

      <ColophonFooter
        asOf={liveData?.asOf}
        onBackToTop={() => jumpTo(0)}
      />

      <div className="sr-only" id="liveRegion" aria-live="polite">
        {liveMsg}
      </div>
    </>
  );
}

export default function SimReadyCatalogExplorerPage() {
  return (
    <ExplorerTooltipProvider>
      <ExplorerShell />
    </ExplorerTooltipProvider>
  );
}