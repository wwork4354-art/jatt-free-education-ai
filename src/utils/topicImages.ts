import { CategoryId, Language } from "../types/education";
import { getWorldLanguage } from "../data/languages";
import { translateVisualKeywordsWithClientAi } from "./aiClient";
import {
  loadCachedStepImages,
  loadCachedWikimediaGallery,
  saveCachedStepImages,
  saveCachedWikimediaGallery,
} from "./storage";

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
  /\b(reproductive|reproduction|pelvis|pelvic|vulva|vagina|vaginal|penis|penile|genital|genitalia|nudity|nude|naked|nsfw|erotic|porn|pornography|fetish|sexual|sexuality|uterus|ovary|cervix|scrotum|testicle|clitoris|breast|breasts|buttock|fetus|embryo|grays_anatomy|gray's_anatomy)\b/i;

const CLIENT_MEDICAL_ANATOMY_RE =
  /\b(anatomy|anatomical|medical|medicine|organ|organs|surgery|surgical|clinical|pathology|cadaver|autopsy|skeleton|skeletal|dissection|radiograph|x-ray|ultrasound|lesion|wound|tumor|cancer|disease|syndrome|diagnosis|hospital|human_body|human body)\b/i;

const EXPLICIT_BIO_MED_ANATOMY_RE =
  /\b(biology|biological|botany|zoology|medical|medicine|anatomy|anatomical|physiology|microbiology|genetics|cell\s*biology|photosynthesis|ecology|mbbs|nursing|pharmacy|healthcare|human\s*heart|human\s*brain|human\s*eye|human\s*body|digestive\s*system|respiratory\s*system|circulatory\s*system|nervous\s*system|skeletal\s*system|muscular\s*system|kidney|lungs|liver|stomach|blood\s*circulation|neuron|mitosis|meiosis|dna|chloroplast)\b|بائیولوجی|حیاتیات|نباتات|تشریح|میڈیکل|طب|انسانی\s*جسم|دل\s*اور\s*خون|پھیپھڑے|گردے/i;

export function isMedicalBioAnatomyTopic(contextText: string): boolean {
  return EXPLICIT_BIO_MED_ANATOMY_RE.test(contextText);
}

export function isSafeClientImageCandidate(
  url: string,
  caption = "",
  allowMedicalAnatomy = false
): boolean {
  if (
    !url ||
    (!url.startsWith("https://upload.wikimedia.org/") &&
      !url.startsWith("https://thumb.wikimedia.org/"))
  ) {
    return false;
  }
  let decoded = url;
  try {
    decoded = decodeURIComponent(url);
  } catch {
    decoded = url;
  }
  const inspect = `${decoded} ${caption}`.replace(/[_-]+/g, " ").toLowerCase();
  if (/\.(svg|tif|tiff|ogg|ogv|webm|pdf)(?:\?|$)/i.test(url)) return false;
  if (/(\.svg\.|half_adder|commons-logo|wiki-logo|padlock)/i.test(inspect)) {
    return false;
  }
  if (CLIENT_ALWAYS_BLOCKED_RE.test(inspect)) return false;
  if (!allowMedicalAnatomy && CLIENT_MEDICAL_ANATOMY_RE.test(inspect)) {
    return false;
  }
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
    /(microscope|leaf|plant|chlorophyll|cell|slide|botany|specimen|photosynthesis|heart|brain|kidney|lungs|biology|anatomy|medical|پودا|پتا|خلیہ|خوردبین|بائیولوجی|میڈیکل|تشریح)/.test(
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
    /(computer|keyboard|mouse|monitor|cpu|ram|motherboard|hardware|code|python|javascript|html|css|function|loop|variable|script|terminal|laptop|programming|software|کوڈنگ|کمپیوٹر|کی\s*بورڈ|ماؤس)/.test(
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

export interface StepVisualResult {
  url: string;
  caption: string;
  query: string;
}

const CLIENT_STEP_IMAGE_CACHE = new Map<
  string,
  Record<string, StepVisualResult | null>
>();

const CLIENT_URDU_ROMAN_TOKEN_MAP: Array<[RegExp, string]> = [
  [/\b(cone|nok)\b|کون|نوک/i, "henna mehndi cone"],
  [/\b(mehndi|mehendi|henna|tikki|mandala)\b|مہندی|حنا|منڈالا/i, "mehndi henna"],
  [/\b(bridal|dulhan)\b|دلہن/i, "bridal henna mehndi"],
  [/\b(makeup|parlor|parlour|eyeshadow|lipstick|foundation|facial|ctm)\b|میک\s*اپ|پارلر|بیوٹی/i, "cosmetics makeup"],
  [/\b(silai|sewing|tailor|stitching|kurti|kameez|shalwar|kapra)\b|سلائی|درزی|کٹنگ|کپڑا/i, "sewing machine tailoring"],
  [/\b(cooking|baking|pakwan|recipe|kitchen|khana)\b|کھانا|کوکنگ|بیکنگ/i, "cooking kitchen"],
  [/\b(keyboard)\b|کی\s*بورڈ/i, "computer keyboard"],
  [/\b(mouse)\b|ماؤس/i, "computer mouse"],
  [/\b(cpu|processor|motherboard|ram|memory)\b/i, "microprocessor computer hardware"],
  [/\b(computer|laptop|desktop|monitor)\b|کمپیوٹر|لیپ\s*ٹاپ/i, "computer desktop"],
  [/\b(python|javascript|html|css|coding|programming)\b|کوڈنگ|پروگرامنگ/i, "computer programming"],
  [/\b(circuit|battery|voltage|current|bulb|bijli)\b|بجلی|سرکٹ|بلب/i, "electrical circuit"],
  [/\b(physics|force|motion|newton|gravity|prism|optics)\b|فزکس|قوت|حرکت/i, "physics experiment"],
  [/\b(chemistry|atom|molecule|acid|base|kimiya)\b|کیمسٹری|ایٹم/i, "chemistry laboratory"],
  [/\b(photosynthesis|chlorophyll|leaf|plant|botany|pauda)\b|پودا|پتا/i, "photosynthesis leaf"],
  [/\b(microscope|cell|biology|khaliya)\b|بائیولوجی|خلیہ|خوردبین/i, "optical microscope"],
  [/\b(heart|cardiac|dil)\b|دل/i, "human heart"],
  [/\b(brain|neuron|dimagh)\b|دماغ/i, "human brain"],
  [/\b(geometry|triangle|angle|trigonometry)\b|مثلث|زاویہ|جیومیٹری/i, "geometry triangle"],
  [/\b(math|mathematics|algebra|equation|fraction|riyazi|hisab)\b|ریاضی|حساب/i, "mathematics equations"],
  [/\b(button\s*button|story|novel|poem|literature|grammar|english|urdu)\b|انگریزی|اردو|شاعری|کتاب/i, "literature library book"],
];

const CLIENT_VISUAL_STOPWORDS = new Set([
  "cone", "tip", "tips", "organ", "body", "part", "parts", "step", "steps",
  "lesson", "lessons", "chapter", "unit", "class", "first", "second", "year",
  "guide", "overview", "practical", "exercise", "example", "introduction",
  "hand", "hands", "design", "art", "study", "ka", "ki", "ke", "ko", "se",
  "par", "mein", "aur", "hai", "hain", "kya", "kaise", "tarika", "banane",
  "karne", "lagane", "saaf", "seekhne", "samajhne", "nok",
]);

function normalizeClientVisualQuery(
  rawText: string,
  subjectTag: string,
  lessonTitle = ""
): string {
  const combined = `${rawText} ${subjectTag} ${lessonTitle}`.trim();
  for (const [pattern, mapped] of CLIENT_URDU_ROMAN_TOKEN_MAP) {
    if (pattern.test(rawText)) return mapped;
  }
  const asciiWords = rawText
    .replace(/[^a-zA-Z\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !CLIENT_VISUAL_STOPWORDS.has(w.toLowerCase()))
    .slice(0, 3);
  if (asciiWords.length > 0) return asciiWords.join(" ");

  for (const [pattern, mapped] of CLIENT_URDU_ROMAN_TOKEN_MAP) {
    if (pattern.test(combined)) return mapped;
  }
  return "classroom study books";
}

function isBrowserResultSafeAndRelevant(
  url: string,
  title: string,
  categoriesText: string,
  searchTerm: string,
  allowMedicalAnatomy: boolean,
  width?: number,
  height?: number
): boolean {
  if (typeof width === "number" && width < 200) return false;
  if (typeof height === "number" && height < 140) return false;
  if (!isSafeClientImageCandidate(url, `${title} ${categoriesText}`, allowMedicalAnatomy)) {
    return false;
  }
  if (!allowMedicalAnatomy && CLIENT_MEDICAL_ANATOMY_RE.test(categoriesText)) {
    return false;
  }
  const keywords = searchTerm
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !CLIENT_VISUAL_STOPWORDS.has(w));
  if (keywords.length === 0) return true;
  const inspect = `${title} ${url} ${categoriesText}`
    .replace(/[_-]+/g, " ")
    .toLowerCase();
  return keywords.some((kw) => inspect.includes(kw));
}

async function searchWikimediaDirectFromBrowser(
  searchTerm: string,
  allowMedicalAnatomy: boolean,
  limit = 3
): Promise<Array<{ url: string; caption: string }>> {
  const results: Array<{ url: string; caption: string }> = [];
  const seen = new Set<string>();

  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      searchTerm
    )}&gsrnamespace=0&gsrlimit=10&prop=pageimages|categories&cllimit=25&piprop=thumbnail&pithumbsize=640&format=json&origin=*`;
    const resp = await fetch(wikiUrl);
    if (resp.ok) {
      const data = (await resp.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              index?: number;
              title?: string;
              categories?: Array<{ title?: string }>;
              thumbnail?: { source?: string; width?: number; height?: number };
            }
          >;
        };
      };
      const pages = Object.values(data.query?.pages ?? {}).sort(
        (a, b) => (a.index ?? 99) - (b.index ?? 99)
      );
      for (const p of pages) {
        const src = p.thumbnail?.source;
        const title = p.title ?? "";
        const catText = (p.categories ?? []).map((c) => c?.title ?? "").join(" ");
        if (
          src &&
          !seen.has(src) &&
          isBrowserResultSafeAndRelevant(
            src,
            title,
            catText,
            searchTerm,
            allowMedicalAnatomy,
            p.thumbnail?.width,
            p.thumbnail?.height
          )
        ) {
          seen.add(src);
          results.push({ url: src, caption: title.slice(0, 60) });
        }
        if (results.length >= limit) break;
      }
    }
  } catch {
    // try Commons fallback below
  }

  if (results.length < 2) {
    try {
      const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        `${searchTerm} filetype:bitmap`
      )}&gsrnamespace=6&gsrlimit=10&prop=imageinfo|categories&cllimit=20&iiprop=url|size&iiurlwidth=640&format=json&origin=*`;
      const resp = await fetch(commonsUrl);
      if (resp.ok) {
        const data = (await resp.json()) as {
          query?: {
            pages?: Record<
              string,
              {
                index?: number;
                title?: string;
                categories?: Array<{ title?: string }>;
                imageinfo?: Array<{
                  thumburl?: string;
                  url?: string;
                  thumbwidth?: number;
                  thumbheight?: number;
                  width?: number;
                  height?: number;
                }>;
              }
            >;
          };
        };
        const pages = Object.values(data.query?.pages ?? {}).sort(
          (a, b) => (a.index ?? 99) - (b.index ?? 99)
        );
        for (const p of pages) {
          const info = p.imageinfo?.[0];
          const src = info?.thumburl || info?.url;
          const title = (p.title ?? "").replace(/^File:/i, "").replace(/\.[^.]+$/, "");
          const catText = (p.categories ?? []).map((c) => c?.title ?? "").join(" ");
          if (
            src &&
            !seen.has(src) &&
            isBrowserResultSafeAndRelevant(
              src,
              title,
              catText,
              searchTerm,
              allowMedicalAnatomy,
              info?.thumbwidth ?? info?.width,
              info?.thumbheight ?? info?.height
            )
          ) {
            seen.add(src);
            results.push({
              url: src,
              caption: title.replace(/[_-]+/g, " ").slice(0, 60),
            });
          }
          if (results.length >= limit) break;
        }
      }
    } catch {
      // keep existing results
    }
  }

  return results.slice(0, limit);
}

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

  const allowMedicalAnatomy = isMedicalBioAnatomyTopic(
    `${lessonTitle} ${subjectTag}`
  );
  const cacheKey = `v6:${allowMedicalAnatomy ? "medbio" : "safe"}:${lessonTitle.toLowerCase()}::${subjectTag.toLowerCase()}`;
  const cached = CLIENT_TOPIC_IMAGE_CACHE.get(cacheKey);
  if (cached) {
    return cached;
  }
  const persisted = loadCachedWikimediaGallery(cacheKey);
  if (persisted && persisted.length > 0) {
    const safePersisted = persisted.filter((item) =>
      isSafeClientImageCandidate(item.url, item.caption, allowMedicalAnatomy)
    );
    if (safePersisted.length > 0) {
      CLIENT_TOPIC_IMAGE_CACHE.set(cacheKey, safePersisted);
      return safePersisted;
    }
  }

  const controller = new AbortController();
  const timer =
    typeof window !== "undefined"
      ? window.setTimeout(() => controller.abort(), 4500)
      : null;

  try {
    let valid: Array<{ url: string; caption: string }> = [];

    try {
      const resp = await fetch(
        `/api/topic-images?q=${encodeURIComponent(
          lessonTitle
        )}&subject=${encodeURIComponent(subjectTag)}`,
        { signal: controller.signal }
      );
      if (resp.ok) {
        const data = (await resp.json()) as {
          images?: Array<{ url?: string; caption?: string }>;
        };
        valid = (data.images ?? [])
          .filter(
            (item): item is { url: string; caption: string } =>
              typeof item?.url === "string" &&
              isSafeClientImageCandidate(
                item.url,
                item.caption ?? "",
                allowMedicalAnatomy
              )
          )
          .slice(0, 3);
      }
    } catch {
      // Static deploy without Express server falls back cleanly to browser Wikimedia search below
    }

    if (valid.length === 0) {
      const aiMap = await translateVisualKeywordsWithClientAi(
        lessonTitle,
        subjectTag,
        [{ id: "topic", text: lessonTitle }]
      );
      const searchTerm =
        aiMap.topic || normalizeClientVisualQuery(lessonTitle, subjectTag);
      valid = await searchWikimediaDirectFromBrowser(
        searchTerm,
        allowMedicalAnatomy,
        3
      );
    }

    if (CLIENT_TOPIC_IMAGE_CACHE.size > 40) {
      const first = CLIENT_TOPIC_IMAGE_CACHE.keys().next().value;
      if (first) CLIENT_TOPIC_IMAGE_CACHE.delete(first);
    }
    CLIENT_TOPIC_IMAGE_CACHE.set(cacheKey, valid);
    if (valid.length > 0) {
      saveCachedWikimediaGallery(cacheKey, valid);
    }
    return valid;
  } catch {
    return [];
  } finally {
    if (timer !== null && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
  }
}

