import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/current-user";

export async function GET() {
  const userId = await getUserId();
  const items = await prisma.transaction.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 100 });
  return NextResponse.json(items);
}

export async function POST(req) {
  const userId = await getUserId();
  const b = await req.json();
  const amount = Math.abs(Number(b.amount));
  if (!b.description || !amount)
    return NextResponse.json({ error: "Description and amount are required." }, { status: 400 });
  const item = await prisma.transaction.create({
    data: {
      userId, description: b.description, amount,
      type: b.type === "INCOME" ? "INCOME" : "EXPENSE",
      category: b.category || "Other",
      date: b.date ? new Date(b.date) : new Date(),
    },
  });
  return NextResponse.json(item, { status: 201 });
}

export async function DELETE(req) {
  const userId = await getUserId();
  const id = new URL(req.url).searchParams.get("id");
  await prisma.transaction.deleteMany({ where: { id, userId } });
  return NextResponse.json({ ok: true });
}
