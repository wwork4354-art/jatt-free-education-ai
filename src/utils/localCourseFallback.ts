import { COURSES } from "../data/curriculum";
import { GIRLS_VOCATIONAL_SKILLS } from "../data/girlsVocational";
import {
  findPakistaniBoardReference,
  PakistaniBoardSyllabusMatch,
} from "../data/pakistaniBoardsSyllabus";
import {
  getLessonNotes,
  getLessonTextbookChapter,
  getQuizOptions,
  getText,
} from "./localize";
import { getLessonBlackboardSlides } from "./blackboardBuilder";
import { buildFallbackTextbookChapter } from "./textbookBuilder";
import type { Course } from "../types/education";
import type { GeneratedCoursePayload } from "./aiClient";
import type { TranslatedLessonBundle } from "./storage";

function buildDefaultProTips(
  topic: string,
  language: string
): string[] {
  if (language === "ur") {
    return [
      `روزانہ صرف 15 منٹ "${topic}" کی عملی مشق کریں تاکہ ہاتھ اور ذہن دونوں پختہ ہوں۔`,
      "ہمیشہ صاف اوزار، درست ترتیب (مرحلہ 1 سے آگے) اور آسان مثالوں سے آغاز کریں۔",
      "مشق کے بعد اپنے نتائج چیک کریں اور جہاں غلطی ہو اسے فوری درست کریں۔",
    ];
  }
  if (language === "roman") {
    return [
      `Rozana kam az kam 15 minute "${topic}" ki amli mashq karein taake maharat pukhta ho.`,
      "Hamesha saaf auzaar aur Step 1 se tarteeb ke sath shuru karein — jaldbazi na karein.",
      "Har practical step ke baad apna kaam khud check karein aur ghalti foran sudharein.",
    ];
  }
  return [
    `Practice "${topic}" hands-on for 15 minutes daily before moving to advanced variations.`,
    "Follow Step 1 through Step 4 in strict sequence and keep your workspace/notes organized.",
    "Review your completed result critically and correct small mistakes immediately.",
  ];
}

function buildChapterFacts(
  boardRef: PakistaniBoardSyllabusMatch,
  language: string
): {
  lesson1Title: string;
  overview: string;
  englishOverview?: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleBody: string;
  proTips: string[];
} {
  const hint = boardRef.matchedChapterHint;
  const firstOutline = boardRef.syllabusOutline[0] || boardRef.subjectLabel;
  const lesson1Title = hint
    ? hint.split("—")[0].split(". Key Details:")[0].trim()
    : firstOutline;

  const factBody = hint || boardRef.authoritativeContext;
  const splitPoints = factBody
    .split(/[.۔]\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12)
    .slice(0, 4);

  const keyPoints =
    splitPoints.length >= 2
      ? splitPoints
      : [
          `${boardRef.boardLabel} — ${boardRef.classLabel}`,
          `${boardRef.subjectLabel}: Official chapter-wise syllabus`,
          boardRef.syllabusOutline.slice(0, 3).join(" | "),
        ];

  if (language === "ur") {
    const urPoints = [
      `بورڈ اور جماعت: ${boardRef.boardLabel} — ${boardRef.classLabel} (${boardRef.subjectLabel})`,
      `سبق "${lesson1Title}" کا بنیادی تعارف اور مرکزی خیال اچھی طرح سمجھیں۔`,
      "اہم تعریفیں، الفاظ معنی / مترادفات (Synonyms) اور مختصر سوالات تحریری مشق کے ساتھ یاد کریں۔",
      "معروضی سوالات (MCQs) اور خلاصہ بورڈ امتحانی پیٹرن کے مطابق حل کریں۔",
    ];
    return {
      lesson1Title,
      englishOverview: undefined,
      overview: `یہ سبق ${boardRef.boardLabel} (${boardRef.classLabel} — ${boardRef.subjectLabel}) کے سرکاری نصاب "${lesson1Title}" پر مبنی ہے۔ اس باب میں مکمل خلاصہ، اہم نکات اور بورڈ امتحان کی تیاری شامل ہے۔`,
      keyPoints: urPoints,
      exampleTitle: "عملی بورڈ امتحان مشق",
      exampleBody: `آج کا عملی ٹاسک: "${lesson1Title}" کا 8 سطروں کا خلاصہ اپنے الفاظ میں اردو میں لکھیں، 3 مختصر بورڈ سوالات حل کریں اور اہم الفاظ دہرائیں۔`,
      proTips: [
        "بورڈ پرچے میں مختصر جوابات 3 سے 4 صاف سطروں میں لکھیں اور اہم لفظ نمایاں کریں۔",
        "ہر باب کے اختتام پر معروضی سوالات (MCQs) کی وقت مقرر کر کے مشق کریں۔",
        "صرف رٹہ لگانے کے بجائے اصل تصور کو اپنی زبان میں سمجھیں۔",
      ],
    };
  }

  if (language === "roman") {
    const romanPoints = [
      `Board aur Class: ${boardRef.boardLabel} — ${boardRef.classLabel} (${boardRef.subjectLabel})`,
      `Sabaq "${lesson1Title}" ka markazi khayal aur buniyadi tashreeh samjhein.`,
      "Ahem tareefein, synonyms aur Board-pattern Short Questions likh kar yaad karein.",
      "Chapter ke aakhir mein diye gaye MCQs solve kar ke apni tayari check karein.",
    ];
    return {
      lesson1Title,
      englishOverview: undefined,
      overview: `Ye sabaq ${boardRef.boardLabel} (${boardRef.classLabel} — ${boardRef.subjectLabel}) ke official syllabus "${lesson1Title}" par mabni hai. Is mein mukammal khulasa aur imtehan ki tayari shamil hai.`,
      keyPoints: romanPoints,
      exampleTitle: "Board Exam Practical Mashq",
      exampleBody: `Aaj ki practical mashq: "${lesson1Title}" ka mukhtasar khulasa apne alfaaz mein likhein, 3 short questions hal karein aur ahem alfaaz dohraein.`,
      proTips: [
        "Board paper mein short answers 3 se 4 saaf lines mein likhein aur headings zaroor dein.",
        "Har chapter ke MCQs timer laga kar hal karein taake speed behtar ho.",
        "Sirf ratta lagane ke bajaye matlab aur concept samajh kar likhein.",
      ],
    };
  }

  return {
    lesson1Title,
    overview: `${boardRef.boardLabel} (${boardRef.classLabel}) — ${lesson1Title}. ${factBody}`,
    keyPoints,
    exampleTitle: "Board Exam Hands-On Practice",
    exampleBody: `Practical Task: Write an 8-line summary of "${lesson1Title}", solve 3 board-style short questions without looking at notes, and verify key definitions. Context: ${boardRef.authoritativeContext}`,
    proTips: [
      "Keep board short answers crisp (3–4 accurate sentences) with clear key terms underlined.",
      "Time yourself on chapter MCQs to build accuracy and speed for exam day.",
      "Connect each concept to one real-life example so you remember it effortlessly.",
    ],
  };
}

function convertCourseToPayload(
  course: Course,
  language: string
): GeneratedCoursePayload {
  const langKey =
    language === "ur" || language === "roman" ? language : "en";

  return {
    courseTitle: getText(course.title, langKey),
    subjectTag: getText(course.subjectTag, langKey),
    description: getText(course.description, langKey),
    categoryType: course.categoryId,
    syllabusOutline: course.lessons.map((l) => getText(l.title, langKey)),
    modules: [
      {
        moduleTitle: getText(course.title, langKey),
        lessons: course.lessons.map((les) => {
          const n = getLessonNotes(les.notes, langKey);
          return {
            title: getText(les.title, langKey),
            summary: getText(les.summary, langKey),
            durationMin: les.durationMin,
            youtubeSearchQuery: les.youtubeSearchQuery,
            youtubeSearchQueryLocal: les.youtubeSearchQueryLocal,
            overview: n.overview,
            englishOverview: n.englishOverview,
            keyPoints: n.keyPoints,
            exampleTitle: n.exampleTitle,
            exampleBody: n.exampleBody,
            proTips: n.proTips ?? buildDefaultProTips(getText(les.title, langKey), langKey),
            blackboardSlides: getLessonBlackboardSlides(les, langKey),
            quiz: les.quiz.map((qz) => ({
              question: getText(qz.question, langKey),
              options: getQuizOptions(qz.options, langKey),
              correctIndex: qz.correctIndex,
              explanation: getText(qz.explanation, langKey),
            })),
          };
        }),
      },
    ],
  };
}

