"use client";

// The source's `.sh-cur`: a blue dot that trails a fine pointer, labelled by the nearest [data-cur].

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../kit/motion";
import { M } from "../kit/ui";
import { useMediaQuery } from "./env";
import "./Cursor.css";

export function Cursor() {
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const rm = useReducedMotion();
  const enabled = fine && !rm;
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const root = document.documentElement;
    root.classList.add("sh-has-cur");
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let shown = false;
    const step = () => {
      x += (tx - x) * 0.28;
      y += (ty - y) * 0.28;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const show = (v: boolean) => {
      if (shown === v) return;
      shown = v;
      el.classList.toggle("is-on", v);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const t = e.target instanceof Element ? e.target : null;
      if (!t?.closest(".sh-sec")) {
        show(false);
        return;
      }
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        x = tx;
        y = ty;
      }
      show(true);
      raf ||= requestAnimationFrame(step);
      setLabel(t.closest("[data-cur]")?.getAttribute("data-cur") || "");
      el.classList.toggle("is-press", !!t.closest("a,button,[role='button'],summary,label,input,select,textarea"));
    };
    const hide = () => show(false);
    window.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      root.classList.remove("sh-has-cur");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={ref} className="sh-cur" aria-hidden="true" style={M}>
      <i />
      {label ? <span>{label}</span> : null}
    </div>
  );
}
