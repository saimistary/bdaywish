import crypto from "crypto";
import { APP_CONFIG, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import {
  deleteLocalUpload,
  mutateLocalDb,
  readLocalDb,
  readLocalUpload,
  saveLocalUpload,
} from "@/lib/data/local-store";
import { DEFAULT_PAGE_SETTINGS } from "@/lib/themes";
import { generateUniqueSlug } from "@/lib/utils";
import type {
  BirthdayPage,
  BirthdayPhoto,
  BirthdayThemeId,
  BirthdayWish,
  ModerationStatus,
  PageSettings,
  PageVisibility,
} from "@/types/wishbloom";

export class RepositoryError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function normalizePageSettings(
  incoming?: Partial<PageSettings> | null,
  existing?: PageSettings
): PageSettings {
  return {
    ...DEFAULT_PAGE_SETTINGS,
    ...(existing ?? {}),
    ...(incoming ?? {}),
  };
}

// ============================================================================
// Private File Storage Abstraction
// ============================================================================

export async function uploadPrivateAsset(
  storagePath: string,
  buffer: Buffer,
  mimeType: string
): Promise<void> {
  if (isSupabaseConfigured()) {
    const client = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
    if (!client) throw new RepositoryError("Storage service unavailable", 500);

    const { error } = await client.storage
      .from(APP_CONFIG.storageBucket)
      .upload(storagePath, buffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      throw new RepositoryError(`Upload failed: ${error.message}`, 500);
    }
    return;
  }

  await saveLocalUpload(storagePath, buffer);
}

export async function deletePrivateAsset(storagePath: string): Promise<void> {
  if (!storagePath || storagePath.startsWith("/demo/")) return;

  if (isSupabaseConfigured()) {
    const client = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
    await client?.storage.from(APP_CONFIG.storageBucket).remove([storagePath]);
    return;
  }

  await deleteLocalUpload(storagePath);
}

export async function readPrivateAssetBytes(
  storagePath: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (storagePath.startsWith("/demo/")) {
    const buf = await readLocalUpload(storagePath);
    if (!buf) return null;
    return { buffer: buf, mimeType: "image/svg+xml" };
  }

  if (isSupabaseConfigured()) {
    const client = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
    if (!client) return null;
    const { data, error } = await client.storage
      .from(APP_CONFIG.storageBucket)
      .download(storagePath);
    if (error || !data) return null;
    const arr = await data.arrayBuffer();
    const ext = storagePath.split(".").pop()?.toLowerCase();
    const mimeType =
      ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : "image/jpeg";
    return { buffer: Buffer.from(arr), mimeType };
  }

  const buf = await readLocalUpload(storagePath);
  if (!buf) return null;
  const ext = storagePath.split(".").pop()?.toLowerCase();
  const mimeType =
    ext === "png"
      ? "image/png"
      : ext === "webp"
        ? "image/webp"
        : "image/jpeg";
  return { buffer: buf, mimeType };
}

// ============================================================================
// Birthday Pages CRUD (Owner-Scoped)
// ============================================================================

export async function listOwnerPages(ownerId: string): Promise<BirthdayPage[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("birthday_pages")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map((row) => ({
      ...(row as BirthdayPage),
      page_settings: normalizePageSettings(row.page_settings as Partial<PageSettings>),
    }));
  }

  const db = await readLocalDb();
  return db.pages
    .filter((p) => p.owner_id === ownerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getOwnerPageById(
  pageId: string,
  ownerId: string
): Promise<BirthdayPage | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("birthday_pages")
      .select("*")
      .eq("id", pageId)
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (error || !data) return null;
    return {
      ...(data as BirthdayPage),
      page_settings: normalizePageSettings(data.page_settings as Partial<PageSettings>),
    };
  }

  const db = await readLocalDb();
  const page = db.pages.find((p) => p.id === pageId && p.owner_id === ownerId);
  return page ?? null;
}

