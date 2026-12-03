import { Language } from "../types/education";
import { ALL_WORLD_LANGUAGES } from "../data/languages";

const EXPLICIT_LANGUAGE_PATTERNS: Array<{ pattern: RegExp; code: Language }> = [
  { pattern: /\b(in\s+)?roman\s+urdu\b|\broman\s+mein\b/i, code: "roman" },
  { pattern: /\b(in\s+)?urdu\b|\burdu\s+mein\b|اردو\s*میں/i, code: "ur" },
  { pattern: /\b(in\s+)?hindi\b|\bhindi\s+mein\b|हिन्दी\s*में/i, code: "hi" },
  { pattern: /\b(in\s+)?punjabi\b|\bpunjabi\s+mein\b/i, code: "pa" },
  { pattern: /\b(in\s+)?sindhi\b|\bsindhi\s+mein\b/i, code: "sd" },
  { pattern: /\b(in\s+)?pashto\b|\bpashto\s+mein\b/i, code: "ps" },
  { pattern: /\b(in\s+)?saraiki\b|\bseraiki\b/i, code: "skr" },
  { pattern: /\b(in\s+)?arabic\b|\barabi\s+mein\b/i, code: "ar" },
  { pattern: /\b(in\s+)?persian\b|\bfarsi\b/i, code: "fa" },
  { pattern: /\b(in\s+)?bengali\b|\bbangla\b/i, code: "bn" },
  { pattern: /\b(in\s+)?turkish\b/i, code: "tr" },
  { pattern: /\b(in\s+)?spanish\b|\ben\s+espa[ñn]ol\b/i, code: "es" },
  { pattern: /\b(in\s+)?french\b|\ben\s+fran[çc]ais\b/i, code: "fr" },
  { pattern: /\b(in\s+)?german\b|\bauf\s+deutsch\b/i, code: "de" },
  { pattern: /\b(in\s+)?chinese\b|\bmandarin\b/i, code: "zh" },
  { pattern: /\b(in\s+)?english\b|\benglish\s+mein\b/i, code: "en" },
];

const ROMAN_URDU_STRONG_TOKENS = new Set([
  "kaise",
  "kya",
  "kyun",
  "kyon",
  "tareeqa",
  "tarika",
  "tareeka",
  "seekhein",
  "seekhna",
  "seekhen",
  "samjhein",
  "samjhaein",
  "samjhaye",
  "samjhana",
  "sabaq",
  "sabak",
  "asbaaq",
  "kitaab",
  "kitab",
  "parhna",
  "parhein",
  "likhna",
  "banana",
  "banayein",
  "karna",
  "karein",
  "karen",
  "apni",
  "zuban",
  "zaban",
  "batao",
  "batayein",
  "chahiye",
  "dulhan",
  "silai",
  "kadhai",
  "hunar",
  "khulasa",
  "tarjuma",
  "imtehan",
  "tayari",
  "mashq",
  "nukaat",
  "aasaan",
  "asaan",
  "mukammal",
  "buniyadi",
  "rozmarra",
  "ghar",
  "baithe",
  "kamai",
  "shuru",
  "muft",
  "ustaad",
]);

const ROMAN_URDU_FUNCTION_TOKENS = new Set([
  "mein",
  "aur",
  "hai",
  "hain",
  "ka",
  "ki",
  "ke",
  "ko",
  "se",
  "par",
  "nahi",
  "nahin",
  "kisi",
  "liye",
  "sath",
  "saath",
  "wala",
  "wali",
  "wale",
  "yeh",
  "woh",
  "aap",
  "hum",
  "tum",
  "sab",
  "tak",
  "pehle",
  "baad",
]);

/**
 * Automatically detects the student's search query language so courses,
 * Easy Lesson Notes, diagrams, practical sections, and quizzes match
 * the exact script/language searched, while preserving the current
 * top-bar language when neutral academic/English keywords are typed.
 */
