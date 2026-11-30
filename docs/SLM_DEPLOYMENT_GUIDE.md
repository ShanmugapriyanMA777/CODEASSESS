# Deploying `slm_engine` & Connecting `SLM_SERVICE_URL` to Vercel

Vercel runs the React frontend and Express serverless API (`codeassess-st77`), while the Python FastAPI engine (`slm_engine` — Dual RAG, CodeAssess-SLM, AI Whiteboard Teacher) runs in its own Docker container using `docker/Dockerfile.slm` and `render.yaml`.

---

## Option A — 1-Click Deploy via Render Blueprint (`render.yaml`)

1. Push the repository to GitHub (`main` branch already contains `render.yaml`, `.dockerignore`, and `docker/Dockerfile.slm`).
2. Sign in to **Render** (`https://dashboard.render.com`) → **New + → Blueprint**.
3. Connect the GitHub repository **`ShanmugapriyanMA777/CODEASSESS`**.
4. Render automatically detects **`render.yaml`** (`codeassess-slm-engine`).
5. Fill in the prompted environment variables (leave optional ones blank if unused):
   - **`SLM_INTERNAL_KEY`**: any strong shared secret string (use the exact same value in Vercel later).
   - **`JWT_SECRET`**: same `JWT_SECRET` value configured in your Vercel project (`codeassess-st77`).
   - **`SUPABASE_URL`** & **`SUPABASE_ANON_KEY`**: same values as your Vercel project (optional if relying solely on internal-key proxying from Express).
   - **`SLM_INFERENCE_URL`** / **`SLM_INFERENCE_API_KEY`**: optional OpenAI-compatible/vLLM inference endpoint.
6. Click **Apply** and wait for the Docker build & `/api/ai/health` check to turn **Live**.
7. Copy the generated Render URL (for example, `https://codeassess-slm-engine.onrender.com`).

---

## Option B — Deploy on Railway (Alternative)

1. In **Railway** (`https://railway.app`), create a **New Project → Deploy from GitHub repo** (`ShanmugapriyanMA777/CODEASSESS`).
2. In **Service Settings → Build**, set Dockerfile path to **`docker/Dockerfile.slm`**.
3. Add the same environment variables (`USE_CELERY_BROKER=local`, `WHITEBOARD_RENDER_ENGINE=fast_hd`, `SLM_ENABLE_BGE_DOWNLOAD=false`, `CODE_SANDBOX_MODE=subprocess`, `SLM_INTERNAL_KEY`, `JWT_SECRET`).
4. Generate a public domain under **Settings → Networking** and copy the HTTPS URL.

---

## Step 2 — Connect `SLM_SERVICE_URL` to Vercel (`codeassess-st77`)

Once you have the live HTTPS URL of your `slm_engine` service:

### Using Vercel Dashboard
1. Open Vercel Project **`codeassess-st77`** → **Settings → Environment Variables**.
2. Add:
   - **`SLM_SERVICE_URL`** = `https://your-slm-engine-url.onrender.com` *(no trailing slash)*
   - **`SLM_INTERNAL_KEY`** = *(exact same `SLM_INTERNAL_KEY` you set on Render/Railway)*
3. Trigger a **Redeploy** of the latest deployment on Vercel.

### Using Vercel CLI
```powershell
cd "C:\Users\shaisty priya\Music\coding-assessment-platform\coding-assessment-platform"
npx vercel env add SLM_SERVICE_URL production
npx vercel env add SLM_INTERNAL_KEY production
npx vercel --prod
```

---

## Step 3 — Verify Integration

Check `/api/ai/health` on your Vercel deployment:

```powershell
curl.exe https://codeassess-st77.vercel.app/api/ai/health
```

When connected, `"slmEngineConnected"` changes from `false` to `true` and Whiteboard Video requests (`/api/v1/*`) stream directly from your FastAPI container.
