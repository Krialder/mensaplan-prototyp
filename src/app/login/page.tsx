import { login } from "./actions";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">Login Personal</h1>
      <form action={login} className="flex flex-col gap-3">
        <label htmlFor="password" className="font-medium">
          Passwort
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="rounded border border-zinc-300 px-3 py-2"
        />
        <button type="submit" className="rounded bg-zinc-900 px-4 py-2 text-white">
          Anmelden
        </button>
      </form>
    </main>
  );
}
