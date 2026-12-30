# Publish DeetWiz Live (Public HTTPS Link & Google Search)

DeetWiz is a self-contained Node.js app (`server.js`) with zero external npm dependencies. It handles Frisco ISD HAC + Canvas sync, encrypted DeetWiz Cloud Accounts, and Gemini-powered Smart Study packs.

---

## Step 1 — Get a free Gemini API key (for YouTube & file study packs)

1. Go to **https://aistudio.google.com/apikey** and sign in with any Google account.
2. Click **Create API key** and copy it. (The free tier covers personal and school studying.)

---

## Step 2 — Push DeetWiz to GitHub

Your local Git repository in `C:\Users\Tejas\.gemini\antigravity\scratch\deetwiz` is already committed and ready to push:

1. Create a free account at **https://github.com** (if you don't have one).
2. Click **New repository**, name it `deetwiz`, leave all checkboxes unchecked, and click **Create repository**.
3. Open PowerShell in the `deetwiz` folder and run (replace `YOUR_USERNAME` with your GitHub username):
   ```powershell
   cd C:\Users\Tejas\.gemini\antigravity\scratch\deetwiz
   git remote add origin https://github.com/YOUR_USERNAME/deetwiz.git
   git push -u origin main
   ```

---

## Step 3 — Deploy free on Render (public HTTPS link)

1. Go to **https://render.com** and sign in with your GitHub account.
2. Click **New + → Blueprint**.
3. Select your `deetwiz` repository — Render reads `render.yaml` automatically.
4. Paste your **Gemini API key** from Step 1 when prompted for `GEMINI_API_KEY`. (`TOKEN_SECRET` is auto-generated securely.)
5. Click **Apply**. Within ~1 minute your site is live on HTTPS (e.g. `https://deetwiz.onrender.com`), works on iPhone, iPad, Android, Mac, and Windows, and can be added straight to your iPhone Home Screen ("Share → Add to Home Screen") like a native Apple app!

> **Cloud accounts note on Render Free tier:** On Render's free tier, local disk files reset when the container redeploys or sleeps. If you want encrypted DeetWiz cloud accounts (`data/accounts/`) to persist permanently across restarts, add a Render Persistent Disk mounted at `/opt/render/project/src/data` (or deploy with `Dockerfile` on Railway / Fly.io with a volume at `/app/data`). Even on the free tier, every student can always back up/restore their account JSON in **Account → Export Backup**.

---

## Step 4 — List DeetWiz on Google Search (free)

DeetWiz already serves `/robots.txt`, `/sitemap.xml`, OpenGraph preview tags, and JSON-LD WebApplication metadata. To appear on Google Search quickly:

1. Go to **https://search.google.com/search-console** and sign in with Google.
2. Click **Add property → URL prefix** and paste your live Render URL (e.g. `https://deetwiz.onrender.com`).
3. Choose **HTML tag** verification, copy the `<meta name="google-site-verification" content="..." />` tag, paste it inside `<head>` of `public/index.html`, then run:
   ```powershell
   git add public/index.html
   git commit -m "Add Google Search Console verification"
   git push
   ```
4. Back in Google Search Console, click **Verify**.
5. Open **Sitemaps**, enter `sitemap.xml`, and click **Submit**.
6. Paste your homepage URL into the top inspection bar and click **Request Indexing**.

---

## Step 5 — Optional custom domain (e.g. `deetwiz.com`)

1. Register a domain (~$10/yr on Cloudflare Registrar, Porkbun, or Namecheap).
2. In Render, open your service → **Settings → Custom Domains** → add your domain and follow the 2 DNS records shown. Free SSL/HTTPS is provisioned automatically.
