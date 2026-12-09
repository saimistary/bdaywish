import fs from "fs/promises";
import path from "path";
import { afterAll, describe, expect, it } from "vitest";
import {
  RepositoryError,
  createBirthdayPage,
  createVisitorWishWithPhotos,
  deleteBirthdayPage,
  deleteOwnerWish,
  getOwnerPageById,
  getPublicPageBySlug,
  listPublicApprovedPhotos,
  listPublicApprovedWishes,
  moderateOwnerPhoto,
  moderateOwnerWish,
  updateBirthdayPage,
} from "@/lib/data/repository";

const CREATED_PAGE_IDS: string[] = [];

describe("Repository Ownership, Moderation & Isolation", () => {
  const ownerA = "test-owner-a";
  const ownerB = "test-owner-b";

  afterAll(async () => {
    for (const id of CREATED_PAGE_IDS) {
      await deleteBirthdayPage(id, ownerA).catch(() => undefined);
    }
    // Clean test artifacts in .wishbloom-data if any empty test folders remain
    const uploadsDir = path.join(process.cwd(), ".wishbloom-data", "uploads", "wishes");
    await fs.rm(uploadsDir, { recursive: true, force: true }).catch(() => undefined);
  });

  it("enforces owner authorization and keeps unapproved wishes & photos private", async () => {
    const page = await createBirthdayPage({
      ownerId: ownerA,
      birthday_person_name: "Aria Montgomery",
      birthday_date: "2026-12-25",
      age: 30,
      description: "Test celebration",
      theme: "elegant-gold",
      visibility: "public",
      page_settings: { requireApproval: true, publicGallery: true },
    });
    CREATED_PAGE_IDS.push(page.id);

    // Owner B cannot read or modify Owner A's page
    const unauthorizedRead = await getOwnerPageById(page.id, ownerB);
    expect(unauthorizedRead).toBeNull();

    await expect(
      updateBirthdayPage({
        pageId: page.id,
        ownerId: ownerB,
        patch: { birthday_person_name: "Hacked Name" },
      })
    ).rejects.toBeInstanceOf(RepositoryError);

    // Visitor submits wish + valid PNG photo
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1,
    ]);
    const submission = await createVisitorWishWithPhotos({
      page,
      contributorName: "Jordan",
      relationship: "Friend",
      message: "Happy 30th Aria!",
      anonymous: false,
      uploadedFiles: [
        {
          storagePath: `wishes/${page.id}/test-photo.png`,
          buffer: validPng,
          mimeType: "image/png",
        },
      ],
    });

    expect(submission.requiresApproval).toBe(true);
    expect(submission.wish.moderation_status).toBe("pending");
    expect(submission.photos[0]?.moderation_status).toBe("pending");

    // Public endpoints must NOT return pending wish or pending photo
    const publicBefore = await listPublicApprovedWishes(page.id);
    const publicPhotosBefore = await listPublicApprovedPhotos(page.id);
    expect(publicBefore.total).toBe(0);
    expect(publicPhotosBefore.length).toBe(0);

    // Owner B cannot moderate Owner A's wish
    await expect(
      moderateOwnerWish({
        wishId: submission.wish.id,
        ownerId: ownerB,
        status: "approved",
      })
    ).rejects.toBeInstanceOf(RepositoryError);

    // Owner A approves wish & photo
    await moderateOwnerWish({
      wishId: submission.wish.id,
      ownerId: ownerA,
      status: "approved",
    });
    await moderateOwnerPhoto({
      photoId: submission.photos[0]!.id,
      ownerId: ownerA,
      status: "approved",
    });

    const publicAfter = await listPublicApprovedWishes(page.id);
    const publicPhotosAfter = await listPublicApprovedPhotos(page.id);
    expect(publicAfter.total).toBe(1);
    expect(publicAfter.wishes[0]?.message).toBe("Happy 30th Aria!");
    expect(publicPhotosAfter.length).toBe(1);

    // Private visibility hides page from public slug lookup
    await updateBirthdayPage({
      pageId: page.id,
      ownerId: ownerA,
      patch: { visibility: "private" },
    });
    const hiddenPage = await getPublicPageBySlug(page.slug);
    expect(hiddenPage).toBeNull();

    // Owner A deletes wish
    await deleteOwnerWish(submission.wish.id, ownerA);
    const publicAfterDelete = await listPublicApprovedWishes(page.id);
    expect(publicAfterDelete.total).toBe(0);
  });
});
