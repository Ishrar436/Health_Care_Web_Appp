export type Gender = "male" | "female" | "other";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type Goal = "lose" | "maintain" | "gain";

export interface HealthInput {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  dietaryNotes?: string; // allergies, preferences, restrictions
}

export interface Meal {
  type: string; // Breakfast, Lunch, Dinner, Snack
  items: string;
  approxCalories: number;
}

export interface DayPlan {
  day: string; // Mon, Tue, ...
  meals: Meal[];
  totalCalories: number;
}

export interface HealthReport {
  bmi: number;
  bmiCategory: "Underweight" | "Normal" | "Overweight" | "Obese";
  bmr: number; // Basal Metabolic Rate (Mifflin-St Jeor)
  tdee: number; // Total Daily Energy Expenditure
  targetCalories: number;
  advice: string;
  dietPlan: DayPlan[];
  source: "ai" | "rule-based";
}
