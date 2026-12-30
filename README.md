# DeetWiz — Built for Frisco ISD

An Apple-crafted all-in-one student hub built specifically for **Frisco ISD** high school students.

## Features

- **One-Tap HAC + Canvas Sign-In & Cloud Accounts**: Sign in once with your Frisco ISD HAC credentials — DeetWiz automatically creates an encrypted cloud account (`data/accounts/`), syncs all quarters (`Q1`–`Q4`), schedule, report cards, transcript, STAAR EOCs & standardized test scores, attendance, and connects to Frisco ISD Canvas (`friscoisd.instructure.com`, with an optional 1-time Access Token fallback if ClassLink SSO blocks direct login).
- **Exact FISD Weighted & Unweighted GPA**: Implements the official 2026–27 FISD Academic Guide p. 35 chart (Tier III 6.0 / Tier II 5.5 / Tier I 5.0; −0.1 per point below 100; <70 = 0; 2-credit courses ×2; Dual Credit → Tier III for Class of 2030+; pass/fail & CBE excluded; 11th–12th opt-out), transparent **Quarter → Semester averaging** (`(Q1 + Q2) ÷ 2`), and an **Add Course to GPA** modal with live GPA preview.
- **Class & GPA Goal Coach**: Set target class averages and a target weighted GPA to see the exact score needed on your next test — plus an automatic recovery ladder and interactive slider if a test doesn't go as planned.
- **Auto-Computed Graduation Progress**: Tracks all 26 FHSP + DLA credits, STAAR EOCs, and standardized test scores directly from HAC — zero manual checklists.
- **Thea-Style Smart Study**: Create Study Packs from **YouTube links**, **File Drops** (PDF, DOCX, PPTX, images, audio, text), or **Notes**, automatically organized into **Subject Folders**, with Summary, Key Points, Recognize → Recall → SM-2 Spaced Repetition, Swipeable Flashcards, Quizzes, and Match.
- **Unified Calendar**: Combines Canvas assignments, HAC upcoming tests, Frisco ISD 2026–27 holidays & AP exams, and checkable personal reminders in one clean calendar.
- **Dedicated Community Service Hub**: Track your 100-hour FISD graduation cord with exact Xello fields, eligibility checks, printable verification sheet, and a 1-tap **Submit to Xello** copy-and-open workflow.
- **Native Apple Web App Feel**: Light (`#F5F5F7`) & OLED Dark (`#000000`) modes, Apple Activity Rings, frosted iOS bottom tab bar, native bottom-sheet modals on mobile, and installable PWA.

## Run Locally

```bash
npm start
```

Open `http://localhost:3000`. Optional environment variables:

- `GEMINI_API_KEY` — enables AI study packs from YouTube links and uploaded files
- `TOKEN_SECRET` — custom secret for encrypted session tokens & cloud accounts (auto-persisted locally in `.deetwiz-secret` if unset)

## Tests

```bash
npm test
```

## Deploy Online

See [DEPLOY.md](./DEPLOY.md) for step-by-step instructions to publish on Render (free HTTPS) and index on Google Search Console.

*DeetWiz is an independent student tool and is not affiliated with Frisco ISD.*
