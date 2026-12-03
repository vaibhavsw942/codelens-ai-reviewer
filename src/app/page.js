"use client";

import { useState } from "react";
import {
  Code2,
  Play,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Trash2,
  ShieldCheck,
  Loader2,
} from "lucide-react";

const MAX_CHARS = 8000;

const SAMPLE_SNIPPETS = {
  Python: `import sqlite3

def get_user_orders(user_id, discount_code):
    conn = sqlite3.connect("shop.db")
    cursor = conn.cursor()
    # Fetch user orders
    query = f"SELECT * FROM orders WHERE user_id = '{user_id}'"
    cursor.execute(query)
    rows = cursor.fetchall()
    
    total = 0
    for r in rows:
        total += r[2]
        
    if discount_code == "SAVE20":
        total = total - (total * 0.2)
    return total / len(rows)`,
  "JavaScript / TypeScript": `async function fetchUserProfile(userIds) {
  let profiles = [];
  for (let i = 0; i <= userIds.length; i++) {
    const res = await fetch("https://api.example.com/users/" + userIds[i]);
    const data = await res.json();
    profiles.push(data.name.toUpperCase());
  }
  return profiles;
}`,
  Java: `public class BalanceService {
    private double balance = 1000.0;

    public void withdraw(double amount) {
        if (amount <= balance) {
            try { Thread.sleep(50); } catch (Exception e) {}
            balance = balance - amount;
        }
    }

    public double getBalance() {
        return balance;
    }
}`,
  "C++": `#include <iostream>
#include <cstring>

void copyUsername(const char* input) {
    char buffer[16];
    strcpy(buffer, input);
    std::cout << "User: " << buffer << std::endl;
}`,
  SQL: `SELECT * FROM transactions t
WHERE YEAR(t.created_at) = 2026
  AND t.status != 'CANCELLED'
  AND t.customer_email LIKE '%@gmail.com'
ORDER BY t.amount DESC;`,
};

