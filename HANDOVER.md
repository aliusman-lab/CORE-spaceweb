# CORE — Project Handover Guide

## Roman Urdu Summary
CORE full-stack space learning website tayyar hai. Is mein Solar System explorer, 2D Orbit Simulator, NASA Asteroids aur Cosmic Discoveries, ORBIT AI (Gemini streaming chat), aur Mission Control (MongoDB auth ke sath) shamil hain. Local fonts (`space-age.ttf` aur `Conthrax-SemiBold.otf`) pehle hi `client/public/fonts/` mein laga diye gaye hain. Ab aapko sirf free API keys (`MONGODB_URI`, `NASA_API_KEY`, `GEMINI_API_KEY`) `server/.env` mein dalni hain aur run karna hai.

---

## 1. Keys and Accounts You Must Create (All Free)

Create a file named `server/.env` by copying `server/.env.example`, then fill in these variables:

| Service | Why Needed | Direct Link | Exact Steps | File & Variable |
|---|---|---|---|---|
| **NASA Open APIs** | Live Asteroid (NeoWs) & Picture of the Day (APOD) data | https://api.nasa.gov/ | 1. Fill name & email.<br>2. Copy the API key from the confirmation page or email. | `server/.env`<br>`NASA_API_KEY=...` |
| **MongoDB Atlas (Free M0)** | User accounts, saved missions, and favourite discoveries | https://www.mongodb.com/atlas | 1. Create a free M0 cluster.<br>2. Create a database user (username + password).<br>3. Under Network Access, allow `0.0.0.0/0` (for Render) or your IP.<br>4. Click **Connect -> Drivers** and copy the URI. | `server/.env`<br>`MONGODB_URI=mongodb+srv://...` |
| **Google AI Studio (Gemini)** | Powers ORBIT AI chat, mission outlines, and mission reports | https://aistudio.google.com/ | 1. Sign in with Google.<br>2. Click **Get API key -> Create API key**. | `server/.env`<br>`GEMINI_API_KEY=...` |
| **JWT Secret** | Signs httpOnly login cookies securely | Local terminal | Run:<br>`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` | `server/.env`<br>`JWT_SECRET=...` |

