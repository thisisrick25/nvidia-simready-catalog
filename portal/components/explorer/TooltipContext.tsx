"use client";

import React, { createContext, useCallback, useContext, useState } from "react";

export interface TooltipInfo {
  cat: string;
  val: string;
  sub?: string;
}

interface TooltipState {
  visible: boolean;
  info: TooltipInfo;
  x: number;
  y: number;
}

interface TooltipContextValue {
  show: (target: HTMLElement | SVGElement | null, info: TooltipInfo, event?: MouseEvent | PointerEvent | React.MouseEvent | React.PointerEvent) => void;
  hide: () => void;
}

const TooltipContext = createContext<TooltipContextValue>({
  show: () => {},
  hide: () => {},
});

export function useExplorerTooltip() {
  return useContext(TooltipContext);
}

export function ExplorerTooltipProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TooltipState>({
    visible: false,
    info: { cat: "", val: "", sub: "" },
    x: 0,
    y: 0,
  });

  const clampPos = useCallback((clientX: number, clientY: number) => {
    if (typeof window === "undefined") return { x: clientX, y: clientY };
    const pad = 12;
    const estW = 240;
    const estH = 88;
    let x = clientX + 14;
    let y = clientY - estH - 10;
    if (x + estW > window.innerWidth - pad) x = clientX - estW - 14;
    if (x < pad) x = pad;
    if (y < pad) y = clientY + 18;
    if (y + estH > window.innerHeight - pad) y = window.innerHeight - estH - pad;
    return { x, y };
  }, []);

  const show = useCallback(
    (
      target: HTMLElement | SVGElement | null,
      info: TooltipInfo,
      event?: MouseEvent | PointerEvent | React.MouseEvent | React.PointerEvent
    ) => {
      let cx = 0;
      let cy = 0;
      if (event && typeof event.clientX === "number" && (event.clientX !== 0 || event.clientY !== 0)) {
        cx = event.clientX;
        cy = event.clientY;
      } else if (target) {
        const rect = target.getBoundingClientRect();
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
      }
      const { x, y } = clampPos(cx, cy);
      setState({ visible: true, info, x, y });
    },
    [clampPos]
  );

  const hide = useCallback(() => {
    setState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  return (
    <TooltipContext.Provider value={{ show, hide }}>
      {children}
      <div
        role="tooltip"
        id="tt"
        className={state.visible ? "is-visible" : undefined}
        hidden={!state.visible}
        style={{
          left: `${Math.round(state.x)}px`,
          top: `${Math.round(state.y)}px`,
        }}
      >
        <div className="tt-cat">{state.info.cat}</div>
        <div className="tt-val num">{state.info.val}</div>
        {state.info.sub ? <div className="tt-sub">{state.info.sub}</div> : null}
      </div>
    </TooltipContext.Provider>
  );
}
