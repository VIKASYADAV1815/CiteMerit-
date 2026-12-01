import type { ReactNode } from "react";
import "./status-dot.css";

export function Status({
  state = "live",
  children,
}: {
  state?: "live" | "wait" | "down" | "off";
  children: ReactNode;
}) {
  return (
    <span className="dh-status" data-state={state}>
      {children}
    </span>
  );
}
