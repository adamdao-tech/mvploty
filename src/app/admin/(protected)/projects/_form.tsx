import Image from "next/image";
import { isUpload } from "@/lib/img";
import type { Project, FenceCategory } from "@/lib/db";

const CATEGORIES: { value: FenceCategory; label: string }[] = [
  { value: "2d", label: "2D panel" },
  { value: "3d", label: "3D panel" },
  { value: "pergola", label: "Pergola" },
  { value: "other", label: "Jiné" },
];

export function ProjectForm({
  action,
  initial,
  submitLabel,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action: (formData: FormData) => any;
  initial?: Project;
  submitLabel: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-5 max-w-2xl">
      <label className="text-sm font-medium">
        Název zakázky
        <input
          name="title"
          required
          defaultValue={initial?.title}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <div className="grid sm:grid-cols-3 gap-5">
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
        <label className="text-sm font-medium">
          Rok
          <input
            name="year"
            defaultValue={initial?.year}
            placeholder="2026"
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
          />
        </label>
        <label className="text-sm font-medium">
          Lokalita
          <input
            name="location"
            defaultValue={initial?.location}
            placeholder="např. Třeboň"
            className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
          />
        </label>
      </div>

      <label className="text-sm font-medium">
        Popis realizace
        <textarea
          name="description"
          rows={4}
          defaultValue={initial?.description}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <label className="text-sm font-medium">
        Materiál
        <input
          name="material"
          defaultValue={initial?.material}
          placeholder="např. 3D panely anticit, ocelové sloupky"
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <label className="text-sm font-medium">
        Citace zákazníka (nepovinné)
        <textarea
          name="quote"
          rows={2}
          defaultValue={initial?.quote}
          placeholder="„Profesionální přístup od návrhu po montáž.“"
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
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
            name="published"
            defaultChecked={initial?.published ?? true}
            className="h-4 w-4 rounded border-line accent-[#c07d59]"
          />
          Zveřejněno na webu
        </label>
      </div>

      <div className="border-t border-line pt-5">
        <label className="text-sm font-medium block">Fotky zakázky</label>
        {initial && initial.photos.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-3">
            {initial.photos.map((src) => (
              <label key={src} className="relative block cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="keepPhotos"
                  value={src}
                  defaultChecked
                  className="peer sr-only"
                />
                <div className="relative h-20 w-28 overflow-hidden rounded-lg bg-panel peer-[&:not(:checked)]:opacity-30 peer-[&:not(:checked)]:grayscale transition">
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
          name="photoFiles"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="mt-2 block text-sm text-muted"
        />
        <span className="text-xs text-muted">Můžeš vybrat víc fotek najednou.</span>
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
