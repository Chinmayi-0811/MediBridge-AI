# MediBridge AI

**Understand your health. Make informed choices.**  
*AI-powered health education and wellness support.*

> **Safety Notice:** Educational information only. Not a diagnosis or a substitute for professional medical advice.

---

## Overview

MediBridge AI is a full-stack healthcare education and personal wellness platform built with **React.js**, **Java Spring Boot** (plus a **Node.js / Express** server for live cloud preview), **MySQL**, and the free-tier **Gemini API (`gemini-4-hydrogen`)** so it can run at **zero monetary cost**.

### Core Modules
1. **Personalized Welcome & Sign-In**: Friendly sign-in screen with custom gender portrait illustrations (**Woman**, **Man**, **Neutral**) and personalized home greeting.
2. **Home Dashboard**: Sleep schedule & hours slept check-in, resting pulse BPM log, daily hydration tracker, 4-2-6 calm breathing reset, feature shortcuts, recent activity timeline, and daily educational tip.
3. **AI Health Assistant**: Multi-turn natural-language educational Q&A with structured takeaways, follow-up suggestions, clinician questions, and emergency symptom awareness.
4. **AI Health Claim Checker**: Evaluates viral or everyday health claims into 12 structured fields (verdict, confidence & limitations, what it gets right, what is misleading, scientific context, red flags, safer next steps, and clinician questions) without inventing citations.
5. **Smart Nutrition & Healthy Habits**: Personalized balanced meal inspiration (including budget-friendly Indian home-style combinations), hydration guidance, and a 6-habit daily tracker.
6. **Women's Wellness**: Stigma-free educational topics (PCOS awareness, menstrual health, hygiene, pregnancy wellness, menopause, hormonal literacy), AI Q&A, and a private menstrual cycle & symptom calendar.
7. **Health Learning Center**: Interactive flashcards, beginner-friendly articles, and scored quizzes across 8 health categories.
8. **Medical Report Companion**: Ephemeral PDF text extraction (max 8 MB, selectable-text PDFs only) to explain medical terminology, lab reference intervals, and prepare clinician questions. Uploaded PDFs and extracted text are **never** saved to disk, MySQL, or activity history.
9. **My Progress**: Real analytics and weekly habit consistency charts based strictly on recorded user actions, with full history clearing.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons (`src/`)
- **Backend (Java Spring Boot — for VS Code / Local Setup)**: Spring Boot 3 (Java 17+), Spring Web, Spring JDBC, Apache PDFBox (`spring-boot-backend/`)
- **Backend (Node.js — for Live Preview & Quick Start)**: Node.js + Express (`server.ts`, `server/routes/api.ts`, `server/routes/storage.ts`)
- **Database**: MySQL (`mysql-connector-j` / `mysql2` + `database/schema.sql`) when `MYSQL_HOST` is configured, with browser `localStorage` fallback
- **AI Service**: Free-tier Gemini API (`gemini-4-hydrogen`)

---

## Option A: Running with Java Spring Boot + MySQL in VS Code

1. **Prerequisites**:
   - **Java JDK 17+** and **Apache Maven** (plus VS Code *Extension Pack for Java*)
   - **Node.js >= 20** (for the React Vite frontend)
   - A **free local MySQL server** (MySQL Community Server or XAMPP)
2. **Start MySQL** and import `database/schema.sql` (or let Spring Boot create the tables automatically on startup).
3. **Configure `.env`**:
   Copy `.env.example` to `.env` and set your free-tier `GEMINI_API_KEY`, local MySQL credentials, and `SPRING_BOOT_URL=http://localhost:8080`.
4. **Run the Java Spring Boot backend** (VS Code Terminal 1):
   ```bash
   export GEMINI_API_KEY=your_free_tier_gemini_api_key
   export MYSQL_HOST=localhost
   export MYSQL_PORT=3306
   export MYSQL_USER=root
   export MYSQL_PASSWORD=your_local_mysql_password
   export MYSQL_DATABASE=medibridge_ai
   cd spring-boot-backend
   mvn spring-boot:run
   ```
   *(On Windows PowerShell, use `$env:GEMINI_API_KEY="..."` instead of `export`.)*  
   Spring Boot starts on `http://localhost:8080`.
5. **Run the React frontend** (VS Code Terminal 2):
   ```bash
   npm install
   npm run dev:spring
   ```
   Open `http://localhost:3000` (Vite forwards `/api/*` requests to Spring Boot at `http://localhost:8080`).

---

## Option B: Running with Node.js + MySQL in VS Code

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure `.env`**:
   Copy `.env.example` to `.env`, fill in `GEMINI_API_KEY` and local MySQL credentials, and leave `SPRING_BOOT_URL` blank.
3. **Start the app**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
4. **Production build**:
   ```bash
   npm run build
   npm start
   ```

---

## Free Quota Policy & Troubleshooting

- MediBridge AI strictly uses the free-tier eligible `gemini-4-hydrogen` model and never switches to paid models or enables billing.
- If the free API quota is reached (`429` / `RESOURCE_EXHAUSTED`), the server engages a cooldown circuit breaker and the UI disables AI requests while displaying:
  > *"The free AI usage limit has been reached. MediBridge AI will resume when free access becomes available. No payment is required."*
- **Troubleshooting**:
  - *MySQL connection warning*: Verify your local MySQL service is running, `MYSQL_USER` / `MYSQL_PASSWORD` match your local setup, and port `3306` is accessible.
  - *AI service not configured*: Ensure `GEMINI_API_KEY` is set on the server. Restart the backend after updating environment variables.
  - *PDF upload rejected*: Confirm the file is a `.pdf` under 8 MB containing selectable text (scanned image-only PDFs cannot be parsed without OCR).
