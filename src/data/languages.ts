export interface WorldLanguage {
  code: string;
  name: string;
  nativeName: string;
  speechCode: string;
  isRtl?: boolean;
}

export const QUICK_LANGUAGES: WorldLanguage[] = [
  {
    code: "en",
    name: "English",
    nativeName: "EN",
    speechCode: "en-US",
  },
  {
    code: "roman",
    name: "Roman Urdu",
    nativeName: "Roman",
    speechCode: "en-PK",
  },
  {
    code: "ur",
    name: "Urdu",
    nativeName: "اردو",
    speechCode: "ur-PK",
    isRtl: true,
  },
];

export const ALL_WORLD_LANGUAGES: WorldLanguage[] = [
  ...QUICK_LANGUAGES,
  {
    code: "ar",
    name: "Arabic",
    nativeName: "العربية",
    speechCode: "ar-SA",
    isRtl: true,
  },
  {
    code: "pa",
    name: "Punjabi",
    nativeName: "پنجابی / ਪੰਜਾਬੀ",
    speechCode: "pa-IN",
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    speechCode: "hi-IN",
  },
  {
    code: "sd",
    name: "Sindhi",
    nativeName: "سنڌي",
    speechCode: "sd-PK",
    isRtl: true,
  },
  {
    code: "ps",
    name: "Pashto",
    nativeName: "پښتو",
    speechCode: "ps-AF",
    isRtl: true,
  },
  {
    code: "bal",
    name: "Balochi",
    nativeName: "بلوچی",
    speechCode: "ur-PK",
    isRtl: true,
  },
  {
    code: "bn",
    name: "Bengali",
    nativeName: "বাংলা",
    speechCode: "bn-BD",
  },
  {
    code: "fa",
    name: "Persian (Farsi)",
    nativeName: "فارسی",
    speechCode: "fa-IR",
    isRtl: true,
  },
  {
    code: "tr",
    name: "Turkish",
    nativeName: "Türkçe",
    speechCode: "tr-TR",
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    speechCode: "es-ES",
  },
  {
    code: "fr",
    name: "French",
    nativeName: "Français",
    speechCode: "fr-FR",
  },
  {
    code: "de",
    name: "German",
    nativeName: "Deutsch",
    speechCode: "de-DE",
  },
  {
    code: "zh",
    name: "Chinese (Mandarin)",
    nativeName: "中文",
    speechCode: "zh-CN",
  },
  {
    code: "pt",
    name: "Portuguese",
    nativeName: "Português",
    speechCode: "pt-BR",
  },
  {
    code: "ru",
    name: "Russian",
    nativeName: "Русский",
    speechCode: "ru-RU",
  },
  {
    code: "ja",
    name: "Japanese",
    nativeName: "日本語",
    speechCode: "ja-JP",
  },
  {
    code: "ko",
    name: "Korean",
    nativeName: "한국어",
    speechCode: "ko-KR",
  },
  {
    code: "id",
    name: "Indonesian",
    nativeName: "Bahasa Indonesia",
    speechCode: "id-ID",
  },
  {
    code: "ms",
    name: "Malay",
    nativeName: "Bahasa Melayu",
    speechCode: "ms-MY",
  },
  {
    code: "it",
    name: "Italian",
    nativeName: "Italiano",
    speechCode: "it-IT",
  },
  {
    code: "sw",
    name: "Swahili",
    nativeName: "Kiswahili",
    speechCode: "sw-KE",
  },
  {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    speechCode: "ta-IN",
  },
  {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    speechCode: "te-IN",
  },
  {
    code: "vi",
    name: "Vietnamese",
    nativeName: "Tiếng Việt",
    speechCode: "vi-VN",
  },
  {
    code: "th",
    name: "Thai",
    nativeName: "ไทย",
    speechCode: "th-TH",
  },
];

export function getWorldLanguage(code: string): WorldLanguage {
  return (
    ALL_WORLD_LANGUAGES.find((l) => l.code === code) ?? ALL_WORLD_LANGUAGES[0]
  );
}
