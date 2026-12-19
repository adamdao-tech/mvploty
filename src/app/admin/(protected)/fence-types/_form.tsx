import Image from "next/image";
import { isUpload } from "@/lib/img";
import type { FenceType } from "@/lib/db";

const CATEGORIES: { value: FenceType["category"]; label: string }[] = [
  { value: "2d", label: "2D panel" },
  { value: "3d", label: "3D panel" },
  { value: "pergola", label: "Pergola" },
  { value: "other", label: "Ostatní" },
];

export function FenceTypeForm({
  action,
  initial,
  submitLabel,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action: (formData: FormData) => any;
  initial?: FenceType;
  submitLabel: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-5 max-w-2xl">
      <div className="grid sm:grid-cols-2 gap-5">
        <label className="text-sm font-medium">
          Název
          <input
            name="name"
            required
            defaultValue={initial?.name}
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
          />
        </label>
        <label className="text-sm font-medium">
          Kategorie
          <select
            name="category"
            defaultValue={initial?.category ?? "2d"}
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="text-sm font-medium">
        Tagline (krátký popis do karty)
        <input
          name="tagline"
          defaultValue={initial?.tagline}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <label className="text-sm font-medium">
        Detailní popis
        <textarea
          name="description"
          rows={4}
          defaultValue={initial?.description}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <div className="grid sm:grid-cols-3 gap-5">
        <label className="text-sm font-medium">
          Cena od (Kč)
          <input
            type="number"
            step="1"
            name="startingPrice"
            defaultValue={initial?.startingPrice}
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
          />
        </label>
        <label className="text-sm font-medium">
          Materiál
          <input
            name="material"
            defaultValue={initial?.material}
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
          />
        </label>
        <label className="text-sm font-medium">
          Výška
          <input
            name="height"
            defaultValue={initial?.height}
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
          />
        </label>
      </div>

      <label className="text-sm font-medium">
        Vlastnosti (jedna na řádek)
        <textarea
          name="features"
          rows={4}
          defaultValue={initial?.features.join("\n")}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream font-mono focus:outline-none focus:border-accent"
        />
      </label>

      <div className="grid sm:grid-cols-2 gap-5 items-end">
        <label className="text-sm font-medium">
          Pořadí (menší = dřív)
          <input
            type="number"
            name="order"
            defaultValue={initial?.order ?? 0}
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium pb-2">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={initial?.featured}
            className="h-4 w-4 rounded border-line accent-[#c07d59]"
          />
          Doporučené (zvýraznit)
        </label>
      </div>

      <div className="border-t border-line pt-5">
        <label className="text-sm font-medium block">
          Hlavní fotka
          {initial?.image && (
            <div className="relative mt-2 h-28 w-40 overflow-hidden rounded-lg bg-ink">
              <Image src={initial.image} unoptimized={isUpload(initial.image)} alt="" fill className="object-cover" />
            </div>
          )}
          <input
            type="file"
            name="imageFile"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="mt-2 block text-sm text-muted"
          />
          <span className="text-xs text-muted">
            {initial ? "Nahraj jen pokud chceš fotku nahradit." : "Povinné pro nový záznam."}
          </span>
        </label>
      </div>

      <div>
        <label className="text-sm font-medium block">Galerie (více fotek pro detail stránku)</label>
        {initial && initial.gallery.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-3">
            {initial.gallery.map((src) => (
              <label key={src} className="relative block cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="keepGallery"
                  value={src}
                  defaultChecked
                  className="peer sr-only"
                />
                <div className="relative h-20 w-28 overflow-hidden rounded-lg bg-ink peer-[&:not(:checked)]:opacity-30 peer-[&:not(:checked)]:grayscale transition">
                  <Image src={src} unoptimized={isUpload(src)} alt="" fill className="object-cover" />
                </div>
                <span className="mt-1 hidden w-28 items-center justify-center rounded-full border border-line px-2 py-1 text-center text-xs text-muted hover:border-red-400/60 hover:text-red-400 peer-checked:flex">
                  ✕ Odstranit
                </span>
                <span className="mt-1 hidden w-28 items-center justify-center rounded-full border border-red-400/60 bg-red-400/10 px-2 py-1 text-center text-xs text-red-400 peer-[&:not(:checked)]:flex">
                  ↺ Vrátit zpět
                </span>
              </label>
            ))}
          </div>
        )}
        <input
          type="file"
          name="galleryFiles"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="mt-2 block text-sm text-muted"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink hover:bg-accent-hover"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
