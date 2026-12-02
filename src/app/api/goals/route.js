import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/current-user";

export async function POST(req) {
  const userId = await getUserId();
  const b = await req.json();
  const target = Number(b.target);
  if (!b.name?.trim() || !(target > 0))
    return NextResponse.json({ error: "A name and a target above 0 are required." }, { status: 400 });
  const goal = await prisma.goal.create({
    data: { userId, name: b.name.trim(), target, saved: Math.max(0, Number(b.saved) || 0) },
  });
  return NextResponse.json(goal, { status: 201 });
}

export async function PATCH(req) {
  const userId = await getUserId();
  const { id, add } = await req.json();
  const amount = Number(add);
  if (!amount) return NextResponse.json({ error: "Enter an amount." }, { status: 400 });
  const goal = await prisma.goal.findFirst({ where: { id, userId } });
  if (!goal) return NextResponse.json({ error: "Goal not found." }, { status: 404 });
  const updated = await prisma.goal.update({ where: { id }, data: { saved: Math.max(0, goal.saved + amount) } });
  return NextResponse.json(updated);
}

export async function DELETE(req) {
  const userId = await getUserId();
  const id = new URL(req.url).searchParams.get("id");
  await prisma.goal.deleteMany({ where: { id, userId } });
  return NextResponse.json({ ok: true });
}
