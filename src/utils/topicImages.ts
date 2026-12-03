import { CategoryId, Language } from "../types/education";
import { getWorldLanguage } from "../data/languages";

export type TopicVisualTheme =
  | "bridal_makeup"
  | "salon_layout"
  | "mehndi"
  | "stitching"
  | "cooking"
  | "physics"
  | "chemistry"
  | "biology"
  | "math"
  | "coding"
  | "language";

export interface TopicGalleryItem {
  id: string;
  src: string;
  fallbackSrc: string;
  alt: string;
  caption: string;
  speechText: string;
  isLivePhoto?: boolean;
}

const LOCAL_ASSET_BY_THEME: Record<TopicVisualTheme, [string, string, string]> = {
  bridal_makeup: [
    "/src/assets/images/topic_beauty_vocational_1796287175329.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    "/src/assets/images/topic_tailoring_craft_1796287177035.jpg",
  ],
  salon_layout: [
    "/src/assets/images/topic_beauty_vocational_1796287175329.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    "/src/assets/images/topic_science_lab_1796287174469.jpg",
  ],
  mehndi: [
    "/src/assets/images/topic_tailoring_craft_1796287177035.jpg",
    "/src/assets/images/topic_beauty_vocational_1796287175329.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
  ],
  stitching: [
    "/src/assets/images/topic_tailoring_craft_1796287177035.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    "/src/assets/images/topic_math_geometry_1796287175745.jpg",
  ],
  cooking: [
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    "/src/assets/images/topic_biology_nature_1796287176531.jpg",
    "/src/assets/images/topic_science_lab_1796287174469.jpg",
  ],
  physics: [
    "/src/assets/images/topic_science_lab_1796287174469.jpg",
    "/src/assets/images/topic_math_geometry_1796287175745.jpg",
    "/src/assets/images/cat_school_classes_1795940080826.jpg",
  ],
  chemistry: [
    "/src/assets/images/topic_science_lab_1796287174469.jpg",
    "/src/assets/images/topic_biology_nature_1796287176531.jpg",
    "/src/assets/images/cat_school_classes_1795940080826.jpg",
  ],
  biology: [
    "/src/assets/images/topic_biology_nature_1796287176531.jpg",
    "/src/assets/images/topic_science_lab_1796287174469.jpg",
    "/src/assets/images/cat_school_classes_1795940080826.jpg",
  ],
  math: [
    "/src/assets/images/topic_math_geometry_1796287175745.jpg",
    "/src/assets/images/cat_school_classes_1795940080826.jpg",
    "/src/assets/images/topic_literature_books_1796287175296.jpg",
  ],
  coding: [
    "/src/assets/images/cat_computer_coding_1795940080672.jpg",
    "/src/assets/images/topic_math_geometry_1796287175745.jpg",
    "/src/assets/images/cat_school_classes_1795940080826.jpg",
  ],
  language: [
    "/src/assets/images/topic_literature_books_1796287175296.jpg",
    "/src/assets/images/cat_spoken_english_1795940080317.jpg",
    "/src/assets/images/cat_school_classes_1795940080826.jpg",
  ],
};

