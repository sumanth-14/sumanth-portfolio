# Sai Sumanth Reddy Kachi - Portfolio

A neo-brutalist portfolio site showcasing my work as an AI Software Engineer — RAG pipelines, multi-agent orchestration, and production LLM systems — plus a personal AI chat agent visitors can ask questions to directly.

## Features

- 🧱 Neo-brutalist design — thick borders, flat shadows, light/dark theme
- 🤖 AI chat widget (Gemini-backed) that answers visitor questions from a hand-written knowledge base and can relay contact messages
- ✨ Scroll-reveal animations via `IntersectionObserver`
- 📱 Fully responsive across all devices
- 🔗 Direct contact links and social integration

## Sections

- **Hero** - Introduction and resume download
- **Experience** - Detailed work history with achievements
- **Projects** - Featured projects with metrics and live/GitHub links
- **About** - Professional background, with a timeline including education
- **Skills** - Tech stack including frameworks, databases, cloud, and AI/ML
- **Contact** - Multiple ways to get in touch
- **Chat widget** - Floating assistant that answers questions about my background and projects

## Tech Stack

- HTML5, CSS3 (custom properties, light/dark theme)
- Vanilla JavaScript (no framework, no build step)
- Google Fonts (Plus Jakarta Sans, JetBrains Mono)
- `api/chat.js` — Vercel serverless function calling the Gemini API (streaming, with a function-calling tool for contact messages)

## Local Development

To run locally (serves the static site **and** the `/api/chat` function):

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser. This uses `dev-server.js`, a small dependency-free Node server — not `npx http-server` or `vercel dev` (the latter can hit a Windows symlink/EPERM issue in some environments).

For the chat widget to respond, create a `.env.local` with:

```
GEMINI_API_KEY=your_key_here
```

## Deployment

This portfolio is hosted on Vercel and deployed automatically from the GitHub repository. The live chat widget requires `GEMINI_API_KEY` (and optionally `RESEND_API_KEY` / `CONTACT_EMAIL` for relaying contact messages) set as Vercel environment variables.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/sumanth-14/sumanth-portfolio)

## Author

**Sai Sumanth Reddy Kachi**
- Email: saisumanthreddy216@gmail.com
- LinkedIn: [linkedin.com/in/sumanth14](https://linkedin.com/in/sumanth14)
- GitHub: [github.com/sumanth-14](https://github.com/sumanth-14)

## License

MIT License - feel free to use this as a template for your own portfolio!
