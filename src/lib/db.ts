import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { get as getBlob, put as putBlob } from "@vercel/blob";
import { hashPassword } from "./password";
import { SEED_COMPONENTS } from "./catalog";
import { DEFAULT_PRESETS } from "./presets";
import type {
  BuildPreset,
  DbUser,
  PcComponent,
  PublicUser,
  SavedBuild,
  UserRole,
} from "./types";

export interface Database {
  version: 1;
  seededAt: string;
  users: DbUser[];
  components: PcComponent[];
  builds: SavedBuild[];
  presets: BuildPreset[];
}

// The project folder is read-only on Vercel, and each serverless function
// instance has its own ephemeral temp directory. Persist the database in
// Vercel Blob instead so every instance sees the same data. Local development
// keeps using data/db.json.
const USE_BLOB = Boolean(
  process.env.VERCEL &&
    (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN)
);
const BLOB_PATHNAME = "rakitin/db.json";

const IS_SERVERLESS = Boolean(process.env.VERCEL);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "rakitin-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const globalForDb = globalThis as unknown as {
  __rakitinQueue?: Promise<unknown>;
};

function seedUsers(): DbUser[] {
  const now = new Date().toISOString();
  return [
    {
      id: "user-admin",
      name: "Admin Rakitin",
      email: "admin@rakitin.id",
      role: "admin",
      createdAt: now,
      passwordHash: hashPassword("admin123"),
    },
    {
      id: "user-demo",
      name: "Raka Pratama",
      email: "user@rakitin.id",
      role: "user",
      createdAt: now,
      passwordHash: hashPassword("user123"),
    },
  ];
}

function seedPresets(): BuildPreset[] {
  return DEFAULT_PRESETS.map((preset) => ({
    ...preset,
    parts: { ...preset.parts },
  }));
}

function createInitialDb(): Database {
  return {
    version: 1,
    seededAt: new Date().toISOString(),
    users: seedUsers(),
    components: SEED_COMPONENTS.map((component) => ({ ...component })),
    builds: [],
    presets: seedPresets(),
  };
}

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) writeDbFile(createInitialDb());
}

function readDbFile(): Database {
  ensureDbFile();
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw) as Database;
}

function writeDbFile(db: Database): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2) + "\n");
  fs.renameSync(tmp, DB_PATH);
}

async function readDbBlob(): Promise<Database | null> {
  const blob = await getBlob(BLOB_PATHNAME, { access: "private", useCache: false });
  if (!blob || blob.statusCode !== 200 || !blob.stream) return null;
  const raw = await new Response(blob.stream).text();
  return JSON.parse(raw) as Database;
}

async function writeDbBlob(db: Database): Promise<void> {
  await putBlob(BLOB_PATHNAME, JSON.stringify(db), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function readDb(): Promise<Database> {
  let db: Database;
  if (USE_BLOB) {
    const existing = await readDbBlob();
    if (!existing) {
      const initial = createInitialDb();
      await writeDbBlob(initial);
      return initial;
    }
    db = existing;
  } else {
    db = readDbFile();
  }

  // Databases created before presets became editable need the seed presets.
  if (!Array.isArray(db.presets)) {
    db = { ...db, presets: seedPresets() };
    await writeDb(db);
  }
  return db;
}

export async function writeDb(db: Database): Promise<void> {
  if (USE_BLOB) {
    await writeDbBlob(db);
    return;
  }
  writeDbFile(db);
}

export async function mutateDb<T>(mutator: (db: Database) => T | Promise<T>): Promise<T> {
  const previous = globalForDb.__rakitinQueue ?? Promise.resolve();
  const next = previous.then(async () => {
    const db = await readDb();
    const result = await mutator(db);
    await writeDb(db);
    return result;
  });
  globalForDb.__rakitinQueue = next.catch(() => undefined);
  return next;
}

export async function getComponents(): Promise<PcComponent[]> {
  return (await readDb()).components;
}

export async function getComponent(id: string): Promise<PcComponent | undefined> {
  return (await readDb()).components.find((component) => component.id === id);
}

export function toPublicUser(user: DbUser): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  void _passwordHash;
  return publicUser;
}

export async function findUserByEmail(email: string): Promise<DbUser | undefined> {
  return (await readDb()).users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );
}

export async function findUserById(id: string): Promise<DbUser | undefined> {
  return (await readDb()).users.find((user) => user.id === id);
}

