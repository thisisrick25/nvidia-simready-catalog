"use client";

import React from "react";

export function ColophonFooter({
  asOf,
  onBackToTop,
}: {
  asOf?: string;
  onBackToTop: () => void;
}) {
  return (
    <footer className="colophon" role="contentinfo">
      <div className="spread-container">
        <div className="colophon-grid">
          <div className="colophon-col">
            <span className="logotype logotype--footer">
              <span className="logotype-brand">simready</span>
              <span className="logotype-rule" />
              <span className="logotype-title">NVIDIA OpenUSD Catalog</span>
              <span className="logotype-year">
                {asOf ? asOf.slice(0, 4) : "2026"}
              </span>
            </span>
            <span className="micro-upper" style={{ marginTop: "var(--s-2)" }}>
              Catalog Analytics · Data as of {asOf || "loading…"}
            </span>
          </div>

          <div className="colophon-col">
            <span className="micro-upper">Dataset &amp; Portal Source</span>
            <p>
              Aggregated from{" "}
              <a
                className="inspector-link"
                href="https://huggingface.co/datasets/thisisrick25/nvidia-simready-catalog"
                target="_blank"
                rel="noopener noreferrer"
              >
                Hugging Face dataset
              </a>{" "}
              and{" "}
              <a
                className="inspector-link"
                href="https://github.com/thisisrick25/nvidia-simready-catalog"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub portal
              </a>{" "}
              (<code>assets.json</code>, <code>validation.json</code>,{" "}
              <code>materials.json</code>, <code>meshes.json</code>,{" "}
              <code>stats.json</code>).
            </p>
          </div>

          <div className="colophon-col">
            <span className="micro-upper">Upstream Attribution</span>
            <p>
              Upstream 3D OpenUSD models © NVIDIA Corporation (
              <code>nvidia/simready-assets</code>), licensed under Creative
              Commons Attribution 4.0 International (CC BY 4.0). Coordinate frame:
              Z-up, 1.0 m/unit.
            </p>
          </div>

          <div className="colophon-col">
            <span className="micro-upper">Accessibility &amp; Navigation</span>
            <p>
              Use keys <strong>J</strong> / <strong>K</strong> or{" "}
              <strong>1–0</strong> to jump spreads, <strong>G</strong> for the
              12-column grid, or open the Control Panel to switch among 8 WCAG
              2.2 AA colour themes including NVIDIA SimReady.
            </p>
          </div>
        </div>

        <div className="colophon-bottom">
          <a
            href="#s01"
            className="back-top"
            onClick={(e) => {
              e.preventDefault();
              onBackToTop();
            }}
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
