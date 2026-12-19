import Image from "next/image";
import { isUpload } from "@/lib/img";
import { projectsRepo, type FenceCategory } from "@/lib/db";

const projectCategoryBadge: Record<FenceCategory, string> = {
  "2d": "2D",
  "3d": "3D",
  pergola: "Pergola",
  other: "Jiné",
};

export const dynamic = "force-dynamic";

export default async function ReferencePage() {
  const projects = await projectsRepo.listPublished();

  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <p className="text-xs uppercase tracking-[0.2em] text-accent text-center">Realizace</p>
      <h1 className="mt-3 font-display font-medium text-4xl sm:text-5xl text-center">
        Naše zakázky
      </h1>
      <p className="mt-4 text-muted text-center max-w-2xl mx-auto">
        Výběr z dokončených zakázek — ploty i pergoly, které jsme postavili na klíč.
      </p>

      <div className="mt-16 grid sm:grid-cols-2 gap-8">
        {projects.map((p) => (
          <div key={p.id} className="border border-line bg-panel/40">
            {p.photos.length > 0 && (
              <div className="grid grid-cols-2">
                {p.photos.slice(0, 4).map((src, i) => (
                  <div
                    key={src}
                    className={`relative aspect-[4/3] overflow-hidden ${
                      p.photos.length === 1 ? "col-span-2" : ""
                    } ${i === 0 ? "" : "border-l border-line"}`}
                  >
                    <Image src={src} unoptimized={isUpload(src)} alt={p.title} fill className="object-cover" />
                  </div>
                ))}
              </div>
            )}
            <div className="p-6">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[11px] uppercase tracking-widest text-accent">
                  {projectCategoryBadge[p.category]}
                </span>
                {p.year && <span className="text-xs text-muted">{p.year}</span>}
              </div>
              <h2 className="mt-2 font-display text-xl">{p.title}</h2>
              {p.location && (
                <p className="mt-1 text-xs uppercase tracking-widest text-muted">{p.location}</p>
              )}
              {p.description && <p className="mt-4 text-sm text-muted">{p.description}</p>}
              {p.material && (
                <p className="mt-4 text-xs text-muted">
                  <span className="uppercase tracking-widest text-cream/70">Materiál: </span>
                  {p.material}
                </p>
              )}
              {p.quote && (
                <p className="mt-4 text-sm italic text-cream/80 border-l-2 border-accent pl-4">
                  „{p.quote}“
                </p>
              )}
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="col-span-2 text-center text-muted">
            Zatím tu nic není — zakázky se objeví, jakmile je přidáme v administraci.
          </p>
        )}
      </div>
    </div>
  );
}
