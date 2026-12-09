import Link from "next/link";
import { cn } from "@/lib/utils";

interface WishBloomLogoProps {
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
  darkText?: boolean;
}

export function WishBloomLogo({
  iconOnly = false,
  size = "md",
  href = "/",
  className,
}: WishBloomLogoProps) {
  const iconDim = size === "sm" ? 32 : size === "lg" ? 44 : 36;
  const textSize =
    size === "sm" ? "text-xl" : size === "lg" ? "text-3xl" : "text-2xl";

  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-xs"
      >
        <rect width="64" height="64" rx="18" fill="#FFF9F2" />
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="17"
          stroke="#F4C9D8"
          strokeWidth="1.5"
        />
        <path
          d="M32 14C35.8 18.5 37.5 24 32 32C26.5 24 28.2 18.5 32 14Z"
          fill="#F4C9D8"
          stroke="#29252B"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M49 26.5C46 31.8 40.5 34.5 32 32C37.2 24.5 43.2 23.2 49 26.5Z"
          fill="#DCD5F2"
          stroke="#29252B"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M15 26.5C20.8 23.2 26.8 24.5 32 32C23.5 34.5 18 31.8 15 26.5Z"
          fill="#DCD5F2"
          stroke="#29252B"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M43 47C37 46.8 33.2 41.5 32 32C39.8 35.5 44.2 40.5 43 47Z"
          fill="#F4C9D8"
          stroke="#29252B"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M21 47C19.8 40.5 24.2 35.5 32 32C30.8 41.5 27 46.8 21 47Z"
          fill="#F4C9D8"
          stroke="#29252B"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle
          cx="32"
          cy="32"
          r="4.2"
          fill="#D6B779"
          stroke="#29252B"
          strokeWidth="1.4"
        />
        <path
          d="M49 12L50.4 15.6L54 17L50.4 18.4L49 22L47.6 18.4L44 17L47.6 15.6L49 12Z"
          fill="#D6B779"
        />
      </svg>
      {!iconOnly && (
        <span
          className={cn(
            "font-serif-display font-semibold tracking-tight leading-none",
            textSize
          )}
        >
          Wish<span className="text-[#B88F48]">Bloom</span>
        </span>
      )}
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} aria-label="WishBloom Home">
      {inner}
    </Link>
  );
}
