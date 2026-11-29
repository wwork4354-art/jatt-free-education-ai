import { CertificateRecord, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import { getText } from "./localize";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function downloadCertificatePng(
  cert: CertificateRecord,
  language: Language
): void {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1200, 850);

  ctx.strokeStyle = "#0f2942";
  ctx.lineWidth = 14;
  ctx.strokeRect(28, 28, 1144, 794);

  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 1104, 754);

  ctx.fillStyle = "#059669";
  ctx.fillRect(48, 48, 1104, 14);

  const fontPrimary = langMeta.isRtl
    ? '"Noto Sans Arabic", "Plus Jakarta Sans", sans-serif'
    : '"Plus Jakarta Sans", sans-serif';

  ctx.textAlign = "center";
  ctx.direction = langMeta.isRtl ? "rtl" : "ltr";

  ctx.fillStyle = "#059669";
  ctx.font = `700 24px ${fontPrimary}`;
  ctx.fillText(copy.brandName.toUpperCase(), 600, 125);

  ctx.fillStyle = "#0f2942";
  ctx.font = `700 48px ${fontPrimary}`;
  ctx.fillText(copy.certificateFormalHeading, 600, 195);

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(360, 225);
  ctx.lineTo(840, 225);
  ctx.stroke();

  ctx.fillStyle = "#475569";
  ctx.font = `600 22px ${fontPrimary}`;
  ctx.fillText(copy.certificateAwardedTo, 600, 285);

  ctx.fillStyle = "#0f2942";
  ctx.font = `700 54px ${fontPrimary}`;
  ctx.fillText(cert.studentName, 600, 355);

  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(280, 378);
  ctx.lineTo(920, 378);
  ctx.stroke();

  ctx.fillStyle = "#475569";
  ctx.font = `400 22px ${fontPrimary}`;
  ctx.fillText(copy.certificateForCompleting, 600, 440);

  ctx.fillStyle = "#0f2942";
  ctx.font = `700 32px ${fontPrimary}`;
  const courseLine = `${getText(cert.courseTitle, language)} — ${getText(cert.lessonTitle, language)}`;
  const afterTitleY = wrapCanvasText(ctx, courseLine, 600, 495, 920, 42);

  ctx.fillStyle = "#059669";
  ctx.font = `600 22px ${fontPrimary}`;
  ctx.fillText(
    `${getText(cert.categoryTitle, language)}  ·  ${copy.certificateScoreText}: ${cert.scorePercent}%`,
    600,
    Math.max(afterTitleY + 24, 575)
  );

  ctx.direction = "ltr";
  ctx.fillStyle = "#64748b";
  ctx.font = `600 18px "IBM Plex Mono", monospace`;
  ctx.textAlign = "left";
  ctx.fillText(`${copy.certificateIssuedOn}: ${cert.issuedAt}`, 110, 730);

  ctx.textAlign = "right";
  ctx.fillText(`${copy.certificateIdLabel}: ${cert.verificationCode}`, 1090, 730);

  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(600, 705, 42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#ecfdf5";
  ctx.beginPath();
  ctx.arc(600, 705, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#059669";
  ctx.textAlign = "center";
  ctx.font = `700 18px ${fontPrimary}`;
  ctx.fillText(`${cert.scorePercent}%`, 600, 712);

  const link = document.createElement("a");
  const safeName = cert.studentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  link.download = `taleempocket-certificate-${safeName || "student"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
