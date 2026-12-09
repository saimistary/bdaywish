import { WishBloomLogo } from "@/components/brand/WishBloomLogo";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
      <div className="animate-pulse">
        <WishBloomLogo size="lg" href="" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--wb-text-muted)]">
        Preparing your celebration...
      </p>
    </div>
  );
}
