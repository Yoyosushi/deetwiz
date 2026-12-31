# Moving DeetWiz to Firebase (`deetwiz.web.app`) — Zero-User-Loss Guide

Everything in this repo is pre-configured for **Firebase Hosting (global CDN) + Google Cloud Run (`server.js`)**, sharing your **exact same Upstash Redis database & encryption key** with Render so **zero accounts, study packs, hours, or admin stats are ever lost**.

---

## Step 1 — Create the Firebase Project (2 minutes)
1. Go to [Firebase Console](https://console.firebase.google.com/) → **Create a project**.
2. Pick your desired Project ID (this becomes your URL: `https://<project-id>.web.app`, e.g. `deetwiz` → `https://deetwiz.web.app`, or `deetwiz-app` if taken).
3. Upgrade the project to the **Blaze (pay-as-you-go)** plan (required by Google for Cloud Run — **free tier covers 2 million requests/month, 180,000 vCPU-sec, 10 GB Hosting**, so DeetWiz stays **\$0/month**).
4. Set a **\$1/month budget alert** in Google Cloud Console → Billing → Budgets & Alerts for peace of mind.

---

## Step 2 — Connect Cloud Run Directly to GitHub (Auto-Deploys on Every Push!)
No Docker or `gcloud` install required:
1. Open [Google Cloud Run Console](https://console.cloud.google.com/run) (make sure your new Firebase project is selected in the top dropdown).
2. Click **Create Service** → choose **GitHub** (*"Continuously deploy from a repository"*).
3. Select repository **`Yoyosushi/deetwiz`**, branch **`^main$`**, build type **`Dockerfile`** (already in this repo!).
4. Configure these exact settings:
   - **Service name:** `deetwiz` *(must match `firebase.json`!)*
   - **Region:** `us-central1` *(must match `firebase.json`!)*
   - **Authentication:** **Allow unauthenticated invocations**
   - **Container port:** `8080`
   - **Memory:** `512 MiB` · **CPU:** `1` · **Min instances:** `0` · **Max instances:** `5` · **Request timeout:** `120s`
5. Open **Variables & Secrets** and copy these **exact 6 environment variables** from your Render dashboard (`Render → deetwiz → Environment`):
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `TOKEN_SECRET` *(critical: MUST match Render verbatim so encrypted accounts & 1-tap transfers work seamlessly across both servers!)*
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL`
   - `ADMIN_KEY`
6. Click **Create**. Cloud Build compiles `Dockerfile` in ~20 seconds and deploys `deetwiz`.

---

## Step 3 — Deploy Firebase Hosting (30 seconds)
In PowerShell inside `C:\Users\Tejas\.gemini\antigravity\scratch\deetwiz`:

```powershell
npm run firebase:login
.\deploy-firebase.ps1 -ProjectId YOUR_PROJECT_ID -HostingOnly
```

Verify `https://YOUR_PROJECT_ID.web.app/api/health` returns:
```json
{"ok":true,"version":"v12.9","storage":"upstash","verified":true,"host":"cloudrun"}
```

*(Optional: Run `npx --yes firebase-tools init hosting:github` once so every future `git push` auto-deploys Firebase Hosting too!)*

---

## Step 4 — Flip the Zero-User-Loss Switch on Render!
Once `https://YOUR_PROJECT_ID.web.app` is live and verified:
1. Open **Render → deetwiz → Environment** → add ONE variable:
   ```
   CANONICAL_URL = https://YOUR_PROJECT_ID.web.app
   ```
2. Click **Save Changes** (Render restarts in ~30 seconds).

### What happens automatically for every student after Step 4:
- **New visitors & regular browser users** opening `deetwiz.onrender.com` automatically jump straight to `https://YOUR_PROJECT_ID.web.app` (if already signed in inside Safari/Chrome, they arrive **already signed in** via an encrypted one-time transfer code!).
- **Already-installed Home Screen PWA users** on `deetwiz.onrender.com` **keep working 100% full-screen with zero disruption** and see a sleek, dismissible **1-tap "Switch to YOUR_PROJECT_ID.web.app (stays signed in)"** pill at the top + in Account Settings.
- Tapping **Switch** syncs their latest edits to Upstash, mints a 180-second single-use encrypted transfer code, opens `https://YOUR_PROJECT_ID.web.app`, signs them (and all sibling accounts!) straight in with **zero password re-typing**, and pops up the quick **Add to Home Screen** sheet so they can pin the new icon.
- Keep Render running on its free tier for ~30–60 days while existing installed users tap Switch at their own pace.
