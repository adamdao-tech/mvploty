import Image from "next/image";
import { isUpload } from "@/lib/img";
import Link from "next/link";
import { fenceTypesRepo } from "@/lib/db";
import { deleteFenceTypeAction } from "../../actions";

export default async function AdminFenceTypesPage() {
  const items = await fenceTypesRepo.list();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-medium">Ceník (typy plotů)</h1>
        <Link
          href="/admin/fence-types/new"
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink hover:bg-accent-hover"
        >
          + Přidat typ
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {items.map((f) => (
          <div
            key={f.id}
            className="flex items-center gap-4 rounded-xl border border-line bg-panel p-4"
          >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-ink">
              {f.image && (
                <Image src={f.image} unoptimized={isUpload(f.image)} alt={f.name} fill className="object-cover" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{f.name}</div>
              <div className="text-sm text-muted truncate">
                {f.category} · od {f.startingPrice.toLocaleString("cs-CZ")} Kč
                {f.featured && " · doporučeno"}
              </div>
            </div>
            <Link
              href={`/admin/fence-types/${f.id}`}
              className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-panel-hover"
            >
              Upravit
            </Link>
            <form action={deleteFenceTypeAction}>
              <input type="hidden" name="id" value={f.id} />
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
          <p className="text-muted text-sm">Zatím žádné typy plotů.</p>
        )}
      </div>
    </div>
  );
}
