import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DayPlan } from "../types";

interface Props {
  dietPlan: DayPlan[];
}

const statLabel: React.CSSProperties = {
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "var(--ink-soft)",
  fontWeight: 600,
};

export default function DietChart({ dietPlan }: Props) {
  const [activeDay, setActiveDay] = useState(0);
  const day = dietPlan[activeDay];

  const chartData = dietPlan.map((d) => ({ day: d.day, calories: d.totalCalories }));

  return (
    <div
      style={{
        marginTop: 24,
        background: "var(--paper)",
        border: "1px solid var(--line)",
        borderRadius: 10,
        padding: "18px 20px",
      }}
    >
      <div style={{ ...statLabel, marginBottom: 12 }}>7-day diet plan</div>

      <div style={{ width: "100%", height: 140 }}>
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 12, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--line)" }}
              formatter={(v: number) => [`${v} kcal`, "Total"]}
            />
            <Bar
              dataKey="calories"
              radius={[4, 4, 0, 0]}
              fill="var(--forest)"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 18, flexWrap: "wrap" }}>
        {dietPlan.map((d, i) => (
          <button
            key={d.day}
            onClick={() => setActiveDay(i)}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              border: "1px solid var(--line)",
              background: i === activeDay ? "var(--forest)" : "var(--paper)",
              color: i === activeDay ? "#fff" : "var(--ink)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {d.day}
          </button>
        ))}
      </div>

      {day && (
        <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
          {day.meals.map((meal, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                padding: "10px 12px",
                background: "var(--bg)",
                borderRadius: 8,
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--forest)" }}>{meal.type}</div>
                <div style={{ fontSize: 14.5, marginTop: 2 }}>{meal.items}</div>
              </div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 14, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
                {meal.approxCalories} kcal
              </div>
            </div>
          ))}
          <div style={{ textAlign: "right", fontSize: 13, color: "var(--ink-soft)", fontWeight: 600 }}>
            Total: {day.totalCalories} kcal
          </div>
        </div>
      )}
    </div>
  );
}
