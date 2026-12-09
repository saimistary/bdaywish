"use client";

import { jsPDF } from "jspdf";
import { formatFriendlyDate } from "@/lib/utils";
import type { BirthdayPage, BirthdayPhoto, BirthdayWish } from "@/types/wishbloom";

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok) return null;
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });

      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round((img.width || 600) * scale));
      canvas.height = Math.max(1, Math.round((img.height || 450) * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#FFF9F2";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.85);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  }
}

export async function generateMemoryBookPdf(params: {
  page: BirthdayPage;
  wishes: BirthdayWish[];
  photos: BirthdayPhoto[];
}): Promise<void> {
  const { page, wishes, photos } = params;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const margin = 48;

  // Cover page
  doc.setFillColor(255, 249, 242);
  doc.rect(0, 0, width, height, "F");

  doc.setDrawColor(214, 183, 121);
  doc.setLineWidth(1.5);
  doc.rect(28, 28, width - 56, height - 56);

  doc.setFillColor(244, 201, 216);
  doc.roundedRect(width / 2 - 70, 88, 140, 28, 14, 14, "F");
  doc.setTextColor(41, 37, 43);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("WISHBLOOM MEMORY BOOK", width / 2, 106, { align: "center" });

  doc.setFont("times", "bold");
  doc.setFontSize(34);
  doc.setTextColor(41, 37, 43);
  const titleLines = doc.splitTextToSize(
    page.page_settings.headline || `Happy Birthday, ${page.birthday_person_name}!`,
    width - margin * 2
  );
  doc.text(titleLines, width / 2, 180, { align: "center" });

  doc.setFont("times", "italic");
  doc.setFontSize(15);
  doc.setTextColor(119, 113, 123);
  doc.text(
    `Celebrating ${page.birthday_person_name}${page.age ? ` • Turning ${page.age}` : ""}`,
    width / 2,
    250,
    { align: "center" }
  );
  doc.text(formatFriendlyDate(page.birthday_date), width / 2, 272, {
    align: "center",
  });

  if (page.page_settings.personalMessage) {
    doc.setFont("times", "normal");
    doc.setFontSize(13);
    doc.setTextColor(41, 37, 43);
    const msgLines = doc.splitTextToSize(
      `"${page.page_settings.personalMessage}"`,
      width - 120
    );
    doc.text(msgLines, width / 2, 330, { align: "center" });
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(119, 113, 123);
  doc.text(
    `${wishes.length} Approved Wishes  •  ${photos.length} Photo Memories`,
    width / 2,
    height - 110,
    { align: "center" }
  );

  doc.setFont("times", "italic");
  doc.setFontSize(11);
  doc.setTextColor(168, 134, 72);
  doc.text("WishBloom — Every wish becomes a memory.", width / 2, height - 72, {
    align: "center",
  });

  // Wishes pages
  if (wishes.length > 0) {
    doc.addPage();
    let y = 72;

    const drawPageHeader = () => {
      doc.setFillColor(255, 253, 249);
      doc.rect(0, 0, width, height, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(168, 134, 72);
      doc.text(
        `WISHBLOOM  •  ${page.birthday_person_name.toUpperCase()}`,
        margin,
        40
      );
      doc.setDrawColor(244, 201, 216);
      doc.line(margin, 48, width - margin, 48);
    };

    drawPageHeader();

    for (const wish of wishes) {
      const msgLines = doc.splitTextToSize(wish.message, width - margin * 2 - 36);
      const cardHeight = 64 + msgLines.length * 16;

      if (y + cardHeight > height - 64) {
        doc.addPage();
        drawPageHeader();
        y = 72;
      }

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(232, 213, 176);
      doc.roundedRect(margin, y, width - margin * 2, cardHeight, 10, 10, "FD");

      const author = wish.anonymous ? "Anonymous" : wish.contributor_name;
      const meta = [author, wish.relationship, formatFriendlyDate(wish.created_at)]
        .filter(Boolean)
        .join("  •  ");

      doc.setFont("times", "bold");
      doc.setFontSize(13);
      doc.setTextColor(41, 37, 43);
      doc.text(author, margin + 18, y + 26);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(119, 113, 123);
      doc.text(meta, margin + 18, y + 40);

      doc.setFont("times", "normal");
      doc.setFontSize(11.5);
      doc.setTextColor(41, 37, 43);
      doc.text(msgLines, margin + 18, y + 58);

      y += cardHeight + 16;
    }
  }

  // Photo memories pages (2 per page max)
  if (photos.length > 0) {
    for (let i = 0; i < photos.length; i += 2) {
      doc.addPage();
      doc.setFillColor(255, 249, 242);
      doc.rect(0, 0, width, height, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(168, 134, 72);
      doc.text(
        `PHOTO MEMORIES  •  ${page.birthday_person_name.toUpperCase()}`,
        margin,
        40
      );

      const pair = photos.slice(i, i + 2);
      let slotY = 76;
      for (const photo of pair) {
        const src = photo.storage_path.startsWith("/demo/")
          ? photo.storage_path
          : `/api/photos/${photo.id}`;
        const dataUrl = await loadImageAsDataUrl(src);
        if (dataUrl) {
          doc.setDrawColor(232, 213, 176);
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(margin, slotY, width - margin * 2, 310, 12, 12, "FD");
          doc.addImage(
            dataUrl,
            "JPEG",
            margin + 18,
            slotY + 18,
            width - margin * 2 - 36,
            245,
            undefined,
            "MEDIUM"
          );
          doc.setFont("times", "italic");
          doc.setFontSize(11);
          doc.setTextColor(119, 113, 123);
          doc.text(
            `Shared by ${photo.contributor_name || "A Friend"}`,
            margin + 18,
            slotY + 290
          );
        }
        slotY += 340;
      }
    }
  }

  const filename = `${page.slug || "wishbloom"}-memory-book.pdf`;
  doc.save(filename);
}