function findCuratedSkillOrCourse(topic: string): Course | null {
  const q = topic.trim().toLowerCase();
  if (!q) return null;

  const skillKeywords: Array<{ id: string; re: RegExp }> = [
    {
      id: "parlor",
      re: /(parlor|parlour|beauty|makeup|bridal|dulhan|facial|skin\s*prep|foundation|salon|پارلر|میک\s*اپ|دلہن|بیوٹی)/i,
    },
    {
      id: "mehndi",
      re: /(mehndi|henna|cone|mandala|tikki|مہندی|حنا)/i,
    },
    {
      id: "stitching",
      re: /(stitch|sewing|silai|tailor|kurti|kameez|dress\s*cutting|سلائی|کڑھائی|درزی)/i,
    },
    {
      id: "cooking",
      re: /(cook|baking|kitchen|recipe|chef|کھانا|بیکنگ|کوکنگ)/i,
    },
  ];

  for (const sk of skillKeywords) {
    if (sk.re.test(q)) {
      const card = GIRLS_VOCATIONAL_SKILLS.find((s) => s.id === sk.id);
      if (card) return card.fallbackCourse;
    }
  }

  const qTokens = q.split(/\s+/).filter((t) => t.length >= 3);
  if (qTokens.length > 0) {
    const matchedCourse = COURSES.find((c) => {
      const haystack =
        `${c.title.en} ${c.title.roman ?? ""} ${c.title.ur ?? ""} ${c.subjectTag.en} ${c.description.en}`.toLowerCase();
      return qTokens.every((tok) => haystack.includes(tok));
    });
    if (matchedCourse) return matchedCourse;
  }

  return null;
}

