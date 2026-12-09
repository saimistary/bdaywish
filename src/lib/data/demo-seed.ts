import type { BirthdayPage, BirthdayPhoto, BirthdayWish } from "@/types/wishbloom";

// Computes an upcoming date 18 days from today in YYYY-MM-DD so the demo countdown is always live.
function getUpcomingDemoDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 18);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const DEMO_OWNER_ID = "demo-owner-wishbloom";
export const DEMO_PAGE_ID = "demo-sarah-2026";
export const DEMO_SLUG = "sarah-2026";

export function getDemoBirthdayPage(): BirthdayPage {
  return {
    id: DEMO_PAGE_ID,
    owner_id: DEMO_OWNER_ID,
    slug: DEMO_SLUG,
    birthday_person_name: "Sarah Jenkins",
    birthday_date: getUpcomingDemoDate(),
    age: 28,
    description:
      "Architect, Sunday ceramicist, and the friend who turns every ordinary Tuesday into a warm memory.",
    profile_image: "/demo/sarah-avatar.svg",
    cover_image: "/demo/sarah-cover.svg",
    theme: "pastel-dreams",
    page_settings: {
      headline: "Today Is All About You, Sarah!",
      personalMessage:
        "A little place filled with love, wishes, and memories from the people who make your life special.",
      accentColor: "#D6B779",
      countdownEnabled: true,
      anonymousWishesEnabled: true,
      photoUploadsEnabled: true,
      requireApproval: false,
      publicGallery: true,
      submissionsEnabled: true,
      backgroundMusic: "gentle-chime",
    },
    visibility: "public",
    created_at: "2026-01-12T10:00:00.000Z",
    updated_at: "2026-01-12T10:00:00.000Z",
  };
}

export const DEMO_WISHES: BirthdayWish[] = [
  {
    id: "demo-wish-1",
    birthday_page_id: DEMO_PAGE_ID,
    contributor_name: "Elena Vance",
    relationship: "College Roommate",
    message:
      "Happy 28th, Sarah! From late-night studio models in architecture school to watching you design spaces full of sunlight, you bring so much grace into the world. Here is to a year of slow mornings and unforgettable trips.",
    anonymous: false,
    moderation_status: "approved",
    created_at: "2026-02-14T16:20:00.000Z",
  },
  {
    id: "demo-wish-2",
    birthday_page_id: DEMO_PAGE_ID,
    contributor_name: "Marcus & Claire",
    relationship: "Family",
    message:
      "Wishing our favourite sister the brightest year ahead. Thank you for always hosting the best Sunday dinners and remembering everyone's little milestones. We love you endlessly!",
    anonymous: false,
    moderation_status: "approved",
    created_at: "2026-02-15T09:45:00.000Z",
  },
  {
    id: "demo-wish-3",
    birthday_page_id: DEMO_PAGE_ID,
    contributor_name: "Priya Nair",
    relationship: "Studio Friend",
    message:
      "Still thinking about our golden-hour picnic by the lake last summer. May 28 bring you quiet joy, fearless creativity, and plenty of pistachio croissants.",
    anonymous: false,
    moderation_status: "approved",
    created_at: "2026-02-16T19:10:00.000Z",
  },
  {
    id: "demo-wish-4",
    birthday_page_id: DEMO_PAGE_ID,
    contributor_name: "A Secret Admirer",
    relationship: "Book Club",
    message:
      "You always pick the books that make us laugh and cry in the same chapter. Have the happiest birthday celebration, Sarah!",
    anonymous: true,
    moderation_status: "approved",
    created_at: "2026-02-17T12:00:00.000Z",
  },
];

export const DEMO_PHOTOS: BirthdayPhoto[] = [
  {
    id: "demo-photo-1",
    birthday_page_id: DEMO_PAGE_ID,
    wish_id: "demo-wish-3",
    storage_path: "/demo/memory-1.svg",
    contributor_name: "Priya Nair",
    moderation_status: "approved",
    created_at: "2026-02-16T19:10:00.000Z",
  },
  {
    id: "demo-photo-2",
    birthday_page_id: DEMO_PAGE_ID,
    wish_id: "demo-wish-1",
    storage_path: "/demo/memory-2.svg",
    contributor_name: "Elena Vance",
    moderation_status: "approved",
    created_at: "2026-02-14T16:20:00.000Z",
  },
  {
    id: "demo-photo-3",
    birthday_page_id: DEMO_PAGE_ID,
    wish_id: "demo-wish-2",
    storage_path: "/demo/memory-3.svg",
    contributor_name: "Marcus & Claire",
    moderation_status: "approved",
    created_at: "2026-02-15T09:45:00.000Z",
  },
  {
    id: "demo-photo-4",
    birthday_page_id: DEMO_PAGE_ID,
    wish_id: "demo-wish-1",
    storage_path: "/demo/memory-4.svg",
    contributor_name: "Elena Vance",
    moderation_status: "approved",
    created_at: "2026-02-15T11:30:00.000Z",
  },
];
