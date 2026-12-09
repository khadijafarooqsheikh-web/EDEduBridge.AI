# EduBridge AI

EduBridge AI is a full-stack inclusive learning workspace designed to bridge knowledge gaps across reading levels, languages, and study formats. Learners and educators can turn any complex topic or raw study excerpt into a scaffolded study bridge, practice with an interactive tutor, test comprehension with diagnostic quizzes, and save study guides locally.

## Features

- **Concept Bridge (Adaptive Explainer)**: Converts any topic or pasted text into prerequisite refreshers, progressive step-by-step explanations, a real-world analogy, key vocabulary, and an active-recall check tailored to grade level (`Elementary` through `University & Adult`), language, and learning focus.
- **Guided Tutor**: Multi-turn interactive tutor supporting **Socratic Hints**, **Worked Examples**, and **Direct Explanations** grounded in the active study bridge.
- **Practice Quiz**: Generates multiple-choice diagnostic questions with instant grading, conceptual tags, and misconception explanations.
- **Saved Study Guides & Markdown Export**: Persists generated study bridges in browser `localStorage` and supports one-click Markdown (`.md`) download for offline review or classroom sharing.
- **Server-Side API Key Security**: All requests to the Gemini API run exclusively inside Express backend routes (`/api/bridge`, `/api/quiz`, `/api/tutor`). The `GEMINI_API_KEY` is never bundled into frontend code or exposed to the browser.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express 4, `@google/genai` SDK (`gemini-4-hydrogen`)
- **Build & Tooling**: Vite 8, `tsx`, `dotenv`

## Security & API Key Handling

- The Gemini API client is initialized strictly on the server in `server.ts` using `process.env.GEMINI_API_KEY`.
- Frontend components in `src/` only communicate with local `/api/*` endpoints and never import `@google/genai` or access environment secrets.
- `.gitignore` excludes `.env`, `.env.*`, `*.key`, `*.pem`, and secret credential files while preserving `.env.example` as a safe template.

## Getting Started

### Prerequisites

- Node.js 20+ (Node 22 recommended)
- npm (or bun)
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd edubridge-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and add your real Gemini API key:

```bash
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY="your-actual-gemini-api-key"
APP_URL="http://localhost:3000"
PORT="3000"
```

> **Important:** Never commit `.env` or paste your real API key into source files.

### 4. Run in development

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 5. Build and run in production

```bash
npm run build
NODE_ENV=production npm start
```

## Available Scripts

- `npm run dev` — Starts the Express + Vite development server on port `3000`.
- `npm run build` — Bundles the React frontend into `dist/`.
- `npm start` — Runs the production Express server (`node server.ts`) serving `dist/` and `/api/*`.
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`).

## Project Structure

```text
├── .env.example        # Safe placeholder environment variables
├── .gitignore          # Excludes .env, secrets, node_modules, and dist
├── index.html          # HTML shell and typography metadata
├── metadata.json       # Application metadata
├── package.json        # Dependencies and scripts
├── README.md           # Project documentation
├── server.ts           # Express server & secure Gemini API proxy routes
├── tsconfig.json       # TypeScript configuration
├── vite.config.ts      # Vite build configuration
└── src/
    ├── App.tsx         # Main EduBridge AI workspace
    ├── index.css       # Tailwind CSS v4 styles
url:https://edubridge-ai-8863.ai.studio
    ├── main.tsx        # React entry point
    ├── types.ts        # Shared TypeScript interfaces
    └── components/     # Modular UI views (Bridge, Tutor, Quiz, Saved Guides)
```