function buildGenericLocalizedTopicFallback(
  topic: string,
  language: string
): GeneratedCoursePayload {
  const isUr = language === "ur";
  const isRoman = language === "roman";

  const l1Title = isUr
    ? `${topic} — بنیادی تعارف اور ضروری اوزار`
    : isRoman
      ? `${topic} — Buniyadi Taaruf aur Zaroori Samaan`
      : `${topic} — Core Foundations & Essential Setup`;
  const l2Title = isUr
    ? `${topic} — مرحلہ وار عملی تکنیک اور اصول`
    : isRoman
      ? `${topic} — Step-by-Step Amli Tareeqa aur Usool`
      : `${topic} — Step-by-Step Technique & Core Workflow`;
  const l3Title = isUr
    ? `${topic} — ایڈوانس مہارت اور عام غلطیوں سے بچاؤ`
    : isRoman
      ? `${topic} — Advance Maharat aur Aam Ghaltiyon se Bachao`
      : `${topic} — Practical Mastery & Avoiding Mistakes`;
  const l4Title = isUr
    ? `${topic} — مکمل پروجیکٹ، مشق اور دہرائی`
    : isRoman
      ? `${topic} — Mukammal Project, Mashq aur Dohrai`
      : `${topic} — Complete Real-World Project & Review`;

  const makeLesson = (
    title: string,
    summary: string,
    overview: string,
    steps: string[],
    exTitle: string,
    exBody: string,
    tips: string[],
    qQuestion: string,
    qOptions: string[],
    qExplanation: string
  ) => ({
    title,
    summary,
    durationMin: 8,
    youtubeSearchQuery: isUr
      ? `${topic} مکمل سبق اردو`
      : isRoman
        ? `${topic} course Urdu Hindi`
        : `${topic} tutorial step by step`,
    youtubeSearchQueryLocal: isUr
      ? `${topic} مکمل کورس اردو`
      : `${topic} course in Urdu Hindi`,
    englishOverview: undefined,
    overview,
    keyPoints: steps,
    exampleTitle: exTitle,
    exampleBody: exBody,
    proTips: tips,
    blackboardSlides: [
      {
        stepNumber: 1,
        title,
        visualType: "diagram" as const,
        englishLine: undefined,
        boardLines: steps.slice(0, 3),
        diagramNodes: [
          steps[0]?.slice(0, 22) || topic.slice(0, 22),
          steps[1]?.slice(0, 22) || (isUr ? "عملی مشق" : isRoman ? "Amli Mashq" : "Practice"),
          steps[2]?.slice(0, 22) || (isUr ? "مہارت" : isRoman ? "Maharat" : "Mastery"),
        ],
        narration: overview,
      },
      {
        stepNumber: 2,
        title: exTitle,
        visualType: "steps" as const,
        boardLines: steps.slice(0, 4),
        narration: exBody,
      },
      {
        stepNumber: 3,
        title: isUr ? "عملی مشق چیک" : isRoman ? "Practical Mashq Check" : "Quick Practice Check",
        visualType: "exercise" as const,
        boardLines: [qQuestion],
        narration: qQuestion,
        practicePrompt: {
          question: qQuestion,
          options: qOptions,
          correctIndex: 0,
          explanation: qExplanation,
        },
      },
    ],
    quiz: [
      {
        question: qQuestion,
        options: qOptions,
        correctIndex: 0,
        explanation: qExplanation,
      },
    ],
  });

  if (isUr) {
    return {
      courseTitle: `${topic} — مکمل کورس`,
      subjectTag: topic,
      description: `${topic} کو آسان، مرحلہ وار اور عملی انداز میں اردو زبان میں سیکھیں۔`,
      categoryType: "skills",
      syllabusOutline: [l1Title, l2Title, l3Title, l4Title],
      modules: [
        {
          moduleTitle: "حصہ اول: بنیادی تصور اور آغاز",
          lessons: [
            makeLesson(
              l1Title,
              `${topic} کے بنیادی اصول، ضروری تیاری اور ترتیب کا مکمل تعارف۔`,
              `اس سبق میں ہم "${topic}" کی بنیاد بالکل صفر سے سمجھیں گے۔ کامیابی کا راز درست ترتیب، صبر اور روزانہ کی تھوڑی سی عملی مشق میں ہے تاکہ ہر مرحلہ مضبوط ہو۔`,
              [
                `${topic} شروع کرنے سے پہلے صاف جگہ اور بنیادی سامان یا نوٹس تیار رکھیں۔`,
                "پہلے بنیادی اصولوں اور اصطلاحات کو اچھی طرح سمجھیں، جلد بازی نہ کریں۔",
                "چھوٹے ہدف سے آغاز کریں اور ہر مرحلے کا رزلٹ ساتھ ساتھ دیکھیں۔",
                "بنیادی مشق مکمل ہونے کے بعد اگلے درجے پر جائیں۔",
              ],
              "آج کی عملی مشق",
              `"${topic}" کے لیے اپنی بنیادی چیک لسٹ بنائیں اور پہلا آسان نمونہ 10 منٹ میں مکمل کر کے چیک کریں۔`,
              buildDefaultProTips(topic, "ur"),
              `${topic} سیکھنے کا سب سے بہترین آغاز کیا ہے؟`,
              [
                "صاف تیاری اور مرحلہ 1 کے بنیادی اصولوں کی عملی مشق",
                "بغیر سوچے سمجھے سیدھا مشکل کام شروع کرنا",
                "بنیادی اصولوں کو نظر انداز کرنا",
                "کبھی مشق نہ کرنا",
              ],
              "مضبوط بنیاد اور مرحلہ وار مشق ہر ہنر اور مضمون میں کامیابی دیتی ہے۔"
            ),
            makeLesson(
              l2Title,
              `${topic} کے عملی مراحل، تکنیک اور درست طریقہ کار۔`,
              `اب جب آپ بنیادی باتیں جان چکے ہیں، تو اس سبق میں "${topic}" کو عملی طور پر لاگو کرنے کے واضح مراحل سیکھیں گے۔`,
              [
                "کام شروع کرنے سے پہلے منصوبہ بندی اور درست ناپ تول یا خاکہ بنائیں۔",
                "ہر تکنیک کو آہستہ اور صفائی کے ساتھ لاگو کریں۔",
                "توازن اور معیار پر توجہ دیں تاکہ کام پیشہ ورانہ نظر آئے۔",
                "اختتام پر مکمل جائزہ لے کر فنشنگ ٹچ دیں۔",
              ],
              "مرحلہ وار عملی کام",
              `"${topic}" کا ایک چھوٹا ماڈل یا عملی ڈیمو مرحلہ 1 سے 4 تک ترتیب کے ساتھ مکمل کریں۔`,
              buildDefaultProTips(topic, "ur"),
              "عملی کام میں صفائی اور معیار کیسے آتا ہے؟",
              [
                "درست ترتیب، توازن اور احتیاط سے کام کرنے سے",
                "جلد بازی میں کام ادھورا چھوڑنے سے",
                "بغیر منصوبہ بندی کے کام کرنے سے",
                "غلطیوں کو نظر انداز کرنے سے",
              ],
              "درست منصوبہ بندی اور ہر مرحلے میں توجہ معیار کو بلند کرتی ہے۔"
            ),
          ],
        },
        {
          moduleTitle: "حصہ دوم: عملی مہارت اور مکمل تیاری",
          lessons: [
            makeLesson(
              l3Title,
              `${topic} میں مہارت بڑھانا اور عام غلطیوں سے بچنے کے طریقے۔`,
              `پیشہ ور افراد اور عام سیکھنے والوں میں فرق باریک بینی اور غلطیوں کی اصلاح سے آتا ہے۔ اس سبق میں "${topic}" کی خاص ٹپس شامل ہیں۔`,
              [
                "عام غلطیوں کی نشاندہی کریں اور ان کے حل نوٹ کریں۔",
                "مختلف حالات یا انداز کے مطابق اپنی تکنیک کو بہتر بنائیں۔",
                "صفائی، وقت کی پابندی اور معیار کو ہمیشہ اولین ترجیح دیں۔",
                "دوسروں کے اچھے کام کا مشاہدہ کر کے نئے آئیڈیاز سیکھیں۔",
              ],
              "غلطی اصلاح کی مشق",
              `"${topic}" کی اپنی پرانی مشق دوبارہ دیکھیں، اس میں 2 بہتری کے نکات تلاش کریں اور نیا بہتر ورژن بنائیں۔`,
              buildDefaultProTips(topic, "ur"),
              `${topic} میں مہارت بڑھانے کا مؤثر طریقہ کیا ہے؟`,
              [
                "اپنی غلطیوں کا جائزہ لے کر بار بار بہتر مشق کرنا",
                "پہلی کوشش کے بعد مشق بند کر دینا",
                "کوئی فیڈبیک یا جانچ نہ کرنا",
                "ترتیب توڑ دینا",
              ],
              "اپنی کارکردگی جانچ کر اصلاح کرنے سے مہارت تیزی سے نکھرتی ہے۔"
            ),
            makeLesson(
              l4Title,
              `${topic} کا مکمل حتمی پروجیکٹ اور فوری دہرائی۔`,
              `اس آخری سبق میں ہم "${topic}" کے تمام مراحل کو جوڑ کر ایک مکمل عملی پروجیکٹ اور دہرائی کریں گے۔`,
              [
                "شروع سے آخر تک پورے عمل کو ایک ساتھ ترتیب سے دہرائیں۔",
                "اہم اصولوں اور ٹپس کو ذہن میں تازہ کریں۔",
                "مکمل پروجیکٹ تیار کر کے اس کا معیار چیک کریں۔",
                "روزانہ کی عادت بنائیں تاکہ یہ علم یا ہنر مستقل رہے۔",
              ],
              "حتمی عملی پروجیکٹ",
              `"${topic}" پر مبنی ایک مکمل پروجیکٹ یا اسائنمنٹ بنا کر خود جانچیں اور سرٹیفکیٹ کے لیے نیچے کوئز حل کریں۔`,
              buildDefaultProTips(topic, "ur"),
              "کورس مکمل کرنے کے بعد مہارت برقرار رکھنے کے لیے کیا ضروری ہے؟",
              [
                "باقاعدہ عملی مشق اور اہم نکات کی دہرائی",
                "کتاب اور نوٹس مکمل بند کر دینا",
                "صرف سن کر عملی کام نہ کرنا",
                "بنیادی اصول بھلا دینا",
              ],
              "مسلسل عملی استعمال سے سیکھا ہوا علم ہمیشہ تازہ اور مضبوط رہتا ہے۔"
            ),
          ],
        },
      ],
    };
  }

  if (isRoman) {
    return {
      courseTitle: `${topic} — Mukammal Course`,
      subjectTag: topic,
      description: `${topic} ko bilkul aasaan, qadam-ba-qadam aur practical tareeqay se Roman Urdu mein seekhein.`,
      categoryType: "skills",
      syllabusOutline: [l1Title, l2Title, l3Title, l4Title],
      modules: [
        {
          moduleTitle: "Hissa 1: Buniyadi Taaruf aur Shuruat",
          lessons: [
            makeLesson(
              l1Title,
              `${topic} ke buniyadi usool, zaroori tayari aur sahi tarteeb ka taaruf.`,
              `Is sabaq mein hum "${topic}" ko bilkul zero se aasaan alfaaz mein samjhenge. Kamyabi ka raaz sahi tarteeb aur rozana thori si practical mashq mein hai.`,
              [
                `${topic} shuru karne se pehle saaf jagah aur zaroori auzaar ya notes tayyar rakhein.`,
                "Pehle buniyadi usool aur ahem terms samjhein — bilkul jaldbazi na karein.",
                "Chote aur aasaan task se shuru karein aur har step ka nateeja dekhein.",
                "Pehli mashq saaf hone ke baad hi aglay step par jayein.",
              ],
              "Aaj ki Practical Mashq",
              `"${topic}" ki apni buniyadi checklist banayein aur pehla chota namoona 10 minute mein mukammal kar ke check karein.`,
              buildDefaultProTips(topic, "roman"),
              `${topic} seekhne ka sab se behtareen aaghaz kya hai?`,
              [
                "Saaf tayari aur Step 1 ke buniyadi usoolon ki practical mashq",
                "Bina samjhe seedha mushkil kaam shuru karna",
                "Buniyadi usoolon ko nazar-andaz karna",
                "Bilkul mashq na karna",
              ],
              "Mazboot buniyad aur step-by-step mashq har hunar aur mazmoon mein kamyabi deti hai."
            ),
            makeLesson(
              l2Title,
              `${topic} ke practical marahil, technique aur behtareen tareeqa-e-kaar.`,
              `Jab buniyadi cheezein samajh aa jayein, to is sabaq mein "${topic}" ko amli taur par karne ke saaf steps seekhein.`,
              [
                "Kaam shuru karne se pehle poora plan aur sahi naap-tol ya khaka banayein.",
                "Har technique ko aahista aur safai ke sath apply karein.",
                "Balance aur finishing par tawajjo dein taake nateeja professional lage.",
                "Aakhir mein poora kaam check kar ke final touch dein.",
              ],
              "Step-by-Step Amli Kaam",
              `"${topic}" ka ek chota model ya practical demo Step 1 se Step 4 tak tarteeb se mukammal karein.`,
              buildDefaultProTips(topic, "roman"),
              "Practical kaam mein safai aur quality kaise aati hai?",
              [
                "Sahi tarteeb, balance aur dhyan se kaam karne se",
                "Jaldbazi mein kaam adhoora chorne se",
                "Bina plan kiye kaam karne se",
                "Ghaltiyan nazar-andaz karne se",
              ],
              "Sahi planning aur har step par tawajjo quality ko behtareen banati hai."
            ),
          ],
        },
        {
          moduleTitle: "Hissa 2: Maharat aur Mukammal Tayari",
          lessons: [
            makeLesson(
              l3Title,
              `${topic} mein maharat barhana aur aam ghaltiyon se bachne ki tips.`,
              `Mahir aur naye seekhne walon mein farq bariki aur ghaltiyan sudharne se aata hai. Is sabaq mein "${topic}" ki khas professional tips shamil hain.`,
              [
                "Aam ghaltiyon ko pehchanein aur un ka sahi hal note karein.",
                "Alag alag zaroorat ke mutabiq apni technique adjust karna seekhein.",
                "Safai, waqt ki pabandi aur quality ko hamesha sab se upar rakhein.",
                "Behtareen namoonon ko dekh kar naye tareeqay seekhein.",
              ],
              "Ghalti Sudharne ki Mashq",
              `"${topic}" ki apni pichli mashq dekhein, 2 behtari ke points dhoondein aur naya behtar version banayein.`,
              buildDefaultProTips(topic, "roman"),
              `${topic} mein maharat tez karne ka sab se acha tareeqa kya hai?`,
              [
                "Apni ghaltiyon ko check kar ke dobara behtar mashq karna",
                "Pehli koshish ke baad chhor dena",
                "Kabhi review na karna",
                "Tarteeb tod dena",
              ],
              "Apne kaam ka jaiza le kar sudhar karne se maharat jaldi nikhar jati hai."
            ),
            makeLesson(
              l4Title,
              `${topic} ka mukammal final project aur ahem nukaat ki dohrai.`,
              `Is aakhri sabaq mein hum "${topic}" ke tamam steps ko jor kar ek mukammal practical project aur revision karenge.`,
              [
                "Shuru se aakhir tak poore process ko tarteeb se dohraein.",
                "Tamam ahem usool aur pro tips zehen nasheen karein.",
                "Apna mukammal project bana kar quality check karein.",
                "Rozana thori practice jaari rakhein taake hunar hamesha taza rahe.",
              ],
              "Final Practical Project",
              `"${topic}" par mabni ek mukammal project khud tayyar karein aur neeche quiz de kar apna certificate hasil karein.`,
              buildDefaultProTips(topic, "roman"),
              "Course ke baad maharat barqarar rakhne ke liye kya zaroori hai?",
              [
                "Baqaida practical mashq aur dohrai",
                "Notes hamesha ke liye band kar dena",
                "Sirf dekhna aur kabhi khud try na karna",
                "Buniyadi usool bhool jana",
              ],
              "Musalsal practical istemal se seekha hua ilm hamesha mazboot rehta hai."
            ),
          ],
        },
      ],
    };
  }

  return {
    courseTitle: `${topic} — Complete Step-by-Step Course`,
    subjectTag: topic,
    description: `Learn ${topic} clearly from core foundations to real-world hands-on mastery.`,
    categoryType: "skills",
    syllabusOutline: [l1Title, l2Title, l3Title, l4Title],
    modules: [
      {
        moduleTitle: "Module 1: Core Foundations & Practical Technique",
        lessons: [
          makeLesson(
            l1Title,
            `Essential setup, tools, and foundational rules for ${topic}.`,
            `This opening lesson breaks down ${topic} from absolute basics so anyone can follow along cleanly step by step.`,
            [
              `Organize your workspace, notes, and core tools for ${topic} before starting.`,
              "Understand the foundational vocabulary and core principles first without rushing.",
              "Start with a small guided sample and verify every result cleanly.",
              "Confirm accuracy at each step before advancing to the next stage.",
            ],
            "Starter Hands-On Exercise",
            `Set up your starter checklist for ${topic} and complete a quick 10-minute practice sample from Step 1 to Step 3.`,
            buildDefaultProTips(topic, "en"),
            `What is the strongest way to begin learning ${topic}?`,
            [
              "Prepare properly and practice Step 1 core rules hands-on",
              "Jump straight into complex tasks without preparation",
              "Skip foundational steps completely",
              "Avoid practicing with real examples",
            ],
            "Strong foundations and structured practice prevent mistakes later."
          ),
          makeLesson(
            l2Title,
            `Applying core ${topic} techniques in a clear workflow.`,
            `Now that the basics are clear, this lesson walks through the exact hands-on sequence used in ${topic}.`,
            [
              "Plan the outline or structure before making your first move.",
              "Apply each technique evenly with steady precision.",
              "Check balance, proportions, and alignment midway through.",
              "Finish cleanly with a quick final inspection.",
            ],
            "Guided Workflow Exercise",
            `Complete one full ${topic} practice cycle following Steps 1–4 in sequence and record what worked best.`,
            buildDefaultProTips(topic, "en"),
            `What creates clean, reliable quality in ${topic}?`,
            [
              "Following a steady step-by-step order and checking alignment",
              "Rushing through steps without reviewing",
              "Ignoring setup requirements",
              "Skipping intermediate checks",
            ],
            "Consistent order and midway checks elevate practical quality."
          ),
        ],
      },
      {
        moduleTitle: "Module 2: Mastery & Real-World Project",
        lessons: [
          makeLesson(
            l3Title,
            `Refining quality and avoiding common errors in ${topic}.`,
            `Real skill comes from spotting subtle errors early and adapting techniques thoughtfully in ${topic}.`,
            [
              "Identify the top common beginner mistakes and how to fix them.",
              "Adjust your technique thoughtfully for different real-world cases.",
              "Prioritize cleanliness, safety, and consistency throughout.",
              "Compare your practice output against strong benchmarks.",
            ],
            "Error-Check & Refinement Task",
            `Inspect your earlier ${topic} practice, spot 2 improvements, and produce a cleaner second attempt.`,
            buildDefaultProTips(topic, "en"),
            `How do learners improve fastest in ${topic}?`,
            [
              "Reviewing mistakes and repeating refined practice",
              "Stopping after a single attempt",
              "Never inspecting finished work",
              "Skipping core principles",
            ],
            "Deliberate review and correction build lasting mastery."
          ),
          makeLesson(
            l4Title,
            `Bringing all ${topic} skills together in a final hands-on project.`,
            `In this final lesson, combine everything you learned into one complete, confident ${topic} project.`,
            [
              "Combine setup, core technique, and quality finishing into one flow.",
              "Review key principles and pro tips before starting.",
              "Complete the full end-to-end practical project independently.",
              "Take the quiz below to test your knowledge and earn your certificate.",
            ],
            "Final Capstone Practice",
            `Build or perform one complete ${topic} project from start to finish, then verify each step against your notes.`,
            buildDefaultProTips(topic, "en"),
            `What keeps your ${topic} skill sharp after finishing the course?`,
            [
              "Regular hands-on practice and quick revision of key steps",
              "Never practicing again",
              "Ignoring feedback",
              "Forgetting foundational rules",
            ],
            "Consistent real-world practice locks in your skills."
          ),
        ],
      },
    ],
  };
}

