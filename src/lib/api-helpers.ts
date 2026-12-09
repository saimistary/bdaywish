import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { verifySameOrigin } from "@/lib/security/csrf";
import { RepositoryError } from "@/lib/data/repository";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400, headers?: Record<string, string>) {
  return NextResponse.json({ error: message }, { status, headers });
}

export function handleApiError(err: unknown) {
  if (err instanceof RepositoryError) {
    return jsonError(err.message, err.status);
  }
  console.error("[WishBloom API Error]", err);
  return jsonError("An unexpected error occurred. Please try again.", 500);
}

export function requireSameOrigin(request: Request) {
  if (!verifySameOrigin(request)) {
    return jsonError("Cross-origin request rejected.", 403);
  }
  return null;
}

export async function requireAuthenticatedUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, response: jsonError("Authentication required.", 401) };
  }
  return { user, response: null };
}