export function detectSearchQueryLanguage(
  query: string,
  fallbackLanguage: Language
): Language {
  const clean = (query || "").trim();
  if (!clean) return fallbackLanguage;

  // 1. Check explicit language hints (e.g. "bridal makeup in urdu", "python roman urdu mein")
  for (const item of EXPLICIT_LANGUAGE_PATTERNS) {
    if (item.pattern.test(clean)) {
      return item.code;
    }
  }

  // 2. Non-Latin Unicode script detection
  if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(clean)) {
    // Pashto specific letters
    if (/[ټځڅډړږښګڼېۍ]/.test(clean)) return "ps";
    // Sindhi specific letters
    if (/[ڄڃڇڊڍڏڐڙڪڳڱڻٺڀڦ]/.test(clean)) return "sd";
    // Saraiki specific letters
    if (/[ٻݙ]/.test(clean)) return "skr";
    // Urdu specific letters or common Urdu function words in Perso-Arabic
    if (
      /[ٹڈڑںےہھکگ]/.test(clean) ||
      /(^|\s)(کی|کے|کا|کو|میں|اور|ہے|ہیں|سے|پر|نہیں|سبق|کلاس|کورس|میک|پارلر|طریقہ)(\s|$)/.test(
        clean
      )
    ) {
      return fallbackLanguage === "pa" ||
        fallbackLanguage === "skr" ||
        fallbackLanguage === "hno" ||
        fallbackLanguage === "ks"
        ? fallbackLanguage
        : "ur";
    }
    if (
      fallbackLanguage === "fa" ||
      fallbackLanguage === "ur" ||
      fallbackLanguage === "ar"
    ) {
      return fallbackLanguage;
    }
    return "ar";
  }

  if (/[\u0A00-\u0A7F]/.test(clean)) return "pa";
  if (/[\u0900-\u097F]/.test(clean)) {
    return fallbackLanguage === "mr" ||
      fallbackLanguage === "ne" ||
      fallbackLanguage === "sa"
      ? fallbackLanguage
      : "hi";
  }
  if (/[\u0980-\u09FF]/.test(clean)) {
    return fallbackLanguage === "as" ? "as" : "bn";
  }
  if (/[\u0B80-\u0BFF]/.test(clean)) return "ta";
  if (/[\u0C00-\u0C7F]/.test(clean)) return "te";
  if (/[\u0A80-\u0AFF]/.test(clean)) return "gu";
  if (/[\u0C80-\u0CFF]/.test(clean)) return "kn";
  if (/[\u0D00-\u0D7F]/.test(clean)) return "ml";
  if (/[\u0B00-\u0B7F]/.test(clean)) return "or";
  if (/[\u0D80-\u0DFF]/.test(clean)) return "si";
  if (/[\uAC00-\uD7AF]/.test(clean)) return "ko";
  if (/[\u3040-\u30FF]/.test(clean)) return "ja";
  if (/[\u4E00-\u9FFF]/.test(clean)) return "zh";
  if (/[\u0400-\u04FF]/.test(clean)) {
    return fallbackLanguage === "uk" || fallbackLanguage === "kk"
      ? fallbackLanguage
      : "ru";
  }
  if (/[\u0E00-\u0E7F]/.test(clean)) return "th";
  if (/[\u1000-\u109F]/.test(clean)) return "my";
  if (/[\u1780-\u17FF]/.test(clean)) return "km";
  if (/[\u1200-\u137F]/.test(clean)) return "am";
  if (/[\u0370-\u03FF]/.test(clean)) return "el";

  // 3. Roman Urdu vocabulary detection for Latin-script searches
  const words = clean
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let strongMatches = 0;
  let functionMatches = 0;

  for (const w of words) {
    if (ROMAN_URDU_STRONG_TOKENS.has(w)) strongMatches++;
    else if (ROMAN_URDU_FUNCTION_TOKENS.has(w)) functionMatches++;
  }

  if (strongMatches >= 1 || functionMatches >= 2) {
    return "roman";
  }

  // Validate fallback language still exists in ALL_WORLD_LANGUAGES
  const known = ALL_WORLD_LANGUAGES.some((l) => l.code === fallbackLanguage);
  return known ? fallbackLanguage : "en";
}
