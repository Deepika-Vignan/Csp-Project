import { useState } from "react";

// ---- Shared chart primitives (pure SVG, no external deps) ----

interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

const DEFAULT_BLUE = "#1d4ed8";

/** Scatter-style dot plot: one point per category on a numbered y-axis.
 *  Points are never connected. Category labels are wrapped/truncated to fit.
 *  Uses a pixel-coordinate SVG (not a 100-unit viewBox) so text stays legible. */
export function ScatterDotPlot({
  data,
  height = 320,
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

  // Layout in real pixels. Width is responsive via viewBox + preserveAspectRatio.
  const width = 760;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 16;
  const labelArea = 70;        // space for two-line x labels
  const padBottom = labelArea + 8;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const n = data.length;
  const slot = n > 0 ? innerW / n : innerW;
  const dotR = 6;

  const empty = n === 0 || data.every((d) => d.value === 0);

  if (empty) {
    return (
      <div className="flex items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-400" style={{ height }}>
        No data to display
      </div>
    );
  }

  const cx = (i: number) => padLeft + slot * i + slot / 2;
  const cy = (v: number) => padTop + innerH - (v / maxVal) * innerH;

  // Wrap a category label into at most 2 lines, truncating the tail.
  function wrapLabel(label: string): [string, string] {
    const max = 16;
    const words = label.split(" ");
    let line1 = "";
    let line2 = "";
    for (const w of words) {
      if ((line1 + " " + w).trim().length <= max) {
        line1 = (line1 + " " + w).trim();
      } else if ((line2 + " " + w).trim().length <= max) {
        line2 = (line2 + " " + w).trim();
      } else {
        if (line2.length === 0) line2 = w.slice(0, max - 1) + "…";
        else line2 = line2.slice(0, max - 1) + "…";
        break;
      }
    }
    return [line1, line2];
  }

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full"
        style={{ minWidth: 320, height: "auto", maxHeight: height }}
        onMouseLeave={() => setHover(null)}
      >
        {/* gridlines + y tick labels */}
        {tickValues.map((t, i) => {
          const y = cy(t);
          return (
            <g key={i}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth={1} />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize={11} fill="#64748b">{t}</text>
            </g>
          );
        })}
        {/* baseline (x-axis) */}
        <line x1={padLeft} y1={padTop + innerH} x2={width - padRight} y2={padTop + innerH} stroke="#cbd5e1" strokeWidth={1} />
        {/* y-axis caption */}
        <text
          x={-(padTop + innerH / 2)}
          y={14}
          transform="rotate(-90)"
          textAnchor="middle"
          fontSize={11}
          fontWeight={600}
          fill="#475569"
        >
          Number of reports
        </text>

        {/* dots + labels */}
        {data.map((d, i) => {
          const x = cx(i);
          const y = cy(d.value);
          const [l1, l2] = wrapLabel(d.label);
          const isHover = hover === i;
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)}>
              {/* invisible larger hit area for hover */}
              <rect x={x - slot / 2} y={padTop} width={slot} height={innerH + labelArea} fill="transparent" />
              {/* vertical guide line on hover */}
              {isHover && (
                <line x1={x} y1={padTop} x2={x} y2={padTop + innerH} stroke={color} strokeWidth={1} strokeDasharray="3 3" opacity={0.4} />
              )}
              {/* dot */}
              <circle
                cx={x} cy={y} r={dotR}
                fill={d.color ?? color}
                stroke="#fff" strokeWidth={2}
                style={{ transition: "r 0.15s", filter: isHover ? "drop-shadow(0 1px 3px rgba(0,0,0,0.25))" : undefined }}
              />
              {/* value label above dot */}
              <text x={x} y={y - dotR - 4} textAnchor="middle" fontSize={11} fontWeight={600} fill="#334155">
                {d.value}
              </text>
              {/* wrapped category labels */}
              <text x={x} y={padTop + innerH + 16} textAnchor="middle" fontSize={11} fill="#475569">{l1}</text>
              {l2 && <text x={x} y={padTop + innerH + 30} textAnchor="middle" fontSize={11} fill="#475569">{l2}</text>}
            </g>
          );
        })}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute z-10 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg"
          style={{ left: "50%", top: 4, transform: "translateX(-50%)" }}
        >
          <div className="font-semibold">{data[hover].label}</div>
          <div>{data[hover].value} report{data[hover].value === 1 ? "" : "s"}</div>
        </div>
      )}
    </div>
  );
}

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

