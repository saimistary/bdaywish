import { describe, expect, it, vi, beforeEach } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    getAll: () =>
      Array.from(cookieJar.entries()).map(([name, value]) => ({ name, value })),
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
}));

import { GET as getHealth } from "@/app/api/health/route";
import { POST as signupPost } from "@/app/api/auth/signup/route";
import { POST as verifyPost } from "@/app/api/auth/verify/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { DELETE as deleteAccount } from "@/app/api/auth/account/route";
import { GET as getPages, POST as createPage } from "@/app/api/pages/route";
import { PATCH as patchPage } from "@/app/api/pages/[id]/route";
import { GET as getZip } from "@/app/api/pages/[id]/export/zip/route";
import { GET as getMemoryBook } from "@/app/api/pages/[id]/export/memory-book/route";
import {
  GET as getPublicWishes,
  POST as submitPublicWish,
} from "@/app/api/public/pages/[slug]/wishes/route";
import { GET as getOwnerPhotos } from "@/app/api/photos/route";
import {
  GET as getPhotoFile,
  PATCH as patchPhoto,
} from "@/app/api/photos/[id]/route";
import { PATCH as patchWish } from "@/app/api/wishes/[id]/route";
import { GET as getOverview } from "@/app/api/dashboard/overview/route";
import { POST as contactPost } from "@/app/api/contact/route";

const VALID_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00,
  0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49,
  0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);

