import Image from "next/image";
import { isUpload } from "@/lib/img";
import Link from "next/link";
import Script from "next/script";
import {
  fenceTypesRepo,
  projectsRepo,
  settingsRepo,
  type FenceCategory,
} from "@/lib/db";
import { createInquiryAction } from "./actions";

const fenceCategoryBadge: Record<FenceCategory, string> = {
  "2d": "2D panel",
  "3d": "3D panel",
  pergola: "Pergola",
  other: "Jiné",
};

const projectCategoryBadge: Record<FenceCategory, string> = {
  "2d": "2D",
  "3d": "3D",
  pergola: "Pergola",
  other: "Jiné",
};

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;
  const fenceTypes = await fenceTypesRepo.list();
  const projects = await projectsRepo.listPublished();
  const settings = await settingsRepo.get();

  return (
    <>
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-end overflow-hidden">
        {settings.heroImage && (
          <>
            <Image
              src={settings.heroImage} unoptimized={isUpload(settings.heroImage)}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
          </>
        )}
        <div className="relative mx-auto max-w-6xl w-full px-6 pb-20 pt-40">
          {settings.heroEyebrow && (
            <p className="text-xs uppercase tracking-[0.2em] text-accent">
              {settings.heroEyebrow}
            </p>
          )}
          <h1 className="mt-4 font-display font-medium uppercase leading-[0.95] tracking-tight text-5xl sm:text-6xl lg:text-8xl max-w-4xl">
            {settings.heroTitle}
          </h1>
          {settings.heroSubtitle && (
            <p className="mt-6 max-w-xl text-muted text-base sm:text-lg">
              {settings.heroSubtitle}
            </p>
          )}
          <Link
            href="#nabidka"
            className="mt-10 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-cream hover:text-accent transition-colors"
          >
            Prozkoumat ↓
          </Link>
        </div>

        <Link
          href="#kontakt"
          className="fixed bottom-6 left-6 z-30 rounded-full bg-accent px-6 py-3 text-xs font-medium uppercase tracking-widest text-ink hover:bg-accent-hover transition-colors shadow-lg"
        >
          Poptat nabídku
        </Link>
      </section>

      {/* NABÍDKA */}
      <section id="nabidka" className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">01 — Nabídka</p>
        <h2 className="mt-3 font-display font-medium text-3xl sm:text-4xl">Druhy plotů</h2>
        <p className="mt-3 text-muted max-w-xl">
          Technicky precizní řešení pro každý objekt. Vyberte druh pro detail a celou fotogalerii.
        </p>

        <div className="mt-14 grid gap-px sm:grid-cols-2 lg:grid-cols-4 bg-line">
          {fenceTypes.map((fence) => (
            <Link
              key={fence.id}
              href={`/plot/${fence.slug}`}
              className="group bg-ink hover:bg-panel transition-colors flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                {fence.image && (
                  <Image
                    src={fence.image} unoptimized={isUpload(fence.image)}
                    alt={fence.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                )}
              </div>
              <div className="p-6 flex flex-col gap-3 flex-1">
                <span className="text-[11px] uppercase tracking-widest text-accent">
                  {fenceCategoryBadge[fence.category]}
                </span>
                <h3 className="font-display text-lg">{fence.name}</h3>
                <p className="text-sm text-muted flex-1">{fence.tagline}</p>
                <div className="text-sm">
                  <span className="text-muted uppercase text-xs tracking-widest mr-2">Od</span>
                  <span className="text-cream font-medium">
                    {fence.startingPrice.toLocaleString("cs-CZ")} Kč
                    {fence.category !== "pergola" && "/m"}
                  </span>
                </div>
                <span className="mt-2 text-[11px] uppercase tracking-widest text-muted group-hover:text-accent transition-colors">
                  Zobrazit detail a galerii →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* REALIZACE */}
      {projects.length > 0 && (
        <section id="realizace" className="border-t border-line bg-panel/40">
          <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
            <p className="text-xs uppercase tracking-[0.2em] text-accent">02 — Realizace</p>
            <h2 className="mt-3 font-display font-medium text-3xl sm:text-4xl">Naše zakázky</h2>

            <div className="mt-14 grid sm:grid-cols-2 gap-8">
              {projects.map((p) => (
                <div key={p.id} className="border border-line bg-ink">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {p.photos[0] && (
                      <Image
                        src={p.photos[0]} unoptimized={isUpload(p.photos[0])}
                        alt={p.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    )}
                    <span className="absolute top-4 left-4 rounded-full bg-ink/85 px-3 py-1 text-[11px] uppercase tracking-widest text-accent">
                      {projectCategoryBadge[p.category]}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-lg">{p.title}</h3>
                      {p.year && <span className="text-xs text-muted shrink-0">{p.year}</span>}
                    </div>
                    {p.location && (
                      <p className="mt-1 text-xs uppercase tracking-widest text-muted">
                        {p.location}
                      </p>
                    )}
                    {p.description && (
                      <p className="mt-4 text-sm text-muted">{p.description}</p>
                    )}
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
            </div>
          </div>
        </section>
      )}

      {/* STUDIO / O NÁS */}
      {(settings.aboutTitle || settings.aboutText) && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32 grid lg:grid-cols-2 gap-16">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent">03 — Studio</p>
              <h2 className="mt-3 font-display font-medium text-3xl sm:text-4xl max-w-md">
                {settings.aboutTitle}
              </h2>
              {settings.aboutText && (
                <p className="mt-6 text-muted max-w-md">{settings.aboutText}</p>
              )}

              {settings.steps.length > 0 && (
                <div className="mt-14">
                  <p className="text-xs uppercase tracking-widest text-muted">Jak to probíhá</p>
                  <div className="mt-6 flex flex-col divide-y divide-line border-t border-line">
                    {settings.steps.map((step, i) => (
                      <div key={i} className="py-6 flex gap-6">
                        <span className="text-accent font-display text-sm shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="font-medium">{step.title}</h3>
                          <p className="mt-1 text-sm text-muted">{step.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {settings.aboutImage && (
              <div className="relative aspect-[4/5] lg:aspect-auto overflow-hidden">
                <Image
                  src={settings.aboutImage} unoptimized={isUpload(settings.aboutImage)}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* KONTAKT */}
      <section id="kontakt" className="border-t border-line bg-panel/40">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32 grid lg:grid-cols-2 gap-16">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-accent">04 — Kontakt</p>
            <h2 className="mt-3 font-display font-medium text-3xl sm:text-5xl leading-[1.05]">
              Přijedeme,
              <br />
              poradíme,
              <br />
              zaměříme.
            </h2>
            <p className="mt-6 text-muted max-w-sm">
              Nezávazně se ozvěte — připravíme cenovou nabídku na míru vaší stavbě.
            </p>
            <div className="mt-10 flex flex-col gap-2 text-sm">
              {settings.phone && <div>{settings.phone}</div>}
              {settings.email && <div>{settings.email}</div>}
              {settings.coverageArea && (
                <div className="text-muted">{settings.coverageArea}</div>
              )}
            </div>
          </div>

          <div className="border border-line bg-ink p-8">
            <p className="text-xs uppercase tracking-widest text-muted">Poptávkový formulář</p>
            <h3 className="mt-2 font-display text-xl">Nezávazná poptávka</h3>

            {sent === "1" && (
              <p className="mt-6 rounded border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
                Děkujeme, poptávku jsme přijali. Ozveme se co nejdřív.
              </p>
            )}
            {error === "1" && (
              <p className="mt-6 rounded border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                Vyplň prosím jméno, telefon a zprávu.
              </p>
            )}
            {error === "captcha" && (
              <p className="mt-6 rounded border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                Potvrď prosím, že nejsi robot, a odešli formulář znovu.
              </p>
            )}

            <form action={createInquiryAction} className="mt-6 flex flex-col gap-4">
              {/* honeypot proti spamu — pro člověka neviditelné */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-xs uppercase tracking-widest text-muted">
                  Jméno *
                  <input
                    name="name"
                    required
                    className="mt-2 w-full border border-line bg-transparent px-3 py-2.5 text-sm text-cream focus:outline-none focus:border-accent"
                  />
                </label>
                <label className="text-xs uppercase tracking-widest text-muted">
                  Telefon *
                  <input
                    name="phone"
                    required
                    className="mt-2 w-full border border-line bg-transparent px-3 py-2.5 text-sm text-cream focus:outline-none focus:border-accent"
                  />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-xs uppercase tracking-widest text-muted">
                  E-mail
                  <input
                    type="email"
                    name="email"
                    className="mt-2 w-full border border-line bg-transparent px-3 py-2.5 text-sm text-cream focus:outline-none focus:border-accent"
                  />
                </label>
                <label className="text-xs uppercase tracking-widest text-muted">
                  Druh plotu
                  <select
                    name="fenceType"
                    defaultValue=""
                    className="mt-2 w-full border border-line bg-ink px-3 py-2.5 text-sm text-cream focus:outline-none focus:border-accent"
                  >
                    <option value="">— vyberte —</option>
                    {fenceTypes.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                    <option value="Jiné / nevím">Jiné / nevím</option>
                  </select>
                </label>
              </div>

              <label className="text-xs uppercase tracking-widest text-muted">
                Zpráva *
                <textarea
                  name="message"
                  required
                  rows={4}
                  placeholder="Popište svůj projekt — lokalita, délka plotu, termín…"
                  className="mt-2 w-full border border-line bg-transparent px-3 py-2.5 text-sm text-cream placeholder:text-muted/60 focus:outline-none focus:border-accent"
                />
              </label>

              {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && (
                <>
                  <Script src="https://www.google.com/recaptcha/api.js" strategy="afterInteractive" />
                  <div
                    className="g-recaptcha"
                    data-sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                    data-theme="dark"
                  />
                </>
              )}

              <button
                type="submit"
                className="mt-2 rounded-full bg-accent px-6 py-3 text-xs font-medium uppercase tracking-widest text-ink hover:bg-accent-hover transition-colors"
              >
                Odeslat poptávku
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
