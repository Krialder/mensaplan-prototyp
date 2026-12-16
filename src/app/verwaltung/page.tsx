import { logout } from "./actions";
import { requireRole } from "@/lib/auth";

export const instant = false;

export default async function VerwaltungPage() {
  await requireRole("personal");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Verwaltung</h1>
      <p>Nur angemeldetes Personal darf diesen Bereich nutzen.</p>
      <form action={logout}>
        <button type="submit" className="rounded bg-zinc-900 px-4 py-2 text-white">
          Abmelden
        </button>
      </form>
    </main>
  );
}
