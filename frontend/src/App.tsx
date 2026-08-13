import { useState } from "react";
import HealthForm from "./components/HealthForm";
import ReportPanel from "./components/ReportPanel";
import DietChart from "./components/DietChart";
import { analyzeHealth } from "./api/client";
import { HealthFormData, HealthReport } from "./types";

export default function App() {
  const [report, setReport] = useState<HealthReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(data: HealthFormData) {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeHealth(data);
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 20px 80px" }}>
      <header style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", color: "var(--forest)", textTransform: "uppercase" }}>
          Vitals
        </div>
        <h1 style={{ fontFamily: "var(--display)", fontSize: 40, margin: "6px 0 8px", fontWeight: 600 }}>
          Know your numbers.<br />Get a plan that fits them.
        </h1>
        <p style={{ color: "var(--ink-soft)", fontSize: 16, maxWidth: 560, margin: 0 }}>
          Enter your details for an instant BMI reading, energy needs, and a 7-day diet plan
          tailored to your goal.
        </p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: report ? "380px 1fr" : "1fr", gap: 28, alignItems: "start" }}>
        <div
          style={{
            background: "var(--paper)",
            border: "1px solid var(--line)",
            borderRadius: 12,
            padding: 24,
            position: report ? "sticky" : "static",
            top: 24,
          }}
        >
          <HealthForm onSubmit={handleSubmit} loading={loading} />
          {error && (
            <div style={{ marginTop: 14, color: "var(--clay)", fontSize: 13.5, fontWeight: 600 }}>
              {error}
            </div>
          )}
        </div>

        {report && (
          <div>
            <ReportPanel report={report} />
            <DietChart dietPlan={report.dietPlan} />
          </div>
        )}
      </div>

      <footer style={{ marginTop: 48, fontSize: 12.5, color: "var(--ink-soft)" }}>
        This tool provides general wellness information, not medical advice. Consult a doctor
        or registered dietitian for guidance specific to your health.
      </footer>
    </div>
  );
}
