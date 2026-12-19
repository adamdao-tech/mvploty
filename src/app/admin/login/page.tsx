"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, undefined as
    | { error: string }
    | undefined);

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink px-6">
      <form
        action={formAction}
        className="w-full max-w-sm rounded-2xl border border-line bg-panel p-8"
      >
        <h1 className="font-display text-xl font-medium">MV.PLOTY — Administrace</h1>
        <p className="mt-1 text-sm text-muted">
          Přihlas se pro úpravu ceníku, zakázek a nabídky.
        </p>

        <label className="mt-6 block text-sm font-medium">
          Heslo
          <input
            type="password"
            name="password"
            required
            autoFocus
            className="mt-1 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-cream focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        {state?.error && <p className="mt-3 text-sm text-red-400">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-ink hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "Přihlašuji…" : "Přihlásit se"}
        </button>
      </form>
    </div>
  );
}
