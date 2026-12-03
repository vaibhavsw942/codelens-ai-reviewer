import { GoogleGenAI } from "@google/genai";

const MAX_CODE_CHARS = 8000;
const ALLOWED_LANGUAGES = ["Python", "JavaScript / TypeScript", "Java", "C++", "SQL"];
const ALLOWED_MODES = ["Full Audit", "Bug & Security Scan", "Performance & Clean Code"];

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "Server configuration error: GEMINI_API_KEY is missing in environment variables." },
        { status: 500 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const code = typeof body?.code === "string" ? body.code.trim() : "";
    const language = ALLOWED_LANGUAGES.includes(body?.language) ? body.language : "Python";
    const focusMode = ALLOWED_MODES.includes(body?.focusMode) ? body.focusMode : "Full Audit";

    // Backend Input Validation
    if (!code) {
      return Response.json(
        { error: "Code snippet cannot be empty. Please paste some code to review." },
        { status: 400 }
      );
    }

    if (code.length < 10) {
      return Response.json(
        { error: "Code snippet is too short (minimum 10 characters required for meaningful review)." },
        { status: 400 }
      );
    }

    if (code.length > MAX_CODE_CHARS) {
      return Response.json(
        { error: `Code exceeds maximum allowed length of ${MAX_CODE_CHARS} characters (received ${code.length}).` },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are a Principal Software Engineer conducting a rigorous, actionable code review.
Language: ${language}
Review Focus: ${focusMode}

Analyze the user's code below and structure your response clearly with these exact Markdown headings:

## 1. Overall Quality & Severity Rating
- Give a concise 1-10 quality score and a 1-sentence summary of the code's health.

## 2. Bugs & Security Vulnerabilities
- List concrete bugs, edge-case failures, or security risks (e.g., SQL injection, race conditions, null dereferences, unhandled exceptions). If none, explicitly confirm.

## 3. Performance & Clean Code Improvements
- Highlight algorithmic complexity (Time/Space Big-O), readability, naming, or modularity improvements.

## 4. Refactored Production-Ready Code
- Provide the clean, corrected version of the code in a properly tagged Markdown code block.

---
### Code to Review:
\`\`\`${language.toLowerCase()}
${code}
\`\`\``;

    const streamResponse = await ai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        temperature: 0.2,
      },
    });

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResponse) {
            const text = chunk.text || "";
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (streamErr) {
          controller.error(streamErr);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    console.error("Code Review API Error:", err);
    return Response.json(
      { error: err?.message || "Unexpected server error while generating code review." },
      { status: 500 }
    );
  }
}