export async function createBirthdayPage(params: {
  ownerId: string;
  birthday_person_name: string;
  birthday_date: string;
  age: number | null;
  description: string;
  slug?: string;
  theme: BirthdayThemeId;
  visibility: PageVisibility;
  page_settings?: Partial<PageSettings>;
}): Promise<BirthdayPage> {
  const settings = normalizePageSettings({
    ...params.page_settings,
    headline:
      params.page_settings?.headline?.trim() ||
      `Today Is All About You, ${params.birthday_person_name.split(" ")[0]}!`,
    personalMessage:
      params.page_settings?.personalMessage?.trim() ||
      "A little place filled with love, wishes, and memories from the people who make your life special.",
  });

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new RepositoryError("Database unavailable", 500);

    const candidateSlug =
      params.slug ||
      generateUniqueSlug(params.birthday_person_name, params.birthday_date);

    const { data, error } = await supabase
      .from("birthday_pages")
      .insert({
        owner_id: params.ownerId,
        slug: candidateSlug,
        birthday_person_name: params.birthday_person_name,
        birthday_date: params.birthday_date,
        age: params.age,
        description: params.description,
        theme: params.theme,
        visibility: params.visibility,
        page_settings: settings,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new RepositoryError(
          "That custom URL slug is already taken. Please try another.",
          409
        );
      }
      throw new RepositoryError(error.message, 400);
    }

    return {
      ...(data as BirthdayPage),
      page_settings: normalizePageSettings(data.page_settings as Partial<PageSettings>),
    };
  }

  return mutateLocalDb((db) => {
    let slug =
      params.slug ||
      generateUniqueSlug(params.birthday_person_name, params.birthday_date);
    if (db.pages.some((p) => p.slug === slug)) {
      if (params.slug) {
        throw new RepositoryError(
          "That custom URL slug is already taken. Please try another.",
          409
        );
      }
      slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const now = new Date().toISOString();
    const newPage: BirthdayPage = {
      id: crypto.randomUUID(),
      owner_id: params.ownerId,
      slug,
      birthday_person_name: params.birthday_person_name,
      birthday_date: params.birthday_date,
      age: params.age,
      description: params.description,
      profile_image: null,
      cover_image: null,
      theme: params.theme,
      page_settings: settings,
      visibility: params.visibility,
      created_at: now,
      updated_at: now,
    };
    db.pages.push(newPage);
    return newPage;
  });
}

export async function updateBirthdayPage(params: {
  pageId: string;
  ownerId: string;
  patch: {
    birthday_person_name?: string;
    birthday_date?: string;
    age?: number | null;
    description?: string;
    theme?: BirthdayThemeId;
    visibility?: PageVisibility;
    profile_image?: string | null;
    cover_image?: string | null;
    page_settings?: Partial<PageSettings>;
  };
}): Promise<BirthdayPage> {
  const existing = await getOwnerPageById(params.pageId, params.ownerId);
  if (!existing) {
    throw new RepositoryError("Birthday page not found or access denied.", 404);
  }

  const mergedSettings = params.patch.page_settings
    ? normalizePageSettings(params.patch.page_settings, existing.page_settings)
    : existing.page_settings;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new RepositoryError("Database unavailable", 500);

    const { data, error } = await supabase
      .from("birthday_pages")
      .update({
        ...(params.patch.birthday_person_name !== undefined && {
          birthday_person_name: params.patch.birthday_person_name,
        }),
        ...(params.patch.birthday_date !== undefined && {
          birthday_date: params.patch.birthday_date,
        }),
        ...(params.patch.age !== undefined && { age: params.patch.age }),
        ...(params.patch.description !== undefined && {
          description: params.patch.description,
        }),
        ...(params.patch.theme !== undefined && { theme: params.patch.theme }),
        ...(params.patch.visibility !== undefined && {
          visibility: params.patch.visibility,
        }),
        ...(params.patch.profile_image !== undefined && {
          profile_image: params.patch.profile_image,
        }),
        ...(params.patch.cover_image !== undefined && {
          cover_image: params.patch.cover_image,
        }),
        page_settings: mergedSettings,
      })
      .eq("id", params.pageId)
      .eq("owner_id", params.ownerId)
      .select("*")
      .single();

    if (error || !data) {
      throw new RepositoryError(error?.message || "Update failed", 400);
    }

    return {
      ...(data as BirthdayPage),
      page_settings: normalizePageSettings(data.page_settings as Partial<PageSettings>),
    };
  }

  return mutateLocalDb((db) => {
    const target = db.pages.find(
      (p) => p.id === params.pageId && p.owner_id === params.ownerId
    );
    if (!target) throw new RepositoryError("Birthday page not found.", 404);

    if (params.patch.birthday_person_name !== undefined)
      target.birthday_person_name = params.patch.birthday_person_name;
    if (params.patch.birthday_date !== undefined)
      target.birthday_date = params.patch.birthday_date;
    if (params.patch.age !== undefined) target.age = params.patch.age;
    if (params.patch.description !== undefined)
      target.description = params.patch.description;
    if (params.patch.theme !== undefined) target.theme = params.patch.theme;
    if (params.patch.visibility !== undefined)
      target.visibility = params.patch.visibility;
    if (params.patch.profile_image !== undefined)
      target.profile_image = params.patch.profile_image;
    if (params.patch.cover_image !== undefined)
      target.cover_image = params.patch.cover_image;

    target.page_settings = mergedSettings;
    target.updated_at = new Date().toISOString();
    return target;
  });
}

