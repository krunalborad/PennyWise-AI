import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/current-user";

export async function PATCH(req) {
  const userId = await getUserId();
  const { name } = await req.json();
  if (!name?.trim()) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  await prisma.user.update({ where: { id: userId }, data: { name: name.trim() } });
  return NextResponse.json({ ok: true });
}
