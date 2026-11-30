import { CertificateRecord, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import { getText } from "./localize";
import { sanitizeDisplayName, sanitizeTextInput } from "./security";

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

function drawOfficialSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  badgeText: string
): void {
  ctx.save();
  // Outer gold-emerald ring
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#ecfdf5";
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.direction = "ltr";

  ctx.fillStyle = "#0f2942";
  ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("JATT FREE", cx, cy - 22);
  ctx.fillText("EDUCATION AI", cx, cy - 11);

  ctx.fillStyle = "#059669";
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(badgeText, cx, cy + 10);

  ctx.fillStyle = "#b45309";
  ctx.font = '700 8px "IBM Plex Mono", monospace';
  ctx.fillText("OFFICIAL SEAL", cx, cy + 27);
  ctx.restore();
}

export function downloadCertificatePng(
  cert: CertificateRecord,
  language: Language
): void {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const cleanStudentName = sanitizeDisplayName(cert.studentName) || "Student";
  const cleanFatherName = cert.fatherName
    ? sanitizeDisplayName(cert.fatherName)
    : "";
  const cleanGradeLabel = cert.gradeLabel
    ? sanitizeTextInput(cert.gradeLabel, 24)
    : `${cert.scorePercent}%`;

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
  ctx.font = `700 22px ${fontPrimary}`;
  ctx.fillText(copy.brandName.toUpperCase(), 600, 116);

  ctx.fillStyle = "#0f2942";
  ctx.font = `700 42px ${fontPrimary}`;
  const heading =
    cert.certificateType === "diploma"
      ? copy.diplomaFormalHeading
      : copy.certificateFormalHeading;
  ctx.fillText(heading, 600, 178);

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 206);
  ctx.lineTo(880, 206);
  ctx.stroke();

  ctx.fillStyle = "#475569";
  ctx.font = `600 21px ${fontPrimary}`;
  ctx.fillText(copy.certificateAwardedTo, 600, 258);

  ctx.fillStyle = "#0f2942";
  ctx.font = `700 50px ${fontPrimary}`;
  ctx.fillText(cleanStudentName, 600, 322);

  if (cleanFatherName) {
    ctx.fillStyle = "#334155";
    ctx.font = `600 22px ${fontPrimary}`;
    ctx.fillText(`${copy.fatherNameDisplayPrefix}: ${cleanFatherName}`, 600, 362);
  }

  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(280, cleanFatherName ? 386 : 348);
  ctx.lineTo(920, cleanFatherName ? 386 : 348);
  ctx.stroke();

  ctx.fillStyle = "#475569";
  ctx.font = `400 21px ${fontPrimary}`;
  ctx.fillText(copy.certificateForCompleting, 600, 434);

  ctx.fillStyle = "#0f2942";
  ctx.font = `700 30px ${fontPrimary}`;
  const courseTitleText = getText(cert.courseTitle, language);
  const lessonTitleText = getText(cert.lessonTitle, language);
  const courseLine =
    lessonTitleText && lessonTitleText !== courseTitleText
      ? `${courseTitleText} — ${lessonTitleText}`
      : courseTitleText;
  const afterTitleY = wrapCanvasText(ctx, courseLine, 600, 486, 920, 40);

  ctx.fillStyle = "#059669";
  ctx.font = `700 22px ${fontPrimary}`;
  ctx.fillText(
    `${getText(cert.categoryTitle, language)}  ·  ${copy.gradeScoreLabel}: ${cleanGradeLabel}`,
    600,
    Math.max(afterTitleY + 20, 562)
  );

  ctx.direction = "ltr";
  ctx.fillStyle = "#64748b";
  ctx.font = `600 18px "IBM Plex Mono", monospace`;
  ctx.textAlign = "left";
  ctx.fillText(`${copy.certificateIssuedOn}: ${cert.issuedAt}`, 110, 725);

  ctx.textAlign = "right";
  ctx.fillText(`${copy.certificateIdLabel}: ${cert.verificationCode}`, 1090, 725);

  drawOfficialSeal(ctx, 600, 695, cleanGradeLabel);

  const link = document.createElement("a");
  const safeName = cleanStudentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  link.download = `jatt-free-education-ai-certificate-${safeName || "student"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
