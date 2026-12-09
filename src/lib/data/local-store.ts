import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import type {
  BirthdayPage,
  BirthdayPhoto,
  BirthdayWish,
  PageAnalyticsEvent,
  Profile,
} from "@/types/wishbloom";
import { DEMO_PHOTOS, DEMO_WISHES, getDemoBirthdayPage } from "@/lib/data/demo-seed";

export interface LocalUserRecord extends Profile {
  password_hash: string;
  password_salt: string;
  verification_token?: string | null;
  reset_token_hash?: string | null;
  reset_token_expires_at?: string | null;
}

export interface LocalContactRecord {
  id: string;
  name: string;
  email: string;
  topic: string;
  page_url?: string;
  message: string;
  created_at: string;
}

export interface LocalDatabase {
  users: LocalUserRecord[];
  pages: BirthdayPage[];
  wishes: BirthdayWish[];
  photos: BirthdayPhoto[];
  analytics: PageAnalyticsEvent[];
  contacts: LocalContactRecord[];
}

const DATA_ROOT = path.join(process.cwd(), ".wishbloom-data");
const DB_PATH = path.join(DATA_ROOT, "db.json");
const UPLOADS_ROOT = path.join(DATA_ROOT, "uploads");

let writeChain: Promise<void> = Promise.resolve();

async function ensureDirs(): Promise<void> {
  await fs.mkdir(DATA_ROOT, { recursive: true });
  await fs.mkdir(UPLOADS_ROOT, { recursive: true });
}

function createInitialDb(): LocalDatabase {
  return {
    users: [],
    pages: [getDemoBirthdayPage()],
    wishes: [...DEMO_WISHES],
    photos: [...DEMO_PHOTOS],
    analytics: [
      {
        id: "demo-evt-1",
        birthday_page_id: "demo-sarah-2026",
        event_type: "page_view",
        created_at: new Date().toISOString(),
      },
    ],
    contacts: [],
  };
}

export async function readLocalDb(): Promise<LocalDatabase> {
  await ensureDirs();
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    return {
      users: parsed.users ?? [],
      pages: parsed.pages ?? [getDemoBirthdayPage()],
      wishes: parsed.wishes ?? [...DEMO_WISHES],
      photos: parsed.photos ?? [...DEMO_PHOTOS],
      analytics: parsed.analytics ?? [],
      contacts: parsed.contacts ?? [],
    };
  } catch {
    const initial = createInitialDb();
    await writeLocalDb(initial);
    return initial;
  }
}

export async function writeLocalDb(db: LocalDatabase): Promise<void> {
  await ensureDirs();
  const tmpPath = path.join(DATA_ROOT, `db.${crypto.randomUUID()}.tmp.json`);
  await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  await fs.rename(tmpPath, DB_PATH);
}

export async function mutateLocalDb<T>(
  mutator: (db: LocalDatabase) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const run = writeChain.then(async () => {
    const db = await readLocalDb();
    result = await mutator(db);
    await writeLocalDb(db);
  });
  writeChain = run.catch(() => undefined);
  await run;
  return result;
}

export function resolveSafeUploadPath(storagePath: string): string {
  const normalized = storagePath.replace(/^\/+/, "").replace(/\.\./g, "");
  const resolved = path.resolve(UPLOADS_ROOT, normalized);
  if (!resolved.startsWith(path.resolve(UPLOADS_ROOT))) {
    throw new Error("Invalid storage path");
  }
  return resolved;
}

export async function saveLocalUpload(
  storagePath: string,
  buffer: Buffer
): Promise<void> {
  await ensureDirs();
  const fullPath = resolveSafeUploadPath(storagePath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);
}

export async function readLocalUpload(storagePath: string): Promise<Buffer | null> {
  // Demo assets stored under public/demo/
  if (storagePath.startsWith("/demo/")) {
    const demoPath = path.join(process.cwd(), "public", storagePath.replace(/^\/+/, ""));
    try {
      return await fs.readFile(demoPath);
    } catch {
      return null;
    }
  }
  try {
    const fullPath = resolveSafeUploadPath(storagePath);
    return await fs.readFile(fullPath);
  } catch {
    return null;
  }
}

export async function deleteLocalUpload(storagePath: string): Promise<void> {
  if (storagePath.startsWith("/demo/")) return;
  try {
    const fullPath = resolveSafeUploadPath(storagePath);
    await fs.unlink(fullPath);
  } catch {
    // Ignore missing files during cleanup
  }
}