function jsonReq(url: string, method: string, body?: unknown) {
  return new Request(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Host: "localhost:3000",
      Origin: "http://localhost:3000",
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("Full API Route End-to-End Flow", () => {
  beforeEach(() => {
    cookieJar.clear();
  });

  it("executes auth, page creation, visitor upload, moderation, exports, and access control", async () => {
    // 1. Health check
    const healthRes = await getHealth();
    expect(healthRes.status).toBe(200);
    const health = await healthRes.json();
    expect(health.status).toBe("ok");

    // 2. Unauthenticated dashboard API is blocked
    const unauthPages = await getPages();
    expect(unauthPages.status).toBe(401);

    // 3. Owner A signup, verify, logout, login
    const emailA = `e2e-${Date.now()}@wishbloom.test`;
    const signupRes = await signupPost(
      jsonReq("http://localhost:3000/api/auth/signup", "POST", {
        email: emailA,
        password: "Password123",
        displayName: "E2E Host",
      })
    );
    expect(signupRes.status).toBe(201);
    const signupData = await signupRes.json();

    const verifyRes = await verifyPost(
      jsonReq("http://localhost:3000/api/auth/verify", "POST", {
        token: signupData.devVerificationCode,
      })
    );
    expect(verifyRes.status).toBe(200);

    await logoutPost(jsonReq("http://localhost:3000/api/auth/logout", "POST"));
    expect(cookieJar.size).toBe(0);

    const loginRes = await loginPost(
      jsonReq("http://localhost:3000/api/auth/login", "POST", {
        email: emailA,
        password: "Password123",
      })
    );
    expect(loginRes.status).toBe(200);

    // 4. Create birthday page & switch theme
    const createRes = await createPage(
      jsonReq("http://localhost:3000/api/pages", "POST", {
        birthday_person_name: "Nadia Kapoor",
        birthday_date: "2026-12-30",
        age: 29,
        description: "Birthday celebration",
        theme: "pastel-dreams",
        visibility: "public",
        page_settings: { requireApproval: true, publicGallery: true },
      })
    );
    expect(createRes.status).toBe(201);
    const { page } = await createRes.json();

    const patchRes = await patchPage(
      jsonReq(`http://localhost:3000/api/pages/${page.id}`, "PATCH", {
        theme: "elegant-gold",
      }),
      { params: Promise.resolve({ id: page.id }) }
    );
    expect(patchRes.status).toBe(200);

    // 5. Save Owner A cookie, then simulate anonymous visitor
    const ownerCookies = new Map(cookieJar);
    cookieJar.clear();

    // Disguised evil file rejected
    const evilFd = new FormData();
    evilFd.append("contributor_name", "BadActor");
    evilFd.append("message", "Trying bad upload");
    evilFd.append("anonymous", "false");
    evilFd.append("permission_confirmed", "true");
    evilFd.append(
      "photos",
      new Blob(["<script>alert(1)</script>"], { type: "image/jpeg" }),
      "bad.jpg"
    );
    const evilRes = await submitPublicWish(
      new Request(`http://localhost:3000/api/public/pages/${page.slug}/wishes`, {
        method: "POST",
        headers: { Host: "localhost:3000", Origin: "http://localhost:3000" },
        body: evilFd,
      }),
      { params: Promise.resolve({ slug: page.slug }) }
    );
    expect(evilRes.status).toBe(400);

    // Valid visitor wish + 2 PNG photos
    const wishFd = new FormData();
    wishFd.append("contributor_name", "Rohan");
    wishFd.append("relationship", "Brother");
    wishFd.append("message", "Happy 29th Nadia! Wishing you endless joy.");
    wishFd.append("anonymous", "false");
    wishFd.append("permission_confirmed", "true");
    wishFd.append("photos", new Blob([VALID_PNG], { type: "image/png" }), "a.png");
    wishFd.append("photos", new Blob([VALID_PNG], { type: "image/png" }), "b.png");

    const submitRes = await submitPublicWish(
      new Request(`http://localhost:3000/api/public/pages/${page.slug}/wishes`, {
        method: "POST",
        headers: { Host: "localhost:3000", Origin: "http://localhost:3000" },
        body: wishFd,
      }),
      { params: Promise.resolve({ slug: page.slug }) }
    );
    expect(submitRes.status).toBe(201);
    const submitData = await submitRes.json();
    expect(submitData.requiresApproval).toBe(true);
    expect(submitData.photosCount).toBe(2);

    // Public cannot see pending wishes
    const pubBefore = await getPublicWishes(
      new Request(`http://localhost:3000/api/public/pages/${page.slug}/wishes`),
      { params: Promise.resolve({ slug: page.slug }) }
    );
    expect((await pubBefore.json()).total).toBe(0);

    // Restore Owner A cookies to inspect & moderate
    for (const [k, v] of ownerCookies.entries()) cookieJar.set(k, v);

    const photosRes = await getOwnerPhotos(
      new Request(`http://localhost:3000/api/photos?pageId=${page.id}`)
    );
    const { photos } = await photosRes.json();
    expect(photos.length).toBe(2);

    // Anon cannot fetch pending photo (403)
    cookieJar.clear();
    const pendingAnonPhoto = await getPhotoFile(
      new Request(`http://localhost:3000/api/photos/${photos[0].id}`),
      { params: Promise.resolve({ id: photos[0].id }) }
    );
    expect(pendingAnonPhoto.status).toBe(403);

    // Restore Owner A, approve wish & photo #1
    for (const [k, v] of ownerCookies.entries()) cookieJar.set(k, v);
    expect(
      (
        await patchWish(
          jsonReq(`http://localhost:3000/api/wishes/${submitData.wish.id}`, "PATCH", {
            moderation_status: "approved",
          }),
          { params: Promise.resolve({ id: submitData.wish.id }) }
        )
      ).status
    ).toBe(200);

    expect(
      (
        await patchPhoto(
          jsonReq(`http://localhost:3000/api/photos/${photos[0].id}`, "PATCH", {
            moderation_status: "approved",
          }),
          { params: Promise.resolve({ id: photos[0].id }) }
        )
      ).status
    ).toBe(200);

    // Now anon sees approved wish and approved photo, still blocked from unapproved photo #2
    cookieJar.clear();
    const pubAfter = await getPublicWishes(
      new Request(`http://localhost:3000/api/public/pages/${page.slug}/wishes`),
      { params: Promise.resolve({ slug: page.slug }) }
    );
    expect((await pubAfter.json()).total).toBe(1);
    expect(
      (
        await getPhotoFile(
          new Request(`http://localhost:3000/api/photos/${photos[0].id}`),
          { params: Promise.resolve({ id: photos[0].id }) }
        )
      ).status
    ).toBe(200);
    expect(
      (
        await getPhotoFile(
          new Request(`http://localhost:3000/api/photos/${photos[1].id}`),
          { params: Promise.resolve({ id: photos[1].id }) }
        )
      ).status
    ).toBe(403);

    // Restore Owner A: test overview, memory book export, ZIP export, contact, and account deletion
    for (const [k, v] of ownerCookies.entries()) cookieJar.set(k, v);
    const overviewRes = await getOverview();
    expect(overviewRes.status).toBe(200);
    expect((await overviewRes.json()).stats.approvedWishes).toBe(1);

    const memBookRes = await getMemoryBook(
      new Request(`http://localhost:3000/api/pages/${page.id}/export/memory-book`),
      { params: Promise.resolve({ id: page.id }) }
    );
    expect(memBookRes.status).toBe(200);
    const memBookData = await memBookRes.json();
    expect(memBookData.wishes.length).toBe(1);
    expect(memBookData.photos.length).toBe(1);

    const zipRes = await getZip(
      new Request(`http://localhost:3000/api/pages/${page.id}/export/zip`),
      { params: Promise.resolve({ id: page.id }) }
    );
    expect(zipRes.status).toBe(200);
    expect(zipRes.headers.get("content-type")).toBe("application/zip");
    const zipBuf = new Uint8Array(await zipRes.arrayBuffer());
    expect(zipBuf[0]).toBe(0x50);
    expect(zipBuf[1]).toBe(0x4b);

    const contactRes = await contactPost(
      jsonReq("http://localhost:3000/api/contact", "POST", {
        name: "Visitor",
        email: "visitor@example.com",
        topic: "general",
        message: "Love how easy WishBloom is to use!",
      })
    );
    expect(contactRes.status).toBe(201);

    // Delete account (cascades page, wishes, photos)
    const delAcc = await deleteAccount(
      jsonReq("http://localhost:3000/api/auth/account", "DELETE")
    );
    expect(delAcc.status).toBe(200);
  });
});