export default function HomePage() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("Python");
  const [focusMode, setFocusMode] = useState("Full Audit");
  const [reviewOutput, setReviewOutput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const charCount = code.length;
  const isOverLimit = charCount > MAX_CHARS;

  const handleLoadSample = () => {
    setErrorMsg("");
    setCode(SAMPLE_SNIPPETS[language] || SAMPLE_SNIPPETS.Python);
  };

  const handleClear = () => {
    setCode("");
    setReviewOutput("");
    setErrorMsg("");
  };

  const handleCopy = async () => {
    if (!reviewOutput) return;
    await navigator.clipboard.writeText(reviewOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    // Frontend Input Validation
    const trimmed = code.trim();
    if (!trimmed) {
      setErrorMsg("Please paste a code snippet or click 'Load Sample Buggy Code' before running a review.");
      return;
    }
    if (trimmed.length < 10) {
      setErrorMsg("Code snippet is too short. Enter at least 10 characters.");
      return;
    }
    if (code.length > MAX_CHARS) {
      setErrorMsg(`Input exceeds the ${MAX_CHARS.toLocaleString()} character limit. Please shorten your code.`);
      return;
    }

    setIsLoading(true);
    setIsStreaming(false);
    setReviewOutput("");

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, focusMode }),
      });

      if (!response.ok) {
        let serverError = `Request failed with status ${response.status}`;
        try {
          const errData = await response.json();
          if (errData?.error) serverError = errData.error;
        } catch {
          // fallback to status message
        }
        throw new Error(serverError);
      }

      if (!response.body) {
        throw new Error("Streaming is not supported in this browser response.");
      }

      setIsLoading(false);
      setIsStreaming(true);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunkText = decoder.decode(value, { stream: true });
        setReviewOutput((prev) => prev + chunkText);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to generate code review. Please try again.");
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-[#0d1322]/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                CodeLens AI
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Streaming Reviewer
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Paste code &rarr; Get real-time streamed bug detection, security audit &amp; refactored code
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            <span>Server-Side API Protected</span>
          </div>
        </div>
      </header>

      {/* Main Two-Column Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel: Code Input */}
        <section className="bg-[#0f1626] border border-slate-800 rounded-2xl p-5 flex flex-col shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              1. Source Code Input
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                disabled={isLoading || isStreaming}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition disabled:opacity-50 cursor-pointer"
              >
                Load Sample Buggy Code
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading || isStreaming || (!code && !reviewOutput)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/70 hover:bg-rose-950/50 text-slate-400 hover:text-rose-300 border border-slate-700/80 transition disabled:opacity-40 cursor-pointer"
                title="Clear input and output"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Controls: Language & Focus Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={isLoading || isStreaming}
                className="w-full rounded-xl bg-[#090d16] border border-slate-700 px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Python">Python</option>
                <option value="JavaScript / TypeScript">JavaScript / TypeScript</option>
                <option value="Java">Java</option>
                <option value="C++">C++</option>
                <option value="SQL">SQL</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Review Focus
              </label>
              <select
                value={focusMode}
                onChange={(e) => setFocusMode(e.target.value)}
                disabled={isLoading || isStreaming}
                className="w-full rounded-xl bg-[#090d16] border border-slate-700 px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Full Audit">Full Audit (Bugs + Perf + Refactor)</option>
                <option value="Bug & Security Scan">Bug &amp; Security Scan</option>
                <option value="Performance & Clean Code">Performance &amp; Clean Code</option>
              </select>
            </div>
          </div>

          {/* Code Textarea */}
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
            <textarea
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder={`Paste your ${language} code here for an instant AI review...`}
              spellCheck={false}
              className="flex-1 min-h-[300px] w-full rounded-xl bg-[#090d16] border border-slate-700/90 p-4 font-mono text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 resize-y leading-relaxed"
            />

            {/* Character Counter & Validation Status */}
            <div className="flex items-center justify-between text-xs mt-2.5 mb-4">
              <span className="text-slate-500">Min 10 chars &bull; Max 8,000 chars</span>
              <span
                className={
                  isOverLimit
                    ? "text-rose-400 font-semibold"
                    : charCount > MAX_CHARS * 0.85
                    ? "text-amber-400"
                    : "text-slate-400"
                }
              >
                {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
              </span>
            </div>

            {/* Visible Error Alert */}
            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || isStreaming || isOverLimit}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/20 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting to AI Reviewer...
                </>
              ) : isStreaming ? (
                <>
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  Streaming Review...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Run AI Code Review
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right Panel: Streaming Output */}
        <section className="bg-[#0f1626] border border-slate-800 rounded-2xl p-5 flex flex-col shadow-xl">
          <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                2. AI Review Report
              </h2>
              {isStreaming && (
                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Live Streaming
                </span>
              )}
              {!isLoading && !isStreaming && reviewOutput && (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Complete
                </span>
              )}
            </div>

            {reviewOutput && (
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Report
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex-1 min-h-[380px] rounded-xl bg-[#090d16] border border-slate-800/90 p-4 overflow-y-auto">
            {isLoading && !reviewOutput ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3 py-12">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                <p className="text-sm font-medium">Analyzing AST patterns, bugs &amp; security risks...</p>
                <p className="text-xs text-slate-500">Streaming response will begin momentarily</p>
              </div>
            ) : reviewOutput ? (
              <div className="whitespace-pre-wrap font-sans text-sm text-slate-200 leading-relaxed">
                {reviewOutput}
                {isStreaming && (
                  <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse align-middle" />
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 px-6 py-12">
                <Sparkles className="w-9 h-9 text-slate-700 mb-3" />
                <p className="text-sm font-medium text-slate-400">
                  Ready to review your code
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Paste any code snippet on the left (or click <strong>Load Sample Buggy Code</strong>) and hit{" "}
                  <strong>Run AI Code Review</strong> to watch the audit stream live.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