export function buildLocalBoardCourseFallback(
  topic: string,
  boardRef: PakistaniBoardSyllabusMatch | null,
  language: string
): GeneratedCoursePayload | null {
  if (boardRef) {
    const isUr = language === "ur";
    const isRoman = language === "roman";
    const facts = buildChapterFacts(boardRef, language);
    const ch2Title =
      boardRef.syllabusOutline[1] ||
      (isUr
        ? `${boardRef.subjectLabel} — دوسرا باب`
        : isRoman
          ? `${boardRef.subjectLabel} — Doosra Baab`
          : `${boardRef.subjectLabel} — Chapter 2 Core Concepts`);
    const ch3Title =
      boardRef.syllabusOutline[2] ||
      (isUr
        ? `${boardRef.subjectLabel} — اگلے ابواب`
        : isRoman
          ? `${boardRef.subjectLabel} — Aglay Chapters`
          : `${boardRef.subjectLabel} — Mid-Syllabus Units`);
    const ch4Title = isUr
      ? `${boardRef.classLabel} — مکمل بورڈ امتحان دہرائی اور MCQs`
      : isRoman
        ? `${boardRef.classLabel} — Board Exam Revision aur MCQs`
        : `${boardRef.classLabel} — Board Exam Revision & SLO Practice`;

    return {
      courseTitle: `${boardRef.subjectLabel} (${boardRef.classLabel})`,
      subjectTag: boardRef.boardLabel,
      description: isUr
        ? `${boardRef.boardLabel} · ${boardRef.classLabel} کا مکمل مستند نصاب، خلاصہ، سوالات اور مشقی کوئز۔`
        : isRoman
          ? `${boardRef.boardLabel} · ${boardRef.classLabel} ka mukammal official syllabus, khulasa, sawalat aur quiz.`
          : `${boardRef.boardLabel} · ${boardRef.classLabel}: ${boardRef.authoritativeContext}`,
      categoryType: "school",
      syllabusOutline: boardRef.syllabusOutline,
      modules: [
        {
          moduleTitle: isUr
            ? "حصہ اول: بنیادی نصاب اور پہلا باب"
            : isRoman
              ? "Hissa 1: Bunyadi Syllabus aur Pehla Sabaq"
              : "Module 1: Core Syllabus & Primary Chapter",
          lessons: [
            {
              title: facts.lesson1Title,
              summary: facts.overview.slice(0, 220),
              durationMin: 8,
              youtubeSearchQuery: boardRef.defaultYoutubeQueryEn,
              youtubeSearchQueryLocal: boardRef.defaultYoutubeQueryLocal,
              englishOverview: undefined,
              overview: facts.overview,
              keyPoints: facts.keyPoints,
              exampleTitle: facts.exampleTitle,
              exampleBody: facts.exampleBody,
              proTips: facts.proTips,
              blackboardSlides: [
                {
                  stepNumber: 1,
                  title: facts.lesson1Title,
                  visualType: "diagram",
                  englishLine: undefined,
                  boardLines: [
                    boardRef.boardLabel,
                    boardRef.classLabel,
                    facts.lesson1Title,
                  ],
                  diagramNodes: [
                    boardRef.classLabel.slice(0, 26),
                    facts.lesson1Title.slice(0, 26),
                    isUr ? "بورڈ امتحان ہدف" : isRoman ? "Board Exam Target" : "Board Exam SLO",
                  ],
                  narration: facts.overview,
                },
                {
                  stepNumber: 2,
                  title: isUr
                    ? "اہم نکات اور مرکزی خیال"
                    : isRoman
                      ? "Ahem Nukaat aur Markazi Khayal"
                      : "Key Points & Core Theme",
                  visualType: "steps",
                  englishLine: undefined,
                  boardLines: facts.keyPoints.slice(0, 3),
                  narration: facts.keyPoints.join(". "),
                },
                {
                  stepNumber: 3,
                  title: facts.exampleTitle,
                  visualType: "exercise",
                  englishLine: undefined,
                  boardLines: [facts.lesson1Title, boardRef.boardLabel],
                  narration: facts.exampleBody,
                  practicePrompt: {
                    question: isUr
                      ? `"${facts.lesson1Title}" کس جماعت اور بورڈ کے نصاب کا حصہ ہے؟`
                      : isRoman
                        ? `"${facts.lesson1Title}" kis class aur board ke syllabus ka hissa hai?`
                        : `Which curriculum includes "${facts.lesson1Title}"?`,
                    options: isUr
                      ? [
                          `${boardRef.classLabel} — ${boardRef.subjectLabel}`,
                          "یونیورسٹی پی ایچ ڈی ریسرچ",
                          "پرائمری جماعت اول گنتی",
                          "ان میں سے کوئی نہیں",
                        ]
                      : isRoman
                        ? [
                            `${boardRef.classLabel} — ${boardRef.subjectLabel}`,
                            "University PhD Research Track",
                            "Primary Class 1 Ginti",
                            "In mein se koi nahi",
                          ]
                        : [
                            `${boardRef.classLabel} — ${boardRef.subjectLabel}`,
                            "University PhD Research Track",
                            "Primary Grade 1 Counting",
                            "None of these",
                          ],
                    correctIndex: 0,
                    explanation: facts.exampleBody,
                  },
                },
              ],
              quiz: [
                {
                  question: isUr
                    ? `${facts.lesson1Title} کس بورڈ کے سرکاری نصاب میں شامل ہے؟`
                    : isRoman
                      ? `${facts.lesson1Title} kis board ke official syllabus mein shamil hai?`
                      : `Which board curriculum prescribes "${facts.lesson1Title}"?`,
                  options: isUr
                    ? [
                        boardRef.boardLabel,
                        "ڈرائیونگ مینوئل",
                        "کالج کوکنگ گائیڈ",
                        "ان میں سے کوئی نہیں",
                      ]
                    : isRoman
                      ? [
                          boardRef.boardLabel,
                          "Driving Manual",
                          "Cooking Guide",
                          "In mein se koi nahi",
                        ]
                      : [
                          boardRef.boardLabel,
                          "European Driving Manual",
                          "College Cooking Guide",
                          "None of the above",
                        ],
                  correctIndex: 0,
                  explanation: facts.overview,
                },
                {
                  question: isUr
                    ? "اس کورس کا پہلا سرکاری باب یا یونٹ کون سا ہے؟"
                    : isRoman
                      ? "Is kitab ka pehla official chapter kaun sa hai?"
                      : `What is the opening official chapter/unit of ${boardRef.subjectLabel}?`,
                  options: isUr
                    ? [
                        boardRef.syllabusOutline[0] || facts.lesson1Title,
                        "غیر متعلقہ ضمیمہ",
                        "پی ایچ ڈی مقالہ",
                        "بنیادی حروف تہجی",
                      ]
                    : isRoman
                      ? [
                          boardRef.syllabusOutline[0] || facts.lesson1Title,
                          "Ghair mutaliqa safha",
                          "PhD thesis",
                          "Alif Be tracing",
                        ]
                      : [
                          boardRef.syllabusOutline[0] || facts.lesson1Title,
                          "Unrelated Appendix",
                          "Final Year Thesis",
                          "Basic Alphabet Tracing",
                        ],
                  correctIndex: 0,
                  explanation: isUr
                    ? `نصاب کی ترتیب یہاں سے شروع ہوتی ہے: ${boardRef.syllabusOutline.slice(0, 2).join(" -> ")}`
                    : isRoman
                      ? `Syllabus ki tarteeb yahan se shuru hoti hai: ${boardRef.syllabusOutline.slice(0, 2).join(" -> ")}`
                      : `Official sequence starts with: ${boardRef.syllabusOutline.slice(0, 2).join(" -> ")}`,
                },
              ],
            },
            {
              title: ch2Title,
              summary: isUr
                ? `${boardRef.classLabel}: ${ch2Title} — مکمل خلاصہ، نکات اور بورڈ سوالات۔`
                : isRoman
                  ? `${boardRef.classLabel}: ${ch2Title} — Khulasa, nukaat aur board questions.`
                  : `${boardRef.classLabel}: ${ch2Title} — Concepts, summary, and board questions.`,
              durationMin: 7,
              youtubeSearchQuery: `${boardRef.classLabel} ${ch2Title} lecture`,
              youtubeSearchQueryLocal: `${boardRef.classLabel} ${ch2Title} Urdu lecture`,
              englishOverview: undefined,
              overview: isUr
                ? `${ch2Title} ${boardRef.subjectLabel} (${boardRef.classLabel}) کا اگلا اہم سرکاری باب ہے۔ مکمل خلاصہ، اہم نکات اور بورڈ سوالات یہاں پڑھیں۔`
                : isRoman
                  ? `${ch2Title} ${boardRef.subjectLabel} (${boardRef.classLabel}) ka agla ahem sabaq hai. Is ka khulasa aur board questions neeche diye gaye hain.`
                  : `${ch2Title} is an official curriculum unit in ${boardRef.subjectLabel} (${boardRef.classLabel}).`,
              keyPoints: isUr
                ? [
                    `باب / یونٹ: ${ch2Title}`,
                    `مکمل نصاب کے یونٹس: ${boardRef.syllabusOutline.slice(0, 4).join("، ")}`,
                    "باب کے اہم الفاظ، فارمولے یا تعریفیں الگ کاپی میں نوٹ کریں۔",
                    "بورڈ پیٹرن کے مطابق 3 مختصر سوالات اور MCQs حل کریں۔",
                  ]
                : isRoman
                  ? [
                      `Unit: ${ch2Title}`,
                      `Mukammal Syllabus Units: ${boardRef.syllabusOutline.slice(0, 4).join(", ")}`,
                      "Chapter ki ahem tareefein aur alfaaz alag copy mein likhein.",
                      "Board pattern ke mutabiq 3 short questions aur MCQs hal karein.",
                    ]
                  : [
                      `Unit: ${ch2Title}`,
                      `Full Syllabus Scope: ${boardRef.syllabusOutline.slice(0, 4).join(", ")}`,
                      "Summarize key definitions, formulas, and themes in your own words.",
                      "Practice 3 board-pattern short questions and chapter MCQs.",
                    ],
              exampleTitle: isUr
                ? "باب کی عملی مطالعہ مشق"
                : isRoman
                  ? "Chapter Study Practical Mashq"
                  : "Chapter Study Checklist",
              exampleBody: isUr
                ? `"${ch2Title}" کا خلاصہ دھیان سے پڑھیں، 5 اہم تعریفیں یا الفاظ معنی لکھیں، 3 مختصر سوالات حل کریں اور MCQs چیک کریں۔`
                : isRoman
                  ? `"${ch2Title}" ka khulasa dhyan se parhein, 5 ahem tareefein likhein, 3 short questions hal karein aur MCQs check karein.`
                  : "Read the chapter overview carefully, memorize key terms/definitions, practice 3 short questions, and review MCQs.",
              proTips: facts.proTips,
              quiz: [
                {
                  question: isUr
                    ? `نصاب میں "${boardRef.syllabusOutline[0] || facts.lesson1Title}" کے بعد کون سا باب آتا ہے؟`
                    : isRoman
                      ? `Official syllabus mein "${boardRef.syllabusOutline[0] || facts.lesson1Title}" ke baad kaun sa chapter aata hai?`
                      : `Which unit follows "${boardRef.syllabusOutline[0] || facts.lesson1Title}" in the official outline?`,
                  options: isUr
                    ? [ch2Title, "بے ترتیب مضمون", "پی ایچ ڈی سیمینار", "کوئی نہیں"]
                    : isRoman
                      ? [ch2Title, "Be-tarteeb mazmoon", "PhD Seminar", "Koi nahi"]
                      : [ch2Title, "Random Essay", "PhD Seminar", "None of these"],
                  correctIndex: 0,
                  explanation: isUr
                    ? `سرکاری کتاب کے مطابق دوسرا باب "${ch2Title}" ہے۔`
                    : isRoman
                      ? `Official kitab ki tarteeb mein "${ch2Title}" doosre number par hai.`
                      : `The official textbook order places ${ch2Title} second.`,
                },
              ],
            },
          ],
        },
        {
          moduleTitle: isUr
            ? "حصہ دوم: مکمل نصاب اور امتحانی مشق"
            : isRoman
              ? "Hissa 2: Mukammal Syllabus aur Imtehani Mashq"
              : "Module 2: Remaining Syllabus & Exam Practice",
          lessons: [
            {
              title: ch3Title,
              summary: isUr
                ? `${boardRef.boardLabel} کے اگلے اہم ابواب اور امتحانی نکات۔`
                : isRoman
                  ? `${boardRef.boardLabel} ke aglay ahem chapters aur imtehani nukaat.`
                  : `${ch3Title} & upcoming official chapters from ${boardRef.boardLabel}.`,
              durationMin: 7,
              youtubeSearchQuery: `${boardRef.classLabel} ${ch3Title} lecture`,
              youtubeSearchQueryLocal: `${boardRef.classLabel} ${ch3Title} Urdu lecture`,
              overview: isUr
                ? `اس حصے میں شامل اگلے اہم ابواب: ${boardRef.syllabusOutline.slice(2, 7).join(" · ")}۔ ہر باب کے بنیادی تصورات اور سوالات بورڈ امتحان میں لازمی آتے ہیں۔`
                : isRoman
                  ? `Is hissay ke ahem chapters: ${boardRef.syllabusOutline.slice(2, 7).join(" · ")}. Har chapter ke buniyadi concepts aur short questions board paper mein zaroor aate hain.`
                  : `Key chapters covered in this track: ${boardRef.syllabusOutline.slice(2, 7).join(" · ")}.`,
              keyPoints:
                boardRef.syllabusOutline.slice(2, 6).length > 0
                  ? boardRef.syllabusOutline.slice(2, 6)
                  : isUr
                    ? [ch3Title, `${boardRef.boardLabel} — ${boardRef.classLabel} کا اگلا باب`]
                    : isRoman
                      ? [ch3Title, `${boardRef.boardLabel} — ${boardRef.classLabel} ka agla baab`]
                      : [ch3Title, boardRef.authoritativeContext],
              exampleTitle: isUr
                ? "سرکاری ابواب کی ترتیب اور مشق"
                : isRoman
                  ? "Official Chapters ki Tarteeb aur Mashq"
                  : "Official Chapter Sequence",
              exampleBody: isUr
                ? `نصاب کے تمام ابواب کی فہرست ترتیب سے دہرائیں:\n${boardRef.syllabusOutline.join("\n")}`
                : isRoman
                  ? `Tamam chapters ki fihrist tarteeb se dohraein:\n${boardRef.syllabusOutline.join("\n")}`
                  : boardRef.syllabusOutline.join("\n"),
              proTips: facts.proTips,
              quiz: [
                {
                  question: isUr
                    ? `${boardRef.classLabel} ${boardRef.subjectLabel} کا نصاب کس طرح ترتیب دیا گیا ہے؟`
                    : isRoman
                      ? `${boardRef.classLabel} ${boardRef.subjectLabel} ka syllabus kis tarah tarteeb diya gaya hai?`
                      : `How is the ${boardRef.classLabel} ${boardRef.subjectLabel} syllabus organized?`,
                  options: isUr
                    ? [
                        "بورڈ SLOs کے مطابق مرحلہ وار ابواب",
                        "بے ترتیب غیر مربوط نوٹس",
                        "صرف ایک صفحہ",
                        "بغیر مشق کے کتاب",
                      ]
                    : isRoman
                      ? [
                          "Board SLOs ke mutabiq step-by-step chapters",
                          "Be-tarteeb notes",
                          "Sirf 1 safha",
                          "Bina practice sawalat",
                        ]
                      : [
                          "Progressive textbook chapters aligned with board SLOs",
                          "Random unnumbered notes",
                          "Only 1 single page",
                          "No practice questions",
                        ],
                  correctIndex: 0,
                  explanation: facts.overview,
                },
              ],
            },
            {
              title: ch4Title,
              summary: isUr
                ? `${boardRef.classLabel} کے لیے مکمل SLO دہرائی، مختصر سوالات اور MCQs۔`
                : isRoman
                  ? `${boardRef.classLabel} ke liye mukammal SLO revision, short questions aur MCQs.`
                  : `Complete SLO revision, short answers, and MCQ checklist for ${boardRef.classLabel}.`,
              durationMin: 6,
              youtubeSearchQuery: `${boardRef.classLabel} ${boardRef.subjectLabel} important MCQs`,
              youtubeSearchQueryLocal: `${boardRef.classLabel} ${boardRef.subjectLabel} guess paper Urdu`,
              overview: isUr
                ? `امتحانی تیاری کے لیے مکمل دہرائی اور نصاب کا خاکہ: ${boardRef.syllabusOutline.join(" | ")}`
                : isRoman
                  ? `Imtehan ki mukammal tayari aur revision guide: ${boardRef.syllabusOutline.join(" | ")}`
                  : `${boardRef.authoritativeContext} Complete Syllabus Outline: ${boardRef.syllabusOutline.join(" | ")}`,
              keyPoints: isUr
                ? [
                    "ہر باب کے گزشتہ بورڈ امتحانی MCQs حل کریں۔",
                    "مختصر سوالات کے جوابات 3 سے 4 صاف اور جامع سطروں میں لکھیں۔",
                    "اہم تعریفیں، فارمولے یا الفاظ معنی روزانہ دہرائیں۔",
                  ]
                : isRoman
                  ? [
                      "Har unit ke past board objective MCQs solve karein.",
                      "Board short questions ke jawab 3–4 saaf lines mein likhein.",
                      "Rozana ahem definitions, formulas ya vocabulary meanings revise karein.",
                    ]
                  : [
                      "Solve past board objective MCQs for each unit.",
                      "Write concise 3–4 line answers for board short questions.",
                      "Revise definitions, formulas, or key vocabulary meanings daily.",
                    ],
              exampleTitle: isUr
                ? "بورڈ پیپر ٹائم مینجمنٹ پلان"
                : isRoman
                  ? "Board Paper Pattern Tip"
                  : "Board Exam Paper Pattern Tip",
              exampleBody: isUr
                ? "پڑھائی کا وقت تقسیم کریں: 40 فیصد تصور اور ترجمہ سمجھنا، 35 فیصد مختصر و تفصیلی سوالات، اور 25 فیصد MCQs کی مشق۔"
                : isRoman
                  ? "Parhai ka waqt taqseem karein: 40% concept aur tarjuma samajhna, 35% short/long questions, aur 25% MCQs practice."
                  : "Divide study time: 40% conceptual reading & translation, 35% short/long questions, 25% MCQ practice.",
              proTips: facts.proTips,
              quiz: [
                {
                  question: isUr
                    ? `${boardRef.boardLabel} کے امتحان میں بہترین کامیابی کس حکمت عملی سے ملتی ہے؟`
                    : isRoman
                      ? `${boardRef.boardLabel} exams mein sab se achi tayari kis strategy se hoti hai?`
                      : `Which study strategy works best for ${boardRef.boardLabel} exams?`,
                  options: isUr
                    ? [
                        "سبق کا تصور، مختصر سوالات اور ٹائم کے ساتھ MCQs کی مشق",
                        "صرف کتاب کا ٹائٹل پڑھنا",
                        "اہم تعریفیں اور فارمولے چھوڑ دینا",
                        "مشقی سوالات حل نہ کرنا",
                      ]
                    : isRoman
                      ? [
                          "Chapter concepts, short Q&As aur timed MCQs ko milana",
                          "Sirf cover page parhna",
                          "Definitions aur formulas chhor dena",
                          "Sample sawalat bilkul na karna",
                        ]
                      : [
                          "Combining chapter concepts, short Q&As, and timed MCQs",
                          "Reading only the cover page",
                          "Skipping definitions and formulas",
                          "Never practicing sample questions",
                        ],
                  correctIndex: 0,
                  explanation: isUr
                    ? "تصور، مختصر سوالات اور MCQs کی متوازن تیاری بورڈ میں پورے نمبر دلاتی ہے۔"
                    : isRoman
                      ? "Concept, short questions aur MCQs ki mutawazan tayari se board mein zyada marks aate hain."
                      : "Balanced preparation across concepts, short questions, and MCQs maximizes board exam scores.",
                },
              ],
            },
          ],
        },
      ],
    };
  }

  // Match against Girls Vocational skills or Curated curriculum courses
  const curatedCourse = findCuratedSkillOrCourse(topic);
  if (curatedCourse) {
    return convertCourseToPayload(curatedCourse, language);
  }

  // Generic local structured fallback in exact requested language when offline / no API key
  return buildGenericLocalizedTopicFallback(topic, language);
}