/** Vertical bar chart with gridlines, axis labels and hover tooltips.
 *  Uses a pixel-coordinate SVG so axis text stays crisp and undistorted. */
export function VerticalBarChart({
  data,
  height = 280,
  color = DEFAULT_BLUE,
}: {
  data: BarDatum[];
  height?: number;
  color?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);

  const maxVal = niceMax(Math.max(1, ...data.map((d) => d.value)));
  const ticks = maxVal;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => i);

  // Pixel-coordinate layout for legible text.
  const width = 520;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 22;
  const labelArea = 34;
  const padBottom = labelArea + 10;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const n = data.length;
  const slot = n > 0 ? innerW / n : innerW;
  const barW = Math.min(slot * 0.55, 70);
  const empty = n === 0 || data.every((d) => d.value === 0);

  if (empty) {
    return (
      <div className="flex items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-400" style={{ height }}>
        No data to display
      </div>
    );
  }

  const barX = (i: number) => padLeft + slot * i + (slot - barW) / 2;
  const barTop = (v: number) => padTop + innerH - (v / maxVal) * innerH;

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full"
        style={{ minWidth: 300, height: "auto", maxHeight: height }}
        onMouseLeave={() => setHover(null)}
      >
        {/* gridlines + y tick labels (integers) */}
        {tickValues.map((t) => {
          const y = barTop(t);
          return (
            <g key={t}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth={1} />
              <text x={padLeft - 10} y={y + 4} textAnchor="end" fontSize={13} fill="#64748b">{t}</text>
            </g>
          );
        })}
        {/* baseline */}
        <line x1={padLeft} y1={padTop + innerH} x2={width - padRight} y2={padTop + innerH} stroke="#cbd5e1" strokeWidth={1.2} />
        {/* y-axis caption */}
        <text
          x={-(padTop + innerH / 2)}
          y={16}
          transform="rotate(-90)"
          textAnchor="middle"
          fontSize={13}
          fontWeight={600}
          fill="#475569"
        >
          Number of reports
        </text>

        {/* bars + horizontal labels + value labels */}
        {data.map((d, i) => {
          const x = barX(i);
          const y = barTop(d.value);
          const h = (d.value / maxVal) * innerH;
          const isHover = hover === i;
          const cx = x + barW / 2;
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)}>
              {/* hover hit area */}
              <rect x={padLeft + slot * i} y={padTop} width={slot} height={innerH + labelArea} fill="transparent" />
              {/* bar */}
              <rect
                x={x} y={y} width={barW} height={Math.max(h, 0)}
                rx={4} fill={d.color ?? color}
                opacity={isHover ? 0.85 : 1}
                style={{ transition: "opacity 0.15s" }}
              />
              {/* zero-value marker so an empty severity is still visible */}
              {d.value === 0 && (
                <line x1={x} y1={padTop + innerH} x2={x + barW} y2={padTop + innerH} stroke={d.color ?? color} strokeWidth={3} />
              )}
              {/* exact count above bar */}
              <text x={cx} y={y - 6} textAnchor="middle" fontSize={13} fontWeight={600} fill="#334155">
                {d.value}
              </text>
              {/* horizontal x-axis label */}
              <text x={cx} y={padTop + innerH + 22} textAnchor="middle" fontSize={13} fill="#475569">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute z-10 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg"
          style={{ left: "50%", top: 4, transform: "translateX(-50%)" }}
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
