# Super Eazy AI Chat

A lightweight Next.js starter that mimics a ChatGPT-style workflow using OpenRouter for completions, JWT auth, folders, and a canvas editor.

## Features
- Next.js + Tailwind UI with dark mode toggle.
- Basic JWT authentication with in-memory persistence for demo use.
- Chat creation, history, folder organization, and message retrieval.
- Prompt templates, custom system instructions, and optional per-user API key override.
- File upload endpoint that inlines file text as context for model calls.
- Canvas editor to refine assistant outputs or draft prompts.

## Getting Started
1. Install dependencies: `npm install`.
2. Copy `.env.example` to `.env.local` and fill in `OPENROUTER_API_KEY` and `JWT_SECRET`.
3. Run the dev server: `npm run dev` and open `http://localhost:3000`.

> Note: Data is stored in-memory for clarity; swap `lib/store.ts` with a database for persistence.