export async function deleteBirthdayPage(
  pageId: string,
  ownerId: string
): Promise<void> {
  const existing = await getOwnerPageById(pageId, ownerId);
  if (!existing) {
    throw new RepositoryError("Birthday page not found or access denied.", 404);
  }

  const photos = await listOwnerPhotos(ownerId, { pageId });
  for (const ph of photos) {
    await deletePrivateAsset(ph.storage_path);
  }
  if (existing.profile_image) await deletePrivateAsset(existing.profile_image);
  if (existing.cover_image) await deletePrivateAsset(existing.cover_image);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new RepositoryError("Database unavailable", 500);
    const { error } = await supabase
      .from("birthday_pages")
      .delete()
      .eq("id", pageId)
      .eq("owner_id", ownerId);
    if (error) throw new RepositoryError(error.message, 400);
    return;
  }

  await mutateLocalDb((db) => {
    db.pages = db.pages.filter((p) => !(p.id === pageId && p.owner_id === ownerId));
    db.wishes = db.wishes.filter((w) => w.birthday_page_id !== pageId);
    db.photos = db.photos.filter((ph) => ph.birthday_page_id !== pageId);
    db.analytics = db.analytics.filter((a) => a.birthday_page_id !== pageId);
  });
}

// ============================================================================
// Public Page Queries & Visitor Submissions
// ============================================================================

export async function getPublicPageBySlug(
  slug: string
): Promise<BirthdayPage | null> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    if (!client) return null;

    const { data, error } = await client
      .from("birthday_pages")
      .select("*")
      .eq("slug", slug)
      .in("visibility", ["public", "unlisted"])
      .maybeSingle();

    if (error || !data) return null;
    return {
      ...(data as BirthdayPage),
      page_settings: normalizePageSettings(data.page_settings as Partial<PageSettings>),
    };
  }

  const db = await readLocalDb();
  const page = db.pages.find(
    (p) => p.slug === slug && (p.visibility === "public" || p.visibility === "unlisted")
  );
  return page ?? null;
}

export async function getPublicPageByIdForMedia(
  pageId: string
): Promise<BirthdayPage | null> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    if (!client) return null;
    const { data } = await client
      .from("birthday_pages")
      .select("*")
      .eq("id", pageId)
      .maybeSingle();
    if (!data) return null;
    return {
      ...(data as BirthdayPage),
      page_settings: normalizePageSettings(data.page_settings as Partial<PageSettings>),
    };
  }
  const db = await readLocalDb();
  return db.pages.find((p) => p.id === pageId) ?? null;
}

