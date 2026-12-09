import type { Metadata } from "next";
import { APP_CONFIG } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(APP_CONFIG.appUrl),
  title: {
    default: "WishBloom — Every Wish Becomes a Memory",
    template: "%s | WishBloom",
  },
  description:
    "Create a personalized birthday page, invite your favourite people, and collect heartfelt birthday wishes, photographs, and keepsake memories in one place.",
  openGraph: {
    title: "WishBloom — Every Wish Becomes a Memory",
    description:
      "Turn an ordinary birthday into an unforgettable keepsake with personalized birthday pages, wishes, and photo galleries.",
    type: "website",
    siteName: "WishBloom",
  },
  twitter: {
    card: "summary_large_image",
    title: "WishBloom — Every Wish Becomes a Memory",
    description:
      "Collect heartfelt birthday wishes, photographs, and memories in one beautiful place.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col selection:bg-[#F4C9D8]/60 selection:text-[#29252B]">
        {children}
      </body>
    </html>
  );
}
