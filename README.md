# Healthy Eats (v4)

## Project Overview
A lightweight React + Vite single‑page application that showcases a health‑focused landing page with a hero image, logo animations, and a placeholder for a sample plan. The app uses:
- React 19
- Vite 8
- TypeScript 6
- Supabase client for potential backend services
- Groq SDK for AI‑driven content (currently unused)

## Repository
https://github.com/HealthyEats-India/healthyeatsv4.git

## Getting Started
```bash
# Clone the repo (if not already)
# git clone <repo-url>
# cd healthyeatsv4

# Install dependencies
npm install

# Run development server
npm run dev
# Open http://localhost:5175 (or whichever port Vite reports)

# Build for production
npm run build
```

## Project Structure
- `src/App.tsx` – Main component with hero section and placeholder plan.
- `src/index.css` – Global CSS variables, button styling, theme support.
- `src/App.css` – Component‑specific styles (counter button, hero layout).
- `hand_over_checklist.md` – Detailed hand‑over checklist for the client.
- `package.json` – Dependencies and scripts.

## Deployment
The production build output is in `dist/`. Deploy the contents to any static‑hosting service (Vercel, Netlify, Firebase Hosting, etc.).

## License & Credits
© 2026 Healthy Eats – India. All rights reserved.
