import crypto from "crypto";
import { cookies } from "next/headers";
import { APP_CONFIG, isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { mutateLocalDb, readLocalDb } from "@/lib/data/local-store";
import type { AuthUser } from "@/types/wishbloom";

const SESSION_COOKIE_NAME = "wishbloom_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface LocalSessionPayload {
  userId: string;
  email: string;
  exp: number;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function signSession(payload: LocalSessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", APP_CONFIG.sessionSecret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifySignedSession(token: string): LocalSessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", APP_CONFIG.sessionSecret)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as LocalSessionPayload;
    if (!payload.userId || !payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

async function setLocalSessionCookie(userId: string, email: string): Promise<void> {
  const cookieStore = await cookies();
  const token = signSession({
    userId,
    email,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  });

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearLocalSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const displayName =
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "WishBloom Host";

    return {
      id: user.id,
      email: user.email || "",
      displayName,
      emailVerified: Boolean(user.email_confirmed_at),
      provider: "supabase",
    };
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const payload = verifySignedSession(raw);
  if (!payload) return null;

  const db = await readLocalDb();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    displayName: user.display_name,
    emailVerified: Boolean(user.email_verified),
    provider: "local",
  };
}

export async function signUpUser(params: {
  email: string;
  password: string;
  displayName: string;
}): Promise<
  | { ok: true; user: AuthUser; requiresEmailVerification: boolean; verificationCode?: string }
  | { ok: false; error: string }
> {
  const normalizedEmail = params.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { ok: false, error: "Auth client unavailable." };

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: params.password,
      options: {
        data: { display_name: params.displayName },
        emailRedirectTo: `${APP_CONFIG.appUrl}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    if (!data.user) {
      return { ok: false, error: "Could not complete registration." };
    }

    const requiresVerification = !data.session;
    return {
      ok: true,
      requiresEmailVerification: requiresVerification,
      user: {
        id: data.user.id,
        email: data.user.email || normalizedEmail,
        displayName: params.displayName,
        emailVerified: Boolean(data.user.email_confirmed_at),
        provider: "supabase",
      },
    };
  }

  // Local dev adapter
  const verificationToken = crypto.randomBytes(16).toString("hex");
  const result = await mutateLocalDb((db) => {
    const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      return { ok: false as const, error: "An account with this email already exists." };
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const userId = crypto.randomUUID();
    const record = {
      id: userId,
      email: normalizedEmail,
      display_name: params.displayName,
      email_verified: false,
      password_hash: hashPassword(params.password, salt),
      password_salt: salt,
      verification_token: verificationToken,
      created_at: new Date().toISOString(),
    };
    db.users.push(record);
    return { ok: true as const, user: record };
  });

  if (!result.ok) return result;

  await setLocalSessionCookie(result.user.id, result.user.email);

  return {
    ok: true,
    requiresEmailVerification: true,
    verificationCode: verificationToken,
    user: {
      id: result.user.id,
      email: result.user.email,
      displayName: result.user.display_name,
      emailVerified: false,
      provider: "local",
    },
  };
}

export async function signInUser(params: {
  email: string;
  password: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { ok: false, error: "Auth client unavailable." };

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: params.password,
    });

    if (error || !data.user) {
      return { ok: false, error: "Invalid email or password." };
    }

    return {
      ok: true,
      user: {
        id: data.user.id,
        email: data.user.email || normalizedEmail,
        displayName:
          (data.user.user_metadata?.display_name as string | undefined) ||
          normalizedEmail.split("@")[0] ||
          "Host",
        emailVerified: Boolean(data.user.email_confirmed_at),
        provider: "supabase",
      },
    };
  }

  const db = await readLocalDb();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return { ok: false, error: "Invalid email or password." };
  }

  const candidateHash = hashPassword(params.password, user.password_salt);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(user.password_hash, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: "Invalid email or password." };
  }

  await setLocalSessionCookie(user.id, user.email);

  return {
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      emailVerified: Boolean(user.email_verified),
      provider: "local",
    },
  };
}

export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();
  }
  await clearLocalSessionCookie();
}

export async function verifyLocalEmail(
  token?: string
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    return { ok: true };
  }

  const currentUser = await getCurrentUser();
  return mutateLocalDb((db) => {
    const target = token
      ? db.users.find((u) => u.verification_token === token)
      : currentUser
        ? db.users.find((u) => u.id === currentUser.id)
        : undefined;

    if (!target) {
      return { ok: false, error: "Verification token is invalid or expired." };
    }
    target.email_verified = true;
    target.verification_token = null;
    return { ok: true };
  });
}

export async function requestPasswordReset(email: string): Promise<{
  ok: boolean;
  devResetToken?: string;
}> {
  const normalizedEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${APP_CONFIG.appUrl}/auth/callback?next=/dashboard/settings`,
    });
    return { ok: true };
  }

  const rawToken = crypto.randomBytes(20).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  let found = false;

  await mutateLocalDb((db) => {
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) return;
    found = true;
    user.reset_token_hash = tokenHash;
    user.reset_token_expires_at = new Date(Date.now() + 3600 * 1000).toISOString();
  });

  return {
    ok: true,
    devResetToken: found ? rawToken : undefined,
  };
}