export async function fetchStepSpecificImages(
  lessonTitle: string,
  subjectTag: string,
  items: Array<{ id: string; text: string }>,
  offlineReaderMode: boolean
): Promise<Record<string, StepVisualResult | null>> {
  if (
    offlineReaderMode ||
    items.length === 0 ||
    (typeof navigator !== "undefined" && navigator.onLine === false)
  ) {
    return {};
  }

  const allowMedicalAnatomy = isMedicalBioAnatomyTopic(
    `${lessonTitle} ${subjectTag} ${items.map((i) => i.text).join(" ")}`
  );
  const signature = items
    .map((i) => `${i.id}:${i.text.slice(0, 60)}`)
    .join("|");
  const cacheKey = `v6:${allowMedicalAnatomy ? "medbio" : "safe"}:${lessonTitle.toLowerCase()}::${signature}`;
  const cached = CLIENT_STEP_IMAGE_CACHE.get(cacheKey);
  if (cached) {
    return cached;
  }
  const persistedSteps = loadCachedStepImages(cacheKey);
  if (persistedSteps) {
    const safeMap: Record<string, StepVisualResult | null> = {};
    let hasAny = false;
    for (const [k, v] of Object.entries(persistedSteps)) {
      if (
        v &&
        isSafeClientImageCandidate(v.url, v.caption, allowMedicalAnatomy)
      ) {
        safeMap[k] = v;
        hasAny = true;
      } else {
        safeMap[k] = null;
      }
    }
    if (hasAny) {
      CLIENT_STEP_IMAGE_CACHE.set(cacheKey, safeMap);
      return safeMap;
    }
  }

  const controller = new AbortController();
  const timer =
    typeof window !== "undefined"
      ? window.setTimeout(() => controller.abort(), 6500)
      : null;

  try {
    const verified: Record<string, StepVisualResult | null> = {};
    let serverSucceeded = false;

    try {
      const resp = await fetch("/api/step-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonTitle, subjectTag, items }),
        signal: controller.signal,
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          imagesById?: Record<
            string,
            { url?: string; caption?: string; query?: string } | null
          >;
        };
        if (data.imagesById && Object.keys(data.imagesById).length > 0) {
          serverSucceeded = true;
          for (const [id, entry] of Object.entries(data.imagesById)) {
            if (
              entry &&
              typeof entry.url === "string" &&
              isSafeClientImageCandidate(
                entry.url,
                entry.caption ?? "",
                allowMedicalAnatomy
              )
            ) {
              verified[id] = {
                url: entry.url,
                caption: entry.caption ?? lessonTitle,
                query: entry.query ?? "",
              };
            } else {
              verified[id] = null;
            }
          }
        }
      }
    } catch {
      // Fall through to direct browser translation + Wikimedia CORS search
    }

    if (!serverSucceeded) {
      const aiKeywords = await translateVisualKeywordsWithClientAi(
        lessonTitle,
        subjectTag,
        items
      );
      const queryById: Record<string, string> = {};
      for (const item of items) {
        queryById[item.id] =
          aiKeywords[item.id] ||
          normalizeClientVisualQuery(item.text, subjectTag, lessonTitle);
      }
      const uniqueQueries = Array.from(new Set(Object.values(queryById)));
      const queryResults = new Map<
        string,
        Array<{ url: string; caption: string }>
      >();
      await Promise.all(
        uniqueQueries.map(async (q) => {
          const found = await searchWikimediaDirectFromBrowser(
            q,
            allowMedicalAnatomy,
            4
          );
          queryResults.set(q, found);
        })
      );

      const usedUrls = new Set<string>();
      for (const item of items) {
        const kw = queryById[item.id] ?? "classroom study books";
        const candidates = queryResults.get(kw) ?? [];
        const chosen =
          candidates.find((c) => !usedUrls.has(c.url)) ?? candidates[0] ?? null;
        if (chosen) {
          usedUrls.add(chosen.url);
          verified[item.id] = {
            url: chosen.url,
            caption: chosen.caption,
            query: kw,
          };
        } else {
          verified[item.id] = null;
        }
      }
    }

    if (CLIENT_STEP_IMAGE_CACHE.size > 40) {
      const first = CLIENT_STEP_IMAGE_CACHE.keys().next().value;
      if (first) CLIENT_STEP_IMAGE_CACHE.delete(first);
    }
    CLIENT_STEP_IMAGE_CACHE.set(cacheKey, verified);
    if (Object.values(verified).some(Boolean)) {
      saveCachedStepImages(cacheKey, verified);
    }
    return verified;
  } catch {
    return {};
  } finally {
    if (timer !== null && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
  }
}