export async function listPublicApprovedWishes(
  pageId: string,
  options?: { limit?: number; offset?: number; search?: string; sort?: "newest" | "oldest" }
): Promise<{ wishes: BirthdayWish[]; total: number }> {
  const limit = Math.min(options?.limit ?? 12, 50);
  const offset = Math.max(options?.offset ?? 0, 0);
  const search = options?.search?.trim().toLowerCase() || "";
  const ascending = options?.sort === "oldest";

  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    if (!client) return { wishes: [], total: 0 };

    let query = client
      .from("birthday_wishes")
      .select("*", { count: "exact" })
      .eq("birthday_page_id", pageId)
      .eq("moderation_status", "approved")
      .order("created_at", { ascending });

    if (search) {
      query = query.or(
        `contributor_name.ilike.%${search}%,message.ilike.%${search}%,relationship.ilike.%${search}%`
      );
    }

    const { data: wishes, count, error } = await query.range(
      offset,
      offset + limit - 1
    );

    if (error || !wishes) return { wishes: [], total: 0 };

    const wishIds = wishes.map((w) => w.id);
    let photosByWish = new Map<string, BirthdayPhoto[]>();
    if (wishIds.length > 0) {
      const { data: photos } = await client
        .from("birthday_photos")
        .select("*")
        .in("wish_id", wishIds)
        .eq("moderation_status", "approved");

      photosByWish = new Map<string, BirthdayPhoto[]>();
      for (const ph of (photos ?? []) as BirthdayPhoto[]) {
        if (!ph.wish_id) continue;
        const arr = photosByWish.get(ph.wish_id) ?? [];
        arr.push(ph);
        photosByWish.set(ph.wish_id, arr);
      }
    }

    return {
      wishes: (wishes as BirthdayWish[]).map((w) => ({
        ...w,
        contributor_name: w.anonymous ? "Anonymous" : w.contributor_name,
        photos: photosByWish.get(w.id) ?? [],
      })),
      total: count ?? wishes.length,
    };
  }

  const db = await readLocalDb();
  let matching = db.wishes.filter(
    (w) => w.birthday_page_id === pageId && w.moderation_status === "approved"
  );

  if (search) {
    matching = matching.filter(
      (w) =>
        (!w.anonymous && w.contributor_name.toLowerCase().includes(search)) ||
        w.message.toLowerCase().includes(search) ||
        (w.relationship?.toLowerCase().includes(search) ?? false)
    );
  }

  matching.sort((a, b) =>
    ascending
      ? a.created_at.localeCompare(b.created_at)
      : b.created_at.localeCompare(a.created_at)
  );

  const sliced = matching.slice(offset, offset + limit).map((w) => ({
    ...w,
    contributor_name: w.anonymous ? "Anonymous" : w.contributor_name,
    photos: db.photos.filter(
      (ph) => ph.wish_id === w.id && ph.moderation_status === "approved"
    ),
  }));

  return { wishes: sliced, total: matching.length };
}

