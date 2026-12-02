import { getUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { Card, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile-form";

export const dynamic = "force-dynamic";

export default async function Settings() {
  const userId = await getUserId();
  const [user, txCount, goalCount] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.transaction.count({ where: { userId } }),
    prisma.goal.count({ where: { userId } }),
  ]);
  const aiOn = Boolean(process.env.GEMINI_API_KEY);

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <header>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-sm text-slate-500">Manage your profile and connections.</p>
      </header>

      <Card>
        <CardTitle className="mb-1">Profile</CardTitle>
        <p className="mb-4 text-sm text-slate-500">{user?.email}</p>
        <ProfileForm name={user?.name || ""} />
      </Card>

      <Card>
        <CardTitle className="mb-3">AI insights</CardTitle>
        <p className="text-sm">
          Gemini status:{" "}
          <span className={aiOn ? "font-semibold text-emerald-600" : "font-semibold text-amber-600"}>{aiOn ? "Connected" : "Not configured"}</span>
        </p>
        {!aiOn && <p className="mt-1 text-sm text-slate-500">Add GEMINI_API_KEY to your .env file and restart the server.</p>}
      </Card>

      <Card>
        <CardTitle className="mb-3">Your data</CardTitle>
        <p className="text-sm text-slate-600">{txCount} transactions and {goalCount} goals are stored in your database.</p>
      </Card>
    </main>
  );
}
