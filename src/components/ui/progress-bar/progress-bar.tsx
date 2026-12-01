import "./progress-bar.css";

export function ProgressBar({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="dh-progress">
      <div className="dh-progress-head">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        className="dh-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <i style={{ width: percent + "%" }} />
      </div>
    </div>
  );
}
