import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";

const NAV = [
  { href: "/admin", label: "Přehled" },
  { href: "/admin/settings", label: "Obsah webu" },
  { href: "/admin/fence-types", label: "Ceník (typy plotů)" },
  { href: "/admin/projects", label: "Zakázky / reference" },
  { href: "/admin/services", label: "Co nabízíme" },
  { href: "/admin/poptavky", label: "Poptávky" },
];

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen flex bg-ink text-cream">
      <aside className="w-64 shrink-0 border-r border-line bg-panel p-6 flex flex-col">
        <Link href="/admin" className="font-display font-medium text-lg mb-8">
          MV<span className="text-accent">.</span>PLOTY{" "}
          <span className="block text-muted text-xs font-normal font-sans mt-0.5">admin</span>
        </Link>
        <nav className="flex flex-col gap-1 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-cream/80 hover:bg-panel-hover hover:text-cream transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 pt-6">
          <Link
            href="/"
            target="_blank"
            className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-panel-hover"
          >
            ↗ Zobrazit web
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full text-left rounded-lg px-3 py-2 text-sm text-muted hover:bg-panel-hover"
            >
              Odhlásit se
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-8 max-w-4xl">{children}</main>
    </div>
  );
}