export async function listBuildsForUser(userId: string): Promise<SavedBuild[]> {
  return (await readDb())
    .builds.filter((build) => build.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getBuildById(id: string): Promise<SavedBuild | undefined> {
  return (await readDb()).builds.find((build) => build.id === id);
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<PublicUser> {
  return mutateDb((db) => {
    const email = input.email.trim().toLowerCase();
    if (db.users.some((user) => user.email.toLowerCase() === email)) {
      throw new Error("EMAIL_EXISTS");
    }
    const user: DbUser = {
      id: randomUUID(),
      name: input.name.trim(),
      email,
      role: "user",
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(input.password),
    };
    db.users.push(user);
    return toPublicUser(user);
  });
}

export async function createBuild(input: {
  userId: string;
  name: string;
  parts: SavedBuild["parts"];
  totalPrice: number;
  totalPower: number;
}): Promise<SavedBuild> {
  return mutateDb((db) => {
    const build: SavedBuild = {
      id: randomUUID(),
      userId: input.userId,
      name: input.name.slice(0, 80),
      createdAt: new Date().toISOString(),
      parts: input.parts,
      totalPrice: input.totalPrice,
      totalPower: input.totalPower,
    };
    db.builds.unshift(build);
    return build;
  });
}

export async function deleteBuild(id: string, userId: string, isAdmin: boolean): Promise<boolean> {
  return mutateDb((db) => {
    const index = db.builds.findIndex(
      (build) => build.id === id && (isAdmin || build.userId === userId)
    );
    if (index === -1) return false;
    db.builds.splice(index, 1);
    return true;
  });
}

export async function addComponent(
  component: Omit<PcComponent, "id" | "priceUpdatedAt" | "priceSource" | "priceHistory">
): Promise<PcComponent> {
  return mutateDb((db) => {
    const created: PcComponent = {
      ...component,
      id: `custom-${randomUUID().slice(0, 8)}`,
      priceUpdatedAt: new Date().toISOString(),
      priceSource: "manual",
      priceHistory: [{ price: component.price, at: new Date().toISOString() }],
    };
    db.components.push(created);
    return created;
  });
}

export async function updateComponent(
  id: string,
  patch: Partial<PcComponent>,
  editor: { source: "manual" | "admin" }
): Promise<PcComponent | undefined> {
  return mutateDb((db) => {
    const component = db.components.find((item) => item.id === id);
    if (!component) return undefined;
    const oldPrice = component.price;
    const oldUpdatedAt = component.priceUpdatedAt;
    const oldSource = component.priceSource;
    Object.assign(component, patch, { id: component.id });
    if (typeof patch.price === "number" && patch.price !== oldPrice) {
      component.price = patch.price;
      component.priceUpdatedAt = new Date().toISOString();
      component.priceSource = editor.source;
      component.priceHistory = [
        ...(component.priceHistory ?? []).slice(-11),
        { price: component.price, at: component.priceUpdatedAt },
      ];
    } else if (patch.priceUpdatedAt) {
      component.priceUpdatedAt = patch.priceUpdatedAt;
    } else {
      component.priceUpdatedAt = oldUpdatedAt;
      component.priceSource = oldSource;
    }
    return component;
  });
}

export async function updatePrices(
  updates: { id: string; price: number; sourceUrl?: string; updatedAt: string }[]
): Promise<PcComponent[]> {
  return mutateDb((db) => {
    const changed: PcComponent[] = [];
    for (const update of updates) {
      const component = db.components.find((item) => item.id === update.id);
      if (!component) continue;
      component.price = update.price;
      component.priceUpdatedAt = update.updatedAt;
      component.priceSource = "tokopedia";
      if (update.sourceUrl) component.priceSourceUrl = update.sourceUrl;
      component.priceHistory = [
        ...(component.priceHistory ?? []).slice(-11),
        { price: update.price, at: update.updatedAt },
      ];
      changed.push(component);
    }
    return changed;
  });
}

export async function deleteComponent(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const index = db.components.findIndex((component) => component.id === id);
    if (index === -1) return false;
    db.components.splice(index, 1);
    return true;
  });
}

export async function getPresets(): Promise<BuildPreset[]> {
  return (await readDb()).presets;
}

export async function getPresetById(id: string): Promise<BuildPreset | undefined> {
  return (await readDb()).presets.find((preset) => preset.id === id);
}

export async function addPreset(input: Omit<BuildPreset, "id">): Promise<BuildPreset> {
  return mutateDb((db) => {
    const name = input.name.trim();
    if (db.presets.some((preset) => preset.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("PRESET_NAME_EXISTS");
    }
    const created: BuildPreset = {
      ...input,
      id: `preset-${randomUUID().slice(0, 8)}`,
      name,
      parts: { ...input.parts },
    };
    db.presets.push(created);
    return created;
  });
}

export async function updatePreset(
  id: string,
  input: Omit<BuildPreset, "id">
): Promise<BuildPreset | undefined> {
  return mutateDb((db) => {
    const preset = db.presets.find((item) => item.id === id);
    if (!preset) return undefined;
    const name = input.name.trim();
    if (
      db.presets.some(
        (item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      throw new Error("PRESET_NAME_EXISTS");
    }
    Object.assign(preset, input, { id: preset.id, name, parts: { ...input.parts } });
    return preset;
  });
}

export async function deletePreset(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const index = db.presets.findIndex((preset) => preset.id === id);
    if (index === -1) return false;
    db.presets.splice(index, 1);
    return true;
  });
}

export type { UserRole };
