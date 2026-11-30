import { useState } from "react";

// ---- Shared chart primitives (pure SVG, no external deps) ----

interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

const DEFAULT_BLUE = "#1d4ed8";

function niceMax(max: number): number {
  if (max <= 0) return 5;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const n = max / pow;
  let step;
  if (n <= 1) step = 1;
  else if (n <= 2) step = 2;
  else if (n <= 5) step = 5;
  else step = 10;
  return Math.max(step * pow, 5);
}

/** Vertical bar chart with gridlines, axis labels and hover tooltips. */
export function VerticalBarChart({
  data,
  height = 260,
  color = DEFAULT_BLUE,
}: {
  data: BarDatum[];
  height?: number;
  color?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const maxVal = niceMax(Math.max(1, ...data.map((d) => d.value)));
  const ticks = 4;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => Math.round((maxVal / ticks) * i));

  const padLeft = 36;
  const padRight = 12;
  const padTop = 12;
  const padBottom = 64;
  const innerW = 100 - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const barGap = 6;
  const barW = data.length > 0 ? (innerW / data.length) - barGap : 0;
  const empty = data.every((d) => d.value === 0);

  if (data.length === 0 || empty) {
    return (
      <div className="flex items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-400" style={{ height }}>
        No data to display
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
        {/* gridlines + y ticks */}
        {tickValues.map((t, i) => {
          const y = padTop + innerH - (t / maxVal) * innerH;
          return (
            <g key={i}>
              <line x1={padLeft} y1={y} x2={100 - padRight} y2={y} stroke="#e2e8f0" strokeWidth={0.3} />
              <text x={padLeft - 4} y={y + 1.2} textAnchor="end" fontSize={3.4} fill="#64748b">{t}</text>
            </g>
          );
        })}
        {/* bars */}
        {data.map((d, i) => {
          const h = (d.value / maxVal) * innerH;
          const x = padLeft + i * (barW + barGap) + barGap / 2;
          const y = padTop + innerH - h;
          const isHover = hover === i;
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect
                x={x} y={y} width={barW} height={Math.max(h, 0.4)}
                rx={1} fill={d.color ?? color} opacity={isHover ? 0.85 : 1}
                style={{ transition: "opacity 0.15s" }}
              />
              {d.value > 0 && (
                <text x={x + barW / 2} y={y - 1.4} textAnchor="middle" fontSize={3.2} fontWeight={600} fill="#334155">
                  {d.value}
                </text>
              )}
              <text
                x={x + barW / 2} y={padTop + innerH + 5}
                textAnchor="end" fontSize={3} fill="#475569"
                transform={`rotate(-32, ${x + barW / 2}, ${padTop + innerH + 5})`}
              >
                {d.label.length > 22 ? d.label.slice(0, 20) + "…" : d.label}
              </text>
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute z-10 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg"
          style={{ left: "50%", top: 0, transform: "translateX(-50%)" }}
        >
          <div className="font-semibold">{data[hover].label}</div>
          <div>{data[hover].value} report{data[hover].value === 1 ? "" : "s"}</div>
        </div>
      )}
    </div>
  );
}

/** Horizontal bar chart — good for many locality labels. */
export function HorizontalBarChart({
  data,
  color = DEFAULT_BLUE,
}: {
  data: BarDatum[];
  color?: string;
}) {
  const maxVal = niceMax(Math.max(1, ...data.map((d) => d.value)));
  const empty = data.every((d) => d.value === 0);
  if (data.length === 0 || empty) {
    return (
      <div className="flex items-center justify-center rounded-lg bg-slate-50 py-12 text-sm text-slate-400">
        No data to display
      </div>
    );
  }
  return (
    <div className="space-y-2.5">
      {data.map((d) => {
        const pct = (d.value / maxVal) * 100;
        return (
          <div key={d.label} className="group">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-slate-600">{d.label}</span>
              <span className="font-semibold text-slate-800">{d.value}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-500 group-hover:opacity-80"
                style={{ width: `${pct}%`, backgroundColor: d.color ?? color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Donut chart with legend and tooltips. */
export function DonutChart({
  data,
  size = 220,
}: {
  data: { label: string; value: number; color: string }[];
  size?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const empty = total === 0;

  if (empty) {
    return (
      <div className="flex flex-col items-center justify-center gap-3" style={{ minHeight: size }}>
        <div className="flex h-32 w-32 items-center justify-center rounded-full border-8 border-slate-100 text-sm text-slate-400">
          No data
        </div>
      </div>
    );
  }

  const radius = size / 2;
  const stroke = size * 0.16;
  const r = radius - stroke / 2;
  const circ = 2 * Math.PI * r;

  let offset = 0;
  const segments = data.map((d, i) => {
    const frac = d.value / total;
    const len = frac * circ;
    const seg = {
      key: i,
      label: d.label,
      value: d.value,
      color: d.color,
      pct: Math.round(frac * 100),
      dasharray: `${len} ${circ - len}`,
      dashoffset: -offset,
    };
    offset += len;
    return seg;
  });

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-center">
      <div className="relative" style={{ width: size, height: size }} onMouseLeave={() => setHover(null)}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={radius} cy={radius} r={r} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
          {segments.map((s) => (
            <circle
              key={s.key}
              cx={radius} cy={radius} r={r} fill="none"
              stroke={s.color} strokeWidth={stroke}
              strokeDasharray={s.dasharray} strokeDashoffset={s.dashoffset}
              transform={`rotate(-90 ${radius} ${radius})`}
              onMouseEnter={() => setHover(s.key)}
              style={{ transition: "opacity 0.15s", opacity: hover === null || hover === s.key ? 1 : 0.4, cursor: "pointer" }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {hover !== null ? (
            <>
              <span className="text-2xl font-bold text-slate-900">{data[hover].value}</span>
              <span className="text-xs text-slate-500">{data[hover].label}</span>
              <span className="text-xs font-semibold text-blue-700">{segments[hover].pct}%</span>
            </>
          ) : (
            <>
              <span className="text-2xl font-bold text-slate-900">{total}</span>
              <span className="text-xs text-slate-500">Total reports</span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-1">
        {segments.map((s) => (
          <div
            key={s.key}
            className="flex items-center gap-2 text-xs"
            onMouseEnter={() => setHover(s.key)}
            onMouseLeave={() => setHover(null)}
            style={{ opacity: hover === null || hover === s.key ? 1 : 0.5, cursor: "pointer", transition: "opacity 0.15s" }}
          >
            <span className="h-3 w-3 flex-shrink-0 rounded-sm" style={{ backgroundColor: s.color }} />
            <span className="text-slate-600">{s.label}</span>
            <span className="ml-auto font-semibold text-slate-800">{s.value}</span>
            <span className="w-9 text-right text-slate-400">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
