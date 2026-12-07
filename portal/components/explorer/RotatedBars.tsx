"use client";

import React, { useEffect, useRef, useState } from "react";
import { useExplorerTooltip } from "./TooltipContext";

interface RotatedBarsProps {
  labels: string[];
  colors: string[];
  onColors: string[];
  values: number[];
  maxVal?: number;
  compact?: boolean;
  revealed: boolean;
  ariaLabel: string;
  getTooltip: (idx: number, val: number) => { cat: string; val: string; sub?: string };
}

interface AnimatedDigitProps {
  valueText: string;
  style?: React.CSSProperties;
}

export function AnimatedRotNum({ valueText, style }: AnimatedDigitProps) {
  const [displayed, setDisplayed] = useState(valueText);
  const [exiting, setExiting] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (valueText === displayed) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplayed(valueText);
      setExiting(null);
      return;
    }
    setExiting(displayed);
    setDisplayed(valueText);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setExiting(null);
    }, 620);
  }, [valueText, displayed]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="rot-num-anchor">
      {exiting && (
        <span className="rot-num-text is-exiting" style={style}>
          {exiting}
        </span>
      )}
      <span key={displayed} className="rot-num-text is-active" style={style}>
        {displayed}
      </span>
    </div>
  );
}

export function RotatedBars({
  labels,
  colors,
  onColors,
  values,
  maxVal,
  compact = false,
  revealed,
  ariaLabel,
  getTooltip,
}: RotatedBarsProps) {
  const { show, hide } = useExplorerTooltip();
  const max = maxVal ?? Math.max(1, ...values);

  return (
    <div className="rot-bars-wrap">
      <div
        className={`rot-bars-stage ${compact ? "rot-bars-stage--outlook" : ""}`}
        role="group"
        aria-label={ariaLabel}
      >
        {labels.map((label, idx) => {
          const val = values[idx] ?? 0;
          const frac = Math.min(1, Math.max(0, val / max));
          const valStr = `${val}%`;
          const info = getTooltip(idx, val);
          return (
            <div key={label} className="rot-bar-slot">
              <button
                type="button"
                className="rot-bar-btn"
                aria-label={`${label}: ${val} percent`}
                onPointerEnter={(e) => show(e.currentTarget, info, e)}
                onPointerMove={(e) => show(e.currentTarget, info, e)}
                onPointerLeave={hide}
                onFocus={(e) => show(e.currentTarget, info)}
                onBlur={hide}
              >
                <AnimatedRotNum valueText={valStr} />
                <div className="rot-bar-clip">
                  <div
                    className="rot-bar-fill"
                    style={{
                      background: colors[idx],
                      transitionDelay: `${idx * 60}ms`,
                      transform: `scaleY(${revealed ? frac.toFixed(4) : 0})`,
                    }}
                  />
                  <div className="rot-num-anchor">
                    <span
                      className="rot-num-text is-active"
                      style={{ color: onColors[idx] }}
                    >
                      {valStr}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
      <div className="rot-bars-labels">
        {labels.map((label) => (
          <div key={label} className="rot-bar-label">
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