export async function listPublicApprovedPhotos(
  pageId: string
): Promise<BirthdayPhoto[]> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    if (!client) return [];

    const { data, error } = await client
      .from("birthday_photos")
      .select("*")
      .eq("birthday_page_id", pageId)
      .eq("moderation_status", "approved")
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data as BirthdayPhoto[];
  }

  const db = await readLocalDb();
  return db.photos
    .filter((ph) => ph.birthday_page_id === pageId && ph.moderation_status === "approved")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createVisitorWishWithPhotos(params: {
  page: BirthdayPage;
  contributorName: string;
  relationship: string | null;
  message: string;
  anonymous: boolean;
  uploadedFiles: { storagePath: string; buffer: Buffer; mimeType: string }[];
}): Promise<{ wish: BirthdayWish; photos: BirthdayPhoto[]; requiresApproval: boolean }> {
  const requiresApproval = params.page.page_settings.requireApproval;
  const initialStatus: ModerationStatus = requiresApproval ? "pending" : "approved";
  const displayContributor = params.anonymous
    ? "Anonymous"
    : params.contributorName || "A Loving Friend";

  // Check accidental duplicate within the last 3 minutes
  const recentWindowIso = new Date(Date.now() - 3 * 60 * 1000).toISOString();

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) {
      throw new RepositoryError(
        "Server write credentials (SUPABASE_SERVICE_ROLE_KEY) are not configured.",
        500
      );
    }

    const { data: dupes } = await admin
      .from("birthday_wishes")
      .select("id")
      .eq("birthday_page_id", params.page.id)
      .eq("contributor_name", displayContributor)
      .eq("message", params.message)
      .gte("created_at", recentWindowIso)
      .limit(1);

    if (dupes && dupes.length > 0) {
      throw new RepositoryError(
        "It looks like you already sent this exact wish a moment ago.",
        409
      );
    }

    for (const file of params.uploadedFiles) {
      await uploadPrivateAsset(file.storagePath, file.buffer, file.mimeType);
    }

    const { data: wish, error: wishErr } = await admin
      .from("birthday_wishes")
      .insert({
        birthday_page_id: params.page.id,
        contributor_name: displayContributor,
        relationship: params.relationship,
        message: params.message,
        anonymous: params.anonymous,
        moderation_status: initialStatus,
      })
      .select("*")
      .single();

    if (wishErr || !wish) {
      for (const file of params.uploadedFiles) {
        await deletePrivateAsset(file.storagePath);
      }
      throw new RepositoryError(wishErr?.message || "Failed to save wish.", 500);
    }

    const savedPhotos: BirthdayPhoto[] = [];
    if (params.uploadedFiles.length > 0) {
      const photoRows = params.uploadedFiles.map((f) => ({
        birthday_page_id: params.page.id,
        wish_id: wish.id,
        storage_path: f.storagePath,
        contributor_name: displayContributor,
        moderation_status: initialStatus,
      }));
      const { data: insertedPhotos, error: photoErr } = await admin
        .from("birthday_photos")
        .insert(photoRows)
        .select("*");

      if (photoErr) {
        throw new RepositoryError(photoErr.message, 500);
      }
      savedPhotos.push(...((insertedPhotos ?? []) as BirthdayPhoto[]));
    }

    await admin.from("page_analytics").insert({
      birthday_page_id: params.page.id,
      event_type: "wish_submitted",
    });

    return { wish: wish as BirthdayWish, photos: savedPhotos, requiresApproval };
  }

  // Local dev adapter
  for (const file of params.uploadedFiles) {
    await uploadPrivateAsset(file.storagePath, file.buffer, file.mimeType);
  }

  return mutateLocalDb((db) => {
    const duplicate = db.wishes.find(
      (w) =>
        w.birthday_page_id === params.page.id &&
        w.contributor_name === displayContributor &&
        w.message === params.message &&
        w.created_at >= recentWindowIso
    );
    if (duplicate) {
      throw new RepositoryError(
        "It looks like you already sent this exact wish a moment ago.",
        409
      );
    }

    const now = new Date().toISOString();
    const wish: BirthdayWish = {
      id: crypto.randomUUID(),
      birthday_page_id: params.page.id,
      contributor_name: displayContributor,
      relationship: params.relationship,
      message: params.message,
      anonymous: params.anonymous,
      moderation_status: initialStatus,
      created_at: now,
    };
    db.wishes.push(wish);

    const photos: BirthdayPhoto[] = params.uploadedFiles.map((file) => {
      const photo: BirthdayPhoto = {
        id: crypto.randomUUID(),
        birthday_page_id: params.page.id,
        wish_id: wish.id,
        storage_path: file.storagePath,
        contributor_name: displayContributor,
        moderation_status: initialStatus,
        created_at: now,
      };
      db.photos.push(photo);
      return photo;
    });

    db.analytics.push({
      id: crypto.randomUUID(),
      birthday_page_id: params.page.id,
      event_type: "wish_submitted",
      created_at: now,
    });

    return { wish, photos, requiresApproval };
  });
}

// ============================================================================
// Owner Moderation & Dashboard Queries
// ============================================================================

