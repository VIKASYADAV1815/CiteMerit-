import { timeX, type Trend } from "@/lib/weekly/trend";
import { formatDate } from "./ui";

/* Share of answers that named the brand, scan by scan, with the days actions were marked done.
   Plain SVG, rendered on the server. */

const W = 640;
const H = 190;
const PAD = { left: 34, right: 16, top: 14, bottom: 26 };
const ORANGE = "#E85D26";

const short = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function TrendChart({ trend }: { trend: Trend }) {
  const x = (iso: string) => PAD.left + timeX(trend, iso) * (W - PAD.left - PAD.right);
  const y = (rate: number) => PAD.top + (1 - rate / 100) * (H - PAD.top - PAD.bottom);
  const line = trend.points.map((p, i) => `${i ? "L" : "M"}${x(p.at).toFixed(1)},${y(p.rate).toFixed(1)}`).join(" ");
  const area = `${line} L${x(trend.points[trend.points.length - 1].at).toFixed(1)},${y(0)} L${x(trend.points[0].at).toFixed(1)},${y(0)} Z`;
  /* At most ~6 date labels, always the first and last scan */
  const step = Math.max(1, Math.ceil(trend.points.length / 6));
  const labelled = trend.points.filter((_, i) => i % step === 0 || i === trend.points.length - 1);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Share of AI answers that named you, by scan">
        <defs>
          <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={ORANGE} stopOpacity="0.16" />
            <stop offset="100%" stopColor={ORANGE} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="rgba(0,0,0,0.06)" />
            <text x={PAD.left - 8} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="rgba(0,0,0,0.38)">
              {v}%
            </text>
          </g>
        ))}
        {trend.markers.map((m, i) => (
          <g key={`${m.at}-${i}`}>
            <line x1={x(m.at)} x2={x(m.at)} y1={PAD.top} y2={y(0)} stroke="#141416" strokeOpacity="0.28" strokeDasharray="3 3" />
            <circle cx={x(m.at)} cy={PAD.top + 6} r="7" fill="#141416" />
            <text x={x(m.at)} y={PAD.top + 9.5} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#fff">
              {i + 1}
            </text>
          </g>
        ))}
        {trend.points.length > 1 && <path d={area} fill="url(#trend-fill)" />}
        {trend.points.length > 1 && <path d={line} fill="none" stroke={ORANGE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        {trend.points.map((p) => (
          <g key={p.scanId}>
            <circle cx={x(p.at)} cy={y(p.rate)} r="3.5" fill="#fff" stroke={ORANGE} strokeWidth="2" />
            <title>{`${formatDate(p.at)}: named in ${p.named} of ${p.answers} answers (${p.rate}%)`}</title>
          </g>
        ))}
        {labelled.map((p) => (
          <text key={p.scanId} x={x(p.at)} y={H - 8} textAnchor="middle" fontSize="10" fill="rgba(0,0,0,0.42)">
            {short(p.at)}
          </text>
        ))}
      </svg>

      {trend.points.length === 1 && (
        <p className="m-0 mt-2 text-[12px] font-light text-black/45 dark:text-white/45">One scan so far. The line appears after the next weekly scan.</p>
      )}
      {trend.markers.length > 0 && (
        <ol className="m-0 mt-3 list-none space-y-1.5 p-0">
          {trend.markers.map((m, i) => (
            <li key={`${m.at}-${i}`} className="flex items-start gap-2 text-[12px] leading-[1.45]">
              <span className="mt-[1px] inline-flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full bg-[#141416] text-[9.5px] font-semibold text-white">
                {i + 1}
              </span>
              <span className="text-[#141416] dark:text-white">
                {m.title} <span className="text-black/40 dark:text-white/40">· done {formatDate(m.at)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
