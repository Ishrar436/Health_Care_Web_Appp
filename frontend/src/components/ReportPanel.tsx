import { HealthReport } from "../types";
import BmiGauge from "./BmiGauge";

interface Props {
  report: HealthReport;
}

const statCard: React.CSSProperties = {
  background: "var(--paper)",
  border: "1px solid var(--line)",
  borderRadius: 10,
  padding: "14px 16px",
};

const statLabel: React.CSSProperties = {
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "var(--ink-soft)",
  fontWeight: 600,
};

const statValue: React.CSSProperties = {
  fontFamily: "var(--mono)",
  fontSize: 22,
  marginTop: 4,
};

export default function ReportPanel({ report }: Props) {
  return (
    <div>
      <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
        <BmiGauge bmi={report.bmi} category={report.bmiCategory} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, flex: 1, minWidth: 240 }}>
          <div style={statCard}>
            <div style={statLabel}>BMR</div>
            <div style={statValue}>{report.bmr} <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>kcal</span></div>
          </div>
          <div style={statCard}>
            <div style={statLabel}>TDEE</div>
            <div style={statValue}>{report.tdee} <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>kcal</span></div>
          </div>
          <div style={{ ...statCard, gridColumn: "1 / -1", background: "var(--forest-soft)", borderColor: "var(--forest)" }}>
            <div style={statLabel}>Daily target</div>
            <div style={statValue}>{report.targetCalories} <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>kcal / day</span></div>
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 24,
          background: "var(--paper)",
          border: "1px solid var(--line)",
          borderRadius: 10,
          padding: "18px 20px",
        }}
      >
        <div style={{ ...statLabel, marginBottom: 8 }}>
          Assessment {report.source === "rule-based" ? "(rule-based)" : "(AI-generated)"}
        </div>
        <p style={{ margin: 0, lineHeight: 1.6, fontSize: 15.5 }}>{report.advice}</p>
      </div>
    </div>
  );
}
