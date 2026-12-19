import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { slugify } from "./slug";

const DATA_DIR = path.join(process.cwd(), "data");
mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, "app.db"));
// Next.js buildí/rendruje ve více paralelních worker procesech, které při
// prvním spuštění sáhnou na stejný soubor současně (schema + seed) — busy_timeout
// musí být úplně první příkaz, ať platí i pro samotné přepnutí do WAL režimu.
db.exec("PRAGMA busy_timeout = 10000;");
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

function ensureColumn(table: string, column: string, ddl: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (cols.some((c) => c.name === column)) return;
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  } catch (err) {
    // Souběžný worker proces mohl sloupec přidat mezi kontrolou a ALTER TABLE — v pořádku.
    if (!(err instanceof Error) || !err.message.includes("duplicate column name")) {
      throw err;
    }
  }
}

db.exec(`
  CREATE TABLE IF NOT EXISTS fence_types (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    gallery TEXT NOT NULL DEFAULT '[]',
    schematic_url TEXT,
    starting_price REAL NOT NULL DEFAULT 0,
    material TEXT NOT NULL DEFAULT '',
    height TEXT NOT NULL DEFAULT '',
    features TEXT NOT NULL DEFAULT '[]',
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    photos TEXT NOT NULL DEFAULT '[]',
    published INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    fence_type TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    handled INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

// --- Migrace pro projects (zakázky) o kategorii/rok/materiál/citaci klienta ---
ensureColumn("projects", "category", "category TEXT NOT NULL DEFAULT 'other'");
ensureColumn("projects", "year", "year TEXT NOT NULL DEFAULT ''");
ensureColumn("projects", "material", "material TEXT NOT NULL DEFAULT ''");
ensureColumn("projects", "quote", "quote TEXT NOT NULL DEFAULT ''");

// --- Seed on first run (reálný obsah stažený z původního base44 webu) ---
// Celé seedování běží v jedné transakci s okamžitým zámkem (BEGIN IMMEDIATE),
// aby paralelní worker procesy Next.js buildu neviděly stejné "je to prázdné"
// a nepokoušely se vložit data dvakrát zároveň.
db.exec("BEGIN IMMEDIATE");

const fenceCount = db
  .prepare("SELECT COUNT(*) as c FROM fence_types")
  .get() as { c: number };

if (fenceCount.c === 0) {
  const now = new Date().toISOString();
  const seed = [
    {
      name: "Ploty 2D panel",
      category: "2d",
      tagline: "Svařované panely s hladkým povrchem — čistá linie a nízká cena.",
      description:
        "2D svařované panely s hladkým povrchem představují ekonomické a elegantní oplocení. Pozinkovaný a práškově lakovaný materiál zajišťuje dlouhou životnost.",
      image: "/images/fence-types/2d-panel.png",
      startingPrice: 650,
      material: "Svařované panely, pozink + práškový lak",
      height: "1,5–2,0 m",
      features: [
        "Hladký povrch bez V profilů",
        "Pevnost a odolnost",
        "Vhodné pro rodinné domy i areály",
      ],
      featured: false,
      order: 1,
    },
    {
      name: "Ploty 3D panel",
      category: "3d",
      tagline: "3D panely s V profily pro vyšší pevnost a moderní vzhled.",
      description:
        "3D svařované panely s vertikálními V profily nabízejí vyšší pevnost a moderní prostorový vzhled. Ideální volba pro reprezentativní oplocení.",
      image: "/images/fence-types/3d-panel.png",
      startingPrice: 850,
      material: "3D svařované panely, pozink + komaxit",
      height: "1,5–2,5 m",
      features: [
        "V profily pro vyšší stabilitu",
        "Moderní prostorový vzhled",
        "Dlouhá životnost povrchové úpravy",
      ],
      featured: true,
      order: 2,
    },
    {
      name: "Pergoly",
      category: "pergola",
      tagline: "Pergoly na míru — hliník, ocel i dřevěný rošt.",
      description:
        "Pergoly na klíč s konstrukcí z hliníku nebo oceli a střechou z dřevěného či hliníkového roštu. Poskytují stín, prostor pro posezení a architektonický akcent zahrady.",
      image: "/images/fence-types/pergoly.png",
      startingPrice: 12000,
      material: "Hliník / ocel + dřevěný rošt",
      height: "Na míru",
      features: [
        "Konstrukce na míru",
        "Stínící rošt nebo lamely",
        "Možnost osazení pláštěním",
      ],
      featured: true,
      order: 3,
    },
    {
      name: "Dřevěné ploty",
      category: "other",
      tagline: "Dřevěné roštové ploty pro teplý a přírodní vzhled.",
      description:
        "Dřevěné ploty s roštovými výplněmi a ocelovým rámem v antracitovém provedení. Teplý přírodní vzhled, který ladí s moderní i klasickou architekturou.",
      image: "/images/fence-types/drevene.png",
      startingPrice: 1100,
      material: "Ocelový rám + dřevěný rošt",
      height: "1,6–2,0 m",
      features: [
        "Přírodní vzhled",
        "Ocelový rám pro stabilitu",
        "Možnost nátěru dřeva na přání",
      ],
      featured: false,
      order: 4,
    },
  ];

  const insert = db.prepare(`
    INSERT OR IGNORE INTO fence_types
      (id, slug, name, category, tagline, description, image, gallery, schematic_url,
       starting_price, material, height, features, featured, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const f of seed) {
    insert.run(
      randomUUID(),
      slugify(f.name),
      f.name,
      f.category,
      f.tagline,
      f.description,
      f.image,
      JSON.stringify([]),
      null,
      f.startingPrice,
      f.material,
      f.height,
      JSON.stringify(f.features),
      f.featured ? 1 : 0,
      f.order,
      now,
      now
    );
  }

  const insertService = db.prepare(`
    INSERT OR IGNORE INTO services (id, title, description, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const seedServices = [
    { title: "Návrh na míru", description: "Zaměření a návrh oplocení podle pozemku a přání zákazníka." },
    { title: "Realizace na klíč", description: "Od výkopu po finální montáž — vše zajistíme sami." },
    { title: "Záruka na materiál i práci", description: "Kvalitní materiály s dlouhou životností a zárukou." },
  ];
  seedServices.forEach((s, i) =>
    insertService.run(randomUUID(), s.title, s.description, i + 1, now, now)
  );
}

const projectCount = db.prepare("SELECT COUNT(*) as c FROM projects").get() as { c: number };
if (projectCount.c === 0) {
  const now = new Date().toISOString();
  const seedProjects = [
    {
      title: "3D plot na svahu — rodinný dům",
      category: "3d",
      year: "2024",
      location: "České Budějovice",
      description:
        "Realizace 3D panelového oplocení na svažitém pozemku s ocelovými sloupky a dřevěnými překrytími. Plot kopíruje terén a zvýrazňuje linii pozemku.",
      material: "3D panely anticit, ocelové sloupky, dřevěné prvky",
      quote: "Plot sleduje svah přesně podle našich představ. Práce byla čistá a rychlá.",
      photos: ["/images/fence-types/zakazka-svah.png"],
      order: 1,
    },
    {
      title: "Dřevěný roštový plot",
      category: "other",
      year: "2024",
      location: "Třeboň",
      description:
        "Dřevěný roštový plot s ocelovým rámem v anticitovém provedení obklopuje moderní zahradu. Teplý dřevěný akcent v kombinaci s kovem.",
      material: "Ocelový rám anticit, dřevěný rošt",
      quote: "Konečně plot, který ladí s naším domem. Děkujeme za precizní práci.",
      photos: ["/images/fence-types/drevene.png"],
      order: 2,
    },
    {
      title: "Pergola s louvrovanou střechou",
      category: "pergola",
      year: "2025",
      location: "Blatná",
      description:
        "Pergola s hliníkovými lamelami a integrovaným osvětlením vytvořila venkovní obývací prostor pro celoroční posezení.",
      material: "Hliníková konstrukce, louvrovaná střecha, LED osvětlení",
      quote: "Posezení venku je teď radost i za deště. Pergola je pevná a krásná.",
      photos: ["/images/fence-types/zakazka-pergola-louvre.png"],
      order: 3,
    },
    {
      title: "Pergola u rodinného domu",
      category: "pergola",
      year: "2025",
      location: "Prachatice",
      description:
        "Dřevěná pergola s ocelovým rámem jako přístřešek nad terasou. Lineární stínění a teplé dřevo tvoří klidný venkovní prostor.",
      material: "Ocelový rám, dřevěný rošt střechy",
      quote: "Profesionální přístup od návrhu po montáž. Doporučujeme.",
      photos: ["/images/fence-types/pergoly.png"],
      order: 4,
    },
  ];

  const insertProject = db.prepare(`
    INSERT OR IGNORE INTO projects
      (id, slug, title, category, year, description, location, material, quote, photos, published, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of seedProjects) {
    insertProject.run(
      randomUUID(),
      slugify(p.title),
      p.title,
      p.category,
      p.year,
      p.description,
      p.location,
      p.material,
      p.quote,
      JSON.stringify(p.photos),
      1,
      p.order,
      now,
      now
    );
  }
}

const settingsRow = db.prepare("SELECT id FROM settings WHERE id = 'main'").get();
if (!settingsRow) {
  const now = new Date().toISOString();
  const defaults: SiteSettings = {
    heroEyebrow: "MV Ploty · Jihočeský kraj",
    heroTitle: "Definujeme váš horizont",
    heroSubtitle:
      "Ploty a pergoly na klíč v celém Jihočeském kraji. Oplotíme a postavíme vaši stavbu dle vašich požadavků a tím zajistíme vaše soukromí a pohodlí.",
    heroImage: "/images/fence-types/hero.png",
    aboutTitle: "Stavíme ploty a pergoly na klíč",
    aboutText:
      "MV Ploty je rodinná firma specializující se na kompletní realizace plotů a pergol v celém Jihočeském kraji. Spoléháme na ověřené dodavatele materiálů a na precizní řemeslo — od zaměření až po poslední svařovací šev. Každý projekt bereme jako architektonické dílo, které doplňuje váš dům i zahradu.",
    aboutImage: "/images/fence-types/about-detail.png",
    steps: [
      { title: "Příjezd a zaměření", description: "Přijedeme, poradíme a zaměříme objekt přímo na místě." },
      { title: "Cenová nabídka", description: "Připravíme transparentní nabídku a dodáme materiál od ověřených dodavatelů." },
      { title: "Realizace", description: "Postavíme s úsměvem — precizně, čistě a v termínu." },
    ],
    phone: "728 153 693",
    email: "mvploty@email.cz",
    coverageArea: "Celý Jihočeský kraj a okolí",
  };
  db.prepare("INSERT OR IGNORE INTO settings (id, data, updated_at) VALUES ('main', ?, ?)").run(
    JSON.stringify(defaults),
    now
  );
}

db.exec("COMMIT");

// --- Types ---
export type FenceCategory = "2d" | "3d" | "pergola" | "other";

export interface FenceType {
  id: string;
  slug: string;
  name: string;
  category: FenceCategory;
  tagline: string;
  description: string;
  image: string;
  gallery: string[];
  schematicUrl: string | null;
  startingPrice: number;
  material: string;
  height: string;
  features: string[];
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: FenceCategory;
  year: string;
  description: string;
  location: string;
  material: string;
  quote: string;
  photos: string[];
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutTitle: string;
  aboutText: string;
  aboutImage: string;
  steps: { title: string; description: string }[];
  phone: string;
  email: string;
  coverageArea: string;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  fenceType: string;
  message: string;
  handled: boolean;
  createdAt: string;
}

// --- Row mappers ---
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToFenceType(row: any): FenceType {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    tagline: row.tagline,
    description: row.description,
    image: row.image,
    gallery: JSON.parse(row.gallery || "[]"),
    schematicUrl: row.schematic_url,
    startingPrice: row.starting_price,
    material: row.material,
    height: row.height,
    features: JSON.parse(row.features || "[]"),
    featured: !!row.featured,
    order: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToProject(row: any): Project {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    year: row.year,
    description: row.description,
    location: row.location,
    material: row.material,
    quote: row.quote,
    photos: JSON.parse(row.photos || "[]"),
    published: !!row.published,
    order: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToService(row: any): Service {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    order: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToInquiry(row: any): Inquiry {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    fenceType: row.fence_type,
    message: row.message,
    handled: !!row.handled,
    createdAt: row.created_at,
  };
}

function uniqueSlug(table: "fence_types" | "projects", base: string, excludeId?: string): string {
  let candidate = base || "polozka";
  let i = 2;
  for (;;) {
    const row = db
      .prepare(`SELECT id FROM ${table} WHERE slug = ?`)
      .get(candidate) as { id: string } | undefined;
    if (!row || row.id === excludeId) return candidate;
    candidate = `${base}-${i++}`;
  }
}

// --- FenceType CRUD ---
export const fenceTypesRepo = {
  list(): FenceType[] {
    const rows = db
      .prepare("SELECT * FROM fence_types ORDER BY sort_order ASC, created_at ASC")
      .all();
    return rows.map(rowToFenceType);
  },
  getBySlug(slug: string): FenceType | null {
    const row = db.prepare("SELECT * FROM fence_types WHERE slug = ?").get(slug);
    return row ? rowToFenceType(row) : null;
  },
  getById(id: string): FenceType | null {
    const row = db.prepare("SELECT * FROM fence_types WHERE id = ?").get(id);
    return row ? rowToFenceType(row) : null;
  },
  create(input: Omit<FenceType, "id" | "slug" | "createdAt" | "updatedAt">): FenceType {
    const now = new Date().toISOString();
    const id = randomUUID();
    const slug = uniqueSlug("fence_types", slugify(input.name));
    db.prepare(`
      INSERT INTO fence_types
        (id, slug, name, category, tagline, description, image, gallery, schematic_url,
         starting_price, material, height, features, featured, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, slug, input.name, input.category, input.tagline, input.description,
      input.image, JSON.stringify(input.gallery), input.schematicUrl,
      input.startingPrice, input.material, input.height, JSON.stringify(input.features),
      input.featured ? 1 : 0, input.order, now, now
    );
    return this.getById(id)!;
  },
  update(id: string, input: Omit<FenceType, "id" | "slug" | "createdAt" | "updatedAt">): FenceType {
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE fence_types SET
        name = ?, category = ?, tagline = ?, description = ?, image = ?, gallery = ?,
        schematic_url = ?, starting_price = ?, material = ?, height = ?, features = ?,
        featured = ?, sort_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      input.name, input.category, input.tagline, input.description, input.image,
      JSON.stringify(input.gallery), input.schematicUrl, input.startingPrice,
      input.material, input.height, JSON.stringify(input.features),
      input.featured ? 1 : 0, input.order, now, id
    );
    return this.getById(id)!;
  },
  delete(id: string) {
    db.prepare("DELETE FROM fence_types WHERE id = ?").run(id);
  },
};

// --- Project (zakázka) CRUD ---
export const projectsRepo = {
  list(): Project[] {
    const rows = db
      .prepare("SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC")
      .all();
    return rows.map(rowToProject);
  },
  listPublished(): Project[] {
    return this.list().filter((p) => p.published);
  },
  getBySlug(slug: string): Project | null {
    const row = db.prepare("SELECT * FROM projects WHERE slug = ?").get(slug);
    return row ? rowToProject(row) : null;
  },
  getById(id: string): Project | null {
    const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
    return row ? rowToProject(row) : null;
  },
  create(input: Omit<Project, "id" | "slug" | "createdAt" | "updatedAt">): Project {
    const now = new Date().toISOString();
    const id = randomUUID();
    const slug = uniqueSlug("projects", slugify(input.title));
    db.prepare(`
      INSERT INTO projects (id, slug, title, category, year, description, location, material, quote, photos, published, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, slug, input.title, input.category, input.year, input.description, input.location,
      input.material, input.quote, JSON.stringify(input.photos), input.published ? 1 : 0,
      input.order, now, now
    );
    return this.getById(id)!;
  },
  update(id: string, input: Omit<Project, "id" | "slug" | "createdAt" | "updatedAt">): Project {
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE projects SET
        title = ?, category = ?, year = ?, description = ?, location = ?, material = ?, quote = ?,
        photos = ?, published = ?, sort_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      input.title, input.category, input.year, input.description, input.location,
      input.material, input.quote, JSON.stringify(input.photos),
      input.published ? 1 : 0, input.order, now, id
    );
    return this.getById(id)!;
  },
  delete(id: string) {
    db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  },
};

// --- Service CRUD ---
export const servicesRepo = {
  list(): Service[] {
    const rows = db
      .prepare("SELECT * FROM services ORDER BY sort_order ASC, created_at ASC")
      .all();
    return rows.map(rowToService);
  },
  getById(id: string): Service | null {
    const row = db.prepare("SELECT * FROM services WHERE id = ?").get(id);
    return row ? rowToService(row) : null;
  },
  create(input: Omit<Service, "id" | "createdAt" | "updatedAt">): Service {
    const now = new Date().toISOString();
    const id = randomUUID();
    db.prepare(`
      INSERT INTO services (id, title, description, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, input.title, input.description, input.order, now, now);
    return this.getById(id)!;
  },
  update(id: string, input: Omit<Service, "id" | "createdAt" | "updatedAt">): Service {
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE services SET title = ?, description = ?, sort_order = ?, updated_at = ? WHERE id = ?
    `).run(input.title, input.description, input.order, now, id);
    return this.getById(id)!;
  },
  delete(id: string) {
    db.prepare("DELETE FROM services WHERE id = ?").run(id);
  },
};

// --- Settings (obsah webu) ---
const DEFAULT_SETTINGS: SiteSettings = {
  heroEyebrow: "MV Ploty",
  heroTitle: "Ploty a pergoly na klíč",
  heroSubtitle: "",
  heroImage: "",
  aboutTitle: "",
  aboutText: "",
  aboutImage: "",
  steps: [],
  phone: "",
  email: "",
  coverageArea: "",
};

export const settingsRepo = {
  get(): SiteSettings {
    const row = db.prepare("SELECT data FROM settings WHERE id = 'main'").get() as
      | { data: string }
      | undefined;
    if (!row) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(row.data) };
  },
  update(data: SiteSettings) {
    const now = new Date().toISOString();
    db.prepare(
      "INSERT INTO settings (id, data, updated_at) VALUES ('main', ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at"
    ).run(JSON.stringify(data), now);
  },
};

// --- Inquiries (poptávky) ---
export const inquiriesRepo = {
  list(): Inquiry[] {
    const rows = db.prepare("SELECT * FROM inquiries ORDER BY created_at DESC").all();
    return rows.map(rowToInquiry);
  },
  create(input: Omit<Inquiry, "id" | "createdAt" | "handled">): Inquiry {
    const now = new Date().toISOString();
    const id = randomUUID();
    db.prepare(`
      INSERT INTO inquiries (id, name, phone, email, fence_type, message, handled, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).run(id, input.name, input.phone, input.email, input.fenceType, input.message, now);
    return rowToInquiry(db.prepare("SELECT * FROM inquiries WHERE id = ?").get(id));
  },
  setHandled(id: string, handled: boolean) {
    db.prepare("UPDATE inquiries SET handled = ? WHERE id = ?").run(handled ? 1 : 0, id);
  },
  delete(id: string) {
    db.prepare("DELETE FROM inquiries WHERE id = ?").run(id);
  },
};