/**
 * Local offline / no-API-key lesson translator so switching EN / Roman / اردو
 * NEVER leaves lesson text in pure English when UR or Roman is selected.
 */
export function buildLocalTranslatedLessonBundle(params: {
  courseId: string;
  lessonId: string;
  courseTitle: string;
  subjectTag: string;
  lessonTitle: string;
  lessonSummary: string;
  notesOverview: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleBody: string;
  proTips?: string[];
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  targetLanguage: string;
  targetLanguageName: string;
  targetNativeName: string;
}): TranslatedLessonBundle {
  const targetLang = params.targetLanguage;
  const langKey =
    targetLang === "ur" || targetLang === "roman" || targetLang === "en"
      ? targetLang
      : "en";

  // 1. Check if this matches a curated course or girls vocational course directly
  const allCuratedCourses: Course[] = [
    ...COURSES,
    ...GIRLS_VOCATIONAL_SKILLS.map((s) => s.fallbackCourse),
  ];

  const matchedCurated = allCuratedCourses.find(
    (c) =>
      c.id === params.courseId ||
      c.lessons.some((l) => l.id === params.lessonId) ||
      (params.courseId.startsWith("ai-girl-") &&
        params.courseId.includes(c.id.replace("girls-skill-", "")))
  );

  if (matchedCurated) {
    const matchedLesson =
      matchedCurated.lessons.find((l) => l.id === params.lessonId) ??
      matchedCurated.lessons.find(
        (l) =>
          l.title.en.toLowerCase() === params.lessonTitle.toLowerCase() ||
          l.title.roman?.toLowerCase() === params.lessonTitle.toLowerCase() ||
          l.title.ur === params.lessonTitle
      ) ??
      matchedCurated.lessons[0];

    if (matchedLesson && (targetLang === "ur" || targetLang === "roman" || targetLang === "en")) {
      const n = getLessonNotes(matchedLesson.notes, langKey);
      const chapter =
        getLessonTextbookChapter(matchedLesson.textbookChapter, langKey) ??
        buildFallbackTextbookChapter(matchedLesson, matchedCurated, langKey);
      return {
        courseTitle: getText(matchedCurated.title, langKey),
        subjectTag: getText(matchedCurated.subjectTag, langKey),
        lessonTitle: getText(matchedLesson.title, langKey),
        lessonSummary: getText(matchedLesson.summary, langKey),
        notes: {
          ...n,
          proTips:
            n.proTips ??
            buildDefaultProTips(getText(matchedLesson.title, langKey), langKey),
        },
        blackboardSlides: getLessonBlackboardSlides(matchedLesson, langKey),
        quiz: matchedLesson.quiz.map((q) => ({
          id: q.id,
          question: getText(q.question, langKey),
          options: getQuizOptions(q.options, langKey),
          correctIndex: q.correctIndex,
          explanation: getText(q.explanation, langKey),
        })),
        textbookChapter: chapter,
      };
    }
  }

  // 2. Check Pakistani Board syllabus match
  const boardRef = findPakistaniBoardReference(
    `${params.courseTitle} ${params.lessonTitle}`
  );
  if (boardRef && (targetLang === "ur" || targetLang === "roman" || targetLang === "en")) {
    const facts = buildChapterFacts(boardRef, targetLang);
    const localizedBoardQuiz =
      targetLang === "ur"
        ? [
            {
              id: params.quiz[0]?.id || "board-q1",
              question: `"${facts.lesson1Title}" کس جماعت اور بورڈ کے سرکاری نصاب میں شامل ہے؟`,
              options: [
                `${boardRef.classLabel} — ${boardRef.boardLabel}`,
                "ڈرائیونگ لائسنس گائیڈ",
                "کوکنگ کورس",
                "ان میں سے کوئی نہیں",
              ],
              correctIndex: 0,
              explanation: facts.overview,
            },
            {
              id: params.quiz[1]?.id || "board-q2",
              question: `"${facts.lesson1Title}" کی امتحانی تیاری کے لیے سب سے اہم قدم کیا ہے؟`,
              options: [
                "خلاصہ، اہم الفاظ معنی اور مختصر سوالات تحریری مشق سے تیار کرنا",
                "سبق پڑھے بغیر امتحان دینا",
                "صرف عنوان دیکھ لینا",
                "کوئی مشق نہ کرنا",
              ],
              correctIndex: 0,
              explanation: facts.exampleBody,
            },
          ]
        : targetLang === "roman"
          ? [
              {
                id: params.quiz[0]?.id || "board-q1",
                question: `"${facts.lesson1Title}" kis class aur board ke official syllabus mein shamil hai?`,
                options: [
                  `${boardRef.classLabel} — ${boardRef.boardLabel}`,
                  "Driving License Guide",
                  "Cooking Course",
                  "In mein se koi nahi",
                ],
                correctIndex: 0,
                explanation: facts.overview,
              },
              {
                id: params.quiz[1]?.id || "board-q2",
                question: `"${facts.lesson1Title}" ke board exam ki tayari ke liye sab se ahem step kya hai?`,
                options: [
                  "Khulasa, ahem alfaaz maani aur short questions likh kar tayyar karna",
                  "Bina parhe paper dena",
                  "Sirf title dekhna",
                  "Koi mashq na karna",
                ],
                correctIndex: 0,
                explanation: facts.exampleBody,
              },
            ]
          : params.quiz;

    const slides = [
      {
        stepNumber: 1,
        title: facts.lesson1Title,
        visualType: "diagram" as const,
        englishLine: undefined,
        boardLines: facts.keyPoints.slice(0, 3),
        diagramNodes: [
          boardRef.classLabel.slice(0, 24),
          facts.lesson1Title.slice(0, 24),
          targetLang === "ur" ? "بورڈ نصاب" : targetLang === "roman" ? "Board Syllabus" : "Board SLO",
        ],
        narration: facts.overview,
      },
      {
        stepNumber: 2,
        title: facts.exampleTitle,
        visualType: "steps" as const,
        boardLines: facts.keyPoints.slice(0, 4),
        narration: facts.exampleBody,
      },
    ];
    return {
      courseTitle: `${boardRef.subjectLabel} (${boardRef.classLabel})`,
      subjectTag: boardRef.boardLabel,
      lessonTitle: facts.lesson1Title,
      lessonSummary: facts.overview.slice(0, 220),
      notes: {
        overview: facts.overview,
        englishOverview: undefined,
        keyPoints: facts.keyPoints,
        exampleTitle: facts.exampleTitle,
        exampleBody: facts.exampleBody,
        proTips: facts.proTips,
      },
      blackboardSlides: slides,
      quiz: localizedBoardQuiz,
      textbookChapter: {
        chapterTitle: facts.lesson1Title,
        authorOrSource: `${boardRef.boardLabel} · ${boardRef.classLabel}`,
        teachingMode: targetLang !== "en" ? "bilingual" : "english",
        learningObjectives: facts.keyPoints.slice(0, 3),
        sections: [
          {
            heading:
              targetLang === "ur"
                ? "مکمل خلاصہ اور وضاحت"
                : targetLang === "roman"
                  ? "Mukammal Khulasa aur Wazahat"
                  : "Complete Summary & Overview",
            englishText: undefined,
            body: facts.overview,
            bullets: facts.keyPoints,
          },
        ],
        realLifeExamplesTitle: facts.exampleTitle,
        realLifeExamplesBody: facts.exampleBody,
        keyFormulasAndDefinitions: facts.keyPoints.slice(0, 3).map((pt, idx) => ({
          term:
            targetLang === "ur"
              ? `اہم نکتہ ${idx + 1}`
              : targetLang === "roman"
                ? `Ahem Nuktah ${idx + 1}`
                : `Key Point ${idx + 1}`,
          detail: pt,
        })),
        revisionSummary: facts.overview,
        practiceQuestions: [
          {
            question:
              targetLang === "ur"
                ? `"${facts.lesson1Title}" کا مرکزی خلاصہ اپنے الفاظ میں بیان کریں۔`
                : targetLang === "roman"
                  ? `"${facts.lesson1Title}" ka markazi khulasa apne alfaaz mein likhein.`
                  : `Summarize "${facts.lesson1Title}" in your own words.`,
            answerHint: facts.exampleBody,
          },
        ],
      },
    };
  }

  // 3. Localized educational teacher-style fallback (pure target language, zero raw English leakage under ur/roman)
  const cleanTitle = params.lessonTitle;
  const baseSteps =
    params.keyPoints.length > 0
      ? params.keyPoints
      : [params.lessonSummary || cleanTitle];

  if (targetLang === "ur") {
    const localizedSteps = [
      `مرحلہ 1: "${cleanTitle}" کے بنیادی اصول اور مقصد کو آسان اردو میں سمجھیں۔`,
      "مرحلہ 2: ضروری تیاری مکمل کریں اور ہر تصور کو ترتیب سے نوٹ کریں۔",
      "مرحلہ 3: دی گئی عملی مثال کو خود حل کر کے تجربہ حاصل کریں۔",
      "مرحلہ 4: اہم نکات دہرائیں اور نیچے دیے گئے کوئز سے خود کو جانچیں۔",
    ];
    const overviewUr = `اس سبق میں ہم "${cleanTitle}" کو بالکل آسان اردو میں مرحلہ وار سیکھیں گے۔ پہلے بنیادی تصور سمجھیں، پھر بصری خاکہ دیکھیں اور آخر میں عملی مشق مکمل کریں۔`;
    const exerciseBodyUr = `عملی مشق: "${cleanTitle}" کے تمام مراحل (مرحلہ 1 سے مرحلہ 4 تک) ترتیب کے ساتھ خود کر کے دیکھیں اور اپنا نتیجہ چیک کریں۔`;
    const quizUr = [
      {
        id: params.quiz[0]?.id || "ur-q1",
        question: `"${cleanTitle}" سیکھنے کا سب سے مؤثر طریقہ کون سا ہے؟`,
        options: [
          "مرحلہ 1 سے ترتیب کے ساتھ سمجھ کر عملی مشق کرنا",
          "بنیادی اصولوں کو نظر انداز کرنا",
          "بغیر سمجھے رٹہ لگانا",
          "مشق بالکل نہ کرنا",
        ],
        correctIndex: 0,
        explanation: "مرحلہ وار سمجھ اور عملی مشق سے علم پختہ ہوتا ہے۔",
      },
      {
        id: params.quiz[1]?.id || "ur-q2",
        question: "سبق مکمل کرنے کے بعد مہارت برقرار رکھنے کے لیے کیا ضروری ہے؟",
        options: [
          "اہم نکات کی دہرائی اور باقاعدہ مشق",
          "نوٹس بند کر کے بھول جانا",
          "صرف عنوان پڑھ لینا",
          "غلطیوں کو درست نہ کرنا",
        ],
        correctIndex: 0,
        explanation: "مسلسل دہرائی اور عملی کام سے مہارت ہمیشہ تازہ رہتی ہے۔",
      },
    ];

    return {
      courseTitle: `${params.courseTitle}`,
      subjectTag: params.subjectTag,
      lessonTitle: cleanTitle,
      lessonSummary: `اس سبق میں "${cleanTitle}" کی مکمل مرحلہ وار وضاحت، بصری خاکہ اور عملی مشق اردو زبان میں شامل ہے۔`,
      notes: {
        overview: overviewUr,
        englishOverview: undefined,
        keyPoints: localizedSteps,
        exampleTitle: "عملی مشق اور تجربہ",
        exampleBody: exerciseBodyUr,
        proTips: buildDefaultProTips(cleanTitle, "ur"),
      },
      blackboardSlides: [
        {
          stepNumber: 1,
          title: `${cleanTitle} — بنیادی خاکہ`,
          visualType: "diagram",
          englishLine: undefined,
          boardLines: localizedSteps.slice(0, 3),
          diagramNodes: [cleanTitle.slice(0, 24), "مرحلہ وار عمل", "عملی مہارت"],
          narration: overviewUr,
        },
        {
          stepNumber: 2,
          title: "عملی مشق اور اہم ٹپس",
          visualType: "steps",
          boardLines: localizedSteps,
          narration: exerciseBodyUr,
        },
      ],
      quiz: quizUr,
      textbookChapter: {
        chapterTitle: cleanTitle,
        authorOrSource: params.courseTitle,
        teachingMode: "bilingual",
        learningObjectives: localizedSteps.slice(0, 3),
        sections: [
          {
            heading: "تفصیلی وضاحت اور مرحلہ وار رہنمائی",
            englishText: undefined,
            body: overviewUr,
            bullets: localizedSteps,
          },
        ],
        realLifeExamplesTitle: "عملی مشق اور مثال",
        realLifeExamplesBody: exerciseBodyUr,
        keyFormulasAndDefinitions: localizedSteps.slice(0, 3).map((pt, i) => ({
          term: `مرحلہ ${i + 1}`,
          detail: pt,
        })),
        moralOrTheme: `اس باب "${cleanTitle}" کا مقصد اصولوں کو سمجھ کر عملی زندگی میں مہارت سے استعمال کرنا ہے۔`,
        revisionSummary: overviewUr,
        practiceQuestions: quizUr.map((q) => ({
          question: q.question,
          answerHint: q.explanation,
        })),
      },
    };
  }

  if (targetLang === "roman") {
    const localizedSteps = [
      `Qadam 1: "${cleanTitle}" ke buniyadi usool aur maqsad ko aasaan Roman Urdu mein samjhein.`,
      "Qadam 2: Zaroori tayari mukammal karein aur har step ko tarteeb se note karein.",
      "Qadam 3: Di gayi amli misaal aur practical mashq ko khud kar ke dekhein.",
      "Qadam 4: Ahem nukaat dohraein aur neeche quiz solve kar ke apni samajh check karein.",
    ];
    const overviewRoman = `Is sabaq mein hum "${cleanTitle}" ko bilkul aasaan Roman Urdu mein qadam-ba-qadam seekhenge. Pehle buniyadi concept samjhein, phir diagram dekhein aur aakhir mein practical mashq karein.`;
    const exerciseRoman = `Practical Mashq: "${cleanTitle}" ke tamam steps (Step 1 se Step 4 tak) tarteeb ke sath khud apply kar ke dekhein aur apna nateeja check karein.`;
    const quizRoman = [
      {
        id: params.quiz[0]?.id || "roman-q1",
        question: `"${cleanTitle}" seekhne ka sab se behtareen tareeqa kaun sa hai?`,
        options: [
          "Step 1 se tarteeb ke sath samajh kar practical mashq karna",
          "Buniyadi usoolon ko nazar-andaz karna",
          "Bina samjhe ratta lagana",
          "Bilkul mashq na karna",
        ],
        correctIndex: 0,
        explanation: "Qadam-ba-qadam samajh aur amli mashq se maharat pukhta hoti hai.",
      },
      {
        id: params.quiz[1]?.id || "roman-q2",
        question: "Sabaq mukammal karne ke baad maharat barqarar rakhne ke liye kya zaroori hai?",
        options: [
          "Ahem nukaat ki dohrai aur baqaida practice",
          "Notes band kar ke bhool jana",
          "Sirf title parh lena",
          "Ghaltiyon ko durust na karna",
        ],
        correctIndex: 0,
        explanation: "Musalsal dohrai aur practical istemal se ilm hamesha taza rehta hai.",
      },
    ];

    return {
      courseTitle: `${params.courseTitle}`,
      subjectTag: params.subjectTag,
      lessonTitle: cleanTitle,
      lessonSummary: `Is sabaq mein "${cleanTitle}" ki mukammal step-by-step wazahat, visual diagram aur practical mashq Roman Urdu mein shamil hai.`,
      notes: {
        overview: overviewRoman,
        englishOverview: undefined,
        keyPoints: localizedSteps,
        exampleTitle: "Amli Mashq aur Tajurba",
        exampleBody: exerciseRoman,
        proTips: buildDefaultProTips(cleanTitle, "roman"),
      },
      blackboardSlides: [
        {
          stepNumber: 1,
          title: `${cleanTitle} — Buniyadi Khaka`,
          visualType: "diagram",
          englishLine: undefined,
          boardLines: localizedSteps.slice(0, 3),
          diagramNodes: [cleanTitle.slice(0, 24), "Step-by-Step", "Practical Skill"],
          narration: overviewRoman,
        },
        {
          stepNumber: 2,
          title: "Practical Mashq aur Pro Tips",
          visualType: "steps",
          boardLines: localizedSteps,
          narration: exerciseRoman,
        },
      ],
      quiz: quizRoman,
      textbookChapter: {
        chapterTitle: cleanTitle,
        authorOrSource: params.courseTitle,
        teachingMode: "bilingual",
        learningObjectives: localizedSteps.slice(0, 3),
        sections: [
          {
            heading: "Tafseeli Wazahat aur Step-by-Step Guide",
            englishText: undefined,
            body: overviewRoman,
            bullets: localizedSteps,
          },
        ],
        realLifeExamplesTitle: "Amli Mashq aur Misaal",
        realLifeExamplesBody: exerciseRoman,
        keyFormulasAndDefinitions: localizedSteps.slice(0, 3).map((pt, i) => ({
          term: `Step ${i + 1}`,
          detail: pt,
        })),
        moralOrTheme: `Is sabaq "${cleanTitle}" ka maqsad buniyadi usoolon ko samajh kar rozmarra zindagi mein behtareen tareeqay se apply karna hai.`,
        revisionSummary: overviewRoman,
        practiceQuestions: quizRoman.map((q) => ({
          question: q.question,
          answerHint: q.explanation,
        })),
      },
    };
  }

  // Other world/regional languages offline wrapper
  const overviewDynamic = `[${params.targetNativeName}] ${cleanTitle}: ${params.notesOverview}`;
  return {
    courseTitle: params.courseTitle,
    subjectTag: params.subjectTag,
    lessonTitle: cleanTitle,
    lessonSummary: params.lessonSummary,
    notes: {
      overview: overviewDynamic,
      englishOverview: undefined,
      keyPoints: baseSteps,
      exampleTitle: params.exampleTitle,
      exampleBody: params.exampleBody,
      proTips:
        params.proTips ??
        buildDefaultProTips(cleanTitle, targetLang === "en" ? "en" : targetLang),
    },
    blackboardSlides: [
      {
        stepNumber: 1,
        title: cleanTitle,
        visualType: "diagram",
        boardLines: baseSteps.slice(0, 3),
        diagramNodes: [cleanTitle.slice(0, 24), "Steps", "Practice"],
        narration: overviewDynamic,
      },
    ],
    quiz: params.quiz,
    textbookChapter: {
      chapterTitle: cleanTitle,
      authorOrSource: params.courseTitle,
      teachingMode: targetLang !== "en" ? "bilingual" : "english",
      learningObjectives: baseSteps.slice(0, 3),
      sections: [
        {
          heading: cleanTitle,
          englishText: undefined,
          body: overviewDynamic,
          bullets: baseSteps,
        },
      ],
      realLifeExamplesTitle: params.exampleTitle,
      realLifeExamplesBody: params.exampleBody,
      keyFormulasAndDefinitions: [],
      revisionSummary: params.lessonSummary,
      practiceQuestions: params.quiz.slice(0, 3).map((q) => ({
        question: q.question,
        answerHint: q.explanation,
      })),
    },
  };
}
