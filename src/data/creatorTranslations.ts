import { Language } from "../types/education";

export interface CreatorCopy {
  pillLabel: string;
  pillBadge: string;
  tagline: string;
  welcomeBio: string;
  appsHeading: string;
  visitLink: string;
  edit: string;
  saveLink: string;
  cancel: string;
  addLink: string;
  reset: string;
  urlPlaceholderHint: string;
  fieldTitleLabel: string;
  fieldDescLabel: string;
  fieldUrlLabel: string;
  titleRequiredError: string;
  invalidUrlError: string;
  helpHeading: string;
  helpMessage: string;
  chatOnWhatsapp: string;
  closeLabel: string;
  cardPortalTitle: string;
  cardPortalDesc: string;
  cardCinegenTitle: string;
  cardCinegenDesc: string;
  cardWhatsappTitle: string;
  cardWhatsappDesc: string;
  cardMoreTitle: string;
  cardMoreDesc: string;
  moreAppsSectionTitle: string;
  moreAppsSectionSubtitle: string;
  moreAppsMenuBtn: string;
  cinegenTag: string;
  whatsappTag: string;
  otherAppsTag: string;
  openStudioBtn: string;
  joinGroupBtn: string;
  exploreAppsBtn: string;
  manageLinksBtn: string;
}

const EN_CREATOR: CreatorCopy = {
  pillLabel: "Try My Apps & Website • Salman Arshad Jatt",
  pillBadge: "Creator Profile",
  tagline: "Created by Salman Jatt • Free Education & AI Tools for Everyone",
  welcomeBio:
    "Welcome! I create 100% free AI-powered educational platforms and smart apps to help students learn easily in their own language. Explore my live websites and apps below:",
  appsHeading: "My Websites & Apps",
  visitLink: "Visit Link",
  edit: "Edit",
  saveLink: "Save Link",
  cancel: "Cancel",
  addLink: "Add Link",
  reset: "Reset",
  urlPlaceholderHint: "Tap Edit to paste your live website or app URL",
  fieldTitleLabel: "Website / App Title",
  fieldDescLabel: "Short Description",
  fieldUrlLabel: "Paste Website or App URL (https://...)",
  titleRequiredError: "Please enter a title for this website or app.",
  invalidUrlError: "Please enter a valid http:// or https:// website URL.",
  helpHeading: "Help & Feedback",
  helpMessage:
    "Need any changes, new subjects, or facing any issue? Contact us anytime for help and suggestions.",
  chatOnWhatsapp: "Chat on WhatsApp",
  closeLabel: "Close Creator Profile",
  cardPortalTitle: "Free Educational Complex AI — Main Web Portal",
  cardPortalDesc:
    "Grade 1 to PhD courses, Pakistani Board syllabi, AI Voice Teacher, Visual Blackboard, and offline study notes.",
  cardCinegenTitle: "Jatt CineGen AI",
  cardCinegenDesc:
    "AI Video & Image Studio for students, storytellers, and digital creators.",
  cardWhatsappTitle: "Official WhatsApp / Community Group",
  cardWhatsappDesc:
    "Join Salman Arshad Jatt's official group for updates, study help, and direct feedback.",
  cardMoreTitle: "My Other Jatt AI Apps",
  cardMoreDesc:
    "Explore additional free AI study tools, portals, and mobile apps by Salman Arshad Jatt.",
  moreAppsSectionTitle: "More Apps & Official Group by Salman Arshad Jatt",
  moreAppsSectionSubtitle:
    "1-click access to our creative AI studio, official community group, and free educational tools.",
  moreAppsMenuBtn: "More Apps",
  cinegenTag: "AI Video & Image Studio · vercel.app",
  whatsappTag: "Official Community & Updates",
  otherAppsTag: "Free Jatt AI Platforms",
  openStudioBtn: "Open CineGen AI",
  joinGroupBtn: "Join Group",
  exploreAppsBtn: "Open Jatt AI Apps",
  manageLinksBtn: "Edit Links",
};

type PartialCreator = Partial<CreatorCopy>;

