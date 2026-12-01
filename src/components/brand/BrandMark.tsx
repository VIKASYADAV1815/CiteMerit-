export function BrandMark({
  className = "h-[30px] w-[30px]",
  onOrange = false,
}: {
  className?: string;
  onOrange?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Crisp white squircle badge everywhere */}
      <rect
        x="1"
        y="1"
        width="98"
        height="98"
        rx="24"
        fill="#FFFFFF"
        stroke={onOrange ? "rgba(255, 255, 255, 0.25)" : "rgba(0, 0, 0, 0.08)"}
        strokeWidth="2"
      />

      {/* Sculptural cm mark: Signal Vermilion #E85D26 "c" + #1F1F1F "m" & dot */}
      <g transform="translate(50 52.5) scale(1.13) translate(-50 -50)">
        <path
          d="M 38.42 40.27 A 17.5 17.5 0 1 0 30.75 73.5 C 38.6 73.0 42.8 63.0 42.6 52.0 C 41.75 59.5 37.55 64.5 30.75 64.5 A 8.5 8.5 0 1 1 34.48 48.36 Z"
          fill="#E85D26"
        />
        <path
          d="M 30.75 73.5 C 37.55 73.0 41.75 63.0 41.75 52.0 A 13.5 13.5 0 0 1 64.25 41.94 A 13.5 13.5 0 0 1 86.75 52.0 V 73.5 H 77.75 V 52.0 A 4.5 4.5 0 0 0 68.75 52.0 V 73.5 H 59.75 V 52.0 A 4.5 4.5 0 0 0 50.75 52.0 C 50.75 64.5 43.25 73.5 30.75 73.5 Z"
          fill="#1F1F1F"
        />
        <circle cx="82.25" cy="25.0" r="5.1" fill="#1F1F1F" />
      </g>
    </svg>
  );
}
