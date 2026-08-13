import { Router, Request, Response } from "express";
import { computeMetrics } from "../services/bmi";
import { generateHealthAdvice } from "../services/aiProvider";
import { HealthInput, HealthReport } from "../types";

const router = Router();

const VALID_GENDERS = ["male", "female", "other"];
const VALID_ACTIVITY = ["sedentary", "light", "moderate", "active", "very_active"];
const VALID_GOALS = ["lose", "maintain", "gain"];

function validate(body: any): { valid: boolean; error?: string; data?: HealthInput } {
  const age = Number(body.age);
  const heightCm = Number(body.heightCm);
  const weightKg = Number(body.weightKg);

  if (!Number.isFinite(age) || age < 2 || age > 120) {
    return { valid: false, error: "age must be a number between 2 and 120" };
  }
  if (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 260) {
    return { valid: false, error: "heightCm must be a number between 50 and 260" };
  }
  if (!Number.isFinite(weightKg) || weightKg < 2 || weightKg > 400) {
    return { valid: false, error: "weightKg must be a number between 2 and 400" };
  }
  if (!VALID_GENDERS.includes(body.gender)) {
    return { valid: false, error: `gender must be one of ${VALID_GENDERS.join(", ")}` };
  }
  if (!VALID_ACTIVITY.includes(body.activityLevel)) {
    return { valid: false, error: `activityLevel must be one of ${VALID_ACTIVITY.join(", ")}` };
  }
  if (!VALID_GOALS.includes(body.goal)) {
    return { valid: false, error: `goal must be one of ${VALID_GOALS.join(", ")}` };
  }

  return {
    valid: true,
    data: {
      age,
      heightCm,
      weightKg,
      gender: body.gender,
      activityLevel: body.activityLevel,
      goal: body.goal,
      dietaryNotes: typeof body.dietaryNotes === "string" ? body.dietaryNotes.slice(0, 500) : undefined,
    },
  };
}

router.post("/analyze", async (req: Request, res: Response) => {
  const { valid, error, data } = validate(req.body);
  if (!valid || !data) {
    return res.status(400).json({ error });
  }

  try {
    const metrics = computeMetrics(data);
    const { advice, dietPlan } = await generateHealthAdvice(data, metrics);

    const provider = (process.env.AI_PROVIDER || "none").toLowerCase();
    const report: HealthReport = {
      ...metrics,
      advice,
      dietPlan,
      source: provider === "none" ? "rule-based" : "ai",
    };

    res.json(report);
  } catch (err) {
    console.error("Failed to generate health report:", err);
    res.status(500).json({ error: "Failed to generate health report" });
  }
});

export default router;