> **Free-tier limits (verify on each provider's docs before launch):**
> - **NASA `DEMO_KEY`**: ~30 requests/hour, ~50/day per IP. A free personal NASA key raises this to ~1,000 requests/hour.
> - **MongoDB Atlas M0**: 512 MB storage, shared RAM, free forever.
> - **Google Gemini Free Tier**: Rate-limited per minute and per day depending on the flash model; check Google AI Studio's rate-limit page for current numbers.

---

## 2. Which AI Model Is Used Where

- **Model**: `gemini-2.5-flash` (configured via `GEMINI_MODEL` in `server/.env`, defaulting to `gemini-2.5-flash` in `server/src/config/env.js`).
- **SDK**: `@google/genai` (server-side only, inside `server/src/services/gemini.js`).
- **Routes & Pages**:
  - `POST /api/ai/chat` (streaming SSE) -> `/orbit-ai` (`client/src/pages/OrbitAi.jsx`)
  - `POST /api/ai/mission-outline` -> `/missions` (`client/src/pages/Missions.jsx`)
  - `POST /api/ai/mission-report/:id` -> `/missions` (`client/src/pages/Missions.jsx`)
- **How to change the model**: Update `GEMINI_MODEL` in `server/.env` (for example, to another current free Flash model from Google AI Studio) and restart the server.

---

## 3. Which External APIs Are Used Where

| External API | Server File | Frontend Page(s) | In-Memory Cache TTL |
|---|---|---|---|
| NASA NeoWs (`/neo/rest/v1/feed`, `/neo/:id`) | `server/src/services/nasa.js` | Home (`/`), Asteroids (`/asteroids`) | 30 minutes (serves stale if NASA fails) |
| NASA APOD (`/planetary/apod`) | `server/src/services/nasa.js` | Home (`/`), Discoveries (`/discoveries`) | 6 hours (serves stale if NASA fails) |
| NASA Image & Video Library (`images-api.nasa.gov`) | `server/src/services/nasa.js` | Planet Detail (`/solar-system/:slug`) | 24 hours (no key required) |
| Google Gemini (`@google/genai`) | `server/src/services/gemini.js` | ORBIT AI (`/orbit-ai`), Mission Control (`/missions`) | Not cached (real-time) |

---

## 4. Fonts and Images

- **Local Fonts** (already extracted and placed in `client/public/fonts/`):
  - `client/public/fonts/space-age.ttf` — used only for the `CORE` `<Logo />` wordmark.
  - `client/public/fonts/Conthrax-SemiBold.otf` — used for headings (`font-display`).
- **Self-hosted Google Fonts** (installed via npm `@fontsource`):
  - `@fontsource/space-grotesk` — UI, labels, buttons, tabular numbers.
  - `@fontsource/montserrat` — body paragraphs.
- **Images**: Planetary and lunar photos currently load from NASA's public image CDN (`images-assets.nasa.gov`) with live NASA Image Library enrichment. To swap any hero or planet photo for your own, place files in `client/public/images/` and update `fallbackImage` in `client/src/data/solarSystemData.js` or `client/src/pages/Home.jsx`.

---

## 5. Run Locally

Open two terminals:

**Terminal 1 — Server:**
```powershell
cd server
Copy-Item .env.example .env
# Edit .env with your keys (optional for basic testing)
npm run dev
```

**Terminal 2 — Client:**
```powershell
cd client
Copy-Item .env.example .env
npm run dev
```
Open `http://localhost:5173`.

---

## 6. Deploy for Free

### Full-stack on Vercel (same-origin)
The repository root contains `vercel.json` and `api/index.js` for deploying both the Vite client and Express API in one Vercel project.

1. Import the repository into Vercel with **Root Directory** set to the repository root and **Framework Preset** set to **Other**.
2. Leave the install, build, and output settings empty; `vercel.json` supplies them.
3. Add these server environment variables for Production (and Preview if needed): `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `NASA_API_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and `CLIENT_ORIGIN` set to the deployed site origin.
4. Do not set `VITE_API_URL` for this deployment; the client calls `/api` on the same origin.
5. Configure MongoDB Atlas network access for the serverless deployment, using fixed egress IPs where available and a least-privilege database user.

### Backend on Render (Free Web Service)
1. Push your repo to GitHub.
2. In Render, create **New -> Web Service**, select your repo, and set **Root Directory** to `server`.
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. Add Environment Variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `CLIENT_ORIGIN=https://your-client-domain.pages.dev` (or `.vercel.app`)
   - `MONGODB_URI=...`
   - `JWT_SECRET=...`
   - `NASA_API_KEY=...`
   - `GEMINI_API_KEY=...`
   - `GEMINI_MODEL=gemini-2.5-flash`

### Frontend on Cloudflare Pages or Vercel
1. Create a new project from the same GitHub repo and set **Root Directory** to `client`.
2. **Build Command**: `npm run build`
3. **Output Directory**: `dist`
4. Add Environment Variable:
   - `VITE_API_URL=https://your-render-service.onrender.com`
5. For SPA routing, ensure all routes rewrite to `/index.html` (Vercel handles React Router via `vercel.json` if needed; Cloudflare Pages falls back to `index.html` automatically when no `_redirects` overrides it, or add `/* /index.html 200` in `client/public/_redirects`).

---

## 7. Project Map

- `client/src/index.css` — Color tokens, `@font-face` declarations, typography classes, print & reduced-motion rules.
- `client/src/lib/api.js` — Fetch client with cookie credentials and Render cold-start retry logic.
- `client/src/store/useAuthStore.js` — Zustand auth session and server-waking banner state.
- `client/src/components/Layout.jsx` — Lenis smooth scroll synced with GSAP ticker, Navbar, Footer, Swiss grid.
- `client/src/data/solarSystemData.js` — Curated astronomy facts for Sun, 8 planets, Moon, and Pluto.
- `client/src/pages/*` — All 12 routes (`Home`, `SolarSystem`, `PlanetDetail`, `Asteroids`, `OrbitAi`, `Missions`, `Simulator`, `Discoveries`, `Learn`, `About`, `SignIn`, `SignUp`, `Dashboard`, `NotFound`).
- `server/src/index.js` — Express server entry point with Helmet, CORS, rate limiters, and routes.
- `server/src/services/nasa.js` — Cached NASA NeoWs, APOD, and Image Library client with stale fallback.
- `server/src/services/gemini.js` — Server-side ORBIT AI streaming chat, outline, and report generator.
- `server/src/models/*` — Mongoose schemas for `User`, `Mission`, and `Favorite`.

---

## 8. Known Limitations

- **Render Free Tier Sleep**: Render spins down free web services after ~15 minutes of inactivity. The first request after sleep can take 30–50 seconds; the client displays a "Waking up the server" notice and retries automatically.
- **API Rate Limits**: NASA `DEMO_KEY` and Gemini free tier have strict per-minute/per-day quotas.
- **Simplified 2D Physics**: The Orbit Simulator uses a 2D two-body Newtonian model without atmospheric drag, radiation pressure, or multi-body perturbations.
- **Educational Scope**: AI replies can be inaccurate and must never be used for real spacecraft operations.

---

## Next Steps Checklist

1. Create `server/.env` from `server/.env.example`.
2. Register for a free NASA API key at https://api.nasa.gov/ and paste it into `NASA_API_KEY`.
3. Create a free MongoDB Atlas M0 cluster and paste the connection string into `MONGODB_URI`.
4. Generate a random `JWT_SECRET` using Node and paste it into `server/.env`.
5. Create a free Gemini API key in Google AI Studio and paste it into `GEMINI_API_KEY`.
6. Run `npm run dev` in `server/` and `client/` to test locally.
7. Sign up for an account at `/sign-up`, create a test mission, and generate an AI report.
8. Push the repository to GitHub.
9. Deploy `server/` to Render and `client/` to Cloudflare Pages or Vercel.
10. Update `CLIENT_ORIGIN` on Render with your live frontend URL.
