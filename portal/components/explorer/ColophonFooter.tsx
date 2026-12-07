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
        <div className="colophon-brand-row">
          <span className="logotype logotype--footer">
            <span className="logotype-brand">simready</span>
            <span className="logotype-rule" />
            <span className="logotype-title">
              NVIDIA OpenUSD Asset Explorer
            </span>
            <span className="logotype-year">
              {asOf ? asOf.slice(0, 4) : "2026"}
            </span>
          </span>
        </div>
        <div className="colophon-grid">
          <div className="colophon-col">
            <span className="micro-upper" style={{ marginTop: "var(--s-2)" }}>
              Catalog Analytics · Data as of {asOf || "loading…"}
            </span>
            <p>
              © 2026{" "}
              <a
                className="inspector-link"
                href="https://swapnaneel.me"
                target="_blank"
                rel="noopener noreferrer"
              >
                Swapnaneel Patra
              </a>
              {" · "}
              <a
                className="inspector-link"
                href="https://github.com/thisisrick25/nvidia-simready-catalog"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </p>
          </div>

          <div className="colophon-col">
            <span className="micro-upper">Software License · MIT</span>
            <p>
              The portal’s original application code is licensed under the{" "}
              <a
                className="inspector-link"
                href="https://github.com/thisisrick25/nvidia-simready-catalog/blob/main/LICENSE"
                target="_blank"
                rel="noopener noreferrer"
              >
                MIT License
              </a>
              . View the{" "}
              <a
                className="inspector-link"
                href="https://github.com/thisisrick25/nvidia-simready-catalog"
                target="_blank"
                rel="noopener noreferrer"
              >
                portal source code
              </a>{" "}
              on GitHub. Catalog data is published in the{" "}
              <a
                className="inspector-link"
                href="https://huggingface.co/datasets/thisisrick25/nvidia-simready-catalog"
                target="_blank"
                rel="noopener noreferrer"
              >
                Hugging Face dataset
              </a>
              .
            </p>
            <p>
              Dashboard reference:{" "}
              <a
                className="inspector-link"
                href="https://aistudio.google.com/apps/bundled/interactive-data-dashboard"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google AI Studio Interactive Data Dashboard
              </a>
            </p>
          </div>

          <div className="colophon-col">
            <span className="micro-upper">
              Data &amp; Asset License · CC BY 4.0
            </span>
            <p>
              NVIDIA SimReady assets, thumbnails, and metadata, plus derived
              catalog data, statistics, charts, and dataset-card content, are
              licensed under the{" "}
              <a
                className="inspector-link"
                href="https://github.com/thisisrick25/nvidia-simready-catalog/blob/main/LICENSE-DATA"
                target="_blank"
                rel="noopener noreferrer"
              >
                Creative Commons Attribution 4.0 International (CC BY 4.0)
              </a>
              . Upstream 3D OpenUSD models © NVIDIA Corporation (
              <code>nvidia/simready-assets</code>). This independent project is
              not affiliated with or endorsed by NVIDIA. Coordinate frame:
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