export async function listOwnerWishes(
  ownerId: string,
  filters?: { pageId?: string; status?: ModerationStatus | "all"; search?: string }
): Promise<(BirthdayWish & { page_name: string; page_slug: string })[]> {
  const ownedPages = await listOwnerPages(ownerId);
  if (ownedPages.length === 0) return [];
  const pageMap = new Map(ownedPages.map((p) => [p.id, p]));
  const pageIds = filters?.pageId
    ? ownedPages.filter((p) => p.id === filters.pageId).map((p) => p.id)
    : ownedPages.map((p) => p.id);

  if (pageIds.length === 0) return [];

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    let query = supabase
      .from("birthday_wishes")
      .select("*")
      .in("birthday_page_id", pageIds)
      .order("created_at", { ascending: false });

    if (filters?.status && filters.status !== "all") {
      query = query.eq("moderation_status", filters.status);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    let list = (data as BirthdayWish[]).map((w) => {
      const page = pageMap.get(w.birthday_page_id);
      return {
        ...w,
        page_name: page?.birthday_person_name ?? "Birthday Page",
        page_slug: page?.slug ?? "",
      };
    });

    if (filters?.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (w) =>
          w.contributor_name.toLowerCase().includes(q) ||
          w.message.toLowerCase().includes(q) ||
          (w.relationship?.toLowerCase().includes(q) ?? false)
      );
    }
    return list;
  }

  const db = await readLocalDb();
  const idSet = new Set(pageIds);
  let list = db.wishes
    .filter((w) => idSet.has(w.birthday_page_id))
    .filter((w) =>
      !filters?.status || filters.status === "all"
        ? true
        : w.moderation_status === filters.status
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((w) => {
      const page = pageMap.get(w.birthday_page_id);
      return {
        ...w,
        page_name: page?.birthday_person_name ?? "Birthday Page",
        page_slug: page?.slug ?? "",
      };
    });

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (w) =>
        w.contributor_name.toLowerCase().includes(q) ||
        w.message.toLowerCase().includes(q) ||
        (w.relationship?.toLowerCase().includes(q) ?? false)
    );
  }
  return list;
}

export async function moderateOwnerWish(params: {
  wishId: string;
  ownerId: string;
  status: ModerationStatus;
}): Promise<BirthdayWish> {
  const ownedPages = await listOwnerPages(params.ownerId);
  const ownedIds = new Set(ownedPages.map((p) => p.id));

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new RepositoryError("Database unavailable", 500);

    const { data: existing } = await supabase
      .from("birthday_wishes")
      .select("*")
      .eq("id", params.wishId)
      .maybeSingle();

    if (!existing || !ownedIds.has(existing.birthday_page_id)) {
      throw new RepositoryError("Wish not found or access denied.", 404);
    }

    const { data, error } = await supabase
      .from("birthday_wishes")
      .update({ moderation_status: params.status })
      .eq("id", params.wishId)
      .select("*")
      .single();

    if (error || !data) throw new RepositoryError("Update failed", 400);
    return data as BirthdayWish;
  }

  return mutateLocalDb((db) => {
    const wish = db.wishes.find((w) => w.id === params.wishId);
    if (!wish || !ownedIds.has(wish.birthday_page_id)) {
      throw new RepositoryError("Wish not found or access denied.", 404);
    }
    wish.moderation_status = params.status;
    return wish;
  });
}

export async function deleteOwnerWish(
  wishId: string,
  ownerId: string
): Promise<void> {
  const ownedPages = await listOwnerPages(ownerId);
  const ownedIds = new Set(ownedPages.map((p) => p.id));

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new RepositoryError("Database unavailable", 500);

    const { data: existing } = await supabase
      .from("birthday_wishes")
      .select("*")
      .eq("id", wishId)
      .maybeSingle();

    if (!existing || !ownedIds.has(existing.birthday_page_id)) {
      throw new RepositoryError("Wish not found or access denied.", 404);
    }

    const { data: linkedPhotos } = await supabase
      .from("birthday_photos")
      .select("*")
      .eq("wish_id", wishId);

    for (const ph of (linkedPhotos ?? []) as BirthdayPhoto[]) {
      await deletePrivateAsset(ph.storage_path);
    }

    const { error } = await supabase
      .from("birthday_wishes")
      .delete()
      .eq("id", wishId);
    if (error) throw new RepositoryError(error.message, 400);
    return;
  }

  let pathsToDelete: string[] = [];
  await mutateLocalDb((db) => {
    const wish = db.wishes.find((w) => w.id === wishId);
    if (!wish || !ownedIds.has(wish.birthday_page_id)) {
      throw new RepositoryError("Wish not found or access denied.", 404);
    }
    pathsToDelete = db.photos
      .filter((ph) => ph.wish_id === wishId)
      .map((ph) => ph.storage_path);
    db.photos = db.photos.filter((ph) => ph.wish_id !== wishId);
    db.wishes = db.wishes.filter((w) => w.id !== wishId);
  });

  for (const p of pathsToDelete) {
    await deletePrivateAsset(p);
  }
}

