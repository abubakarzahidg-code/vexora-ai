# VEXORA AI — Intelligent Workspace

A responsive AI workspace with a Node.js backend and protected server-side API key.

## Features
- Overview dashboard and responsive cyber-inspired design
- AI Chat with short conversation context
- Question Solver with step-by-step explanations
- AI Writer: draft, rewrite, summarize, simplify and outline
- Code Assistant: explain, debug and beginner-friendly examples
- Translator
- Creative Studio that prepares detailed image-generation prompts
- Settings page and live server connection status
- Animated VEXORA logo displayed throughout the workspace
- Voice input and spoken AI responses
- File attachments for text, document, image and supported file types

## Run on Windows / VS Code
1. Extract the ZIP and open the `VEXORA_AI` folder in VS Code.
2. Open Terminal → New Terminal.
3. Run `npm install`.
4. Copy `.env.example` and rename the copy to `.env`.
5. Put your Google AI Studio key after `GEMINI_API_KEY=` in `.env`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

Do not open `index.html` directly or use Live Server; this project requires its Node.js backend.

## Deploy on Render
1. Push this project to a GitHub repository (keep `.env` private; it is ignored by Git).
2. In Render, choose **New → Blueprint**, connect the repository and deploy `render.yaml`.
3. Add `GEMINI_API_KEY` in the Render service's Environment settings. Never commit the key.
4. Render builds with `npm ci`, starts with `npm start`, and checks `/api/status`.
5. In the Render service settings, add the custom domain `www.nexoraai.com` and follow its displayed DNS instructions at your domain registrar. Render will issue HTTPS after DNS verification.

## Important
- You need a Google AI Studio Gemini API key for live AI responses. API usage and limits are controlled in Google AI Studio.
- Keep `.env` private. Never put an API key in browser JavaScript, public GitHub repositories or screenshots.
- The server includes basic rate limiting and request-size limits. Before public deployment, add authentication, per-user quotas, abuse monitoring, HTTPS and managed secrets.
- This is a personal project starter, not a production-hardened commercial service.
- Creative Studio prepares prompts only; image rendering is not connected in this version.
- Accounts, cloud-saved chat history and payments are not included yet.
