# Face Detection App

A React face-detection app inspired by the Zero to Mastery Smart Brain project. Register or sign in, paste an image URL, and the app draws a bounding box around the detected face.

Face detection runs **in the browser** using [@vladmandic/face-api](https://github.com/vladmandic/face-api) — no external AI API key required. A small local Express server handles authentication and scan counting.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (Node 22 works with the included OpenSSL legacy provider flag)
- npm

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Start the API and React app together
npm run dev:all
```

Open **http://localhost:3000** in your browser.

For a detailed run plan, troubleshooting, and architecture, see [PLAN.md](./PLAN.md).

## What you'll see

1. **Sign In** page on first visit
2. **Register** or sign in with any email and password
3. After login: paste an image URL and click **Detect**
4. A box appears around the first detected face; your scan count increases

### Sample image URLs

Use direct links to `.jpg` or `.png` files (not social media page URLs):

```
https://randomuser.me/api/portraits/men/32.jpg
https://randomuser.me/api/portraits/women/44.jpg
https://samples.clarifai.com/metro-north.jpg
```

## Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev:all` | Start API (`:3001`) and React app (`:3000`) — **recommended** |
| `npm start` | React dev server only (port 3000) |
| `npm run server` | Express API only (port 3001) |
| `npm run stop` | Free ports 3000 and 3001 if a previous session is stuck |
| `npm run build` | Production build |
| `npm run serve` | Serve production build locally |

## Two-terminal setup

If you prefer separate terminals:

```bash
npm run stop
```

**Terminal 1**

```bash
npm run server
```

**Terminal 2**

```bash
npm start
```

## Project structure

```
face-detection/
├── public/              # Static assets
├── server/server.js     # Local API (auth + entry count)
├── scripts/
│   ├── dev.js           # Starts both servers
│   └── free-port.js     # Clears stuck ports on Windows/macOS/Linux
├── src/
│   ├── App.js           # Main app and routing
│   ├── config.js        # API URL config
│   ├── utils/faceDetection.js  # Browser face detection
│   └── components/      # UI components
├── PLAN.md              # Detailed run plan and troubleshooting
└── Procfile             # Heroku production server config
```

## Environment variables

Optional. Copy `.env.example` to `.env` if you need to override the API URL:

```
REACT_APP_API_URL=http://localhost:3001
```

No API keys are required for face detection.

## Production / Heroku

```bash
npm run build
npm run serve
```

On Heroku, `heroku-postbuild` runs the build and the `Procfile` serves static files. Deploy the API separately if you need auth in production.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Port already in use | Run `npm run stop`, then start again |
| "Unable to reach the server" on login | Start the API with `npm run server` or use `npm run dev:all` |
| "Unable to load image" | Use a direct image URL from a CORS-friendly host |
| "No face detected" | Try a clearer front-facing portrait |
| First Detect is slow | Face-api models download once (~1–2 MB) |

See [PLAN.md](./PLAN.md) for the full step-by-step plan.
