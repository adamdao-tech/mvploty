import Image from "next/image";
import { isUpload } from "@/lib/img";
import Link from "next/link";
import { projectsRepo } from "@/lib/db";
import { deleteProjectAction } from "../../actions";

export default async function AdminProjectsPage() {
  const items = await projectsRepo.list();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-medium">Zakázky / reference</h1>
        <Link
          href="/admin/projects/new"
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink hover:bg-accent-hover"
        >
          + Přidat zakázku
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {items.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-4 rounded-xl border border-line bg-panel p-4"
          >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-ink">
              {p.photos[0] && (
                <Image src={p.photos[0]} unoptimized={isUpload(p.photos[0])} alt={p.title} fill className="object-cover" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{p.title}</div>
              <div className="text-sm text-muted truncate">
                {p.location || "bez lokality"} · {p.photos.length} fotek
                {!p.published && " · skryto"}
              </div>
            </div>
            <Link
              href={`/admin/projects/${p.id}`}
              className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-panel-hover"
            >
              Upravit
            </Link>
            <form action={deleteProjectAction}>
              <input type="hidden" name="id" value={p.id} />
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
          <p className="text-muted text-sm">Zatím žádné zakázky.</p>
        )}
      </div>
    </div>
  );
}
