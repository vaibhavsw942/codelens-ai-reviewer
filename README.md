# CodeLens AI — Real-Time Streaming AI Code Reviewer

A purpose-built, full-stack **Next.js** web application that reviews source code in real time using **server-side streaming** powered by the **Google Gemini API (`gemini-3.5-flash-lite`)**.

---

## Key Features
- **Purpose-Built Developer Workflow:** Dedicated code input workspace with language selection (`Python`, `JavaScript/TypeScript`, `Java`, `C++`, `SQL`), review focus modes (`Full Audit`, `Bug & Security Scan`, `Performance & Clean Code`), and one-click sample buggy snippets.
- **Token-by-Token Streaming UX:** Uses Next.js App Router `ReadableStream` + `generateContentStream` so feedback renders live as it is generated.
- **Strict Input Validation & Error States:** Rejects empty, overly short (<10 chars), or oversized (>8,000 chars) payloads on both frontend and backend with clear error alerts.
- **Zero Client-Side Key Exposure:** All LLM requests execute strictly inside the server-side `/api/review` route using `process.env.GEMINI_API_KEY`.

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variable:**
   ```bash
   cp .env.example .env.local
   # Add your Gemini API key:
   # GEMINI_API_KEY=your_actual_api_key
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Deploying to Vercel

1. Push this repository to GitHub (`vaibhavsw942/codelens-ai-reviewer`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Under **Environment Variables**, add:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** `<your_google_ai_studio_api_key>`
4. Click **Deploy**.
