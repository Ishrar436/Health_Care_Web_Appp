# Vitals — AI Health & Diet Advisor

A full-stack app where a user enters age, gender, height, weight, activity level, and goal,
and gets back:
- BMI (calculated locally, no API needed)
- BMR & TDEE (Mifflin-St Jeor formula)
- An AI-generated health assessment + 7-day diet plan (or a rule-based one if no AI key is set)

Stack: **Node.js + Express + TypeScript** (backend), **React + TypeScript + Vite** (frontend).

## Project structure

```
health-app/
  backend/     Express API — BMI/BMR math + AI provider adapter
  frontend/    React UI — form, BMI gauge, report, diet chart
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- Leave `AI_PROVIDER=none` to run with **zero API keys** — you'll get a solid rule-based
  report and diet plan immediately. Good for testing the whole app end-to-end first.
- To use real AI-generated advice, set `AI_PROVIDER` to `gemini`, `openai`, or `anthropic`,
  and fill in the matching API key below it in the same file.
  - Gemini has a free tier: https://aistudio.google.com/app/apikey
  - OpenAI: https://platform.openai.com/api-keys
  - Anthropic: https://console.anthropic.com/settings/keys

Run it:

```bash
npm run dev
```

Backend runs on `http://localhost:4000`.

## 2. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api` requests to the backend
(see `vite.config.ts`), so no CORS setup is needed in dev.

Open `http://localhost:5173` in your browser.

## How it works

1. User fills out the form (age, gender, height, weight, activity level, goal, optional
   dietary notes) in `HealthForm.tsx`.
2. Frontend POSTs to `backend`'s `/api/analyze`.
3. Backend (`src/routes/health.ts`) validates input, then:
   - Computes BMI, BMR, TDEE, and a target calorie number locally (`services/bmi.ts`) —
     no API call needed for this part.
   - Calls `services/aiProvider.ts`, which sends those numbers to whichever AI provider
     you configured, asking for a short health assessment and a 7-day diet plan as JSON.
   - If no provider is configured, or the AI call fails for any reason (bad key, rate
     limit, network issue), it automatically falls back to a rule-based report — the app
     never breaks because of the AI call.
4. Frontend renders the BMI on an analog gauge, BMR/TDEE/target as stat cards, the
   assessment as text, and the diet plan as a calorie bar chart + day-by-day meal list.

## Swapping AI providers later

Everything AI-specific lives in `backend/src/services/aiProvider.ts`. Each provider is a
small `callX(prompt)` function that returns raw text; adding a new provider means adding
one more function and one more branch in `generateHealthAdvice`. You never need to touch
the frontend or the BMI math to change providers.

## Next steps you might want

- Add auth + a database (e.g. Postgres/Prisma) to save each user's report history over time.
- Add unit conversion (ft/in, lb) as an alternate input mode.
- Rate-limit `/api/analyze` before deploying publicly, since AI calls cost money per request.
- Deploy backend (Render/Railway/Fly.io) and frontend (Vercel/Netlify), pointing the
  frontend's API calls at the deployed backend URL instead of the Vite dev proxy.