export async function resetPassword(params: {
  token?: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { ok: false, error: "Auth service unavailable." };
    const { error } = await supabase.auth.updateUser({
      password: params.newPassword,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const currentUser = await getCurrentUser();
  return mutateLocalDb((db) => {
    let targetUser = null;
    if (params.token) {
      const tokenHash = crypto
        .createHash("sha256")
        .update(params.token)
        .digest("hex");
      targetUser =
        db.users.find(
          (u) =>
            u.reset_token_hash === tokenHash &&
            u.reset_token_expires_at &&
            new Date(u.reset_token_expires_at).getTime() > Date.now()
        ) ?? null;
    } else if (currentUser) {
      targetUser = db.users.find((u) => u.id === currentUser.id) ?? null;
    }

    if (!targetUser) {
      return { ok: false, error: "Reset link is invalid or expired." };
    }

    const salt = crypto.randomBytes(16).toString("hex");
    targetUser.password_salt = salt;
    targetUser.password_hash = hashPassword(params.newPassword, salt);
    targetUser.reset_token_hash = null;
    targetUser.reset_token_expires_at = null;
    return { ok: true };
  });
}

export async function updateDisplayName(
  userId: string,
  displayName: string
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { ok: false, error: "Auth unavailable." };
    const { error } = await supabase.auth.updateUser({
      data: { display_name: displayName },
    });
    if (error) return { ok: false, error: error.message };
    await supabase.from("profiles").update({ display_name: displayName }).eq("id", userId);
    return { ok: true };
  }

  return mutateLocalDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return { ok: false, error: "User not found." };
    user.display_name = displayName;
    return { ok: true };
  });
}

export async function deleteUserAccount(
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) {
      return {
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is required to delete an account.",
      };
    }
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) return { ok: false, error: error.message };
    await signOutUser();
    return { ok: true };
  }

  await mutateLocalDb((db) => {
    const ownedPageIds = new Set(
      db.pages.filter((p) => p.owner_id === userId).map((p) => p.id)
    );
    db.pages = db.pages.filter((p) => p.owner_id !== userId);
    db.wishes = db.wishes.filter((w) => !ownedPageIds.has(w.birthday_page_id));
    db.photos = db.photos.filter((ph) => !ownedPageIds.has(ph.birthday_page_id));
    db.analytics = db.analytics.filter((a) => !ownedPageIds.has(a.birthday_page_id));
    db.users = db.users.filter((u) => u.id !== userId);
  });
  await clearLocalSessionCookie();
  return { ok: true };
}
