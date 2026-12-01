"use client";

import { useLayoutEffect, useRef } from "react";
import "./segmented-control.css";

export interface SegmentedControlProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}

export function SegmentedControl({
  options,
  value,
  onChange,
  label,
}: SegmentedControlProps) {
  const group = useRef<HTMLDivElement | null>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const element = group.current;
    if (!element) return;
    const place = (animate: boolean) => {
      const picked = element.querySelector<HTMLElement>(
        '[aria-checked="true"]'
      );
      if (!picked) return;
      element.toggleAttribute("data-still", !animate);
      element.style.setProperty("--dh-seg-left", picked.offsetLeft + "px");
      element.style.setProperty("--dh-seg-width", picked.offsetWidth + "px");
      element.setAttribute("data-ready", "");
    };
    place(!first.current);
    first.current = false;
    const watcher = new ResizeObserver(() => place(false));
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [value]);

  return (
    <div className="dh-seg" role="radiogroup" aria-label={label} ref={group}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={option === value}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
