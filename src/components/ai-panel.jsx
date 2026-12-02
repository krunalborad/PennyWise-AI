"use client";
import { useState } from "react";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

async function ask(question) {
  const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) });
  return (await r.json()).text;
}

export function AiInsightCard() {
  const [text, setText] = useState("Get a personalised read on your spending, based on your last six months.");
  const [loading, setLoading] = useState(false);
  const run = async () => { setLoading(true); setText(await ask()); setLoading(false); };
  return (
    <div className="flex h-full flex-col justify-between rounded-3xl bg-gradient-to-br from-blue-700 to-cyan-400 p-5 text-white">
      <div>
        <div className="mb-3 flex items-center gap-2 font-semibold"><Sparkles size={18} /> AI insight</div>
        <p className="text-[15px] leading-relaxed">{text}</p>
      </div>
      <Button variant="soft" className="mt-5 self-start" onClick={run} disabled={loading}>
        {loading && <Loader2 size={16} className="animate-spin" />}{loading ? "Analysing" : "Analyse my spending"}
      </Button>
    </div>
  );
}

export function AskBar() {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true); setAnswer(await ask(q)); setLoading(false);
  };
  return (
    <div className="w-full max-w-md">
      <form onSubmit={submit} className="flex items-center gap-2 rounded-full border-2 border-blue-200 bg-white py-1.5 pl-4 pr-1.5 focus-within:border-brand">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your money, e.g. where did I overspend?" aria-label="Ask PennyWise AI" className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
        <button aria-label="Send" className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white">{loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}</button>
      </form>
      {answer && <p className="mt-2 rounded-2xl bg-white p-3 text-sm leading-relaxed text-slate-700 shadow-sm">{answer}</p>}
    </div>
  );
}
