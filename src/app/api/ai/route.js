import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getUserId } from "@/lib/current-user";
import { getDashboard } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";

const SYSTEM = `You are PennyWise AI, a friendly personal finance coach. Use ONLY the JSON summary provided.
Be specific, cite numbers, keep answers under 80 words, and end with one concrete action. Never invent data.
If the user asks about a month, use the "spendingByMonthAndCategory" data for that month.`;

const TIMEOUT_MS = 12000;

async function askGemini(prompt) {
  const model = new GoogleGenerativeAI(process.env.GEMINI_API_KEY).getGenerativeModel(
    {
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      systemInstruction: SYSTEM,
      generationConfig: { maxOutputTokens: 250 },
    },
    { timeout: TIMEOUT_MS }
  );
  const res = await model.generateContent(prompt);
  return res.response.text();
}

async function askOpenRouter(prompt) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "openrouter/auto",
        max_tokens: 250,
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: prompt }],
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data?.error?.message || `HTTP ${r.status}`), { status: r.status });
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error("Empty response");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

const hasKey = (v) => v && !v.startsWith("your-");

export async function POST(req) {
  const providers = {
    gemini: hasKey(process.env.GEMINI_API_KEY) ? askGemini : null,
    openrouter: hasKey(process.env.OPENROUTER_API_KEY) ? askOpenRouter : null,
  };
  const first = process.env.AI_PROVIDER === "openrouter" ? "openrouter" : "gemini";
  const order = [first, first === "gemini" ? "openrouter" : "gemini"].filter((n) => providers[n]);
  if (!order.length)
    return NextResponse.json({ text: "Add GEMINI_API_KEY or OPENROUTER_API_KEY to your .env file, then restart the server." });

  const { question } = await req.json().catch(() => ({}));
  const userId = await getUserId();
  const d = await getDashboard(userId);

  // Expense totals per month and category for the last 6 months
  const start = new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1);
  const spend = await prisma.transaction.findMany({ where: { userId, type: "EXPENSE", date: { gte: start } } });
  const byMonth = {};
  for (const t of spend) {
    const m = t.date.toLocaleString("en-US", { month: "long", year: "numeric" });
    byMonth[m] ??= {};
    byMonth[m][t.category] = Math.round((byMonth[m][t.category] || 0) + t.amount);
  }

  const summary = JSON.stringify({
    monthlyTotals: d.months,
    spendingByMonthAndCategory: byMonth,
    goals: d.goals.map(({ name, saved, target }) => ({ name, saved, target })),
  });
  const prompt = `Data: ${summary}\n\n` + (question ? `User question: ${question}` : "Give the single most useful insight about my spending and one action to take.");

  let lastError;
  for (const name of order) {
    const t0 = Date.now();
    try {
      const text = await providers[name](prompt);
      console.log(`AI ok: ${name} in ${Date.now() - t0}ms`);
      return NextResponse.json({ text });
    } catch (e) {
      lastError = e;
      console.error(`AI error (${name}) after ${Date.now() - t0}ms:`, e?.status, e?.message);
    }
  }

  const s = lastError?.status;
  const text =
    s === 401 || s === 403 ? "The AI provider rejected the API key. Check your .env and restart the server."
    : s === 429 ? "AI rate limit reached. Wait a minute and try again."
    : s === 404 ? "That model isn't available. Check GEMINI_MODEL or OPENROUTER_MODEL in .env."
    : "The AI took too long or could not be reached. Try again in a moment.";
  return NextResponse.json({ text });
}