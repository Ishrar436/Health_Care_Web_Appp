import { ActivityLevel, Gender, Goal, HealthInput } from "../types";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2, // little or no exercise
  light: 1.375, // light exercise 1-3 days/week
  moderate: 1.55, // moderate exercise 3-5 days/week
  active: 1.725, // hard exercise 6-7 days/week
  very_active: 1.9, // very hard exercise + physical job
};

export function calculateBmi(heightCm: number, weightKg: number): number {
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

export function categorizeBmi(
  bmi: number
): "Underweight" | "Normal" | "Overweight" | "Obese" {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

/**
 * Basal Metabolic Rate using the Mifflin-St Jeor equation.
 * This is the most widely used modern formula (more accurate than Harris-Benedict).
 */
export function calculateBmr(
  gender: Gender,
  age: number,
  heightCm: number,
  weightKg: number
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") return Math.round(base + 5);
  if (gender === "female") return Math.round(base - 161);
  // "other": use the average of the male/female offsets as a neutral default
  return Math.round(base - 78);
}

export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

/**
 * Adjusts TDEE based on the user's goal.
 * Uses a moderate, sustainable deficit/surplus (~15%) rather than extreme values.
 */
export function calculateTargetCalories(tdee: number, goal: Goal): number {
  if (goal === "lose") return Math.round(tdee * 0.85);
  if (goal === "gain") return Math.round(tdee * 1.15);
  return tdee;
}

export function computeMetrics(input: HealthInput) {
  const bmi = calculateBmi(input.heightCm, input.weightKg);
  const bmiCategory = categorizeBmi(bmi);
  const bmr = calculateBmr(input.gender, input.age, input.heightCm, input.weightKg);
  const tdee = calculateTdee(bmr, input.activityLevel);
  const targetCalories = calculateTargetCalories(tdee, input.goal);
  return { bmi, bmiCategory, bmr, tdee, targetCalories };
}
