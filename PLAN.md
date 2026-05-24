# Run Plan — Face Detection App

This document explains how the app works, how to run it step by step, and how to recover from common issues.

## Architecture overview

```
┌─────────────────────────────────────────────────────────────┐
│  Browser — http://localhost:3000                            │
│  ┌─────────────┐  ┌──────────────────┐  ┌────────────────┐  │
│  │ Sign In /   │  │ Image URL form   │  │ Face overlay   │  │
│  │ Register    │  │ + Detect button  │  │ (bounding box) │  │
│  └──────┬──────┘  └────────┬─────────┘  └───────▲────────┘  │
│         │                  │                     │          │
│         │ fetch            │ face-api.js         │          │
│         ▼                  │ (in browser)        │          │
└─────────┼──────────────────┼─────────────────────┼──────────┘
          │                  │                     │
          │ POST /signin     │ models from CDN     │
          │ POST /register   │ no server call      │
          │ PUT  /image      │                     │
          ▼                  │                     │
┌─────────────────────────────────────────────────────────────┐
│  Local API — http://localhost:3001                          │
│  Express + in-memory user store                             │
│  • Register / sign in (bcrypt passwords)                    │
│  • Increment entry count after successful detection         │
└─────────────────────────────────────────────────────────────┘
```

**Important:** Face detection does **not** go through the API. The browser loads ML models from a CDN and analyzes the image locally. The API only handles users and scan counts.

---

## Step-by-step run plan

### Phase 1 — One-time setup

| Step | Action | Expected result |
|------|--------|-----------------|
| 1 | Clone or open the project folder | You see `package.json`, `src/`, `server/` |
| 2 | Run `npm install` | Dependencies install without errors |
| 3 | (Optional) Copy `.env.example` to `.env` | Only needed if changing the API URL |

### Phase 2 — Start the app

**Option A — Single command (recommended)**

| Step | Action | Expected result |
|------|--------|-----------------|
| 1 | Run `npm run stop` | Clears any stuck processes on ports 3000/3001 |
| 2 | Run `npm run dev:all` | Terminal shows both servers starting |
| 3 | Wait for `Compiled with warnings` or `Compiled successfully` | Webpack finished (warnings from face-api are OK) |
| 4 | Open **http://localhost:3000** | Sign In page appears |

**Option B — Two terminals**

| Step | Terminal 1 | Terminal 2 |
|------|------------|------------|
| 1 | `npm run stop` | — |
| 2 | `npm run server` | — |
| 3 | Wait for `API running on http://localhost:3001` | — |
| 4 | — | `npm start` |
| 5 | — | Wait for `Compiled successfully` |
| 6 | Open **http://localhost:3000** | |

Keep both terminals running while using the app.

### Phase 3 — Use the app

| Step | Action | Expected result |
|------|--------|-----------------|
| 1 | Click **Register** | Register form appears |
| 2 | Enter name, email, password → Register | Success alert, main app loads |
| 3 | Paste a direct image URL in the input | URL appears in the field |
| 4 | Click **Detect** | Image displays with a red bounding box on the face |
| 5 | Check **Rank** | Entry count increases by 1 |

**Note:** User accounts are stored in memory. Restarting the API server clears all registered users.

### Phase 4 — Test face detection

Use URLs that point directly to image files and allow cross-origin loading:

```
https://randomuser.me/api/portraits/men/32.jpg
https://randomuser.me/api/portraits/women/44.jpg
https://samples.clarifai.com/metro-north.jpg
```

Avoid Instagram, Facebook, Google Images links, or any URL that opens a webpage instead of a raw image.

---

## Port reference

| Port | Service | URL |
|------|---------|-----|
| 3000 | React dev server (frontend) | http://localhost:3000 |
| 3001 | Express API (auth + entries) | http://localhost:3001 |

Verify the API: open http://localhost:3001 — you should see a JSON status message.

---

## Troubleshooting plan

### Problem: `EADDRINUSE` or "Something is already running on port 3000"

**Cause:** A previous dev session is still using the port.

**Fix:**

```bash
npm run stop
npm run dev:all
```

### Problem: Register/sign-in says "Unable to reach the server"

**Cause:** React app is running but the API on port 3001 is not.

**Fix:** Start the API (`npm run server`) or use `npm run dev:all`.

### Problem: `npm run dev:all` fails immediately

**Fix:**

1. Run `npm run stop`
2. Ensure `npm install` completed successfully
3. Try two-terminal setup (Option B) to isolate which service fails

### Problem: "Unable to load image"

**Cause:** The image host blocks cross-origin browser requests (CORS).

**Fix:** Use a different direct image URL (see sample URLs above). Right-click an image online and choose **Copy image address**, not **Copy link**.

### Problem: "No face detected in this image"

**Cause:** Image loaded but no face was found (angle, size, or no person).

**Fix:** Use a clear, front-facing portrait with one visible face.

### Problem: First Detect click takes 10–30 seconds

**Cause:** face-api models are downloading from the CDN for the first time.

**Fix:** Wait once; subsequent detections are faster.

### Problem: Webpack warnings about `@vladmandic/face-api`

**Cause:** Known webpack warning from the face-api bundle.

**Fix:** Safe to ignore — the app still runs.

---

## Production build plan

For a static production preview (no hot reload, no local API unless deployed separately):

```bash
npm run build
npm run serve
```

This serves the built app (default `serve` port is 5000). Auth and entry counting require the Express API to be running and reachable via `REACT_APP_API_URL`.

---

## Script reference

| Script | What it runs |
|--------|--------------|
| `dev:all` | `scripts/dev.js` → frees ports, starts API + React |
| `stop` | `scripts/free-port.js` → kills listeners on 3000/3001 |
| `server` | `server/server.js` → Express API |
| `start` / `dev` | `react-scripts start` on port 3000 |
| `build` | Optimized production bundle in `/build` |
| `serve` | Static server for `/build` |

---

## Checklist — "Is everything working?"

- [ ] `npm install` completed
- [ ] `npm run dev:all` shows API on 3001 and webpack compiled
- [ ] http://localhost:3000 shows Sign In page
- [ ] http://localhost:3001 returns JSON `{ "status": "ok", ... }`
- [ ] Register creates an account and opens the main view
- [ ] Detect draws a box on a sample portrait URL
- [ ] Entry count increases after detection

When all items are checked, the app is running correctly.
