import type { BirthdayThemeId, PageSettings } from "@/types/wishbloom";

export interface BirthdayThemeConfig {
  id: BirthdayThemeId;
  name: string;
  subtitle: string;
  description: string;
  isDark: boolean;
  heroBg: string;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accentDefault: string;
  badgeBg: string;
  badgeText: string;
  confettiColors: string[];
  previewSwatches: [string, string, string];
  paletteChoices: { name: string; hex: string }[];
}

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  headline: "",
  personalMessage: "",
  accentColor: "#D6B779",
  countdownEnabled: true,
  anonymousWishesEnabled: true,
  photoUploadsEnabled: true,
  requireApproval: true,
  publicGallery: true,
  submissionsEnabled: true,
  backgroundMusic: "none",
};

export const BIRTHDAY_THEMES: Record<BirthdayThemeId, BirthdayThemeConfig> = {
  "pastel-dreams": {
    id: "pastel-dreams",
    name: "Pastel Dreams",
    subtitle: "Blush pink, lavender & soft florals",
    description: "Dreamy blush and lavender tones with delicate floating petals.",
    isDark: false,
    heroBg: "linear-gradient(135deg, #FFF9F2 0%, #FCEBF1 52%, #EFEAF9 100%)",
    pageBg: "#FFF9F2",
    cardBg: "rgba(255, 255, 255, 0.88)",
    cardBorder: "#F4C9D8",
    textPrimary: "#29252B",
    textSecondary: "#77717B",
    accentDefault: "#D6B779",
    badgeBg: "#F4C9D8",
    badgeText: "#29252B",
    confettiColors: ["#F4C9D8", "#DCD5F2", "#D6B779", "#FBE4EC"],
    previewSwatches: ["#F4C9D8", "#DCD5F2", "#FFF9F2"],
    paletteChoices: [
      { name: "Champagne Gold", hex: "#D6B779" },
      { name: "Rose Quartz", hex: "#D98CA8" },
      { name: "Soft Lilac", hex: "#9E8FD1" },
    ],
  },
  "elegant-gold": {
    id: "elegant-gold",
    name: "Elegant Gold",
    subtitle: "Warm ivory, champagne & heirloom gold",
    description: "Editorial luxury stationery feel with warm ivory and burnished gold.",
    isDark: false,
    heroBg: "linear-gradient(135deg, #FFF9F2 0%, #F9EFE0 55%, #F2E3C6 100%)",
    pageBg: "#FFFDF9",
    cardBg: "rgba(255, 252, 246, 0.92)",
    cardBorder: "#E8D5B0",
    textPrimary: "#29252B",
    textSecondary: "#6E6760",
    accentDefault: "#C49D52",
    badgeBg: "#F4E7CC",
    badgeText: "#5C4720",
    confettiColors: ["#D6B779", "#EAD6AE", "#FFF4DB", "#C49D52"],
    previewSwatches: ["#FFF9F2", "#D6B779", "#EAD6AE"],
    paletteChoices: [
      { name: "Burnished Gold", hex: "#C49D52" },
      { name: "Champagne", hex: "#D6B779" },
      { name: "Warm Bronze", hex: "#9F7B42" },
    ],
  },
  "midnight-celebration": {
    id: "midnight-celebration",
    name: "Midnight Celebration",
    subtitle: "Deep twilight navy & starlight gold",
    description: "Velvet night sky illuminated by warm stars and champagne highlights.",
    isDark: true,
    heroBg: "linear-gradient(135deg, #141726 0%, #1F243D 55%, #2D2640 100%)",
    pageBg: "#121420",
    cardBg: "rgba(28, 32, 51, 0.88)",
    cardBorder: "rgba(214, 183, 121, 0.34)",
    textPrimary: "#FBF8F3",
    textSecondary: "#C5C0CE",
    accentDefault: "#E4C788",
    badgeBg: "rgba(214, 183, 121, 0.2)",
    badgeText: "#F5DEB0",
    confettiColors: ["#E4C788", "#DCD5F2", "#F4C9D8", "#FFFFFF"],
    previewSwatches: ["#141726", "#2D2640", "#E4C788"],
    paletteChoices: [
      { name: "Starlight Gold", hex: "#E4C788" },
      { name: "Moonlight Lavender", hex: "#C7BCEB" },
      { name: "Blush Glow", hex: "#F4C9D8" },
    ],
  },
  "romantic-bloom": {
    id: "romantic-bloom",
    name: "Romantic Bloom",
    subtitle: "Velvet rose, peony & warm blush",
    description: "Intimate botanical palette inspired by fresh garden roses.",
    isDark: false,
    heroBg: "linear-gradient(135deg, #FFF7F9 0%, #FADCE6 55%, #F4C9D8 100%)",
    pageBg: "#FFF7F9",
    cardBg: "rgba(255, 255, 255, 0.9)",
    cardBorder: "#EBB7C9",
    textPrimary: "#2D2127",
    textSecondary: "#7A656F",
    accentDefault: "#C56C86",
    badgeBg: "#F7D5E0",
    badgeText: "#6E2E42",
    confettiColors: ["#C56C86", "#F4C9D8", "#D6B779", "#FCE8EF"],
    previewSwatches: ["#F4C9D8", "#C56C86", "#FFF7F9"],
    paletteChoices: [
      { name: "Garden Rose", hex: "#C56C86" },
      { name: "Petal Gold", hex: "#D6B779" },
      { name: "Berry Plum", hex: "#8B4B62" },
    ],
  },
  "minimal-elegance": {
    id: "minimal-elegance",
    name: "Minimal Elegance",
    subtitle: "Crisp gallery white & warm stone",
    description: "Museum-inspired typography with generous whitespace and subtle gold lines.",
    isDark: false,
    heroBg: "linear-gradient(180deg, #FFFFFF 0%, #FAF7F2 100%)",
    pageBg: "#FFFFFF",
    cardBg: "#FAF8F5",
    cardBorder: "#E6E0D8",
    textPrimary: "#29252B",
    textSecondary: "#77717B",
    accentDefault: "#29252B",
    badgeBg: "#F2EDE6",
    badgeText: "#29252B",
    confettiColors: ["#D6B779", "#29252B", "#E6E0D8", "#F4C9D8"],
    previewSwatches: ["#FFFFFF", "#F2EDE6", "#29252B"],
    paletteChoices: [
      { name: "Deep Charcoal", hex: "#29252B" },
      { name: "Champagne Gold", hex: "#D6B779" },
      { name: "Warm Taupe", hex: "#8C8278" },
    ],
  },
  "party-pop": {
    id: "party-pop",
    name: "Party Pop",
    subtitle: "Joyful confetti, coral & sunlit pastel",
    description: "Vibrant yet tasteful celebration colors filled with celebratory energy.",
    isDark: false,
    heroBg: "linear-gradient(135deg, #FFF7EC 0%, #FDE4EC 50%, #EBE5FB 100%)",
    pageBg: "#FFFBF5",
    cardBg: "rgba(255, 255, 255, 0.92)",
    cardBorder: "#F2C3D5",
    textPrimary: "#29252B",
    textSecondary: "#6B6470",
    accentDefault: "#E27D93",
    badgeBg: "#FFE8CF",
    badgeText: "#7C4518",
    confettiColors: ["#E27D93", "#D6B779", "#A897E2", "#6AC4B8", "#F7B267"],
    previewSwatches: ["#E27D93", "#F7B267", "#A897E2"],
    paletteChoices: [
      { name: "Coral Fiesta", hex: "#E27D93" },
      { name: "Marigold Sun", hex: "#E69F45" },
      { name: "Periwinkle Pop", hex: "#8B79D9" },
    ],
  },
};

export const THEME_LIST: BirthdayThemeConfig[] = Object.values(BIRTHDAY_THEMES);

export function getThemeConfig(themeId?: string | null): BirthdayThemeConfig {
  if (themeId && themeId in BIRTHDAY_THEMES) {
    return BIRTHDAY_THEMES[themeId as BirthdayThemeId];
  }
  return BIRTHDAY_THEMES["pastel-dreams"];
}
