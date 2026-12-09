import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account",
  robots: { index: false, follow: false },
};

export default function SignupNoIndexLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
