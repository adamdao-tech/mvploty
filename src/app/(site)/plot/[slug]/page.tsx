import Image from "next/image";
import { isUpload } from "@/lib/img";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fenceTypesRepo, type FenceCategory } from "@/lib/db";

const categoryLabels: Record<FenceCategory, string> = {
  "2d": "2D panel",
  "3d": "3D panel",
  pergola: "Pergola",
  other: "Jiné",
};

export const dynamic = "force-dynamic";

export default async function FenceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fence = await fenceTypesRepo.getBySlug(slug);

  if (!fence) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-6 py-16">
      <Link
        href="/#nabidka"
        className="text-xs uppercase tracking-widest text-muted hover:text-cream transition-colors"
      >
        ← Zpět na nabídku
      </Link>

      <div className="mt-6 relative aspect-[16/9] overflow-hidden bg-panel">
        {fence.image && (
          <Image
            src={fence.image} unoptimized={isUpload(fence.image)}
            alt={fence.name}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        )}
        <span className="absolute top-4 left-4 rounded-full bg-ink/85 px-3 py-1 text-[11px] uppercase tracking-widest text-accent">
          {categoryLabels[fence.category]}
        </span>
      </div>

      {fence.gallery.length > 0 && (
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-3">
          {fence.gallery.map((src) => (
            <div key={src} className="relative aspect-square overflow-hidden bg-panel">
              <Image src={src} unoptimized={isUpload(src)} alt={fence.name} fill className="object-cover" />
            </div>
          ))}
        </div>
      )}

      <h1 className="mt-10 font-display font-medium text-3xl sm:text-4xl">{fence.name}</h1>
      <p className="mt-3 text-lg text-muted">{fence.tagline}</p>

      <p className="mt-6 leading-relaxed text-cream/80 max-w-2xl">{fence.description}</p>

      <dl className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-6 border-y border-line py-6">
        <div>
          <dt className="text-[11px] uppercase tracking-widest text-muted">Cena</dt>
          <dd className="mt-1 font-medium text-accent">
            od {fence.startingPrice.toLocaleString("cs-CZ")} Kč
            {fence.category !== "pergola" && " / m"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-widest text-muted">Materiál</dt>
          <dd className="mt-1 font-medium">{fence.material}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-widest text-muted">Výška</dt>
          <dd className="mt-1 font-medium">{fence.height}</dd>
        </div>
      </dl>

      {fence.features.length > 0 && (
        <ul className="mt-10 grid sm:grid-cols-2 gap-3">
          {fence.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-cream/80">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-12">
        <Link
          href="/#kontakt"
          className="inline-flex items-center rounded-full bg-accent px-6 py-3 text-xs font-medium uppercase tracking-widest text-ink hover:bg-accent-hover transition-colors"
        >
          Nezávazně poptat
        </Link>
      </div>
    </article>
  );
}
