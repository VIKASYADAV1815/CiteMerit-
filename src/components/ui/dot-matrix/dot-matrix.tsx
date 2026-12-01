import type { CSSProperties } from "react";
import "./dot-matrix.css";

const spiral = [
  0, 1, 2, 3, 4, 15, 16, 17, 18, 5, 14, 23, 24, 19, 6, 13, 22, 21, 20, 7, 12,
  11, 10, 9, 8,
];

export function DotMatrix({
  kind = "think",
  label = "Loading",
}: {
  kind?: "think" | "spiral" | "scan" | "wave" | "write" | "spark";
  label?: string;
}) {
  return (
    <span
      className="dh-matrix"
      data-kind={kind}
      role="status"
      aria-label={label}
    >
      {spiral.map((place, i) => (
        <i
          key={i}
          style={
            {
              "--x": i % 5,
              "--y": Math.floor(i / 5),
              "--s": place,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
