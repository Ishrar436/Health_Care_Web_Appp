import { DayPlan, HealthInput } from "../types";

interface MetricsSummary {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  targetCalories: number;
}

interface AiResult {
  advice: string;
  dietPlan: DayPlan[];
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function buildPrompt(input: HealthInput, metrics: MetricsSummary): string {
  return `You are a certified nutrition and wellness assistant. Based on the profile below, write:
1) A short, encouraging health assessment (3-5 sentences, plain language, no medical diagnosis, remind them to consult a doctor for medical concerns).
2) A 7-day diet plan (Mon-Sun), each day with Breakfast, Lunch, Dinner, and one Snack, with an approximate calorie count per meal that sums close to the daily target calories.

Profile:
- Age: ${input.age}
- Gender: ${input.gender}
- Height: ${input.heightCm} cm
- Weight: ${input.weightKg} kg
- Activity level: ${input.activityLevel}
- Goal: ${input.goal} weight
- Dietary notes/restrictions: ${input.dietaryNotes || "none"}
- BMI: ${metrics.bmi} (${metrics.bmiCategory})
- BMR: ${metrics.bmr} kcal/day
- TDEE: ${metrics.tdee} kcal/day
- Target calories/day: ${metrics.targetCalories} kcal

Respond ONLY with valid JSON, no markdown fences, no commentary, in exactly this shape:
{
  "advice": "string",
  "dietPlan": [
    { "day": "Mon", "meals": [ { "type": "Breakfast", "items": "string", "approxCalories": number }, ... ], "totalCalories": number },
    ... one entry for each of Mon,Tue,Wed,Thu,Fri,Sat,Sun
  ]
}`;
}

function extractJson(raw: string): any {
  // Strip markdown code fences if the model added them despite instructions.
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object found in AI response");
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function callGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

async function callOpenAi(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });
  if (!res.ok) throw new Error(`OpenAI API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

async function callAnthropic(prompt: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.content?.[0]?.text ?? "";
}

/**
 * Rule-based fallback used when AI_PROVIDER=none or an API call fails.
 * Guarantees the app always returns a usable report, even with zero setup.
 */
function ruleBasedResult(input: HealthInput, metrics: MetricsSummary): AiResult {
  const { bmiCategory, targetCalories } = metrics;

  const adviceByCategory: Record<string, string> = {
    Underweight: `Your BMI suggests you're underweight. Focus on nutrient-dense, calorie-rich foods (nuts, dairy, whole grains, lean protein) spread across regular meals, and consider strength training to build muscle mass. A target of about ${targetCalories} kcal/day works toward gradual, healthy weight gain.`,
    Normal: `Your BMI is within the healthy range — nice work. Aim to maintain it with a balanced diet of vegetables, whole grains, lean protein, and healthy fats, around ${targetCalories} kcal/day, plus regular activity suited to your ${input.activityLevel.replace("_", " ")} lifestyle.`,
    Overweight: `Your BMI suggests you're in the overweight range. A moderate, sustainable calorie target of about ${targetCalories} kcal/day, paired with more whole foods, fiber, and regular movement, can help bring this down gradually and safely.`,
    Obese: `Your BMI suggests you're in the obese range, which can raise health risks over time. A gentle calorie target of about ${targetCalories} kcal/day combined with regular movement is a reasonable starting point. Please consider checking in with a doctor or dietitian for a plan tailored to you.`,
  };

  const mealTemplates: Record<string, { type: string; items: string }[]> = {
    base: [
      { type: "Breakfast", items: "Oats with fruit and a boiled egg" },
      { type: "Lunch", items: "Grilled chicken or lentils, brown rice, mixed vegetables" },
      { type: "Snack", items: "Greek yogurt or a handful of nuts" },
      { type: "Dinner", items: "Fish or tofu, steamed vegetables, whole-grain roti or quinoa" },
    ],
  };

  const perMeal = Math.round(targetCalories / 4);
  const dietPlan: DayPlan[] = DAYS.map((day) => {
    const meals = mealTemplates.base.map((m) => ({
      ...m,
      approxCalories: perMeal,
    }));
    return {
      day,
      meals,
      totalCalories: perMeal * meals.length,
    };
  });

  return {
    advice: `${adviceByCategory[bmiCategory]} This is general wellness information, not medical advice — for any health condition, please consult a qualified professional.`,
    dietPlan,
  };
}

export async function generateHealthAdvice(
  input: HealthInput,
  metrics: MetricsSummary
): Promise<AiResult> {
  const provider = (process.env.AI_PROVIDER || "none").toLowerCase();

  if (provider === "none") {
    return ruleBasedResult(input, metrics);
  }

  const prompt = buildPrompt(input, metrics);

  try {
    let raw: string;
    if (provider === "gemini") raw = await callGemini(prompt);
    else if (provider === "openai") raw = await callOpenAi(prompt);
    else if (provider === "anthropic") raw = await callAnthropic(prompt);
    else throw new Error(`Unknown AI_PROVIDER: ${provider}`);

    const parsed = extractJson(raw);
    if (!parsed.advice || !Array.isArray(parsed.dietPlan)) {
      throw new Error("AI response missing expected fields");
    }
    return { advice: parsed.advice, dietPlan: parsed.dietPlan };
  } catch (err) {
    console.error("AI provider call failed, falling back to rule-based report:", err);
    return ruleBasedResult(input, metrics);
  }
}