export function detectTopicVisualTheme(
  title: string,
  subject: string,
  categoryId: CategoryId
): TopicVisualTheme {
  const combined = `${title} ${subject}`.toLowerCase();

  if (
    /(mehndi|henna|cone|mandala|tikki|arabic\s*bel|مہندی|حنا|منڈالا|کون)/.test(
      combined
    )
  ) {
    return "mehndi";
  }
  if (
    /(salon\s*(setup|layout|station)|hygiene|steriliz|client\s*chair|parlor\s*management|manicure|pedicure|hair\s*(spa|cut|style)|پارلر\s*سیٹ\s*اپ|صفائی)/.test(
      combined
    )
  ) {
    return "salon_layout";
  }
  if (
    /(bridal|dulhan|makeup|parlor|parlour|beauty|contour|foundation|base|eyeshadow|lipstick|blush|highlighter|ctm|skin\s*prep|facial|میک\s*اپ|دلہن|بیوٹی|پارلر|اسکن|بیس)/.test(
      combined
    )
  ) {
    return "bridal_makeup";
  }
  if (
    /(stitch|sewing|silai|tailor|kurti|kameez|shalwar|cutting|fabric|embroidery|kadhai|سلائی|کڑھائی|کٹنگ|درزی)/.test(
      combined
    )
  ) {
    return "stitching";
  }
  if (
    /(cook|baking|kitchen|recipe|chef|masala|cake|کھانا|بیکنگ|کوکنگ|باورچی)/.test(
      combined
    )
  ) {
    return "cooking";
  }
  if (
    /\b(atom|molecule|chem|acid|base|reaction|periodic|element|compound|bond|organic)\b/.test(
      combined
    ) ||
    /(کیمسٹری|ایٹم|تیزاب)/.test(combined)
  ) {
    return "chemistry";
  }
  if (
    /\b(cell|bio|plant|leaf|photosynthesis|heart|dna|organ|human|respiration|enzyme|ecosystem)\b/.test(
      combined
    ) ||
    /(بائیولوجی|خلیہ|پودا|پودے)/.test(combined)
  ) {
    return "biology";
  }
  if (
    /\b(force|motion|newton|gravity|circuit|voltage|wave|energy|optics|physics|speed|acceleration|prism|light|electricity)\b/.test(
      combined
    ) ||
    /(فزکس|قوت|حرکت|نیوٹن|بجلی|روشنی)/.test(combined)
  ) {
    return "physics";
  }
  if (
    /\b(math|algebra|geometry|triangle|fraction|equation|calculus|percentage|ratio|area|trigonometry|number)\b/.test(
      combined
    ) ||
    /(ریاضی|مثلث|حساب|الجبر|کسور)/.test(combined)
  ) {
    return "math";
  }
  if (
    categoryId === "coding" ||
    /\b(code|python|javascript|html|css|algorithm|loop|function|database|api|software|web|programming)\b/.test(
      combined
    )
  ) {
    return "coding";
  }
  if (categoryId === "skills") {
    return "salon_layout";
  }
  return "language";
}

function getLocalizedGalleryCaptions(
  language: Language,
  lessonTitle: string,
  subjectTag: string,
  keyPoints: string[]
): [string, string, string] {
  const shortTopic =
    lessonTitle.length > 36 ? `${lessonTitle.slice(0, 34)}…` : lessonTitle;
  const kp1 = keyPoints[0]
    ? keyPoints[0].slice(0, 44)
    : subjectTag || shortTopic;
  const kp2 = keyPoints[1] ? keyPoints[1].slice(0, 44) : shortTopic;

  if (language === "ur") {
    return [
      `تصویر 1: ${shortTopic} کا بنیادی منظر`,
      `تصویر 2: عملی تیاری — ${kp1}`,
      `تصویر 3: مرحلہ وار مشق — ${kp2}`,
    ];
  }
  if (language === "roman") {
    return [
      `Tasveer 1: ${shortTopic} ka Asal Manzar`,
      `Tasveer 2: Amli Tayari — ${kp1}`,
      `Tasveer 3: Qadam-ba-Qadam Mashq — ${kp2}`,
    ];
  }
  if (language === "hi") {
    return [
      `चित्र 1: ${shortTopic} का मुख्य दृश्य`,
      `चित्र 2: व्यावहारिक तैयारी — ${kp1}`,
      `चित्र 3: चरण-दर-चरण अभ्यास — ${kp2}`,
    ];
  }
  if (language === "pa") {
    return [
      `تصویر 1: ${shortTopic} دا بنیادی منظر`,
      `تصویر 2: عملی تیاری — ${kp1}`,
      `تصویر 3: قدم بہ قدم مشق — ${kp2}`,
    ];
  }
  if (language === "ar") {
    return [
      `صورة 1: المشهد الأساسي — ${shortTopic}`,
      `صورة 2: التطبيق العملي — ${kp1}`,
      `صورة 3: خطوة بخطوة — ${kp2}`,
    ];
  }
  if (language === "sd") {
    return [
      `تصوير 1: ${shortTopic} جو بنيادي منظر`,
      `تصوير 2: عملي تياري — ${kp1}`,
      `تصوير 3: قدم بقدم مشق — ${kp2}`,
    ];
  }
  if (language === "ps") {
    return [
      `انځور 1: ${shortTopic} اساسي لید`,
      `انځور 2: عملي چمتووالی — ${kp1}`,
      `انځور 3: ګام په ګام تمرین — ${kp2}`,
    ];
  }
  if (language !== "en") {
    const langName = getWorldLanguage(language).nativeName;
    return [
      `1. ${shortTopic} (${langName})`,
      `2. ${kp1}`,
      `3. ${kp2}`,
    ];
  }
  return [
    `Visual 1: ${shortTopic} Overview`,
    `Visual 2: Key Setup — ${kp1}`,
    `Visual 3: Hands-On Practice — ${kp2}`,
  ];
}

