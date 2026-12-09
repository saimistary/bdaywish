export type BirthdayThemeId =
  | "pastel-dreams"
  | "elegant-gold"
  | "midnight-celebration"
  | "romantic-bloom"
  | "minimal-elegance"
  | "party-pop";

export type ModerationStatus = "pending" | "approved" | "rejected";
export type PageVisibility = "public" | "unlisted" | "private";
export type BackgroundMusicOption = "none" | "gentle-chime" | "music-box";

export interface PageSettings {
  headline: string;
  personalMessage: string;
  accentColor: string;
  countdownEnabled: boolean;
  anonymousWishesEnabled: boolean;
  photoUploadsEnabled: boolean;
  requireApproval: boolean;
  publicGallery: boolean;
  submissionsEnabled: boolean;
  backgroundMusic: BackgroundMusicOption;
}

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  email_verified?: boolean;
  created_at: string;
}

export interface BirthdayPage {
  id: string;
  owner_id: string;
  slug: string;
  birthday_person_name: string;
  birthday_date: string; // YYYY-MM-DD
  age: number | null;
  description: string;
  profile_image: string | null;
  cover_image: string | null;
  theme: BirthdayThemeId;
  page_settings: PageSettings;
  visibility: PageVisibility;
  created_at: string;
  updated_at: string;
}

export interface BirthdayWish {
  id: string;
  birthday_page_id: string;
  contributor_name: string;
  relationship: string | null;
  message: string;
  anonymous: boolean;
  moderation_status: ModerationStatus;
  created_at: string;
  photos?: BirthdayPhoto[];
}

export interface BirthdayPhoto {
  id: string;
  birthday_page_id: string;
  wish_id: string | null;
  storage_path: string;
  contributor_name: string;
  moderation_status: ModerationStatus;
  created_at: string;
}

export interface PageAnalyticsEvent {
  id: string;
  birthday_page_id: string;
  event_type: "page_view" | "wish_submitted" | "share_click";
  created_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  provider: "supabase" | "local";
}
