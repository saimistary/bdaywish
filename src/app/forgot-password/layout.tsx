import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordNoIndexLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