export function buildInstantTopicGallery(
  lessonTitle: string,
  subjectTag: string,
  categoryId: CategoryId,
  language: Language,
  keyPoints: string[]
): TopicGalleryItem[] {
  const theme = detectTopicVisualTheme(lessonTitle, subjectTag, categoryId);
  const assets = LOCAL_ASSET_BY_THEME[theme];
  const captions = getLocalizedGalleryCaptions(
    language,
    lessonTitle,
    subjectTag,
    keyPoints
  );

  return assets.map((assetSrc, idx) => ({
    id: `${theme}-${idx}`,
    src: assetSrc,
    fallbackSrc: assetSrc,
    alt: `${lessonTitle} — ${captions[idx]}`,
    caption: captions[idx],
    speechText: `${captions[idx]}. ${keyPoints[idx] ?? lessonTitle}`,
    isLivePhoto: false,
  }));
}

const CLIENT_TOPIC_IMAGE_CACHE = new Map<
  string,
  Array<{ url: string; caption: string }>
>();

export async function fetchTopicGalleryPhotos(
  lessonTitle: string,
  subjectTag: string,
  offlineReaderMode: boolean
): Promise<Array<{ url: string; caption: string }>> {
  if (
    offlineReaderMode ||
    (typeof navigator !== "undefined" && navigator.onLine === false)
  ) {
    return [];
  }

  const cacheKey = `${lessonTitle.toLowerCase()}::${subjectTag.toLowerCase()}`;
  const cached = CLIENT_TOPIC_IMAGE_CACHE.get(cacheKey);
  if (cached) {
    return cached;
  }

  const controller = new AbortController();
  const timer =
    typeof window !== "undefined"
      ? window.setTimeout(() => controller.abort(), 3200)
      : null;

  try {
    const resp = await fetch(
      `/api/topic-images?q=${encodeURIComponent(
        lessonTitle
      )}&subject=${encodeURIComponent(subjectTag)}`,
      { signal: controller.signal }
    );
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      images?: Array<{ url?: string; caption?: string }>;
    };
    const valid = (data.images ?? [])
      .filter(
        (item): item is { url: string; caption: string } =>
          typeof item?.url === "string" &&
          item.url.startsWith("https://upload.wikimedia.org/")
      )
      .slice(0, 3);

    if (CLIENT_TOPIC_IMAGE_CACHE.size > 40) {
      const first = CLIENT_TOPIC_IMAGE_CACHE.keys().next().value;
      if (first) CLIENT_TOPIC_IMAGE_CACHE.delete(first);
    }
    CLIENT_TOPIC_IMAGE_CACHE.set(cacheKey, valid);
    return valid;
  } catch {
    return [];
  } finally {
    if (timer !== null && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
  }
}
