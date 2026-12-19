# MV Ploty — web

Next.js (App Router) web pro MV Ploty. Vlastní SQLite databáze (bez
externí platformy/kreditů), admin rozhraní pro správu ceníku, zakázek
a nabídky.

## Spuštění lokálně

```bash
npm install
npm run dev
```

Web běží na http://localhost:3000, administrace na
http://localhost:3000/admin.

Přihlašovací heslo je v `.env.local` (`ADMIN_PASSWORD`). Tenhle soubor
se necommituje do gitu — při nasazení na server ho vytvoř ručně (viz
níže) nebo zkopíruj bezpečným kanálem, ne přes git.

## Co je kde

- `src/app/` — veřejné stránky (homepage, `/plot/[slug]`, `/reference`)
- `src/app/admin/` — administrace (chráněná loginem)
  - `login/` — přihlašovací stránka (bez guardu)
  - `(protected)/` — vše ostatní, chráněné `requireAdmin()`
- `src/lib/db.ts` — SQLite databáze + CRUD (typy plotů, zakázky, služby)
- `src/lib/auth.ts` — jednoduché heslové přihlášení (podepsaná cookie)
- `src/lib/uploads.ts` — ukládání nahraných fotek do `public/uploads/`
- `data/app.db` — SQLite soubor (vzniká automaticky, **není v gitu**)
- `public/uploads/` — nahrané fotky (**není v gitu**)

Při prvním spuštění se databáze sama naplní 4 vzorovými typy plotů a
3 položkami nabídky (placeholder obsah k přepsání v adminu).

## Administrace — co jde upravovat

- **Ceník (typy plotů)** — název, kategorie, popis, cena, materiál,
  výška, vlastnosti, hlavní foto + galerie na detail stránku
- **Zakázky / reference** — název, lokalita, popis, libovolný počet
  fotek (zobrazí se na `/reference` a na homepage)
- **Co nabízíme** — krátké body na homepage (např. "Návrh na míru")

## Nasazení na Forpsi

Potřebuješ Node.js hosting (VPS/vlastní server s Node 22+, kvůli
`node:sqlite`), ne klasický sdílený PHP hosting. Postup:

```bash
npm install
npm run build
npm run start   # nebo přes pm2 / systemd service
```

Na serveru vytvoř `.env.local` (nebo systémové env proměnné):

```
ADMIN_PASSWORD=<silné heslo>
SESSION_SECRET=<výstup: openssl rand -hex 32>
```

**Persistentní data:** `data/` (SQLite databáze) a `public/uploads/`
(fotky) musí přežít redeploy — nasaď je mimo adresář, který se maže
při každém buildu, a pravidelně je zálohuj (např. `rsync` na jiný
disk). Přijdou-li o ně, přijdeš o ceník i fotky zakázek.

## Nasazení na Cloudflare Workers

Web běží na Cloudflare Workers přes [OpenNext](https://opennext.js.org/cloudflare):

- **Databáze:** Cloudflare D1 `mvploty-db` (binding `DB`). Schéma a výchozí obsah jsou v `migrations/`.
- **Nahrané fotky:** Cloudflare R2 `mvploty-uploads` (binding `UPLOADS`; pokud chybí, založí ho při buildu `scripts/ensure-r2.mjs`), servírované na `/uploads/<soubor>`.
- **Secrets** (Cloudflare dashboard → Settings → Variables and Secrets): `ADMIN_PASSWORD`, `SESSION_SECRET`,
  `RECAPTCHA_SECRET_KEY`. `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` musí být nastavená jako **build** proměnná.
- **E-mail o nové poptávce** (`src/lib/mail.ts`): odchází přes SMTP Seznamu (`smtp.seznam.cz:465`).
  Secrets `SMTP_USER` (např. `mvploty@seznam.cz`) a `SMTP_PASS` (heslo, při dvoufázovém ověření
  „heslo pro aplikace“). Volitelně `NOTIFY_TO`, pokud mají poptávky chodit jinam než na `SMTP_USER`.
  Bez nich se poptávka jen uloží do databáze. „Odpovědět“ v e-mailu jde rovnou zákazníkovi.

Příkazy:

```bash
npm run db:migrate:local    # lokální D1 (poprvé před `npm run dev`)
npm run dev                 # vývoj, bindingy emuluje wrangler
npm run preview             # build + běh jako skutečný Worker na localhostu
npm run deploy              # build + deploy (prázdnou D1 web při prvním požadavku založí sám)
npm run db:migrate:remote   # jen migrace produkční D1
```

Lokální hesla pro `preview` patří do `.dev.vars` (stejný formát jako `.env.local`, není v gitu).
