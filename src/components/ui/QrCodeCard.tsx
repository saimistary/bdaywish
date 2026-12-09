"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";

interface QrCodeCardProps {
  url: string;
  label: string;
  filenameSlug?: string;
}

export function QrCodeCard({ url, label, filenameSlug = "wishbloom" }: QrCodeCardProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: {
        dark: "#29252B",
        light: "#FFF9F2",
      },
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [url]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${filenameSlug}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-4 text-center">
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={`QR code for ${label}`}
          className="h-36 w-36 rounded-xl border border-[#F4C9D8]/60 bg-[#FFF9F2] p-1"
        />
      ) : (
        <div className="h-36 w-36 animate-pulse rounded-xl bg-[#F4C9D8]/25" />
      )}
      <p className="mt-2.5 text-xs font-medium text-[var(--wb-text-muted)]">
        Scan to open {label}
      </p>
      <button
        type="button"
        onClick={handleDownload}
        disabled={!dataUrl}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-3.5 py-1.5 text-xs font-semibold hover:border-[#D6B779] transition-colors disabled:opacity-50 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5 text-[#B88F48]" />
        Download QR Code
      </button>
    </div>
  );
}
