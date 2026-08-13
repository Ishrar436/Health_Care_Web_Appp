import { FormEvent, useState } from "react";
import { HealthFormData } from "../types";

interface Props {
  onSubmit: (data: HealthFormData) => void;
  loading: boolean;
}

const initial: HealthFormData = {
  age: "",
  gender: "female",
  heightCm: "",
  weightKg: "",
  activityLevel: "moderate",
  goal: "maintain",
  dietaryNotes: "",
};

const field: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid var(--line)",
  background: "var(--paper)",
  color: "var(--ink)",
  fontSize: 15,
};

const label: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "var(--ink-soft)",
  marginBottom: 6,
};

export default function HealthForm({ onSubmit, loading }: Props) {
  const [data, setData] = useState<HealthFormData>(initial);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof HealthFormData>(key: K, value: HealthFormData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const age = Number(data.age);
    const heightCm = Number(data.heightCm);
    const weightKg = Number(data.weightKg);

    if (!age || age < 2 || age > 120) return setError("Enter a valid age (2–120).");
    if (!heightCm || heightCm < 50 || heightCm > 260) return setError("Enter a valid height in cm (50–260).");
    if (!weightKg || weightKg < 2 || weightKg > 400) return setError("Enter a valid weight in kg (2–400).");

    setError(null);
    onSubmit(data);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <label style={label} htmlFor="age">Age</label>
          <input
            style={field}
            id="age"
            type="number"
            inputMode="numeric"
            placeholder="e.g. 28"
            value={data.age}
            onChange={(e) => update("age", e.target.value)}
          />
        </div>
        <div>
          <label style={label} htmlFor="gender">Gender</label>
          <select
            style={field}
            id="gender"
            value={data.gender}
            onChange={(e) => update("gender", e.target.value as HealthFormData["gender"])}
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label style={label} htmlFor="height">Height (cm)</label>
          <input
            style={field}
            id="height"
            type="number"
            inputMode="decimal"
            placeholder="e.g. 165"
            value={data.heightCm}
            onChange={(e) => update("heightCm", e.target.value)}
          />
        </div>
        <div>
          <label style={label} htmlFor="weight">Weight (kg)</label>
          <input
            style={field}
            id="weight"
            type="number"
            inputMode="decimal"
            placeholder="e.g. 62"
            value={data.weightKg}
            onChange={(e) => update("weightKg", e.target.value)}
          />
        </div>
        <div>
          <label style={label} htmlFor="activity">Activity level</label>
          <select
            style={field}
            id="activity"
            value={data.activityLevel}
            onChange={(e) => update("activityLevel", e.target.value as HealthFormData["activityLevel"])}
          >
            <option value="sedentary">Sedentary (little/no exercise)</option>
            <option value="light">Light (1–3 days/week)</option>
            <option value="moderate">Moderate (3–5 days/week)</option>
            <option value="active">Active (6–7 days/week)</option>
            <option value="very_active">Very active (physical job/2x training)</option>
          </select>
        </div>
        <div>
          <label style={label} htmlFor="goal">Goal</label>
          <select
            style={field}
            id="goal"
            value={data.goal}
            onChange={(e) => update("goal", e.target.value as HealthFormData["goal"])}
          >
            <option value="lose">Lose weight</option>
            <option value="maintain">Maintain weight</option>
            <option value="gain">Gain weight</option>
          </select>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <label style={label} htmlFor="notes">Dietary notes (allergies, preferences — optional)</label>
        <textarea
          style={{ ...field, minHeight: 70, resize: "vertical" }}
          id="notes"
          placeholder="e.g. vegetarian, no peanuts, lactose intolerant"
          value={data.dietaryNotes}
          onChange={(e) => update("dietaryNotes", e.target.value)}
        />
      </div>

      {error && (
        <div style={{ color: "var(--clay)", fontSize: 13.5, marginTop: 12, fontWeight: 600 }}>
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          marginTop: 20,
          width: "100%",
          padding: "13px 16px",
          borderRadius: 8,
          border: "none",
          background: loading ? "var(--ink-soft)" : "var(--forest)",
          color: "#fff",
          fontSize: 15,
          fontWeight: 600,
          cursor: loading ? "default" : "pointer",
        }}
      >
        {loading ? "Analyzing…" : "Get my health report"}
      </button>
    </form>
  );
}
