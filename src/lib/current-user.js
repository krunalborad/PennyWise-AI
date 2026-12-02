import { prisma } from "@/lib/prisma";

const EMAIL = "demo@PennyWise AI.app";

export async function getUserId() {
  const user =
    (await prisma.user.findUnique({ where: { email: EMAIL } })) ??
    (await prisma.user.create({ data: { email: EMAIL, name: "Demo User", passwordHash: "none" } }));
  return user.id;
}
