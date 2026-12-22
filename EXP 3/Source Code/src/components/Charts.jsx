import { useState } from "react";

export function MacroDonutChart({ protein = 0, carbs = 0, fat = 0, centerLabel = "kcal", centerValue = null }) {
  const proteinKcal = Math.max(0, protein) * 4;
  const carbsKcal = Math.max(0, carbs) * 4;
  const fatKcal = Math.max(0, fat) * 9;
  const total = Math.max(proteinKcal + carbsKcal + fatKcal, 1);

  const segments = [
    { key: "Carbs", value: carbsKcal, grams: carbs, color: "#176B45" },
    { key: "Protein", value: proteinKcal, grams: protein, color: "#7C5CD6" },
    { key: "Fat", value: fatKcal, grams: fat, color: "#D98A2B" },
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="donut-wrap">
      <div className="donut-svg-box">
        <svg viewBox="0 0 144 144" className="donut-svg">
          <circle cx="72" cy="72" r={radius} fill="none" stroke="#EDF2EE" strokeWidth="16" />
          {segments.map((seg) => {
            const pct = seg.value / total;
            const dash = pct * circumference;
            const currentOffset = offset;
            offset += dash;
            if (seg.value <= 0) return null;
            return (
              <circle
                key={seg.key}
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={`${Math.max(dash - 2, 0)} ${circumference}`}
                strokeDashoffset={-currentOffset}
                strokeLinecap="round"
                transform="rotate(-90 72 72)"
                className="donut-segment"
              />
            );
          })}
        </svg>
        <div className="donut-center">
          <strong>{centerValue !== null ? centerValue.toLocaleString() : Math.round(total).toLocaleString()}</strong>
          <span>{centerLabel}</span>
        </div>
      </div>

      <div className="donut-legend">
        {segments.map((seg) => {
          const pct = proteinKcal + carbsKcal + fatKcal > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div className="donut-legend-row" key={seg.key}>
              <span className="legend-dot" style={{ background: seg.color }} />
              <span className="legend-name">{seg.key}</span>
              <strong>{seg.grams}g</strong>
              <small>{pct}%</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HydrationRing({ consumedMl = 0, targetMl = 2500, size = 168 }) {
  const safeTarget = Math.max(targetMl, 1);
  const pct = Math.min(consumedMl / safeTarget, 1);
  const displayPct = Math.round(pct * 100);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct);

  return (
    <div className="hydration-ring-wrap" style={{ width: size, height: size }}>
      <svg viewBox="0 0 156 156" className="hydration-ring-svg">
        <defs>
          <linearGradient id="hydroGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B9BE0" />
            <stop offset="100%" stopColor="#1D6FA8" />
          </linearGradient>
        </defs>
        <circle cx="78" cy="78" r={radius} fill="none" stroke="#E5F1FA" strokeWidth="14" />
        <circle
          cx="78"
          cy="78"
          r={radius}
          fill="none"
          stroke="url(#hydroGrad)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 78 78)"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <div className="hydration-ring-center">
        <strong>{displayPct}%</strong>
        <span>{(consumedMl / 1000).toFixed(2)} L</span>
        <small>of {(safeTarget / 1000).toFixed(2)} L</small>
      </div>
    </div>
  );
}

export function BarTrendChart({
  data = [],
  targetValue = null,
  unit = "kcal",
  color = "#176B45",
  accentColor = "#238558",
  mutedColor = "#CFE4D5",
  height = 190,
}) {
  const [hovered, setHovered] = useState(null);
  const maxValue = Math.max(
    targetValue || 0,
    ...data.map((d) => Number(d.value) || 0),
    10
  );

  const targetPct = targetValue ? Math.min((targetValue / maxValue) * 100, 100) : null;

  return (
    <div className="bar-chart-container" style={{ height }}>
      {targetPct !== null && (
        <div className="bar-target-line" style={{ bottom: `calc(${targetPct * 0.78}% + 28px)` }}>
          <span>Goal {targetValue.toLocaleString()} {unit}</span>
        </div>
      )}

      <div className="bar-chart-columns">
        {data.map((item, idx) => {
          const val = Number(item.value) || 0;
          const pct = val > 0 ? Math.max(8, Math.round((val / maxValue) * 100)) : 3;
          const isHovered = hovered === idx;
          const isActive = item.highlight || isHovered;
          return (
            <div
              key={item.label + idx}
              className="bar-chart-col"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              {isHovered && (
                <div className="chart-tooltip">
                  <strong>{val.toLocaleString()} {unit}</strong>
                  <span>{item.fullLabel || item.label}</span>
                </div>
              )}
              <div className="bar-chart-track">
                <div
                  className="bar-chart-fill"
                  style={{
                    height: `${pct}%`,
                    background: val <= 0 ? "#ECF1ED" : isActive ? accentColor : item.met ? color : mutedColor,
                  }}
                />
              </div>
              <span className={`bar-chart-label ${item.highlight ? "today" : ""}`}>{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LineTrendChart({ data = [], unit = "kg", color = "#176B45", height = 180 }) {
  if (!data || data.length < 2) {
    return (
      <div className="chart-empty-state" style={{ height }}>
        <span>Log at least 2 entries to see your trend line.</span>
      </div>
    );
  }

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const padding = Math.max((maxVal - minVal) * 0.25, 0.8);
  const lo = minVal - padding;
  const hi = maxVal + padding;
  const range = Math.max(hi - lo, 0.1);

  const w = 520;
  const h = 150;
  const padX = 24;
  const padY = 18;

  const pts = data.map((d, i) => {
    const x = padX + (i / Math.max(data.length - 1, 1)) * (w - padX * 2);
    const y = padY + (1 - (d.value - lo) / range) * (h - padY * 2);
    return { ...d, x, y };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`;

  return (
    <div className="line-chart-wrap" style={{ height }}>
      <svg viewBox={`0 0 ${w} ${h + 24}`} className="line-chart-svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#lineAreaGrad)" />
        <path d={linePath} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <g key={p.label + i}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#fff" stroke={color} strokeWidth="2.5" />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#202820">
              {p.value} {unit}
            </text>
            <text x={p.x} y={h + 14} textAnchor="middle" fontSize="10.5" fill="#788478">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function BmiGauge({ bmi = 22.5, category = "Normal weight" }) {
  const clamped = Math.min(Math.max(Number(bmi) || 22, 14), 38);
  const pct = ((clamped - 14) / (38 - 14)) * 100;

  return (
    <div className="bmi-gauge">
      <div className="bmi-gauge-head">
        <div>
          <span className="bmi-num">{bmi || "—"}</span>
          <span className="bmi-unit">kg/m²</span>
        </div>
        <span className={`bmi-badge bmi-${category.toLowerCase().replace(/\s+/g, "-")}`}>{category}</span>
      </div>
      <div className="bmi-track">
        <div className="bmi-seg seg-under" />
        <div className="bmi-seg seg-normal" />
        <div className="bmi-seg seg-over" />
        <div className="bmi-seg seg-obese" />
        <div className="bmi-marker" style={{ left: `${pct}%` }} />
      </div>
      <div className="bmi-labels">
        <span>14</span>
        <span>18.5</span>
        <span>25</span>
        <span>30</span>
        <span>38</span>
      </div>
      <div className="bmi-legend">
        <span>Underweight</span>
        <span>Healthy</span>
        <span>Overweight</span>
        <span>Obese</span>
      </div>
    </div>
  );
}
