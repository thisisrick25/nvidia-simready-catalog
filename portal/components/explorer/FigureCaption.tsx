"use client";

import React, { useState } from "react";

export interface TableColumn {
  label: string;
  num?: boolean;
}

export function FigureCaption({
  fig,
  caption,
  cols,
  rows,
}: {
  fig: string;
  caption: string;
  cols: TableColumn[];
  rows: string[][];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="fig-caption">
        <div>
          <span className="fig-num">{fig}</span>{" "}
          <span className="fig-text">{caption}</span>
        </div>
        <button
          type="button"
          className="fig-table-btn"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Hide table" : "View data table ↗"}
        </button>
      </div>
      {open && (
        <div className="fig-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {cols.map((c) => (
                  <th
                    key={c.label}
                    scope="col"
                    data-num={c.num ? "true" : undefined}
                  >
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((cell, j) => (
                    <td
                      key={j}
                      data-num={cols[j]?.num ? "true" : undefined}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
