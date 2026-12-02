"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function ProfileForm({ name }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const r = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: new FormData(e.target).get("name") }),
    });
    setMsg(r.ok ? "Saved." : "Please enter a name.");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <input name="name" defaultValue={name} aria-label="Your name" className="w-64 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand" />
      <Button>Save</Button>
      {msg && <span role="status" className="text-sm text-slate-500">{msg}</span>}
    </form>
  );
}
