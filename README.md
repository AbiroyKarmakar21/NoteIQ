# NoteIQ

Turn your study notes into a quiz and find out what you really know.

**Live site:** https://your-link.vercel.app

## Features
- Quizzes from pasted text, PDFs or photos of notes
- Multiple-choice and True/False questions, with difficulty levels
- Optional timer
- Green and red review with explanations, and retry of mistakes
- Login, password reset and profile
- Dashboard with progress graph, weak topics and saved quizzes

## Tech stack
Next.js, React, CSS, Google Gemini API, Supabase, Vercel

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and add your Gemini key and model
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Create the `results` and `quizzes` tables in Supabase, with access rules
5. `npm run dev`

## Note
Built with the help of an AI assistant. AI-generated questions can contain mistakes.