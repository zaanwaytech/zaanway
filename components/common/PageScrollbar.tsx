"use client";

import { useEffect, useRef } from "react";

export default function PageScrollbar() {
  const slider = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = slider.current;
    if (!input) return;

    const sync = () => {
      const root = document.documentElement;
      const limit = root.scrollHeight - root.clientHeight;
      input.hidden = limit <= 1;
      input.max = String(Math.max(1, limit));
      input.value = String(root.scrollTop);
      input.setAttribute("aria-valuetext", limit > 0
        ? Math.round(100 * input.valueAsNumber / limit) + "%"
        : "0%");
    };

    const observer = new ResizeObserver(sync);
    observer.observe(document.body);
    observer.observe(document.documentElement);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return (
    <input
      ref={slider}
      hidden
      type="range"
      aria-label="Page scroll position"
      aria-orientation="vertical"
      className="page-scrollbar"
      min="0"
      defaultValue="0"
      onInput={(event) => {
        window.scrollTo({ top: event.currentTarget.valueAsNumber, behavior: "instant" });
      }}
    />
  );
}