export async function listOwnerPhotos(
  ownerId: string,
  filters?: { pageId?: string; status?: ModerationStatus | "all" }
): Promise<(BirthdayPhoto & { page_name: string; page_slug: string })[]> {
  const ownedPages = await listOwnerPages(ownerId);
  if (ownedPages.length === 0) return [];
  const pageMap = new Map(ownedPages.map((p) => [p.id, p]));
  const pageIds = filters?.pageId
    ? ownedPages.filter((p) => p.id === filters.pageId).map((p) => p.id)
    : ownedPages.map((p) => p.id);

  if (pageIds.length === 0) return [];

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    let query = supabase
      .from("birthday_photos")
      .select("*")
      .in("birthday_page_id", pageIds)
      .order("created_at", { ascending: false });

    if (filters?.status && filters.status !== "all") {
      query = query.eq("moderation_status", filters.status);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return (data as BirthdayPhoto[]).map((ph) => {
      const page = pageMap.get(ph.birthday_page_id);
      return {
        ...ph,
        page_name: page?.birthday_person_name ?? "Birthday Page",
        page_slug: page?.slug ?? "",
      };
    });
  }

  const db = await readLocalDb();
  const idSet = new Set(pageIds);
  return db.photos
    .filter((ph) => idSet.has(ph.birthday_page_id))
    .filter((ph) =>
      !filters?.status || filters.status === "all"
        ? true
        : ph.moderation_status === filters.status
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((ph) => {
      const page = pageMap.get(ph.birthday_page_id);
      return {
        ...ph,
        page_name: page?.birthday_person_name ?? "Birthday Page",
        page_slug: page?.slug ?? "",
      };
    });
}

export async function moderateOwnerPhoto(params: {
  photoId: string;
  ownerId: string;
  status: ModerationStatus;
}): Promise<BirthdayPhoto> {
  const ownedPages = await listOwnerPages(params.ownerId);
  const ownedIds = new Set(ownedPages.map((p) => p.id));

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new RepositoryError("Database unavailable", 500);

    const { data: existing } = await supabase
      .from("birthday_photos")
      .select("*")
      .eq("id", params.photoId)
      .maybeSingle();

    if (!existing || !ownedIds.has(existing.birthday_page_id)) {
      throw new RepositoryError("Photo not found or access denied.", 404);
    }

    const { data, error } = await supabase
      .from("birthday_photos")
      .update({ moderation_status: params.status })
      .eq("id", params.photoId)
      .select("*")
      .single();

    if (error || !data) throw new RepositoryError("Update failed", 400);
    return data as BirthdayPhoto;
  }

  return mutateLocalDb((db) => {
    const photo = db.photos.find((ph) => ph.id === params.photoId);
    if (!photo || !ownedIds.has(photo.birthday_page_id)) {
      throw new RepositoryError("Photo not found or access denied.", 404);
    }
    photo.moderation_status = params.status;
    return photo;
  });
}

export async function deleteOwnerPhoto(
  photoId: string,
  ownerId: string
): Promise<void> {
  const ownedPages = await listOwnerPages(ownerId);
  const ownedIds = new Set(ownedPages.map((p) => p.id));

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new RepositoryError("Database unavailable", 500);

    const { data: existing } = await supabase
      .from("birthday_photos")
      .select("*")
      .eq("id", photoId)
      .maybeSingle();

    if (!existing || !ownedIds.has(existing.birthday_page_id)) {
      throw new RepositoryError("Photo not found or access denied.", 404);
    }

    await deletePrivateAsset(existing.storage_path);
    const { error } = await supabase
      .from("birthday_photos")
      .delete()
      .eq("id", photoId);
    if (error) throw new RepositoryError(error.message, 400);
    return;
  }

  let pathToRemove = "";
  await mutateLocalDb((db) => {
    const photo = db.photos.find((ph) => ph.id === photoId);
    if (!photo || !ownedIds.has(photo.birthday_page_id)) {
      throw new RepositoryError("Photo not found or access denied.", 404);
    }
    pathToRemove = photo.storage_path;
    db.photos = db.photos.filter((ph) => ph.id !== photoId);
  });
  await deletePrivateAsset(pathToRemove);
}

