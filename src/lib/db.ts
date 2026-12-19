import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { slugify } from "./slug";
import { SCHEMA_STATEMENTS } from "./schema.generated";

// Data jsou v Cloudflare D1 (binding "DB" ve wrangler.jsonc).
// Schéma a výchozí obsah: složka migrations/ (wrangler d1 migrations apply).
// Lokálně `next dev` používá emulovanou D1 v .wrangler/state.

// Při prvním požadavku (v každé instanci Workeru) ověří, že databáze má tabulky;
// prázdnou databázi založí a naplní výchozím obsahem z migrations/.
// Všechny příkazy jsou idempotentní (IF NOT EXISTS / INSERT OR IGNORE).
let schemaReady: Promise<void> | null = null;

async function ensureSchema(db: D1Database): Promise<void> {
  const row = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'settings'")
    .first();
  if (row) return;
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));
}

async function getDB(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  if (!env.DB) throw new Error("Chybí D1 binding DB (wrangler.jsonc).");
  if (!schemaReady) {
    schemaReady = ensureSchema(env.DB).catch((err) => {
      schemaReady = null; // příští požadavek to zkusí znovu
      throw err;
    });
  }
  await schemaReady;
  return env.DB;
}

type Param = string | number | null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function all<T = any>(sql: string, ...params: Param[]): Promise<T[]> {
  const db = await getDB();
  const res = await db.prepare(sql).bind(...params).all<T>();
  return res.results ?? [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function first<T = any>(sql: string, ...params: Param[]): Promise<T | null> {
  const db = await getDB();
  return (await db.prepare(sql).bind(...params).first<T>()) ?? null;
}

async function run(sql: string, ...params: Param[]): Promise<void> {
  const db = await getDB();
  await db.prepare(sql).bind(...params).run();
}

const newId = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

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
function parseList(raw: unknown): string[] {
  try {
    const v = JSON.parse(typeof raw === "string" && raw ? raw : "[]");
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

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
    gallery: parseList(row.gallery),
    schematicUrl: row.schematic_url,
    startingPrice: row.starting_price,
    material: row.material,
    height: row.height,
    features: parseList(row.features),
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
    photos: parseList(row.photos),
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

async function uniqueSlug(
  table: "fence_types" | "projects",
  base: string,
  excludeId?: string
): Promise<string> {
  const root = base || "polozka";
  let candidate = root;
  for (let i = 2; ; i++) {
    const row = await first<{ id: string }>(`SELECT id FROM ${table} WHERE slug = ?`, candidate);
    if (!row || row.id === excludeId) return candidate;
    candidate = `${root}-${i}`;
  }
}

type FenceInput = Omit<FenceType, "id" | "slug" | "createdAt" | "updatedAt">;
type ProjectInput = Omit<Project, "id" | "slug" | "createdAt" | "updatedAt">;
type ServiceInput = Omit<Service, "id" | "createdAt" | "updatedAt">;

// --- FenceType CRUD ---
export const fenceTypesRepo = {
  async list(): Promise<FenceType[]> {
    const rows = await all("SELECT * FROM fence_types ORDER BY sort_order ASC, created_at ASC");
    return rows.map(rowToFenceType);
  },
  async getBySlug(slug: string): Promise<FenceType | null> {
    const row = await first("SELECT * FROM fence_types WHERE slug = ?", slug);
    return row ? rowToFenceType(row) : null;
  },
  async getById(id: string): Promise<FenceType | null> {
    const row = await first("SELECT * FROM fence_types WHERE id = ?", id);
    return row ? rowToFenceType(row) : null;
  },
  async create(input: FenceInput): Promise<FenceType> {
    const now = nowIso();
    const id = newId();
    const slug = await uniqueSlug("fence_types", slugify(input.name));
    await run(
      `INSERT INTO fence_types
        (id, slug, name, category, tagline, description, image, gallery, schematic_url,
         starting_price, material, height, features, featured, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, slug, input.name, input.category, input.tagline, input.description,
      input.image, JSON.stringify(input.gallery), input.schematicUrl,
      input.startingPrice, input.material, input.height, JSON.stringify(input.features),
      input.featured ? 1 : 0, input.order, now, now
    );
    return (await this.getById(id))!;
  },
  async update(id: string, input: FenceInput): Promise<FenceType | null> {
    await run(
      `UPDATE fence_types SET
        name = ?, category = ?, tagline = ?, description = ?, image = ?, gallery = ?,
        schematic_url = ?, starting_price = ?, material = ?, height = ?, features = ?,
        featured = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`,
      input.name, input.category, input.tagline, input.description, input.image,
      JSON.stringify(input.gallery), input.schematicUrl, input.startingPrice,
      input.material, input.height, JSON.stringify(input.features),
      input.featured ? 1 : 0, input.order, nowIso(), id
    );
    return this.getById(id);
  },
  async delete(id: string): Promise<void> {
    await run("DELETE FROM fence_types WHERE id = ?", id);
  },
};

// --- Project (zakázka) CRUD ---
export const projectsRepo = {
  async list(): Promise<Project[]> {
    const rows = await all("SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC");
    return rows.map(rowToProject);
  },
  async listPublished(): Promise<Project[]> {
    const rows = await all(
      "SELECT * FROM projects WHERE published = 1 ORDER BY sort_order ASC, created_at DESC"
    );
    return rows.map(rowToProject);
  },
  async getBySlug(slug: string): Promise<Project | null> {
    const row = await first("SELECT * FROM projects WHERE slug = ?", slug);
    return row ? rowToProject(row) : null;
  },
  async getById(id: string): Promise<Project | null> {
    const row = await first("SELECT * FROM projects WHERE id = ?", id);
    return row ? rowToProject(row) : null;
  },
  async create(input: ProjectInput): Promise<Project> {
    const now = nowIso();
    const id = newId();
    const slug = await uniqueSlug("projects", slugify(input.title));
    await run(
      `INSERT INTO projects (id, slug, title, category, year, description, location, material, quote, photos, published, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, slug, input.title, input.category, input.year, input.description, input.location,
      input.material, input.quote, JSON.stringify(input.photos), input.published ? 1 : 0,
      input.order, now, now
    );
    return (await this.getById(id))!;
  },
  async update(id: string, input: ProjectInput): Promise<Project | null> {
    await run(
      `UPDATE projects SET
        title = ?, category = ?, year = ?, description = ?, location = ?, material = ?, quote = ?,
        photos = ?, published = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`,
      input.title, input.category, input.year, input.description, input.location,
      input.material, input.quote, JSON.stringify(input.photos),
      input.published ? 1 : 0, input.order, nowIso(), id
    );
    return this.getById(id);
  },
  async delete(id: string): Promise<void> {
    await run("DELETE FROM projects WHERE id = ?", id);
  },
};

// --- Service CRUD ---
export const servicesRepo = {
  async list(): Promise<Service[]> {
    const rows = await all("SELECT * FROM services ORDER BY sort_order ASC, created_at ASC");
    return rows.map(rowToService);
  },
  async getById(id: string): Promise<Service | null> {
    const row = await first("SELECT * FROM services WHERE id = ?", id);
    return row ? rowToService(row) : null;
  },
  async create(input: ServiceInput): Promise<Service> {
    const now = nowIso();
    const id = newId();
    await run(
      `INSERT INTO services (id, title, description, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id, input.title, input.description, input.order, now, now
    );
    return (await this.getById(id))!;
  },
  async update(id: string, input: ServiceInput): Promise<Service | null> {
    await run(
      "UPDATE services SET title = ?, description = ?, sort_order = ?, updated_at = ? WHERE id = ?",
      input.title, input.description, input.order, nowIso(), id
    );
    return this.getById(id);
  },
  async delete(id: string): Promise<void> {
    await run("DELETE FROM services WHERE id = ?", id);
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
  async get(): Promise<SiteSettings> {
    const row = await first<{ data: string }>("SELECT data FROM settings WHERE id = 'main'");
    if (!row) return DEFAULT_SETTINGS;
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(row.data) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  async update(data: SiteSettings): Promise<void> {
    await run(
      "INSERT INTO settings (id, data, updated_at) VALUES ('main', ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at",
      JSON.stringify(data),
      nowIso()
    );
  },
};

// --- Inquiries (poptávky) ---
export const inquiriesRepo = {
  async list(): Promise<Inquiry[]> {
    const rows = await all("SELECT * FROM inquiries ORDER BY created_at DESC");
    return rows.map(rowToInquiry);
  },
  async create(input: Omit<Inquiry, "id" | "createdAt" | "handled">): Promise<void> {
    await run(
      `INSERT INTO inquiries (id, name, phone, email, fence_type, message, handled, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      newId(), input.name, input.phone, input.email, input.fenceType, input.message, nowIso()
    );
  },
  async setHandled(id: string, handled: boolean): Promise<void> {
    await run("UPDATE inquiries SET handled = ? WHERE id = ?", handled ? 1 : 0, id);
  },
  async delete(id: string): Promise<void> {
    await run("DELETE FROM inquiries WHERE id = ?", id);
  },
};
