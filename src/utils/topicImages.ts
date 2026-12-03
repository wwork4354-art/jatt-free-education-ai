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

const CLIENT_ALWAYS_BLOCKED_RE =
  /\b(anatomy|reproductive|reproduction|pelvis|pelvic|vulva|vagina|vaginal|penis|penile|genital|genitalia|medical|organ|organs|nudity|nude|naked|nsfw|erotic|porn|surgery|surgical|cadaver|autopsy|skeleton|uterus|ovary|cervix|scrotum|testicle|clitoris|breast|buttock|fetus|embryo|human_body|grays_anatomy)\b/i;

export function isSafeClientImageCandidate(url: string, caption = ""): boolean {
  if (!url || !url.startsWith("https://upload.wikimedia.org/")) return false;
  let decoded = url;
  try {
    decoded = decodeURIComponent(url);
  } catch {
    decoded = url;
  }
  const inspect = `${decoded} ${caption}`.replace(/[_-]+/g, " ").toLowerCase();
  if (/\.(svg|tif|tiff|ogg|ogv|webm|pdf)(?:\?|$)/i.test(url)) return false;
  if (CLIENT_ALWAYS_BLOCKED_RE.test(inspect)) return false;
  return true;
}

const LOCAL_ASSET_BY_THEME: Record<TopicVisualTheme, [string, string, string]> = {
  bridal_makeup: [
    "/src/assets/images/topic_beauty_vocational_1796287175329.jpg",
    "/src/assets/images/topic_mehndi_hands_1796296052291.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
  ],
  salon_layout: [
    "/src/assets/images/topic_beauty_vocational_1796287175329.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    "/src/assets/images/topic_tailoring_craft_1796287177035.jpg",
  ],
  mehndi: [
    "/src/assets/images/topic_mehndi_hands_1796296052291.jpg",
    "/src/assets/images/topic_beauty_vocational_1796287175329.jpg",
    "/src/assets/images/topic_tailoring_craft_1796287177035.jpg",
  ],
  stitching: [
    "/src/assets/images/topic_tailoring_craft_1796287177035.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    "/src/assets/images/topic_math_geometry_1796287175745.jpg",
  ],
  cooking: [
    "/src/assets/images/topic_cooking_kitchen_1796296053267.jpg",
    "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    "/src/assets/images/topic_biology_nature_1796287176531.jpg",
  ],
  physics: [
    "/src/assets/images/topic_physics_circuits_1796296053404.jpg",
    "/src/assets/images/topic_science_lab_1796287174469.jpg",
    "/src/assets/images/topic_math_geometry_1796287175745.jpg",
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
    /(mehndi|mehendi|henna|cone|mandala|tikki|arabic\s*bel|مہندی|حنا|منڈالا|کون)/.test(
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
    /(cook|baking|kitchen|recipe|chef|masala|cake|pakwan|کھانا|بیکنگ|کوکنگ|باورچی)/.test(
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
    /\b(cell|bio|plant|leaf|photosynthesis|microscope|botany|ecosystem|enzyme|respiration)\b/.test(
      combined
    ) ||
    /(بائیولوجی|خلیہ|پودا|پودے)/.test(combined)
  ) {
    return "biology";
  }
  if (
    /\b(force|motion|newton|gravity|circuit|voltage|wave|energy|optics|physics|speed|acceleration|prism|light|electricity|magnet|bulb|battery)\b/.test(
      combined
    ) ||
    /(فزکس|قوت|حرکت|نیوٹن|بجلی|روشنی)/.test(combined)
  ) {
    return "physics";
  }
  if (
    /\b(math|algebra|geometry|triangle|fraction|equation|calculus|percentage|ratio|area|trigonometry|number|compass|ruler)\b/.test(
      combined
    ) ||
    /(ریاضی|مثلث|حساب|الجبر|کسور)/.test(combined)
  ) {
    return "math";
  }
  if (
    categoryId === "coding" ||
    /\b(code|python|javascript|html|css|algorithm|loop|function|database|api|software|web|programming|computer)\b/.test(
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

/**
 * Matches a specific lesson step, section, or concept card text directly to the most accurate,
 * safe educational photograph so text and visual always reinforce each other.
 */
export function resolveStepVisualAsset(
  stepText: string,
  lessonTitle: string,
  subjectTag: string,
  categoryId: CategoryId,
  stepIndex = 0
): { src: string; fallbackSrc: string } {
  const stepLower = `${stepText}`.toLowerCase();
  const topicTheme = detectTopicVisualTheme(lessonTitle, subjectTag, categoryId);
  const themeAssets = LOCAL_ASSET_BY_THEME[topicTheme];

  // 1. Direct keyword alignment against the exact step/section text first
  let matchedPath: string | null = null;
  if (
    /(mehndi|mehendi|henna|cone|nok|paste|palm|mandala|tikki|finger|wrist|مہندی|حنا|کون|نوک|ہتھیلی)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_mehndi_hands_1796296052291.jpg";
  } else if (
    /(silai|stitch|sewing|tailor|scissors|fabric|cloth|kapra|thread|needle|embroidery|kadhai|measuring\s*tape|inch\s*tape|سلائی|کپڑا|قینچی|کڑھائی|ناپ)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_tailoring_craft_1796287177035.jpg";
  } else if (
    /(brush|palette|makeup|eyeshadow|foundation|base|concealer|primer|moisturizer|lipstick|blush|contour|sponge|facial|cleanser|میک\s*اپ|برش|بیس|فاؤنڈیشن)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_beauty_vocational_1796287175329.jpg";
  } else if (
    /(cook|bake|spice|masala|pot|pan|boil|simmer|chop|kitchen|recipe|ingredient|کھانا|مسالہ|پکانا)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_cooking_kitchen_1796296053267.jpg";
  } else if (
    /(circuit|battery|wire|bulb|switch|magnet|current|voltage|resistor|ampere|بجلی|سرکٹ|تار|بلب)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_physics_circuits_1796296053404.jpg";
  } else if (
    /(prism|flask|beaker|acid|base|reaction|atom|molecule|lab|experiment|weight|balance|optics|refraction|فزکس|کیمسٹری|تجربہ)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_science_lab_1796287174469.jpg";
  } else if (
    /(microscope|leaf|plant|chlorophyll|cell|slide|botany|specimen|photosynthesis|پودا|پتا|خلیہ|خوردبین)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_biology_nature_1796287176531.jpg";
  } else if (
    /(triangle|angle|compass|ruler|geometry|cube|cylinder|pyramid|graph|fraction|formula|equation|area|ریاضی|مثلث|زاویہ|حساب)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_math_geometry_1796287175745.jpg";
  } else if (
    /(code|python|javascript|html|css|function|loop|variable|script|terminal|laptop|programming|کوڈنگ|کمپیوٹر)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/cat_computer_coding_1795940080672.jpg";
  } else if (
    /(book|chapter|story|paragraph|summary|moral|author|poem|vocabulary|synonym|translation|grammar|sentence|کتاب|کہانی|سبق|خلاصہ|الفاظ)/.test(
      stepLower
    )
  ) {
    matchedPath = "/src/assets/images/topic_literature_books_1796287175296.jpg";
  }

  const chosen = matchedPath ?? themeAssets[stepIndex % themeAssets.length];
  return {
    src: chosen,
    fallbackSrc: themeAssets[0],
  };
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

  const cacheKey = `v4:${lessonTitle.toLowerCase()}::${subjectTag.toLowerCase()}`;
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
          isSafeClientImageCandidate(item.url, item.caption ?? "")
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
