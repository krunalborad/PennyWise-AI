const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

const expenses = [
  ["Rent", "Essentials", 1400, 1], ["Grocery Store", "Essentials", 85, 4], ["Electric Bill", "Essentials", 92, 9],
  ["Netflix", "Subscription", 15, 12], ["Spotify", "Subscription", 12, 12], ["Weekend Dinner", "Dining", 74, 14],
  ["Index Fund", "Investments", 400, 20], ["Gas Station", "Essentials", 48, 22], ["Online Shopping", "Shopping", 130, 25],
];

async function main() {
  const email = "demo@PennyWise AI.app";
  await prisma.user.deleteMany({ where: { email } });
  const user = await prisma.user.create({
    data: { email, name: "Demo User", passwordHash: await bcrypt.hash("demo1234", 10) },
  });
  const rows = [];
  const now = new Date();
  for (let m = 5; m >= 0; m--) {
    const base = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const d = (day) => new Date(base.getFullYear(), base.getMonth(), Math.min(day, 28));
    rows.push({ userId: user.id, description: "Salary Deposit", amount: 4800 + Math.round(Math.random() * 400), type: "INCOME", category: "Salary", date: d(1) });
    rows.push({ userId: user.id, description: "Freelance Project", amount: 300 + Math.round(Math.random() * 500), type: "INCOME", category: "Freelance", date: d(15) });
    for (const [description, category, amt, day] of expenses) {
      rows.push({ userId: user.id, description, category, type: "EXPENSE", amount: Math.round(amt * (0.85 + Math.random() * 0.4)), date: d(day), status: m === 0 && day > now.getDate() ? "Pending" : "Completed" });
    }
  }
  await prisma.transaction.createMany({ data: rows });
  await prisma.goal.createMany({ data: [
    { userId: user.id, name: "Emergency fund", saved: 3200, target: 6000 },
    { userId: user.id, name: "Japan trip", saved: 900, target: 2500 },
  ]});
  console.log("Seeded. Login: demo@PennyWise AI.app / demo1234");
}
main().finally(() => prisma.$disconnect());
