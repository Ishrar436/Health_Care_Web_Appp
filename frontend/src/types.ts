export type Gender = "male" | "female" | "other";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Goal = "lose" | "maintain" | "gain";

export interface HealthFormData {
  age: string;
  gender: Gender;
  heightCm: string;
  weightKg: string;
  activityLevel: ActivityLevel;
  goal: Goal;
  dietaryNotes: string;
}

export interface Meal {
  type: string;
  items: string;
  approxCalories: number;
}

export interface DayPlan {
  day: string;
  meals: Meal[];
  totalCalories: number;
}

export interface HealthReport {
  bmi: number;
  bmiCategory: "Underweight" | "Normal" | "Overweight" | "Obese";
  bmr: number;
  tdee: number;
  targetCalories: number;
  advice: string;
  dietPlan: DayPlan[];
  source: "ai" | "rule-based";
}
