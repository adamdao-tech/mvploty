import Image from "next/image";
import { isUpload } from "@/lib/img";
import { settingsRepo } from "@/lib/db";
import { updateSettingsAction } from "../../actions";

export default async function AdminSettingsPage() {
  const s = await settingsRepo.get();

  return (
    <div>
      <h1 className="font-display text-2xl font-medium">Obsah webu</h1>
      <p className="mt-1 text-muted">Hlavní texty a fotky homepage.</p>

      <form action={updateSettingsAction} className="mt-8 flex flex-col gap-10 max-w-2xl">
        <section>
          <h2 className="text-xs uppercase tracking-widest text-accent">Hero — úvodní sekce</h2>
          <div className="mt-4 flex flex-col gap-4">
            <label className="text-sm font-medium">
              Eyebrow (malý text nad nadpisem)
              <input
                name="heroEyebrow"
                defaultValue={s.heroEyebrow}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
            <label className="text-sm font-medium">
              Hlavní nadpis
              <input
                name="heroTitle"
                defaultValue={s.heroTitle}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
            <label className="text-sm font-medium">
              Podnadpis
              <textarea
                name="heroSubtitle"
                rows={3}
                defaultValue={s.heroSubtitle}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
            <label className="text-sm font-medium block">
              Fotka hero
              {s.heroImage && (
                <div className="relative mt-2 h-40 w-64 overflow-hidden rounded-lg bg-ink">
                  <Image src={s.heroImage} unoptimized={isUpload(s.heroImage)} alt="" fill className="object-cover" />
                </div>
              )}
              <input
                type="file"
                name="heroImageFile"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="mt-2 block text-sm text-muted"
              />
            </label>
          </div>
        </section>

        <section className="border-t border-line pt-8">
          <h2 className="text-xs uppercase tracking-widest text-accent">O nás / studio</h2>
          <div className="mt-4 flex flex-col gap-4">
            <label className="text-sm font-medium">
              Nadpis
              <input
                name="aboutTitle"
                defaultValue={s.aboutTitle}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
            <label className="text-sm font-medium">
              Text
              <textarea
                name="aboutText"
                rows={4}
                defaultValue={s.aboutText}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
            <label className="text-sm font-medium block">
              Fotka
              {s.aboutImage && (
                <div className="relative mt-2 h-40 w-64 overflow-hidden rounded-lg bg-ink">
                  <Image src={s.aboutImage} unoptimized={isUpload(s.aboutImage)} alt="" fill className="object-cover" />
                </div>
              )}
              <input
                type="file"
                name="aboutImageFile"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="mt-2 block text-sm text-muted"
              />
            </label>
          </div>
        </section>

        <section className="border-t border-line pt-8">
          <h2 className="text-xs uppercase tracking-widest text-accent">Jak to probíhá (3 kroky)</h2>
          <div className="mt-4 flex flex-col gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="grid sm:grid-cols-2 gap-3">
                <label className="text-sm font-medium">
                  Krok {i + 1} — název
                  <input
                    name={`stepTitle${i}`}
                    defaultValue={s.steps[i]?.title}
                    className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
                  />
                </label>
                <label className="text-sm font-medium">
                  Krok {i + 1} — popis
                  <input
                    name={`stepDescription${i}`}
                    defaultValue={s.steps[i]?.description}
                    className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
                  />
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-line pt-8">
          <h2 className="text-xs uppercase tracking-widest text-accent">Kontakt</h2>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-medium">
              Telefon
              <input
                name="phone"
                defaultValue={s.phone}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
            <label className="text-sm font-medium">
              E-mail
              <input
                name="email"
                defaultValue={s.email}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Oblast působnosti
              <input
                name="coverageArea"
                defaultValue={s.coverageArea}
                className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
              />
            </label>
          </div>
        </section>

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink hover:bg-accent-hover"
          >
            Uložit změny
          </button>
        </div>
      </form>
    </div>
  );
}