export async function getPhotoRecordForAccessCheck(photoId: string): Promise<{
  photo: BirthdayPhoto;
  page: BirthdayPage;
} | null> {
  if (isSupabaseConfigured()) {
    const client = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
    if (!client) return null;

    const { data: photo } = await client
      .from("birthday_photos")
      .select("*")
      .eq("id", photoId)
      .maybeSingle();
    if (!photo) return null;

    const { data: page } = await client
      .from("birthday_pages")
      .select("*")
      .eq("id", photo.birthday_page_id)
      .maybeSingle();
    if (!page) return null;

    return {
      photo: photo as BirthdayPhoto,
      page: {
        ...(page as BirthdayPage),
        page_settings: normalizePageSettings(page.page_settings as Partial<PageSettings>),
      },
    };
  }

  const db = await readLocalDb();
  const photo = db.photos.find((ph) => ph.id === photoId);
  if (!photo) return null;
  const page = db.pages.find((p) => p.id === photo.birthday_page_id);
  if (!page) return null;
  return { photo, page };
}

export async function recordPageAnalytic(
  pageId: string,
  eventType: "page_view" | "wish_submitted" | "share_click"
): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    await admin?.from("page_analytics").insert({
      birthday_page_id: pageId,
      event_type: eventType,
    });
    return;
  }

  await mutateLocalDb((db) => {
    db.analytics.push({
      id: crypto.randomUUID(),
      birthday_page_id: pageId,
      event_type: eventType,
      created_at: new Date().toISOString(),
    });
  });
}

export async function getOwnerDashboardOverview(ownerId: string) {
  const pages = await listOwnerPages(ownerId);
  const wishes = await listOwnerWishes(ownerId);
  const photos = await listOwnerPhotos(ownerId);
  const pageIds = new Set(pages.map((p) => p.id));

  let totalViews = 0;
  const dailyActivity: { label: string; wishes: number; views: number }[] = [];

  const today = new Date();
  const dayBuckets = new Map<string, { wishes: number; views: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayBuckets.set(key, { wishes: 0, views: 0 });
  }

  for (const w of wishes) {
    const dayKey = w.created_at.slice(0, 10);
    const bucket = dayBuckets.get(dayKey);
    if (bucket) bucket.wishes += 1;
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase && pages.length > 0) {
      const { data: events } = await supabase
        .from("page_analytics")
        .select("*")
        .in("birthday_page_id", Array.from(pageIds));

      for (const evt of events ?? []) {
        if (evt.event_type === "page_view") {
          totalViews += 1;
          const bucket = dayBuckets.get(String(evt.created_at).slice(0, 10));
          if (bucket) bucket.views += 1;
        }
      }
    }
  } else {
    const db = await readLocalDb();
    for (const evt of db.analytics) {
      if (pageIds.has(evt.birthday_page_id) && evt.event_type === "page_view") {
        totalViews += 1;
        const bucket = dayBuckets.get(evt.created_at.slice(0, 10));
        if (bucket) bucket.views += 1;
      }
    }
  }

  for (const [isoDay, counts] of dayBuckets.entries()) {
    const label = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(
      new Date(`${isoDay}T12:00:00`)
    );
    dailyActivity.push({ label, ...counts });
  }

  return {
    stats: {
      totalPages: pages.length,
      totalWishes: wishes.length,
      totalPhotos: photos.length,
      pendingSubmissions:
        wishes.filter((w) => w.moderation_status === "pending").length +
        photos.filter((ph) => ph.moderation_status === "pending").length,
      approvedWishes: wishes.filter((w) => w.moderation_status === "approved").length,
      pageViews: totalViews,
    },
    pages,
    recentWishes: wishes.slice(0, 6),
    dailyActivity,
  };
}

export async function saveContactMessage(params: {
  name: string;
  email: string;
  topic: string;
  pageUrl?: string;
  message: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) {
    await mutateLocalDb((db) => {
      db.contacts.push({
        id: crypto.randomUUID(),
        name: params.name,
        email: params.email,
        topic: params.topic,
        page_url: params.pageUrl,
        message: params.message,
        created_at: new Date().toISOString(),
      });
    });
  }
}