const PARTIAL_TRANSLATIONS: Record<string, PartialCreator> = {
  en: EN_CREATOR,
  roman: {
    pillLabel: "Meri Apps & Website Dekhein • Salman Arshad Jatt",
    pillBadge: "Creator Profile",
    tagline:
      "Salman Jatt ki Peshkash • Har Kisi ke Liye Muft Taleem aur AI Tools",
    welcomeBio:
      "Khush Aamdeed! Main 100% muft AI taleemi platforms aur smart apps banata hoon taake students apni zuban mein aasani se seekh sakein. Neeche meri live websites aur apps dekhein:",
    appsHeading: "Meri Websites aur Apps",
    visitLink: "Link Kholein",
    edit: "Edit Karein",
    saveLink: "Link Save Karein",
    cancel: "Mansookh",
    addLink: "Link Shaamil Karein",
    reset: "Reset",
    urlPlaceholderHint: "Apni website ya app ka link lagane ke liye Edit dabayein",
    fieldTitleLabel: "Website / App ka Naam",
    fieldDescLabel: "Mukhtasar Tafseel",
    fieldUrlLabel: "Website ya App ka URL Paste Karein (https://...)",
    titleRequiredError: "Meherbani kar ke website ya app ka naam likhein.",
    invalidUrlError: "Meherbani kar ke durust http:// ya https:// URL likhein.",
    helpHeading: "Madad aur Mashwara (Help & Feedback)",
    helpMessage:
      "Kisi bhi tabdeeli, naye subject, ya masle ke liye kisi bhi waqt rabta karein — madad aur tajaveez ke liye hum hamesha hazir hain.",
    chatOnWhatsapp: "WhatsApp Par Baat Karein",
    closeLabel: "Creator Profile Band Karein",
    cardPortalTitle: "Free Educational Complex AI — Asal Web Portal",
    cardPortalDesc:
      "Class 1 se PhD courses, Pakistani Board syllabi, AI Voice Teacher, Visual Blackboard aur offline notes.",
    cardCinegenTitle: "Jatt CineGen AI",
    cardCinegenDesc:
      "Students aur creators ke liye AI Video aur Image Studio.",
    cardWhatsappTitle: "Official WhatsApp / Community Group",
    cardWhatsappDesc:
      "Nayi updates, taleemi madad aur mashware ke liye Salman Arshad Jatt ke official group se jurein.",
    cardMoreTitle: "Meri Doosri Jatt AI Apps",
    cardMoreDesc:
      "Salman Arshad Jatt ki banayi hui mazeed muft AI apps aur taleemi tools dekhein.",
    moreAppsSectionTitle: "Salman Arshad Jatt ki Mazeed Apps aur Official Group",
    moreAppsSectionSubtitle:
      "Hamare creative AI studio, official community group aur muft taleemi tools tak 1-click rasai.",
    moreAppsMenuBtn: "Mazeed Apps",
    cinegenTag: "AI Video aur Image Studio · vercel.app",
    whatsappTag: "Official Community aur Updates",
    otherAppsTag: "Muft Jatt AI Platforms",
    openStudioBtn: "CineGen AI Kholein",
    joinGroupBtn: "Group Join Karein",
    exploreAppsBtn: "Jatt AI Apps Dekhein",
    manageLinksBtn: "Links Edit Karein",
  },
  ur: {
    pillLabel: "میری ایپس اور ویب سائٹ دیکھیں • سلمان ارشد جٹ",
    pillBadge: "تخلیق کار پروفائل",
    tagline:
      "سلمان جٹ کی پیشکش • ہر کسی کے لیے مفت تعلیم اور اے آئی ٹولز",
    welcomeBio:
      "خوش آمدید! میں 100% مفت اے آئی تعلیمی پلیٹ فارمز اور اسمارٹ ایپس بناتا ہوں تاکہ طلبہ اپنی زبان میں آسانی سے سیکھ سکیں۔ نیچے میری لائیو ویب سائٹس اور ایپس دیکھیں:",
    appsHeading: "میری ویب سائٹس اور ایپس",
    visitLink: "لنک کھولیں",
    edit: "ترمیم",
    saveLink: "لنک محفوظ کریں",
    cancel: "منسوخ",
    addLink: "نیا لنک",
    reset: "ری سیٹ",
    urlPlaceholderHint: "اپنی ویب سائٹ یا ایپ کا لنک لگانے کے لیے ترمیم پر ٹیپ کریں",
    fieldTitleLabel: "ویب سائٹ / ایپ کا نام",
    fieldDescLabel: "مختصر تفصیل",
    fieldUrlLabel: "ویب سائٹ یا ایپ کا لنک پیسٹ کریں (https://...)",
    titleRequiredError: "براہ کرم ویب سائٹ یا ایپ کا نام درج کریں۔",
    invalidUrlError: "براہ کرم درست http:// یا https:// لنک درج کریں۔",
    helpHeading: "مدد اور تجاویز (Help & Feedback)",
    helpMessage:
      "کسی بھی تبدیلی، نئے مضامین شامل کروانے یا کسی مسئلے کی صورت میں مدد اور تجاویز کے لیے کسی بھی وقت ہم سے رابطہ کریں۔",
    chatOnWhatsapp: "واٹس ایپ پر رابطہ کریں",
    closeLabel: "تخلیق کار پروفائل بند کریں",
    cardPortalTitle: "Free Educational Complex AI — مرکزی ویب پورٹل",
    cardPortalDesc:
      "جماعت اول تا پی ایچ ڈی کورسز، پاکستانی بورڈ نصاب، اے آئی استاد، بصری بلیک بورڈ اور آف لائن نوٹس۔",
    cardCinegenTitle: "Jatt CineGen AI",
    cardCinegenDesc:
      "طلبہ اور تخلیق کاروں کے لیے اے آئی ویڈیو اور امیج اسٹوڈیو۔",
    cardWhatsappTitle: "آفیشل واٹس ایپ / کمیونٹی گروپ",
    cardWhatsappDesc:
      "نئی اپڈیٹس، تعلیمی رہنمائی اور براہِ راست رابطے کے لیے سلمان ارشد جٹ کا آفیشل گروپ جوائن کریں۔",
    cardMoreTitle: "میری دیگر جٹ اے آئی ایپس",
    cardMoreDesc:
      "سلمان ارشد جٹ کی بنائی ہوئی مزید مفت اے آئی ایپس اور تعلیمی ٹولز دریافت کریں۔",
    moreAppsSectionTitle: "سلمان ارشد جٹ کی مزید ایپس اور آفیشل گروپ",
    moreAppsSectionSubtitle:
      "ہمارے تخلیقی اے آئی اسٹوڈیو، آفیشل کمیونٹی گروپ اور مفت تعلیمی ٹولز تک صرف ایک کلک میں رسائی حاصل کریں۔",
    moreAppsMenuBtn: "مزید ایپس",
    cinegenTag: "اے آئی ویڈیو اور امیج اسٹوڈیو · vercel.app",
    whatsappTag: "آفیشل کمیونٹی اور اپڈیٹس",
    otherAppsTag: "مفت جٹ اے آئی پلیٹ فارمز",
    openStudioBtn: "CineGen AI کھولیں",
    joinGroupBtn: "گروپ جوائن کریں",
    exploreAppsBtn: "Jatt AI Apps دیکھیں",
    manageLinksBtn: "لنکس تبدیل کریں",
  },
  pa: {
    pillLabel: "میریاں ایپس تے ویب سائٹ ویکھو • سلمان ارشد جٹ",
    pillBadge: "تخلیق کار پروفائل",
    tagline:
      "سلمان جٹ دی پیشکش • ہر اک لئی مفت تعلیم تے اے آئی ٹولز",
    welcomeBio:
      "جی آیاں نوں! میں 100% مفت اے آئی تعلیمی پلیٹ فارمز تے سمارٹ ایپس بناندا ہاں تاں جے طالب علم اپنی زبان وچ سوکھے طریقے نال سکھ سکن۔ ہیٹھاں میریاں لائیو ویب سائٹس تے ایپس ویکھو:",
    appsHeading: "میریاں ویب سائٹس تے ایپس",
    visitLink: "لنک کھولو",
    edit: "ترمیم",
    saveLink: "محفوظ کرو",
    cancel: "رد کرو",
    addLink: "لنک شامل کرو",
    reset: "ری سیٹ",
    urlPlaceholderHint: "اپنا لنک لان لئی ترمیم تے ٹیپ کرو",
    helpHeading: "مدد تے مشورہ",
    helpMessage:
      "کسے وی تبدیلی، نویں مضمون یا کسے مسئلے لئی مدد تے مشوریاں واسطے کسے وی ویلے ساڈے نال رابطہ کرو۔",
    chatOnWhatsapp: "واٹس ایپ تے گل کرو",
    closeLabel: "پروفائل بند کرو",
    cardPortalTitle: "Free Educational Complex AI — مرکزی ویب پورٹل",
    cardMoreTitle: "ہور مفت ایپس تے ٹولز",
  },
  skr: {
    pillLabel: "میݙیاں ایپس تے ویب سائٹ ݙیکھو • سلمان ارشد جٹ",
    pillBadge: "بانی پروفائل",
    tagline: "سلمان جٹ دی پیشکش • ہر کہیں کیتے مفت تعلیم تے اے آئی ٹولز",
    welcomeBio:
      "جی آیاں کوں! میں 100% مفت اے آئی تعلیمی پلیٹ فارمز تے سمارٹ ایپس بݨینداں تاں جو طالب علم اپݨی زبان وچ آسانی نال سکھ سڳن۔ تلے میݙیاں لائیو ویب سائٹس تے ایپس ݙیکھو:",
    appsHeading: "میݙیاں ویب سائٹس تے ایپس",
    visitLink: "لنک کھولو",
    edit: "ترمیم",
    saveLink: "محفوظ کرو",
    cancel: "منسوخ",
    addLink: "لنک شامل کرو",
    reset: "ری سیٹ",
    helpHeading: "مدد تے مشورہ",
    helpMessage:
      "کہیں وی تبدیلی، نویں مضمون یا کہیں مسئلے کیتے مدد تے تجاویز واسطے کہیں وی ویلے رابطہ کرو۔",
    chatOnWhatsapp: "واٹس ایپ تے رابطہ کرو",
    closeLabel: "پروفائل بند کرو",
  },
  hno: {
    pillLabel: "میری ایپس تے ویب سائٹ ویکھو • سلمان ارشد جٹ",
    pillBadge: "بانی پروفائل",
    tagline: "سلمان جٹ دی پیشکش • ہر کسی لئی مفت تعلیم تے اے آئی ٹولز",
    welcomeBio:
      "خوش آمدید! میں 100% مفت اے آئی تعلیمی پلیٹ فارمز تے سمارٹ ایپس بناندا آں تاں جے طلبہ اپنی زبان اچ آسانی نال سکھ سکن۔ تھلے میری لائیو ویب سائٹس تے ایپس ویکھو:",
    appsHeading: "میری ویب سائٹس تے ایپس",
    visitLink: "لنک کھولو",
    edit: "ترمیم",
    saveLink: "محفوظ کرو",
    cancel: "منسوخ",
    addLink: "لنک شامل کرو",
    reset: "ری سیٹ",
    helpHeading: "مدد تے مشورہ",
    helpMessage:
      "کسے وی تبدیلی، نویں مضمون یا کسے مسئلے لئی مدد تے مشوریاں واسطے کسے وی ویلے رابطہ کرو۔",
    chatOnWhatsapp: "واٹس ایپ تے گل کرو",
  },
  ks: {
    pillLabel: "میانہِ ایپس تہٕ ویب سائٹ وُچھِو • سلمان ارشد جٹ",
    pillBadge: "تخلیق کار پروفائل",
    tagline: "سلمان جٹ سٕندِ طرفہٕ • سارِوے خٲطرٕ مفت تٲلیم تہٕ اے آئی ٹولز",
    welcomeBio:
      "خوش آمدید! بہٕ چھُس 100% مفت اے آئی تٲلیمی پلیٹ فارم تہٕ سمارٹ ایپس بناوان تاکہِ طالب علم پننہِ زبانہِ منز آسانی سان ہؠچھِتھ ہٮ۪کن۔ بۄنہٕ کَنہِ وُچھِو میانہِ ویب سائٹس تہٕ ایپس:",
    appsHeading: "میانہِ ویب سائٹس تہٕ ایپس",
    visitLink: "لنک کھولو",
    edit: "ترمیم",
    saveLink: "محفوظ کٔرِو",
    cancel: "منسوخ",
    addLink: "لنک شٲمل کٔرِو",
    reset: "ری سیٹ",
    helpHeading: "مدد تہٕ مشورٕ",
    helpMessage:
      "کُنہِ تہِ تبدیلی، نٔوِس مضمون یا کُنہِ مسئلہٕ خٲطرٕ مدد تہٕ مشورن باپتھ کُنہِ تہِ وقتہٕ رابطہٕ کٔرِو۔",
    chatOnWhatsapp: "واٹس ایپس پیٹھ رابطہٕ کٔرِو",
  },
  sd: {
    pillLabel: "منھنجون ايپس ۽ ويب سائيٽ ڏسو • سلمان ارشد جٽ",
    pillBadge: "تخليقڪار پروفائل",
    tagline:
      "سلمان جٽ پاران تيار ڪيل • سڀني لاءِ مفت تعليم ۽ اي آءِ اوزار",
    welcomeBio:
      "ڀليڪار! مان 100٪ مفت اي آءِ تعليمي پليٽ فارم ۽ سمارٽ ايپس ٺاھيان ٿو ته جيئن شاگرد پنهنجي ٻوليءَ ۾ آسانيءَ سان سکي سگهن. هيٺ منهنجون لائيو ويب سائيٽون ۽ ايپس ڏسو:",
    appsHeading: "منهنجون ويب سائيٽون ۽ ايپس",
    visitLink: "لنڪ کوليو",
    edit: "ترميم",
    saveLink: "محفوظ ڪريو",
    cancel: "رد ڪريو",
    addLink: "لنڪ شامل ڪريو",
    reset: "ري سيٽ",
    helpHeading: "مدد ۽ تجويزون",
    helpMessage:
      "ڪنهن به تبديلي، نون مضمونن يا ڪنهن مسئلي جي صورت ۾ مدد ۽ مشورن لاءِ ڪنهن به وقت اسان سان رابطو ڪريو.",
    chatOnWhatsapp: "واٽس ايپ تي رابطو ڪريو",
  },
  ps: {
    pillLabel: "زما ایپس او ویبپاڼه وګورئ • سلمان ارشد جټ",
    pillBadge: "جوړونکی پروفایل",
    tagline:
      "د سلمان جټ له خوا • د هر چا لپاره وړیا زده کړه او AI وسایل",
    welcomeBio:
      "ښه راغلاست! زه 100٪ وړیا AI تعلیمي پلیټ فارمونه او سمارټ ایپس جوړوم ترڅو زده کوونکي په خپله ژبه کې په اسانۍ زده کړه وکړي. لاندې زما ژوندۍ ویبپاڼې او ایپس وګورئ:",
    appsHeading: "زما ویبپاڼې او ایپس",
    visitLink: "لینک خلاص کړئ",
    edit: "سمون",
    saveLink: "لینک خوندي کړئ",
    cancel: "لغوه",
    addLink: "لینک اضافه کړئ",
    reset: "بیا تنظیم",
    helpHeading: "مرسته او وړاندیزونه",
    helpMessage:
      "ایا کوم بدلون، نوي مضامین غواړئ یا له کومې ستونزې سره مخ یاست؟ د مرستې او وړاندیزونو لپاره هر وخت موږ سره اړیکه ونیسئ.",
    chatOnWhatsapp: "په واټس اپ خبرې وکړئ",
  },
  bal: {
    pillLabel: "منی ایپس و ویب سائٹ ءَ بچار اِت • سلمان ارشد جٹ",
    pillBadge: "جوڑکنوک پروفائل",
    tagline: "سلمان جٹ ءِ پیشکش • پہ ہر کس ءَ مفت وانگ و زانگ ءُ AI ٹولز",
    welcomeBio:
      "وش آتک اِت! من 100٪ مفت AI تعلیمی پلیٹ فارم ءُ سمارٹ ایپس جوڑ کناں دانکہ نودربر وتی زبان ءَ آسانی ءَ وانگ و زانگ بکن انت۔ جھل ءَ منی ویب سائٹس ءُ ایپس بچار اِت:",
    appsHeading: "منی ویب سائٹس ءُ ایپس",
    visitLink: "لینک پچ کن اِت",
    edit: "بدل کن",
    saveLink: "محفوظ کن",
    cancel: "بند کن",
    addLink: "لینک ہور کن",
    reset: "ری سیٹ",
    helpHeading: "مدد ءُ صلاح",
    helpMessage:
      "ہر وڑیں بدلی، نوکیں مضمون یا مشکلے ءِ واستہ مدد ءُ مشورہ ءِ ہاتر ءَ ہر وھد مئے گوں رابطہ بکن اِت۔",
    chatOnWhatsapp: "واٹس ایپ ءَ گپ کن اِت",
  },
  hi: {
    pillLabel: "मेरे ऐप्स और वेबसाइट देखें • सलमान अरशद जट्ट",
    pillBadge: "क्रिएटर प्रोफ़ाइल",
    tagline:
      "सलमान जट्ट द्वारा निर्मित • सभी के लिए मुफ़्त शिक्षा और एआई टूल्स",
    welcomeBio:
      "स्वागत है! मैं 100% मुफ़्त एआई-संचालित शैक्षिक प्लेटफ़ॉर्म और स्मार्ट ऐप्स बनाता हूँ ताकि छात्र अपनी भाषा में आसानी से सीख सकें। नीचे मेरी लाइव वेबसाइट्स और ऐप्स देखें:",
    appsHeading: "मेरी वेबसाइट्स और ऐप्स",
    visitLink: "लिंक खोलें",
    edit: "संपादित करें",
    saveLink: "लिंक सहेजें",
    cancel: "रद्द करें",
    addLink: "लिंक जोड़ें",
    reset: "रीसेट",
    urlPlaceholderHint: "अपनी लाइव वेबसाइट या ऐप का लिंक जोड़ने के लिए संपादित करें पर टैप करें",
    helpHeading: "सहायता और सुझाव (Help & Feedback)",
    helpMessage:
      "क्या आपको किसी बदलाव, नए विषय की ज़रूरत है या कोई समस्या आ रही है? सहायता और सुझावों के लिए कभी भी हमसे संपर्क करें।",
    chatOnWhatsapp: "WhatsApp पर चैट करें",
    closeLabel: "क्रिएटर प्रोफ़ाइल बंद करें",
    cardPortalTitle: "Free Educational Complex AI — मुख्य वेब पोर्टल",
    cardPortalDesc:
      "कक्षा 1 से पीएचडी कोर्स, बोर्ड पाठ्यक्रम, एआई वॉयस टीचर, विज़ुअल ब्लैकबोर्ड और ऑफ़लाइन नोट्स।",
    cardCinegenTitle: "Jatt CineGen AI — क्रिएटिव एआई स्टूडियो",
    cardMoreTitle: "अन्य मुफ़्त ऐप्स और टूल्स",
  },
  sa: {
    pillLabel: "मम ऐप्स च जालस्थलम् पश्यतु • सलमान अरशद जट्ट",
    pillBadge: "निर्मातृ-परिचयः",
    tagline: "सलमान जट्टेन निर्मितम् • सर्वेभ्यः निःशुल्क-शिक्षा च AI साधनानि",
    welcomeBio:
      "स्वागतम्! अहं १००% निःशुल्क AI-आधारित शिक्षा-मञ्चान् च चतुर-ऐप्स च निर्मयामि येन छात्राः स्वभाषायां सरलतया पठितुं शक्नुयुः। अधः मम जालस्थलानि पश्यतु:",
    appsHeading: "मम जालस्थलानि ऐप्स च",
    visitLink: "लिङ्क् उद्घाटयतु",
    helpHeading: "सहायता च परामर्शः",
    helpMessage:
      "किमपि परिवर्तनं, नूतन-विषयः, अथवा समस्या अस्ति वा? सहायतायै परामर्शाय च कदापि सम्पर्कं करोतु।",
    chatOnWhatsapp: "WhatsApp मध्ये संभाषयतु",
  },
  bn: {
    pillLabel: "আমার অ্যাপ ও ওয়েবসাইট দেখুন • সালমান আরশাদ জট",
    pillBadge: "নির্মাতার প্রোফাইল",
    tagline:
      "সালমান জটের তৈরি • সবার জন্য বিনামূল্যে শিক্ষা ও এআই টুলস",
    welcomeBio:
      "স্বাগতম! আমি ১০০% ফ্রি এআই-চালিত শিক্ষামূলক প্ল্যাটফর্ম এবং স্মার্ট অ্যাপ তৈরি করি যাতে শিক্ষার্থীরা সহজেই নিজের ভাষায় শিখতে পারে। নিচে আমার লাইভ ওয়েবসাইট এবং অ্যাপগুলো দেখুন:",
    appsHeading: "আমার ওয়েবসাইট ও অ্যাপস",
    visitLink: "লিংক খুলুন",
    edit: "সম্পাদনা",
    saveLink: "সংরক্ষণ করুন",
    cancel: "বাতিল",
    addLink: "লিংক যোগ করুন",
    reset: "রিসেট",
    helpHeading: "সহায়তা ও মতামত",
    helpMessage:
      "কোনো পরিবর্তন, নতুন বিষয় প্রয়োজন বা কোনো সমস্যার সম্মুখীন হচ্ছেন? সহায়তা ও পরামর্শের জন্য যেকোনো সময় যোগাযোগ করুন।",
    chatOnWhatsapp: "WhatsApp-এ চ্যাট করুন",
  },
  ta: {
    pillLabel: "என் செயலிகள் & இணையதளம் • சல்மான் அர்ஷத் ஜட்",
    pillBadge: "உருவாக்குநர் சுயவிவரம்",
    tagline:
      "சல்மான் ஜட் உருவாக்கியது • அனைவருக்கும் இலவச கல்வி & AI கருவிகள்",
    welcomeBio:
      "வரவேற்கிறோம்! மாணவர்கள் தங்கள் சொந்த மொழியில் எளிதாகக் கற்க 100% இலவச AI கல்வித் தளங்கள் மற்றும் செயலிகளை உருவாக்குகிறேன். கீழே எனது இணையதளங்கள் மற்றும் செயலிகளைப் பாருங்கள்:",
    appsHeading: "என் இணையதளங்கள் & செயலிகள்",
    visitLink: "இணைப்பைத் திற",
    edit: "திருத்து",
    saveLink: "சேமி",
    cancel: "ரத்து",
    helpHeading: "உதவி & கருத்துகள்",
    helpMessage:
      "மாற்றங்கள், புதிய பாடங்கள் தேவையா அல்லது ஏதேனும் சிக்கல் உள்ளதா? உதவி மற்றும் பரிந்துரைகளுக்கு எப்போது வேண்டுமானாலும் தொடர்பு கொள்ளுங்கள்.",
    chatOnWhatsapp: "WhatsApp-இல் உரையாடுங்கள்",
  },
  te: {
    pillLabel: "నా యాప్స్ & వెబ్‌సైట్ చూడండి • సల్మాన్ అర్షద్ జట్",
    pillBadge: "నిర్మాత ప్రొఫైల్",
    tagline:
      "సల్మాన్ జట్ రూపొందించారు • అందరికీ ఉచిత విద్య & AI సాధనాలు",
    welcomeBio:
      "స్వాగతం! విద్యార్థులు తమ స్వంత భాషలో సులభంగా నేర్చుకోవడానికి నేను 100% ఉచిత AI విద్యా వేదికలు మరియు స్మార్ట్ యాప్‌లను రూపొందిస్తున్నాను. క్రింద నా వెబ్‌సైట్‌లు మరియు యాప్‌లను చూడండి:",
    appsHeading: "నా వెబ్‌సైట్‌లు & యాప్‌లు",
    visitLink: "లింక్ తెరవండి",
    helpHeading: "సహాయం & సూచనలు",
    helpMessage:
      "ఏవైనా మార్పులు, కొత్త సబ్జెక్టులు కావాలా లేదా ఏదైనా సమస్య ఉందా? సహాయం మరియు సూచనల కోసం ఎప్పుడైనా సంప్రదించండి.",
    chatOnWhatsapp: "WhatsApp లో చాట్ చేయండి",
  },
  mr: {
    pillLabel: "माझे अ‍ॅप्स आणि वेबसाइट पहा • सलमान अर्शद जट्ट",
    pillBadge: "निर्माता प्रोफाइल",
    tagline:
      "सलमान जट्ट निर्मित • सर्वांसाठी मोफत शिक्षण आणि AI साधने",
    welcomeBio:
      "स्वागत आहे! विद्यार्थ्यांना स्वतःच्या भाषेत सहज शिकता यावे म्हणून मी १००% मोफत AI शैक्षणिक प्लॅटफॉर्म आणि स्मार्ट अ‍ॅप्स तयार करतो. खाली माझ्या वेबसाइट्स आणि अ‍ॅप्स पहा:",
    appsHeading: "माझ्या वेबसाइट्स आणि अ‍ॅप्स",
    visitLink: "लिंक उघडा",
    edit: "संपादित करा",
    saveLink: "जतन करा",
    cancel: "रद्द करा",
    helpHeading: "मदत आणि अभिप्राय",
    helpMessage:
      "कोणतेही बदल, नवीन विषय हवे आहेत का किंवा काही अडचण येत आहे का? मदत आणि सूचनांसाठी कधीही संपर्क साधा.",
    chatOnWhatsapp: "WhatsApp वर चॅट करा",
  },
  gu: {
    pillLabel: "મારી એપ્સ અને વેબસાઇટ જુઓ • સલમાન અરશદ જટ્ટ",
    pillBadge: "સર્જક પ્રોફાઇલ",
    tagline:
      "સલમાન જટ્ટ દ્વારા નિર્મિત • દરેક માટે મફત શિક્ષણ અને AI સાધનો",
    welcomeBio:
      "સ્વાગત છે! વિદ્યાર્થીઓ પોતાની ભાષામાં સરળતાથી શીખી શકે તે માટે હું 100% મફત AI શૈક્ષણિક પ્લેટફોર્મ અને સ્માર્ટ એપ્સ બનાવું છું. નીચે મારી વેબસાઇટ્સ અને એપ્સ જુઓ:",
    appsHeading: "મારી વેબસાઇટ્સ અને એપ્સ",
    visitLink: "લિંક ખોલો",
    helpHeading: "મદદ અને સૂચનો",
    helpMessage:
      "કોઈ ફેરફાર, નવા વિષયો જોઈએ છે કે કોઈ સમસ્યા છે? મદદ અને સૂચનો માટે ગમે ત્યારે અમારો સંપર્ક કરો.",
    chatOnWhatsapp: "WhatsApp પર ચેટ કરો",
  },
  kn: {
    pillLabel: "ನನ್ನ ಆ್ಯಪ್ಸ್ ಮತ್ತು ವೆಬ್‌ಸೈಟ್ ನೋಡಿ • ಸಲ್ಮಾನ್ ಅರ್ಷದ್ ಜಟ್",
    pillBadge: "ನಿರ್ಮಾಪಕರ ಪ್ರೊಫೈಲ್",
    tagline:
      "ಸಲ್ಮಾನ್ ಜಟ್ ನಿರ್ಮಿತ • ಎಲ್ಲರಿಗೂ ಉಚಿತ ಶಿಕ್ಷಣ ಮತ್ತು AI ಸಾಧನಗಳು",
    welcomeBio:
      "ಸ್ವಾಗತ! ವಿದ್ಯಾರ್ಥಿಗಳು ತಮ್ಮದೇ ಭಾಷೆಯಲ್ಲಿ ಸುಲಭವಾಗಿ ಕಲಿಯಲು ನಾನು 100% ಉಚಿತ AI ಶೈಕ್ಷಣಿಕ ವೇದಿಕೆಗಳು ಮತ್ತು ಸ್ಮಾರ್ಟ್ ಆ್ಯಪ್‌ಗಳನ್ನು ನಿರ್ಮಿಸುತ್ತೇನೆ. ಕೆಳಗೆ ನನ್ನ ವೆಬ್‌ಸೈಟ್‌ಗಳು ಮತ್ತು ಆ್ಯಪ್‌ಗಳನ್ನು ನೋಡಿ:",
    appsHeading: "ನನ್ನ ವೆಬ್‌ಸೈಟ್‌ಗಳು ಮತ್ತು ಆ್ಯಪ್‌ಗಳು",
    visitLink: "ಲಿಂಕ್ ತೆರೆಯಿರಿ",
    helpHeading: "ಸಹಾಯ ಮತ್ತು ಸಲಹೆಗಳು",
    helpMessage:
      "ಯಾವುದೇ ಬದಲಾವಣೆಗಳು, ಹೊಸ ವಿಷಯಗಳು ಬೇಕೇ ಅಥವಾ ಯಾವುದೇ ಸಮಸ್ಯೆ ಇದೆಯೇ? ಸಹಾಯ ಮತ್ತು ಸಲಹೆಗಳಿಗಾಗಿ ಯಾವಾಗ ಬೇಕಾದರೂ ಸಂಪರ್ಕಿಸಿ.",
    chatOnWhatsapp: "WhatsApp ನಲ್ಲಿ ಚಾಟ್ ಮಾಡಿ",
  },
  ml: {
    pillLabel: "എന്റെ ആപ്പുകളും വെബ്സൈറ്റും • സൽമാൻ അർഷദ് ജട്ട്",
    pillBadge: "ക്രിയേറ്റർ പ്രൊഫൈൽ",
    tagline:
      "സൽമാൻ ജട്ട് നിർമ്മിച്ചത് • എല്ലാവർക്കും സൗജന്യ വിദ്യാഭ്യാസവും AI ടൂളുകളും",
    welcomeBio:
      "സ്വാഗതം! വിദ്യാർത്ഥികൾക്ക് സ്വന്തം ഭാഷയിൽ എളുപ്പത്തിൽ പഠിക്കാൻ 100% സൗജന്യ AI വിദ്യാഭ്യാസ പ്ലാറ്റ്‌ഫോമുകളും ആപ്പുകളും ഞാൻ നിർമ്മിക്കുന്നു. താഴെ എന്റെ വെബ്‌സൈറ്റുകളും ആപ്പുകളും കാണുക:",
    appsHeading: "എന്റെ വെബ്സൈറ്റുകളും ആപ്പുകളും",
    visitLink: "ലിങ്ക് തുറക്കുക",
    helpHeading: "സഹായവും നിർദ്ദേശങ്ങളും",
    helpMessage:
      "എന്തെങ്കിലും മാറ്റങ്ങളോ പുതിയ വിഷയങ്ങളോ വേണോ അതോ എന്തെങ്കിലും പ്രശ്നമുണ്ടോ? സഹായത്തിനും നിർദ്ദേശങ്ങൾക്കുമായി എപ്പോൾ വേണമെങ്കിലും ബന്ധപ്പെടുക.",
    chatOnWhatsapp: "WhatsApp-ൽ ചാറ്റ് ചെയ്യുക",
  },
  or: {
    pillLabel: "ମୋର ଆପ୍ସ ଏବଂ ୱେବସାଇଟ୍ ଦେଖନ୍ତୁ • ସଲମାନ ଅର୍ଶଦ ଜଟ୍",
    pillBadge: "ନିର୍ମାତା ପ୍ରୋଫାଇଲ୍",
    tagline:
      "ସଲମାନ ଜଟ୍ ଦ୍ୱାରା ନିର୍ମିତ • ସମସ୍ତଙ୍କ ପାଇଁ ମାଗଣା ଶିକ୍ଷା ଏବଂ AI ଟୁଲ୍ସ",
    welcomeBio:
      "ସ୍ୱାଗତ! ଛାତ୍ରଛାତ୍ରୀମାନେ ନିଜ ଭାଷାରେ ସହଜରେ ଶିଖିବା ପାଇଁ ମୁଁ 100% ମାଗଣା AI ଶିକ୍ଷା ପ୍ଲାଟଫର୍ମ ଏବଂ ସ୍ମାର୍ଟ ଆପ୍ ତିଆରି କରେ। ତଳେ ମୋର ୱେବସାଇଟ୍ ଏବଂ ଆପ୍ ଦେଖନ୍ତୁ:",
    appsHeading: "ମୋର ୱେବସାଇଟ୍ ଏବଂ ଆପ୍ସ",
    visitLink: "ଲିଙ୍କ୍ ଖୋଲନ୍ତୁ",
    helpHeading: "ସହାୟତା ଏବଂ ମତାମତ",
    helpMessage:
      "କୌଣସି ପରିବର୍ତ୍ତନ, ନୂଆ ବିଷୟ ଆବଶ୍ୟକ କିମ୍ବା କୌଣସି ଅସୁବିଧା ହେଉଛି କି? ସହାୟତା ଏବଂ ପରାମର୍ଶ ପାଇଁ ଯେକୌଣସି ସମୟରେ ଯୋଗାଯୋଗ କରନ୍ତୁ।",
    chatOnWhatsapp: "WhatsApp ରେ ଚାଟ୍ କରନ୍ତୁ",
  },
  as: {
    pillLabel: "মোৰ এপ্প্‌ছ আৰু ৱেবছাইট চাওক • ছলমান আৰ্ছাদ জট",
    pillBadge: "নিৰ্মাতাৰ প্ৰ'ফাইল",
    tagline: "ছলমান জটৰ দ্বাৰা নিৰ্মিত • সকলোৰে বাবে বিনামূলীয়া শিক্ষা আৰু AI সঁজুলি",
    welcomeBio:
      "স্বাগতম! ছাত্ৰ-ছাত্ৰীসকলে নিজৰ ভাষাত সহজে শিকিবলৈ মই ১০০% বিনামূলীয়া AI শিক্ষা প্লেটফৰ্ম আৰু স্মাৰ্ট এপ্প্‌ছ তৈয়াৰ কৰোঁ। তলত মোৰ ৱেবছাইট আৰু এপ্প্‌ছ চাওক:",
    appsHeading: "মোৰ ৱেবছাইট আৰু এপ্প্‌ছ",
    visitLink: "লিংক খোলক",
    helpHeading: "সহায় আৰু পৰামৰ্শ",
    helpMessage:
      "কোনো পৰিৱৰ্তন, নতুন বিষয় লাগে নেকি বা কোনো সমস্যা হৈছে নেকি? সহায় আৰু পৰামৰ্শৰ বাবে যিকোনো সময়তে যোগাযোগ কৰক।",
    chatOnWhatsapp: "WhatsApp-ত কথা পাতক",
  },
  ne: {
    pillLabel: "मेरा एप्स र वेबसाइट हेर्नुहोस् • सलमान अर्शद जट्ट",
    pillBadge: "निर्माता प्रोफाइल",
    tagline:
      "सलमान जट्टद्वारा निर्मित • सबैका लागि निःशुल्क शिक्षा र AI उपकरणहरू",
    welcomeBio:
      "स्वागत छ! विद्यार्थीहरूले आफ्नै भाषामा सजिलै सिक्न सकून् भनेर म १००% निःशुल्क AI शैक्षिक प्लेटफर्म र स्मार्ट एप्स बनाउँछु। तल मेरा वेबसाइट र एप्स हेर्नुहोस्:",
    appsHeading: "मेरा वेबसाइट र एप्स",
    visitLink: "लिङ्क खोल्नुहोस्",
    edit: "सम्पादन",
    saveLink: "सुरक्षित गर्नुहोस्",
    cancel: "रद्द",
    helpHeading: "सहायता र सुझाव",
    helpMessage:
      "कुनै परिवर्तन, नयाँ विषय चाहिन्छ वा कुनै समस्या छ? सहायता र सुझावका लागि जुनसुकै बेला सम्पर्क गर्नुहोस्।",
    chatOnWhatsapp: "WhatsApp मा कुरा गर्नुहोस्",
  },
  si: {
    pillLabel: "මගේ යෙදුම් සහ වෙබ් අඩවිය • සල්මාන් අර්ෂද් ජට්",
    pillBadge: "නිර්මාතෘ පැතිකඩ",
    tagline:
      "සල්මාන් ජට් විසින් නිර්මාණය කරන ලදී • සැමට නොමිලේ අධ්‍යාපනය සහ AI මෙවලම්",
    welcomeBio:
      "සාදරයෙන් පිළිගනිමු! සිසුන්ට තමන්ගේම භාෂාවෙන් පහසුවෙන් ඉගෙන ගැනීමට මම 100% නොමිලේ AI අධ්‍යාපනික වේදිකා සහ යෙදුම් නිර්මාණය කරමි. පහතින් මගේ වෙබ් අඩවි සහ යෙදුම් බලන්න:",
    appsHeading: "මගේ වෙබ් අඩවි සහ යෙදුම්",
    visitLink: "සබැඳිය විවෘත කරන්න",
    helpHeading: "උදව් සහ අදහස්",
    helpMessage:
      "වෙනස්කම්, නව විෂයයන් අවශ්‍යද නැතිනම් ගැටලුවක් තිබේද? උදව් සහ යෝජනා සඳහා ඕනෑම වේලාවක අප හා සම්බන්ධ වන්න.",
    chatOnWhatsapp: "WhatsApp හරහා කතා කරන්න",
  },
  ar: {
    pillLabel: "جرّب تطبيقاتي وموقعي • سلمان أرشد جات",
    pillBadge: "ملف المنشئ",
    tagline:
      "من إنشاء سلمان جات • تعليم مجاني وأدوات ذكاء اصطناعي للجميع",
    welcomeBio:
      "أهلاً بكم! أقوم ببناء منصات تعليمية مجانية 100٪ مدعومة بالذكاء الاصطناعي وتطبيقات ذكية لمساعدة الطلاب على التعلم بسهولة بلغتهم. استكشف مواقعي وتطبيقاتي أدناه:",
    appsHeading: "مواقعي وتطبيقاتي",
    visitLink: "فتح الرابط",
    edit: "تعديل",
    saveLink: "حفظ الرابط",
    cancel: "إلغاء",
    addLink: "إضافة رابط",
    reset: "إعادة ضبط",
    helpHeading: "المساعدة والملاحظات",
    helpMessage:
      "هل تحتاج إلى أي تعديلات أو مواد جديدة أو تواجه أي مشكلة؟ تواصل معنا في أي وقت للمساعدة والاقتراحات.",
    chatOnWhatsapp: "تواصل عبر واتساب",
    closeLabel: "إغلاق ملف المنشئ",
  },
  fa: {
    pillLabel: "اپلیکیشن‌ها و وب‌سایت من • سلمان ارشد جت",
    pillBadge: "پروفایل سازنده",
    tagline:
      "ساخته شده توسط سلمان جت • آموزش رایگان و ابزارهای هوش مصنوعی برای همه",
    welcomeBio:
      "خوش آمدید! من پلتفرم‌های آموزشی ۱۰۰٪ رایگان مبتنی بر هوش مصنوعی و اپلیکیشن‌های هوشمند می‌سازم تا دانش‌آموزان به زبان خودشان راحت‌تر یاد بگیرند. وب‌سایت‌ها و اپلیکیشن‌های من را در زیر ببینید:",
    appsHeading: "وب‌سایت‌ها و اپلیکیشن‌های من",
    visitLink: "باز کردن لینک",
    edit: "ویرایش",
    saveLink: "ذخیره لینک",
    cancel: "لغو",
    helpHeading: "پشتیبانی و پیشنهادات",
    helpMessage:
      "نیاز به تغییر، درس جدید دارید یا با مشکلی روبرو هستید؟ برای کمک و پیشنهادات در هر زمان با ما تماس بگیرید.",
    chatOnWhatsapp: "گفتگو در واتساپ",
  },
  tr: {
    pillLabel: "Uygulamalarımı ve Sitemi Dene • Salman Arshad Jatt",
    pillBadge: "Geliştirici Profili",
    tagline:
      "Salman Jatt tarafından oluşturuldu • Herkes için Ücretsiz Eğitim ve Yapay Zeka Araçları",
    welcomeBio:
      "Hoş geldiniz! Öğrencilerin kendi dillerinde kolayca öğrenmesi için %100 ücretsiz yapay zeka destekli eğitim platformları ve akıllı uygulamalar geliştiriyorum. Canlı web sitelerimi ve uygulamalarımı aşağıdan keşfedin:",
    appsHeading: "Web Sitelerim ve Uygulamalarım",
    visitLink: "Bağlantıyı Aç",
    edit: "Düzenle",
    saveLink: "Kaydet",
    cancel: "İptal",
    addLink: "Bağlantı Ekle",
    reset: "Sıfırla",
    helpHeading: "Yardım ve Geri Bildirim",
    helpMessage:
      "Değişikliklere, yeni derslere mi ihtiyacınız var veya bir sorun mu yaşıyorsunuz? Yardım ve öneriler için dilediğiniz zaman bize ulaşın.",
    chatOnWhatsapp: "WhatsApp üzerinden Sohbet Et",
  },
  es: {
    pillLabel: "Prueba Mis Apps y Web • Salman Arshad Jatt",
    pillBadge: "Perfil del Creador",
    tagline:
      "Creado por Salman Jatt • Educación Gratuita y Herramientas de IA para Todos",
    welcomeBio:
      "¡Bienvenido! Creo plataformas educativas con IA 100% gratuitas y aplicaciones inteligentes para ayudar a los estudiantes a aprender fácilmente en su propio idioma. Explora mis sitios web y aplicaciones:",
    appsHeading: "Mis Sitios Web y Apps",
    visitLink: "Visitar Enlace",
    edit: "Editar",
    saveLink: "Guardar Enlace",
    cancel: "Cancelar",
    addLink: "Añadir Enlace",
    reset: "Restablecer",
    helpHeading: "Ayuda y Sugerencias",
    helpMessage:
      "¿Necesitas algún cambio, nuevas materias o tienes algún problema? Contáctanos en cualquier momento para recibir ayuda y enviar sugerencias.",
    chatOnWhatsapp: "Chatear por WhatsApp",
  },
  fr: {
    pillLabel: "Essayer Mes Apps & Site • Salman Arshad Jatt",
    pillBadge: "Profil Créateur",
    tagline:
      "Créé par Salman Jatt • Éducation Gratuite et Outils IA pour Tous",
    welcomeBio:
      "Bienvenue ! Je crée des plateformes éducatives propulsées par l'IA 100 % gratuites et des applications intelligentes pour aider les élèves à apprendre facilement dans leur propre langue. Découvrez mes sites et applications :",
    appsHeading: "Mes Sites Web & Applications",
    visitLink: "Ouvrir le lien",
    edit: "Modifier",
    saveLink: "Enregistrer",
    cancel: "Annuler",
    addLink: "Ajouter",
    reset: "Réinitialiser",
    helpHeading: "Aide & Suggestions",
    helpMessage:
      "Besoin de modifications, de nouvelles matières ou vous rencontrez un problème ? Contactez-nous à tout moment pour obtenir de l'aide ou proposer des idées.",
    chatOnWhatsapp: "Discuter sur WhatsApp",
  },
  de: {
    pillLabel: "Meine Apps & Website • Salman Arshad Jatt",
    pillBadge: "Entwickler-Profil",
    tagline:
      "Erstellt von Salman Jatt • Kostenlose Bildung & KI-Tools für alle",
    welcomeBio:
      "Willkommen! Ich entwickle 100 % kostenlose KI-gestützte Bildungsplattformen und smarte Apps, damit Lernende einfach in ihrer eigenen Sprache lernen können. Entdecken Sie meine Websites und Apps:",
    appsHeading: "Meine Websites & Apps",
    visitLink: "Link öffnen",
    edit: "Bearbeiten",
    saveLink: "Speichern",
    cancel: "Abbrechen",
    addLink: "Link hinzufügen",
    reset: "Zurücksetzen",
    helpHeading: "Hilfe & Feedback",
    helpMessage:
      "Benötigen Sie Änderungen, neue Fächer oder haben Sie ein Problem? Kontaktieren Sie uns jederzeit für Hilfe und Vorschläge.",
    chatOnWhatsapp: "Auf WhatsApp chatten",
  },
  zh: {
    pillLabel: "体验我的应用与网站 • Salman Arshad Jatt",
    pillBadge: "开发者资料",
    tagline: "由 Salman Jatt 创建 • 面向所有人的免费教育与 AI 工具",
    welcomeBio:
      "欢迎！我致力于打造 100% 免费的 AI 教育平台和智能应用，帮助学生用自己的语言轻松学习。请在下方探索我的网站和应用：",
    appsHeading: "我的网站与应用",
    visitLink: "访问链接",
    edit: "编辑",
    saveLink: "保存链接",
    cancel: "取消",
    addLink: "添加链接",
    reset: "重置",
    helpHeading: "帮助与反馈",
    helpMessage:
      "需要任何修改、添加新科目或遇到问题吗？欢迎随时联系我们获取帮助或提出建议。",
    chatOnWhatsapp: "在 WhatsApp 上联系",
  },
  pt: {
    pillLabel: "Testar Meus Apps e Site • Salman Arshad Jatt",
    pillBadge: "Perfil do Criador",
    tagline:
      "Criado por Salman Jatt • Educação Gratuita e Ferramentas de IA para Todos",
    welcomeBio:
      "Bem-vindo! Eu crio plataformas educacionais com IA 100% gratuitas e aplicativos inteligentes para ajudar estudantes a aprenderem facilmente em seu próprio idioma. Explore meus sites e aplicativos abaixo:",
    appsHeading: "Meus Sites e Aplicativos",
    visitLink: "Visitar Link",
    edit: "Editar",
    saveLink: "Salvar",
    cancel: "Cancelar",
    helpHeading: "Ajuda e Sugestões",
    helpMessage:
      "Precisa de alterações, novas matérias ou está enfrentando algum problema? Entre em contato conosco a qualquer momento para ajuda e sugestões.",
    chatOnWhatsapp: "Conversar no WhatsApp",
  },
  ru: {
    pillLabel: "Мои приложения и сайт • Salman Arshad Jatt",
    pillBadge: "Профиль автора",
    tagline:
      "Создано Salman Jatt • Бесплатное образование и ИИ-инструменты для всех",
    welcomeBio:
      "Добро пожаловать! Я создаю на 100% бесплатные образовательные ИИ-платформы и умные приложения, чтобы студенты могли легко учиться на родном языке. Посмотрите мои сайты и приложения ниже:",
    appsHeading: "Мои сайты и приложения",
    visitLink: "Открыть ссылку",
    edit: "Изменить",
    saveLink: "Сохранить",
    cancel: "Отмена",
    helpHeading: "Помощь и отзывы",
    helpMessage:
      "Нужны изменения, новые предметы или возникла проблема? Свяжитесь с нами в любое время для помощи и предложений.",
    chatOnWhatsapp: "Написать в WhatsApp",
  },
  ja: {
    pillLabel: "アプリとサイトを見る • Salman Arshad Jatt",
    pillBadge: "作成者プロフィール",
    tagline:
      "Salman Jatt 作成 • すべての人のための無料教育＆AIツール",
    welcomeBio:
      "ようこそ！学生が自分の言語で簡単に学べるよう、100%無料のAI教育プラットフォームとスマートアプリを開発しています。以下のウェブサイトとアプリをご覧ください：",
    appsHeading: "ウェブサイト＆アプリ",
    visitLink: "リンクを開く",
    edit: "編集",
    saveLink: "保存",
    cancel: "キャンセル",
    helpHeading: "ヘルプ・ご意見",
    helpMessage:
      "変更のご希望、新しい科目の追加、またはお困りのことがありますか？サポートやご提案はお気軽にお問い合わせください。",
    chatOnWhatsapp: "WhatsAppでチャット",
  },
  ko: {
    pillLabel: "내 앱과 웹사이트 보기 • Salman Arshad Jatt",
    pillBadge: "제작자 프로필",
    tagline:
      "Salman Jatt 제작 • 모두를 위한 무료 교육 및 AI 도구",
    welcomeBio:
      "환영합니다! 학생들이 자신의 언어로 쉽게 배울 수 있도록 100% 무료 AI 교육 플랫폼과 스마트 앱을 만듭니다. 아래에서 웹사이트와 앱을 살펴보세요:",
    appsHeading: "웹사이트 및 앱",
    visitLink: "링크 열기",
    edit: "편집",
    saveLink: "저장",
    cancel: "취소",
    helpHeading: "도움말 및 의견",
    helpMessage:
      "수정 사항이나 새로운 과목이 필요하거나 문제가 발생했나요? 도움과 건의를 위해 언제든지 문의해 주세요.",
    chatOnWhatsapp: "WhatsApp으로 문의하기",
  },
  id: {
    pillLabel: "Coba Aplikasi & Web Saya • Salman Arshad Jatt",
    pillBadge: "Profil Pembuat",
    tagline:
      "Dibuat oleh Salman Jatt • Pendidikan Gratis & Alat AI untuk Semua",
    welcomeBio:
      "Selamat datang! Saya membuat platform pendidikan berbasis AI yang 100% gratis dan aplikasi pintar agar siswa dapat belajar dengan mudah dalam bahasa mereka sendiri. Jelajahi situs web dan aplikasi saya di bawah ini:",
    appsHeading: "Situs Web & Aplikasi Saya",
    visitLink: "Kunjungi Tautan",
    edit: "Ubah",
    saveLink: "Simpan",
    cancel: "Batal",
    helpHeading: "Bantuan & Masukan",
    helpMessage:
      "Perlu perubahan, mata pelajaran baru, atau mengalami kendala? Hubungi kami kapan saja untuk bantuan dan saran.",
    chatOnWhatsapp: "Chat di WhatsApp",
  },
  ms: {
    pillLabel: "Cuba Aplikasi & Laman Web Saya • Salman Arshad Jatt",
    pillBadge: "Profil Pencipta",
    tagline:
      "Dicipta oleh Salman Jatt • Pendidikan Percuma & Alat AI untuk Semua",
    welcomeBio:
      "Selamat datang! Saya membina platform pendidikan AI 100% percuma dan aplikasi pintar untuk membantu pelajar belajar dengan mudah dalam bahasa mereka sendiri. Terokai laman web dan aplikasi saya di bawah:",
    appsHeading: "Laman Web & Aplikasi Saya",
    visitLink: "Lawati Pautan",
    edit: "Sunting",
    saveLink: "Simpan",
    cancel: "Batal",
    helpHeading: "Bantuan & Maklum Balas",
    helpMessage:
      "Perlukan sebarang perubahan, subjek baharu, atau menghadapi sebarang masalah? Hubungi kami bila-bila masa untuk bantuan dan cadangan.",
    chatOnWhatsapp: "Sembang di WhatsApp",
  },
  it: {
    pillLabel: "Prova le Mie App e Sito • Salman Arshad Jatt",
    pillBadge: "Profilo Creatore",
    tagline:
      "Creato da Salman Jatt • Istruzione Gratuita e Strumenti IA per Tutti",
    welcomeBio:
      "Benvenuto! Creo piattaforme educative con IA gratuite al 100% e app intelligenti per aiutare gli studenti a imparare facilmente nella propria lingua. Esplora i miei siti web e app qui sotto:",
    appsHeading: "I Miei Siti Web e App",
    visitLink: "Visita il Link",
    edit: "Modifica",
    saveLink: "Salva",
    cancel: "Annulla",
    helpHeading: "Aiuto e Feedback",
    helpMessage:
      "Hai bisogno di modifiche, nuove materie o stai riscontrando un problema? Contattaci in qualsiasi momento per aiuto e suggerimenti.",
    chatOnWhatsapp: "Chatta su WhatsApp",
  },
  sw: {
    pillLabel: "Jaribu App na Tovuti Zangu • Salman Arshad Jatt",
    pillBadge: "Wasifu wa Muumba",
    tagline:
      "Imeundwa na Salman Jatt • Elimu ya Bure na Zana za AI kwa Kila Mtu",
    welcomeBio:
      "Karibu! Ninaunda majukwaa ya elimu ya AI bila malipo 100% na programu mahiri kuwasaidia wanafunzi kujifunza kwa urahisi kwa lugha yao. Chunguza tovuti na programu zangu hapa chini:",
    appsHeading: "Tovuti na Programu Zangu",
    visitLink: "Fungua Kiungo",
    helpHeading: "Msaada na Maoni",
    helpMessage:
      "Unahitaji mabadiliko, masomo mapya, au unakumbana na tatizo lolote? Wasiliana nasi wakati wowote kwa msaada na mapendekezo.",
    chatOnWhatsapp: "Ongea kwenye WhatsApp",
  },
  vi: {
    pillLabel: "Dùng Thử Ứng Dụng & Web • Salman Arshad Jatt",
    pillBadge: "Hồ Sơ Tác Giả",
    tagline:
      "Tạo bởi Salman Jatt • Giáo dục Miễn phí & Công cụ AI cho Mọi người",
    welcomeBio:
      "Chào mừng! Tôi tạo ra các nền tảng giáo dục AI miễn phí 100% và ứng dụng thông minh giúp học sinh học tập dễ dàng bằng ngôn ngữ của mình. Khám phá các trang web và ứng dụng của tôi bên dưới:",
    appsHeading: "Trang Web & Ứng Dụng Của Tôi",
    visitLink: "Mở Liên Kết",
    helpHeading: "Trợ Giúp & Góp Ý",
    helpMessage:
      "Bạn cần thay đổi, thêm môn học mới hay đang gặp sự cố? Hãy liên hệ với chúng tôi bất cứ lúc nào để được hỗ trợ và góp ý.",
    chatOnWhatsapp: "Trò chuyện trên WhatsApp",
  },
  th: {
    pillLabel: "ลองใช้แอปและเว็บไซต์ของฉัน • Salman Arshad Jatt",
    pillBadge: "โปรไฟล์ผู้สร้าง",
    tagline:
      "สร้างโดย Salman Jatt • การศึกษาฟรีและเครื่องมือ AI สำหรับทุกคน",
    welcomeBio:
      "ยินดีต้อนรับ! ฉันสร้างแพลตฟอร์มการศึกษา AI ฟรี 100% และแอปอัจฉริยะเพื่อช่วยให้นักเรียนเรียนรู้ได้ง่ายในภาษาของตนเอง สำรวจเว็บไซต์และแอปของฉันด้านล่าง:",
    appsHeading: "เว็บไซต์และแอปของฉัน",
    visitLink: "เปิดลิงก์",
    helpHeading: "ความช่วยเหลือและข้อเสนอแนะ",
    helpMessage:
      "ต้องการการแก้ไข วิชาใหม่ หรือพบปัญหาใดๆ หรือไม่? ติดต่อเราได้ตลอดเวลาเพื่อขอความช่วยเหลือและแนะนำติชม",
    chatOnWhatsapp: "แชทบน WhatsApp",
  },
  nl: {
    pillLabel: "Probeer Mijn Apps & Website • Salman Arshad Jatt",
    pillBadge: "Makerprofiel",
    tagline:
      "Gemaakt door Salman Jatt • Gratis Onderwijs & AI-tools voor Iedereen",
    welcomeBio:
      "Welkom! Ik bouw 100% gratis AI-onderwijsplatforms en slimme apps om studenten gemakkelijk in hun eigen taal te helpen leren. Bekijk mijn websites en apps hieronder:",
    appsHeading: "Mijn Websites & Apps",
    visitLink: "Link Openen",
    helpHeading: "Hulp & Feedback",
    helpMessage:
      "Wijzigingen of nieuwe vakken nodig, of ervaart u een probleem? Neem altijd contact met ons op voor hulp en suggesties.",
    chatOnWhatsapp: "Chat op WhatsApp",
  },
  pl: {
    pillLabel: "Sprawdź Moje Aplikacje i Stronę • Salman Arshad Jatt",
    pillBadge: "Profil Twórcy",
    tagline:
      "Stworzone przez Salman Jatt • Darmowa Edukacja i Narzędzia AI dla Każdego",
    welcomeBio:
      "Witaj! Tworzę w 100% darmowe platformy edukacyjne AI i inteligentne aplikacje, które pomagają uczniom łatwo uczyć się w ich własnym języku. Poznaj moje strony i aplikacje poniżej:",
    appsHeading: "Moje Strony i Aplikacje",
    visitLink: "Otwórz Link",
    helpHeading: "Pomoc i Sugestie",
    helpMessage:
      "Potrzebujesz zmian, nowych przedmiotów lub napotkałeś problem? Skontaktuj się z nami w dowolnym momencie po pomoc i sugestie.",
    chatOnWhatsapp: "Czat na WhatsApp",
  },
  uk: {
    pillLabel: "Мої додатки та сайт • Salman Arshad Jatt",
    pillBadge: "Профіль автора",
    tagline:
      "Створено Salman Jatt • Безкоштовна освіта та ШІ-інструменти для всіх",
    welcomeBio:
      "Ласкаво просимо! Я створюю на 100% безкоштовні освітні ШІ-платформи та розумні додатки, щоб учні могли легко навчатися рідною мовою. Перегляньте мої сайти та додатки нижче:",
    appsHeading: "Мої сайти та додатки",
    visitLink: "Відкрити посилання",
    helpHeading: "Допомога та відгуки",
    helpMessage:
      "Потрібні зміни, нові предмети чи виникла проблема? Звертайтеся до нас у будь-який час за допомогою та пропозиціями.",
    chatOnWhatsapp: "Чат у WhatsApp",
  },
  el: {
    pillLabel: "Δοκιμάστε τις Εφαρμογές & τον Ιστότοπό μου • Salman Arshad Jatt",
    pillBadge: "Προφίλ Δημιουργού",
    tagline:
      "Δημιουργήθηκε από τον Salman Jatt • Δωρεάν Εκπαίδευση & Εργαλεία AI για Όλους",
    welcomeBio:
      "Καλώς ήρθατε! Δημιουργώ 100% δωρεάν εκπαιδευτικές πλατφόρμες AI και έξυπνες εφαρμογές για να βοηθήσω τους μαθητές να μαθαίνουν εύκολα στη γλώσσα τους. Δείτε τις ιστοσελίδες και τις εφαρμογές μου παρακάτω:",
    appsHeading: "Οι Ιστοσελίδες & Εφαρμογές μου",
    visitLink: "Άνοιγμα Συνδέσμου",
    helpHeading: "Βοήθεια & Σχόλια",
    helpMessage:
      "Χρειάζεστε αλλαγές, νέα μαθήματα ή αντιμετωπίζετε κάποιο πρόβλημα; Επικοινωνήστε μαζί μας ανά πάσα στιγμή για βοήθεια και προτάσεις.",
    chatOnWhatsapp: "Συνομιλία στο WhatsApp",
  },
  sv: {
    pillLabel: "Testa Mina Appar & Webbplats • Salman Arshad Jatt",
    pillBadge: "Skaparprofil",
    tagline:
      "Skapad av Salman Jatt • Gratis Utbildning & AI-verktyg för Alla",
    welcomeBio:
      "Välkommen! Jag bygger 100 % gratis AI-drivna utbildningsplattformar och smarta appar för att hjälpa elever att lära sig enkelt på sitt eget språk. Utforska mina webbplatser och appar nedan:",
    appsHeading: "Mina Webbplatser & Appar",
    visitLink: "Öppna Länk",
    helpHeading: "Hjälp & Feedback",
    helpMessage:
      "Behöver du ändringar, nya ämnen eller har du stött på ett problem? Kontakta oss när som helst för hjälp och förslag.",
    chatOnWhatsapp: "Chatta på WhatsApp",
  },
  nb: {
    pillLabel: "Prøv Mine Apper og Nettside • Salman Arshad Jatt",
    pillBadge: "Skaperprofil",
    tagline:
      "Laget av Salman Jatt • Gratis Utdanning og AI-verktøy for Alle",
    welcomeBio:
      "Velkommen! Jeg lager 100 % gratis AI-drevne utdanningsplattformer og smarte apper for å hjelpe elever med å lære enkelt på sitt eget språk. Utforsk nettsidene og appene mine nedenfor:",
    appsHeading: "Mine Nettsider og Apper",
    visitLink: "Åpne Lenke",
    helpHeading: "Hjelp og Tilbakemelding",
    helpMessage:
      "Trenger du endringer, nye fag eller opplever et problem? Kontakt oss når som helst for hjelp og forslag.",
    chatOnWhatsapp: "Chat på WhatsApp",
  },
  da: {
    pillLabel: "Prøv Mine Apps & Hjemmeside • Salman Arshad Jatt",
    pillBadge: "Skaberprofil",
    tagline:
      "Oprettet af Salman Jatt • Gratis Uddannelse & AI-værktøjer til Alle",
    welcomeBio:
      "Velkommen! Jeg bygger 100 % gratis AI-drevne uddannelsesplatforme og smarte apps, så elever nemt kan lære på deres eget sprog. Udforsk mine hjemmesider og apps nedenfor:",
    appsHeading: "Mine Hjemmesider & Apps",
    visitLink: "Besøg Link",
    helpHeading: "Hjælp & Feedback",
    helpMessage:
      "Har du brug for ændringer, nye fag, eller oplever du et problem? Kontakt os når som helst for hjælp og forslag.",
    chatOnWhatsapp: "Chat på WhatsApp",
  },
  fi: {
    pillLabel: "Kokeile Sovelluksiani & Sivustoani • Salman Arshad Jatt",
    pillBadge: "Tekijän Profiili",
    tagline:
      "Tekijä Salman Jatt • Ilmaista Koulutusta & Tekoälytyökaluja Kaikille",
    welcomeBio:
      "Tervetuloa! Rakennan 100 % ilmaisia tekoälypohjaisia oppimisalustoja ja älykkäitä sovelluksia, jotta opiskelijat voivat oppia helposti omalla kielellään. Tutustu sivustoihini ja sovelluksiini alla:",
    appsHeading: "Sivustoni & Sovellukseni",
    visitLink: "Avaa Linkki",
    helpHeading: "Apu & Palaute",
    helpMessage:
      "Tarvitsetko muutoksia, uusia aineita tai kohtaatko ongelman? Ota meihin yhteyttä milloin tahansa saadaksesi apua ja antaaksesi ehdotuksia.",
    chatOnWhatsapp: "Keskustele WhatsAppissa",
  },
  cs: {
    pillLabel: "Vyzkoušejte Moje Aplikace a Web • Salman Arshad Jatt",
    pillBadge: "Profil Tvůrce",
    tagline:
      "Vytvořil Salman Jatt • Vzdělávání Zdarma a AI Nástroje pro Každého",
    welcomeBio:
      "Vítejte! Vytvářím 100% bezplatné AI vzdělávací platformy a chytré aplikace, které pomáhají studentům snadno se učit v jejich vlastním jazyce. Prozkoumejte mé weby a aplikace níže:",
    appsHeading: "Moje Weby a Aplikace",
    visitLink: "Otevřít Odkaz",
    helpHeading: "Pomoc a Zpětná Vazba",
    helpMessage:
      "Potřebujete úpravy, nové předměty nebo řešíte nějaký problém? Kontaktujte nás kdykoli pro pomoc a návrhy.",
    chatOnWhatsapp: "Chatovat na WhatsAppu",
  },
  ro: {
    pillLabel: "Încearcă Aplicațiile și Site-ul Meu • Salman Arshad Jatt",
    pillBadge: "Profil Creator",
    tagline:
      "Creat de Salman Jatt • Educație Gratuită și Instrumente AI pentru Toți",
    welcomeBio:
      "Bun venit! Creez platforme educaționale AI 100% gratuite și aplicații inteligente pentru a ajuta elevii să învețe ușor în propria limbă. Explorează site-urile și aplicațiile mele mai jos:",
    appsHeading: "Site-urile și Aplicațiile Mele",
    visitLink: "Deschide Link",
    helpHeading: "Ajutor și Sugestii",
    helpMessage:
      "Aveți nevoie de modificări, materii noi sau întâmpinați o problemă? Contactați-ne oricând pentru ajutor și sugestii.",
    chatOnWhatsapp: "Discută pe WhatsApp",
  },
  hu: {
    pillLabel: "Próbáld Ki Appjaimat és Oldalam • Salman Arshad Jatt",
    pillBadge: "Készítő Profilja",
    tagline:
      "Készítette Salman Jatt • Ingyenes Oktatás és AI Eszközök Mindenkinek",
    welcomeBio:
      "Üdvözöllek! 100%-ban ingyenes AI-alapú oktatási platformokat és okos alkalmazásokat készítek, hogy a diákok könnyedén tanulhassanak a saját nyelvükön. Fedezd fel weboldalaimat és appjaimat alább:",
    appsHeading: "Weboldalaim és Appjaim",
    visitLink: "Link Megnyitása",
    helpHeading: "Segítség és Visszajelzés",
    helpMessage:
      "Módosításra, új tantárgyakra van szüksége, vagy hibát tapasztal? Lépjen kapcsolatba velünk bármikor segítségért és javaslatokért.",
    chatOnWhatsapp: "Csevegés WhatsAppon",
  },
  fil: {
    pillLabel: "Subukan ang Aking Apps at Website • Salman Arshad Jatt",
    pillBadge: "Profile ng Lumikha",
    tagline:
      "Gawa ni Salman Jatt • Libreng Edukasyon at AI Tools para sa Lahat",
    welcomeBio:
      "Maligayang pagdating! Gumagawa ako ng 100% libreng AI educational platforms at smart apps upang matulungan ang mga mag-aaral na matuto nang madali sa sarili nilang wika. Tingnan ang aking mga website at app sa ibaba:",
    appsHeading: "Aking Mga Website at App",
    visitLink: "Buksan ang Link",
    helpHeading: "Tulong at Mungkahi",
    helpMessage:
      "Kailangan ba ng mga pagbabago, bagong aralin, o may nararanasang isyu? Makipag-ugnayan sa amin anumang oras para sa tulong at suhestiyon.",
    chatOnWhatsapp: "Makipag-chat sa WhatsApp",
  },
  uz: {
    pillLabel: "Ilovalarim va Saytimni Ko‘ring • Salman Arshad Jatt",
    pillBadge: "Muallif Profili",
    tagline:
      "Salman Jatt tomonidan yaratilgan • Hamma uchun Bepul Ta’lim va AI Vositalari",
    welcomeBio:
      "Xush kelibsiz! Talabalar o‘z ona tilida oson o‘rganishlari uchun 100% bepul AI ta’lim platformalari va aqlli ilovalarni yarataman. Quyida veb-sayt va ilovalarimni ko‘ring:",
    appsHeading: "Veb-saytlarim va Ilovalarim",
    visitLink: "Havolani Ochish",
    helpHeading: "Yordam va Takliflar",
    helpMessage:
      "O‘zgartirishlar, yangi fanlar kerakmi yoki muammo yuzaga keldimi? Yordam va takliflar uchun istalgan vaqtda biz bilan bog‘laning.",
    chatOnWhatsapp: "WhatsApp orqali yozing",
  },
  kk: {
    pillLabel: "Қосымшаларым мен сайтымды көріңіз • Salman Arshad Jatt",
    pillBadge: "Автор профилі",
    tagline:
      "Salman Jatt жасаған • Барлығына арналған тегін білім және AI құралдары",
    welcomeBio:
      "Қош келдіңіз! Мен оқушылар өз тілінде оңай үйренуі үшін 100% тегін AI білім беру платформалары мен ақылды қосымшалар жасаймын. Төменде менің сайттарым мен қосымшаларымды қараңыз:",
    appsHeading: "Менің сайттарым мен қосымшаларым",
    visitLink: "Сілтемені ашу",
    helpHeading: "Көмек және ұсыныстар",
    helpMessage:
      "Өзгерістер, жаңа пәндер қажет пе немесе мәселе туындады ма? Көмек пен ұсыныстар үшін кез келген уақытта хабарласыңыз.",
    chatOnWhatsapp: "WhatsApp арқылы сөйлесу",
  },
  az: {
    pillLabel: "Tətbiqlərim və Saytım • Salman Arshad Jatt",
    pillBadge: "Müəllif Profili",
    tagline:
      "Salman Jatt tərəfindən yaradılıb • Hamı üçün Pulsuz Təhsil və AI Alətləri",
    welcomeBio:
      "Xoş gəlmisiniz! Tələbələrin öz dillərində asanlıqla öyrənməsi üçün 100% pulsuz süni intellekt təhsil platformaları və ağıllı tətbiqlər yaradıram. Aşağıda saytlarımı və tətbiqlərimi kəşf edin:",
    appsHeading: "Veb Saytlarım və Tətbiqlərim",
    visitLink: "Linki Aç",
    helpHeading: "Kömək və Təkliflər",
    helpMessage:
      "Dəyişikliklərə, yeni fənlərə ehtiyacınız var və ya hər hansı problemlə üzləşirsiniz? Kömək və təkliflər üçün istənilən vaxt bizimlə əlaqə saxlayın.",
    chatOnWhatsapp: "WhatsApp ilə Yazın",
  },
  am: {
    pillLabel: "መተግበሪያዎቼን እና ድረ-ገጼን ይሞክሩ • Salman Arshad Jatt",
    pillBadge: "የፈጣሪ መገለጫ",
    tagline: "በSalman Jatt የተፈጠረ • ለሁሉም ነፃ ትምህርት እና የAI መሳሪያዎች",
    welcomeBio:
      "እንኳን ደህና መጡ! ተማሪዎች በራሳቸው ቋንቋ በቀላሉ እንዲማሩ 100% ነፃ የAI የትምህርት መድረኮችን እና ዘመናዊ መተግበሪያዎችን እፈጥራለሁ። ከታች ድረ-ገጾቼን እና መተግበሪያዎቼን ይመልከቱ፦",
    appsHeading: "ድረ-ገጾቼ እና መተግበሪያዎቼ",
    visitLink: "አገናኙን ክፈት",
    helpHeading: "እገዛ እና አስተያየት",
    helpMessage:
      "ማንኛውም ለውጥ፣ አዲስ ትምህርት ይፈልጋሉ ወይም ችግር አጋጥሞዎታል? ለእገዛ እና ለአስተያየት በማንኛውም ጊዜ ያግኙን።",
    chatOnWhatsapp: "በWhatsApp ያውሩ",
  },
  ha: {
    pillLabel: "Gwada Manhajojina & Yanar Gizo • Salman Arshad Jatt",
    pillBadge: "Bayanin Mai Kirkira",
    tagline:
      "Salman Jatt ya kirkira • Ilimi Kyauta da Kayan Aikin AI ga Kowa",
    welcomeBio:
      "Barka da zuwa! Ina gina dandamalin ilimi na AI kyauta 100% da manhajoji masu wayo don taimaka wa dalibai su koya cikin sauki a yarensu. Bincika shafukana da manhajojina a kasa:",
    appsHeading: "Shafukana da Manhajojina",
    visitLink: "Bude Adireshi",
    helpHeading: "Taimako da Shawarwari",
    helpMessage:
      "Kuna bukatar wani gyara, sabbin darussa, ko kuna fuskantar wata matsala? Tuntube mu a kowane lokaci don taimako da shawarwari.",
    chatOnWhatsapp: "Yi Magana a WhatsApp",
  },
  yo: {
    pillLabel: "Danwo Awọn Ohun Elo Mi • Salman Arshad Jatt",
    pillBadge: "Profaili Oludasilẹ",
    tagline:
      "Ti Salman Jatt ṣẹda • Ẹkọ Ọfẹ ati Awọn Irinṣẹ AI fun Gbogbo Eniyan",
    welcomeBio:
      "Kaabọ! Mo n kọ awọn pẹpẹ ẹkọ AI ọfẹ 100% ati awọn ohun elo ọlọgbọn lati ran awọn ọmọ ile-iwe lọwọ lati kọ ẹkọ ni irọrun ni ede wọn. Ṣawari awọn oju opo wẹẹbu ati awọn ohun elo mi ni isalẹ:",
    appsHeading: "Awọn Oju Opo Wẹẹbu ati Ohun Elo Mi",
    visitLink: "Ṣii Ọna Asopọ",
    helpHeading: "Iranlọwọ & Imọran",
    helpMessage:
      "Ṣe o nilo eyikeyi iyipada, awọn koko-ọrọ tuntun, tabi dojukọ eyikeyi iṣoro? Kan si wa nigbakugba fun iranlọwọ ati awọn imọran.",
    chatOnWhatsapp: "Sọrọ lori WhatsApp",
  },
  my: {
    pillLabel: "ကျွန်ုပ်၏ App နှင့် ဝဘ်ဆိုက် • Salman Arshad Jatt",
    pillBadge: "ဖန်တီးသူ ပရိုဖိုင်",
    tagline:
      "Salman Jatt ဖန်တီးသည် • လူတိုင်းအတွက် အခမဲ့ပညာရေးနှင့် AI ကိရိယာများ",
    welcomeBio:
      "ကြိုဆိုပါတယ်! ကျောင်းသားများ မိမိတို့ဘာသာစကားဖြင့် အလွယ်တကူ သင်ယူနိုင်ရန် 100% အခမဲ့ AI ပညာရေးပလက်ဖောင်းများနှင့် App များကို ဖန်တီးထားပါသည်။ အောက်တွင် ကြည့်ရှုပါ:",
    appsHeading: "ကျွန်ုပ်၏ ဝဘ်ဆိုက်နှင့် App များ",
    visitLink: "လင့်ခ်ဖွင့်ရန်",
    helpHeading: "အကူအညီနှင့် အကြံပြုချက်",
    helpMessage:
      "ပြင်ဆင်မှုများ၊ ဘာသာရပ်အသစ်များ လိုအပ်ပါသလား သို့မဟုတ် အခက်အခဲရှိပါသလား? အကူအညီနှင့် အကြံပြုချက်များအတွက် အချိန်မရွေး ဆက်သွယ်နိုင်ပါသည်။",
    chatOnWhatsapp: "WhatsApp ဖြင့် စကားပြောရန်",
  },
  km: {
    pillLabel: "សាកល្បងកម្មវិធី និងគេហទំព័រខ្ញុំ • Salman Arshad Jatt",
    pillBadge: "ប្រវត្តិរូបអ្នកបង្កើត",
    tagline:
      "បង្កើតដោយ Salman Jatt • ការអប់រំឥតគិតថ្លៃ និងឧបករណ៍ AI សម្រាប់អ្នករាល់គ្នា",
    welcomeBio:
      "សូមស្វាគមន៍! ខ្ញុំបង្កើតកម្មវិធីអប់រំ AI ឥតគិតថ្លៃ 100% ដើម្បីជួយសិស្សរៀនបានយ៉ាងងាយស្រួលជាភាសារបស់ខ្លួន។ សូមមើលគេហទំព័រ និងកម្មវិធីរបស់ខ្ញុំខាងក្រោម៖",
    appsHeading: "គេហទំព័រ និងកម្មវិធីរបស់ខ្ញុំ",
    visitLink: "បើកតំណ",
    helpHeading: "ជំនួយ និងមតិកែលម្អ",
    helpMessage:
      "ត្រូវការការកែប្រែ មុខវិជ្ជាថ្មី ឬជួបប្រទះបញ្ហាអ្វីមួយមែនទេ? សូមទាក់ទងមកយើងគ្រប់ពេលសម្រាប់ជំនួយ និងការណែនាំ។",
    chatOnWhatsapp: "ជជែកតាម WhatsApp",
  },
};

const CREATOR_COPY_CACHE: Record<string, CreatorCopy> = {};

export function getCreatorCopy(language: Language): CreatorCopy {
  if (CREATOR_COPY_CACHE[language]) {
    return CREATOR_COPY_CACHE[language];
  }
  const partial = PARTIAL_TRANSLATIONS[language];
  const resolved = partial ? { ...EN_CREATOR, ...partial } : EN_CREATOR;
  CREATOR_COPY_CACHE[language] = resolved;
  return resolved;
}
