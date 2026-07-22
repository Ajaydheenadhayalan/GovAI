# GovAI — Government Scheme Assistant

An AI agent that helps Indian citizens discover the government schemes they're
actually eligible for — based on their real profile, not generic search
results. Built for **Idea2Impact 2026** (Theme 1: Sustainability & Social
Impact).

## Overview

Most Indians who qualify for welfare schemes never find out they exist.
GovAI collects a citizen's profile (income, occupation, state, category,
farmer/student/business status, etc.) and asks Google Gemini — acting as a
"Government Welfare Scheme Expert" — to return only genuine, relevant
schemes with eligibility, benefits, required documents, and how to apply.
The AI is instructed to explicitly flag uncertainty instead of inventing
scheme details.

## Features

- Modern, responsive landing page with dark mode
- Multi-field profile form (name, age, gender, state, district, occupation,
  income, education, category, disability, farmer/student/business flags)
- AI recommendation engine (Google Gemini) returning up to 5 structured
  scheme matches
- Clean scheme cards: eligibility, why it matches, benefits, documents,
  application steps, official portal link
- Loading and error states, mobile-first layout

## Tech Stack

- **Framework:** Next.js 14 (App Router) — React + API routes in one app
- **Styling:** Tailwind CSS
- **Icons:** lucide-react
- **AI:** Google Gemini API (`gemini-2.0-flash`)
- **Deployment:** Vercel (single deploy, frontend + backend together)

## Why one Next.js app instead of separate React + FastAPI?

For a fast, reliable ship, this project uses Next.js API routes as the
backend instead of a separate FastAPI service. That means **one deployment,
one URL, one environment variable** — fewer moving parts, fewer things that
can fail before a deadline. If you specifically need a Python/FastAPI
backend (e.g. for a rubric requirement), the same prompt and JSON contract
in `app/api/recommend/route.js` can be ported to a FastAPI endpoint calling
the Gemini Python SDK — the logic doesn't change, only the runtime.

## Installation

```bash
git clone <your-repo-url>
cd govai-app
npm install
cp .env.example .env.local
# add your Gemini API key to .env.local
npm run dev
```

Visit `http://localhost:3000`.

## Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Free API key from [Google AI Studio](https://aistudio.google.com/apikey) |

## Deployment (Vercel)

1. Push this repo to GitHub (must be public for the hackathon).
2. Go to [vercel.com](https://vercel.com) → **New Project** → import the repo.
3. Under **Environment Variables**, add `GEMINI_API_KEY`.
4. Click **Deploy**. Vercel builds and gives you a live URL in ~1-2 minutes.
5. Test the live URL end-to-end before submitting.

## API

### `POST /api/recommend`

**Input** — user profile JSON:
```json
{
  "name": "Ajay Kumar",
  "age": "24",
  "gender": "Male",
  "state": "Tamil Nadu",
  "district": "Madurai",
  "occupation": "Daily wage worker",
  "income": "120000",
  "education": "12th Pass",
  "category": "General",
  "disability": "No",
  "farmer": "No",
  "student": "No",
  "businessOwner": "No"
}
```

**Output:**
```json
{
  "schemes": [
    {
      "name": "",
      "eligibility": "",
      "why_recommended": "",
      "benefits": "",
      "documents": ["", ""],
      "application_process": "",
      "official_portal": ""
    }
  ]
}
```

## Screenshots

_Add screenshots here before submission:_

- `screenshots/home.png` — Landing page
- `screenshots/form.png` — Profile form
- `screenshots/results.png` — Recommended scheme cards
- `screenshots/dark-mode.png` — Dark mode view

## Roadmap / Bonus ideas (if time allows)

- PDF export of recommendations
- Multi-language output (Tamil, Hindi, etc.)
- Voice input for the form
- Follow-up chat about a specific scheme
- Local search history (localStorage)

## License

Built for Idea2Impact 2026. Educational/hackathon use.
