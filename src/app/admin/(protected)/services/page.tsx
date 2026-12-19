import Link from "next/link";
import { servicesRepo } from "@/lib/db";
import { deleteServiceAction } from "../../actions";

export default async function AdminServicesPage() {
  const items = await servicesRepo.list();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-medium">Co nabízíme</h1>
        <Link
          href="/admin/services/new"
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink hover:bg-accent-hover"
        >
          + Přidat položku
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {items.map((s) => (
          <div
            key={s.id}
            className="flex items-center gap-4 rounded-xl border border-line bg-panel p-4"
          >
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{s.title}</div>
              <div className="text-sm text-muted truncate">{s.description}</div>
            </div>
            <Link
              href={`/admin/services/${s.id}`}
              className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-panel-hover"
            >
              Upravit
            </Link>
            <form action={deleteServiceAction}>
              <input type="hidden" name="id" value={s.id} />
              <button
                type="submit"
                className="rounded-lg border border-red-900/50 px-3 py-1.5 text-sm text-red-400 hover:bg-red-950/30"
              >
                Smazat
              </button>
            </form>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-muted text-sm">Zatím žádné položky nabídky.</p>
        )}
      </div>
    </div>
  );
}
