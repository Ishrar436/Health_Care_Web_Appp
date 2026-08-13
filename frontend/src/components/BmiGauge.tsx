interface Props {
  bmi: number;
  category: string;
}

// Dial spans BMI 12 -> 42 across 180 degrees (semi-circle), left to right.
const MIN_BMI = 12;
const MAX_BMI = 42;

const ZONES = [
  { from: 12, to: 18.5, color: "var(--slate)", label: "Under" },
  { from: 18.5, to: 25, color: "var(--forest)", label: "Normal" },
  { from: 25, to: 30, color: "var(--clay)", label: "Over" },
  { from: 30, to: 42, color: "#9A3B2E", label: "Obese" },
];

function bmiToAngle(bmi: number): number {
  const clamped = Math.min(Math.max(bmi, MIN_BMI), MAX_BMI);
  const t = (clamped - MIN_BMI) / (MAX_BMI - MIN_BMI);
  return -90 + t * 180; // degrees, -90 (left) to +90 (right)
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export default function BmiGauge({ bmi, category }: Props) {
  const cx = 150;
  const cy = 150;
  const r = 110;
  const needleAngle = bmiToAngle(bmi);
  const needleTip = polarToCartesian(cx, cy, r - 18, needleAngle);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg viewBox="30 40 240 130" width="260" height="150" role="img" aria-label={`BMI gauge showing ${bmi}, ${category}`}>
        {ZONES.map((zone) => (
          <path
            key={zone.label}
            d={arcPath(cx, cy, r, bmiToAngle(zone.from), bmiToAngle(zone.to))}
            fill="none"
            stroke={zone.color}
            strokeWidth={14}
            strokeLinecap="butt"
            opacity={0.85}
          />
        ))}
        {/* tick marks */}
        {[12, 18.5, 25, 30, 42].map((val) => {
          const a = bmiToAngle(val);
          const outer = polarToCartesian(cx, cy, r + 10, a);
          const inner = polarToCartesian(cx, cy, r - 6, a);
          return (
            <line
              key={val}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--ink)"
              strokeWidth={1.5}
              opacity={0.35}
            />
          );
        })}
        {/* needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="var(--ink)"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={6} fill="var(--ink)" />
      </svg>
      <div style={{ textAlign: "center", marginTop: -8 }}>
        <div style={{ fontFamily: "var(--mono)", fontSize: 40, fontWeight: 500, lineHeight: 1 }}>
          {bmi}
        </div>
        <div
          style={{
            fontFamily: "var(--body)",
            fontSize: 13,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--ink-soft)",
            marginTop: 6,
          }}
        >
          {category}
        </div>
      </div>
    </div>
  );
}
