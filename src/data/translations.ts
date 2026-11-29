import { EducationLevel, Language } from "../types/education";

export interface UiCopy {
  brandName: string;
  navHome: string;
  navOffline: string;
  navTutor: string;
  navCertificates: string;
  allWorldLanguagesBtn: string;
  searchLanguagePlaceholder: string;
  noLanguageFound: string;
  heroHeading: string;
  heroSubheading: string;
  dataSaverHint: string;
  searchCourseHeading: string;
  searchCoursePlaceholder: string;
  generateCourseBtn: string;
  generatingCourseBtn: string;
  suggestedTopicsLabel: string;
  levelAll: string;
  levelSchool: string;
  levelCollege: string;
  levelBachelors: string;
  levelMasters: string;
  levelPhd: string;
  levelVocational: string;
  aiCoursesHeading: string;
  aiGeneratedTag: string;
  deleteCourseLabel: string;
  browseCategories: string;
  allCategories: string;
  gradeFilterAll: string;
  gradeFilter15: string;
  gradeFilter68: string;
  gradeFilter910: string;
  lessonsCountLabel: string;
  minutesShort: string;
  openCourse: string;
  backToCourses: string;
  backToHome: string;
  coursesInCategory: string;
  selectLesson: string;
  videoDataSaverTitle: string;
  videoDataSaverDesc: string;
  videoSearchDesc: string;
  loadVideoBtn: string;
  watchOnYoutubeBtn: string;
  hideVideoBtn: string;
  notesOnlyMode: string;
  offlineNotesHeading: string;
  saveOfflineBtn: string;
  savedOfflineBtn: string;
  removeOfflineBtn: string;
  keyTakeaways: string;
  workedExample: string;
  explainToMeBtn: string;
  readNotesAloudBtn: string;
  stopReadingNotesBtn: string;
  quizHeading: string;
  quizSubheading: string;
  submitQuizBtn: string;
  retakeQuizBtn: string;
  quizScoreLabel: string;
  quizPassMsg: string;
  quizFailMsg: string;
  correctLabel: string;
  incorrectLabel: string;
  certificateUnlockTitle: string;
  enterFullName: string;
  fullNamePlaceholder: string;
  generateCertificateBtn: string;
  viewCertificatesBtn: string;
  offlineLibraryTitle: string;
  offlineLibrarySubtitle: string;
  searchOfflinePlaceholder: string;
  offlineEmptyTitle: string;
  offlineEmptyBody: string;
  savedOnLabel: string;
  readOfflineBtn: string;
  storageUsedLabel: string;
  tutorTitle: string;
  tutorSubtitle: string;
  tutorPlaceholder: string;
  tutorSendBtn: string;
  tutorListening: string;
  tutorVoiceStart: string;
  tutorVoiceStop: string;
  tutorVoiceUnsupported: string;
  tutorReadAloud: string;
  tutorStopReading: string;
  tutorClearChat: string;
  tutorThinking: string;
  tutorContextBanner: string;
  tutorClearContext: string;
  tutorStarterTitle: string;
  tutorVoiceLangLabel: string;
  tutorQuickExplainAction: string;
  tutorQuickExampleAction: string;
  certificatesTitle: string;
  certificatesSubtitle: string;
  certificatesEmptyTitle: string;
  certificatesEmptyBody: string;
  certificateFormalHeading: string;
  certificateAwardedTo: string;
  certificateForCompleting: string;
  certificateScoreText: string;
  certificateIssuedOn: string;
  certificateIdLabel: string;
  downloadPngBtn: string;
  printCertBtn: string;
  closePreviewBtn: string;
  previewCertBtn: string;
  passedBadge: string;
  savedCountSingle: string;
  savedCountPlural: string;
}

const EN_COPY: UiCopy = {
  brandName: "TaleemPocket",
  navHome: "Home",
  navOffline: "Offline Notes",
  navTutor: "AI Tutor",
  navCertificates: "Certificates",
  allWorldLanguagesBtn: "All Languages",
  searchLanguagePlaceholder: "Search 25+ world languages...",
  noLanguageFound: "No matching language found",
  heroHeading: "Universal Education — Grade 1 to PhD",
  heroSubheading:
    "Learn any school subject, university degree, coding, or skill in your own language. Ultra-lightweight for 2GB RAM phones and slow internet.",
  dataSaverHint: "Data-Saver Active · Works in Every World Language",
  searchCourseHeading: "Search Any Course, Subject, or Degree",
  searchCoursePlaceholder:
    "e.g., Class 9 Physics, LLM Constitutional Law, PhD Machine Learning, Quran Tajweed...",
  generateCourseBtn: "Create Syllabus",
  generatingCourseBtn: "Creating...",
  suggestedTopicsLabel: "Popular topics:",
  levelAll: "All Levels",
  levelSchool: "Primary / School",
  levelCollege: "College / Inter",
  levelBachelors: "University / BS",
  levelMasters: "Masters / LLM",
  levelPhd: "PhD / Research",
  levelVocational: "Vocational / Skills",
  aiCoursesHeading: "Your AI-Generated Courses & Syllabi",
  aiGeneratedTag: "AI Syllabus · Saved Locally",
  deleteCourseLabel: "Delete generated course",
  browseCategories: "Curated Learning Tracks",
  allCategories: "All Tracks",
  gradeFilterAll: "All Grades",
  gradeFilter15: "Grades 1–5",
  gradeFilter68: "Grades 6–8",
  gradeFilter910: "Grades 9–10",
  lessonsCountLabel: "Lessons",
  minutesShort: "min",
  openCourse: "Start Learning",
  backToCourses: "Back to Courses",
  backToHome: "All Tracks",
  coursesInCategory: "Courses",
  selectLesson: "Lesson",
  videoDataSaverTitle: "Data-Saver Video Preview",
  videoDataSaverDesc:
    "Tap Play Video only if you want to stream (~12 MB). Notes below use almost zero data.",
  videoSearchDesc:
    "Data-saver mode: Notes & quiz are ready below. Open YouTube lecture only when needed.",
  loadVideoBtn: "Play Video",
  watchOnYoutubeBtn: "Watch Lecture on YouTube",
  hideVideoBtn: "Switch to Notes-Only",
  notesOnlyMode: "Notes-Only Mode",
  offlineNotesHeading: "Easy Lesson Notes",
  saveOfflineBtn: "Save Notes Offline",
  savedOfflineBtn: "Saved Offline",
  removeOfflineBtn: "Remove Offline Copy",
  keyTakeaways: "Key Points to Remember",
  workedExample: "Simple Example",
  explainToMeBtn: "Didn't Understand? Ask AI",
  readNotesAloudBtn: "Listen (Read Aloud)",
  stopReadingNotesBtn: "Stop Audio",
  quizHeading: "Practice Quiz",
  quizSubheading:
    "Score 60% or higher to unlock your free digital certificate.",
  submitQuizBtn: "Check Answers",
  retakeQuizBtn: "Try Quiz Again",
  quizScoreLabel: "Your Score",
  quizPassMsg: "Well done! You passed with 60% or more.",
  quizFailMsg:
    "Keep practicing! Review the notes above and try again to reach 60%.",
  correctLabel: "Correct",
  incorrectLabel: "Review",
  certificateUnlockTitle: "Claim Your Free Certificate",
  enterFullName: "Enter your full name for the certificate",
  fullNamePlaceholder: "e.g., Ayesha Khan",
  generateCertificateBtn: "Create Digital Certificate",
  viewCertificatesBtn: "Open My Certificates",
  offlineLibraryTitle: "Offline Saved Notes",
  offlineLibrarySubtitle:
    "Read your saved lessons anytime without mobile data or Wi-Fi.",
  searchOfflinePlaceholder: "Search saved lessons...",
  offlineEmptyTitle: "No offline notes saved yet",
  offlineEmptyBody:
    'Open any lesson and tap "Save Notes Offline" so you can revise later without internet.',
  savedOnLabel: "Saved",
  readOfflineBtn: "Read Notes",
  storageUsedLabel: "Local storage used",
  tutorTitle: "Samjhaye Mujhe — 24/7 AI Teacher",
  tutorSubtitle:
    "Speak or type in any language. Tap Listen on any reply to hear it explained step-by-step.",
  tutorPlaceholder:
    "Ask about Grade 1 Math, LLM Law, PhD ML, Python, or anything...",
  tutorSendBtn: "Ask AI",
  tutorListening: "Listening... speak clearly",
  tutorVoiceStart: "Speak Question",
  tutorVoiceStop: "Stop Mic",
  tutorVoiceUnsupported:
    "Voice input is not supported in this browser. Please type your question.",
  tutorReadAloud: "Bol Kar Sunayein",
  tutorStopReading: "Stop",
  tutorClearChat: "New Chat",
  tutorThinking: "Pocket Ustad is writing a simple step-by-step answer...",
  tutorContextBanner: "Explaining Lesson:",
  tutorClearContext: "Clear",
  tutorStarterTitle: "Try asking:",
  tutorVoiceLangLabel: "Voice Language:",
  tutorQuickExplainAction: "Explain step-by-step simply",
  tutorQuickExampleAction: "Give an everyday example",
  certificatesTitle: "My Free Certificates",
  certificatesSubtitle:
    "Pass any lesson quiz with 60%+ to earn a printable certificate.",
  certificatesEmptyTitle: "No certificates earned yet",
  certificatesEmptyBody:
    "Complete a Practice Quiz at the end of any lesson with 60% or higher to generate your certificate.",
  certificateFormalHeading: "Certificate of Completion",
  certificateAwardedTo: "Proudly Presented To",
  certificateForCompleting:
    "For successfully completing the lesson & assessment",
  certificateScoreText: "Assessment Score",
  certificateIssuedOn: "Date Issued",
  certificateIdLabel: "Certificate ID",
  downloadPngBtn: "Download PNG",
  printCertBtn: "Print / Save PDF",
  closePreviewBtn: "Close",
  previewCertBtn: "View & Download",
  passedBadge: "Passed",
  savedCountSingle: "lesson saved",
  savedCountPlural: "lessons saved",
};

const ROMAN_COPY: UiCopy = {
  ...EN_COPY,
  brandName: "TaleemPocket",
  navHome: "Home",
  navOffline: "Offline Notes",
  navTutor: "AI Ustaad",
  navCertificates: "Certificates",
  allWorldLanguagesBtn: "Tamam Zubanein",
  searchLanguagePlaceholder: "25+ world languages talash karein...",
  noLanguageFound: "Koi zuban nahi mili",
  heroHeading: "Aalami Taleem — Class 1 se PhD Tak",
  heroSubheading:
    "School, College, University, LLM, PhD ya koi bhi hunar apni zuban mein seekhein. 2GB RAM phone aur slow net ke liye super-fast.",
  dataSaverHint: "Data-Saver On · Duniya ki Har Zuban Mein",
  searchCourseHeading: "Koi Bhi Course, Subject ya Degree Talash Karein",
  searchCoursePlaceholder:
    "Maslan: Class 9 Physics, LLM Constitutional Law, PhD Machine Learning, Quran Tajweed...",
  generateCourseBtn: "Syllabus Banayein",
  generatingCourseBtn: "Ban Raha Hai...",
  suggestedTopicsLabel: "Mashhoor topics:",
  levelAll: "Sab Levels",
  levelSchool: "Primary / School",
  levelCollege: "College / Inter",
  levelBachelors: "University / BS",
  levelMasters: "Masters / LLM",
  levelPhd: "PhD / Research",
  levelVocational: "Hunarmand / Skills",
  aiCoursesHeading: "Aap Ke AI Se Banaye Courses",
  aiGeneratedTag: "AI Syllabus · Phone Par Save",
  deleteCourseLabel: "Course hatayein",
  browseCategories: "Muntakhab Tracks",
  allCategories: "Sab Tracks",
  gradeFilterAll: "Tamam Classes",
  gradeFilter15: "Class 1–5",
  gradeFilter68: "Class 6–8",
  gradeFilter910: "Class 9–10",
  lessonsCountLabel: "Asbaaq",
  minutesShort: "min",
  openCourse: "Parhna Shuru Karein",
  backToCourses: "Wapas Courses Par",
  backToHome: "Sab Tracks",
  coursesInCategory: "Courses",
  selectLesson: "Sabaq",
  videoDataSaverTitle: "Data-Saver Video Preview",
  videoDataSaverDesc:
    "Video dekhni ho to Play dabayein (~12 MB). Neeche diye notes bina zyada data ke khulte hain.",
  videoSearchDesc:
    "Data-saver mode: Notes aur quiz neeche tayyar hain. Zaroorat par YouTube lecture kholein.",
  loadVideoBtn: "Video Chalayein",
  watchOnYoutubeBtn: "YouTube Par Lecture Dekhein",
  hideVideoBtn: "Sirf Notes Dekhein",
  notesOnlyMode: "Sirf Notes Mode",
  offlineNotesHeading: "Aasaan Sabaq Notes",
  saveOfflineBtn: "Notes Offline Save Karein",
  savedOfflineBtn: "Offline Save Ho Gaya",
  removeOfflineBtn: "Offline Copy Hatayein",
  keyTakeaways: "Yaad Rakhne Wali Ahem Baatein",
  workedExample: "Aasaan Misal",
  explainToMeBtn: "Samajh Nahi Aaya? AI se Poochein",
  readNotesAloudBtn: "Bol Kar Sunayein",
  stopReadingNotesBtn: "Awaaz Rokein",
  quizHeading: "Practice Quiz",
  quizSubheading:
    "Muft digital certificate hasil karne ke liye kam az kam 60% marks lein.",
  submitQuizBtn: "Jawabaat Check Karein",
  retakeQuizBtn: "Dobara Quiz Dein",
  quizScoreLabel: "Aap Ka Score",
  quizPassMsg:
    "Shabash! Aap ne 60% ya us se zyada marks ke sath pass kar liya.",
  quizFailMsg:
    "Himmat na haarein! Notes dobara parhein aur 60% ke liye phir koshish karein.",
  correctLabel: "Sahi",
  incorrectLabel: "Dobara Dekhein",
  certificateUnlockTitle: "Apna Muft Certificate Hasil Karein",
  enterFullName: "Certificate ke liye apna poora naam likhein",
  fullNamePlaceholder: "Maslan: Ayesha Khan",
  generateCertificateBtn: "Digital Certificate Banayein",
  viewCertificatesBtn: "Mere Certificates Dekhein",
  offlineLibraryTitle: "Offline Save Kiye Hue Notes",
  offlineLibrarySubtitle:
    "Mobile data ya Wi-Fi ke baghair apne save kiye hue asbaaq parhein.",
  searchOfflinePlaceholder: "Save kiye notes talash karein...",
  offlineEmptyTitle: "Abhi koi notes offline save nahi hain",
  offlineEmptyBody:
    'Kisi bhi sabaq ko khol kar "Notes Offline Save Karein" par tap karein taake bina internet parh sakein.',
  savedOnLabel: "Save tareekh",
  readOfflineBtn: "Notes Parhein",
  storageUsedLabel: "Phone storage istemal",
  tutorTitle: "Samjhaye Mujhe — 24/7 AI Ustaad",
  tutorSubtitle:
    "Kisi bhi zuban mein bol kar ya likh kar poochein. Har jawab ko sunne ke liye Bol Kar Sunayein dabayein.",
  tutorPlaceholder:
    "Class 9 Physics, LLM Law, PhD ML ya koi bhi sawal likhein...",
  tutorSendBtn: "Poochein",
  tutorListening: "Sun raha hoon... saaf bolein",
  tutorVoiceStart: "Bol Kar Poochein",
  tutorVoiceStop: "Mic Band Karein",
  tutorVoiceUnsupported:
    "Is browser mein voice input mojood nahi hai. Meherbani kar ke likh kar poochein.",
  tutorReadAloud: "Bol Kar Sunayein",
  tutorStopReading: "Rokein",
  tutorClearChat: "Nayi Baat",
  tutorThinking: "Pocket Ustaad aasaan step-by-step jawab likh raha hai...",
  tutorContextBanner: "Sabaq Samajh Rahe Hain:",
  tutorClearContext: "Hatayein",
  tutorStarterTitle: "Ye sawal pooch kar dekhein:",
  tutorVoiceLangLabel: "Bolne Ki Zuban:",
  tutorQuickExplainAction: "Step-by-step aasaan samjhayein",
  tutorQuickExampleAction: "Rozmarra ki misal dein",
  certificatesTitle: "Mere Muft Certificates",
  certificatesSubtitle:
    "Kisi bhi sabaq ke quiz mein 60%+ marks lein aur print hone wala certificate payein.",
  certificatesEmptyTitle: "Abhi koi certificate nahi bana",
  certificatesEmptyBody:
    "Kisi sabaq ke aakhir mein Practice Quiz 60% ya zyada marks se pass karein aur apna certificate banayein.",
  certificateAwardedTo: "Ye Certificate Diya Jata Hai",
  certificateForCompleting:
    "Is sabaq aur imtihan ko kamyabi se mukammal karne par",
  certificateScoreText: "Imtihan Score",
  certificateIssuedOn: "Tareekh",
  downloadPngBtn: "PNG Download Karein",
  printCertBtn: "Print / PDF Save",
  closePreviewBtn: "Band Karein",
  previewCertBtn: "Dekhein & Download",
  passedBadge: "Pass",
  savedCountSingle: "sabaq save hai",
  savedCountPlural: "asbaaq save hain",
};

const UR_COPY: UiCopy = {
  ...EN_COPY,
  brandName: "تعلیم پاکٹ",
  navHome: "ہوم",
  navOffline: "آف لائن نوٹس",
  navTutor: "اے آئی استاد",
  navCertificates: "اسناد",
  allWorldLanguagesBtn: "تمام زبانیں",
  searchLanguagePlaceholder: "25+ عالمی زبانیں تلاش کریں...",
  noLanguageFound: "کوئی زبان نہیں ملی",
  heroHeading: "عالمی تعلیم — جماعت 1 سے پی ایچ ڈی تک",
  heroSubheading:
    "اسکول، کالج، یونیورسٹی، ایل ایل ایم، پی ایچ ڈی یا کوئی بھی ہنر اپنی زبان میں سیکھیں۔ کم ریم والے فون اور سست انٹرنیٹ کے لیے تیز ترین ایپ۔",
  dataSaverHint: "ڈیٹا سیور فعال · دنیا کی ہر زبان میں دستیاب",
  searchCourseHeading: "کوئی بھی کورس، مضمون یا ڈگری تلاش کریں",
  searchCoursePlaceholder:
    "مثال: Class 9 Physics، LLM Law، PhD Machine Learning، قرآن تجوید...",
  generateCourseBtn: "نصاب بنائیں",
  generatingCourseBtn: "تیار ہو رہا ہے...",
  suggestedTopicsLabel: "مشہور موضوعات:",
  levelAll: "تمام درجے",
  levelSchool: "پرائمری / اسکول",
  levelCollege: "کالج / انٹر",
  levelBachelors: "یونیورسٹی / بی ایس",
  levelMasters: "ماسٹرز / ایل ایل ایم",
  levelPhd: "پی ایچ ڈی / تحقیق",
  levelVocational: "ہنرمندی / اسکلز",
  aiCoursesHeading: "آپ کے اے آئی سے بنے کورسز",
  aiGeneratedTag: "اے آئی نصاب · فون پر محفوظ",
  deleteCourseLabel: "کورس حذف کریں",
  browseCategories: "منتخب تعلیمی شعبے",
  allCategories: "تمام شعبے",
  gradeFilterAll: "تمام جماعتیں",
  gradeFilter15: "جماعت 1 تا 5",
  gradeFilter68: "جماعت 6 تا 8",
  gradeFilter910: "جماعت 9 تا 10",
  lessonsCountLabel: "اسباق",
  minutesShort: "منٹ",
  openCourse: "پڑھنا شروع کریں",
  backToCourses: "کورسز پر واپس جائیں",
  backToHome: "تمام شعبے",
  coursesInCategory: "کورسز",
  selectLesson: "سبق",
  videoDataSaverTitle: "ڈیٹا سیور ویڈیو پیش نظارہ",
  videoDataSaverDesc:
    "ویڈیو دیکھنے کے لیے پلے دبائیں (~12 ایم بی)۔ نیچے دیے گئے نوٹس تقریباً بغیر ڈیٹا کے کھلتے ہیں۔",
  videoSearchDesc:
    "ڈیٹا سیور موڈ: آسان نوٹس اور کوئز نیچے موجود ہیں۔ ضرورت پر یوٹیوب لیکچر کھولیں۔",
  loadVideoBtn: "ویڈیو چلائیں",
  watchOnYoutubeBtn: "یوٹیوب پر لیکچر دیکھیں",
  hideVideoBtn: "صرف نوٹس دیکھیں",
  notesOnlyMode: "صرف نوٹس موڈ",
  offlineNotesHeading: "آسان سبق نوٹس",
  saveOfflineBtn: "نوٹس آف لائن محفوظ کریں",
  savedOfflineBtn: "آف لائن محفوظ ہو گیا",
  removeOfflineBtn: "آف لائن کاپی ہٹائیں",
  keyTakeaways: "یاد رکھنے کے اہم نکات",
  workedExample: "آسان مثال",
  explainToMeBtn: "سمجھ نہیں آیا؟ اے آئی سے پوچھیں",
  readNotesAloudBtn: "بول کر سنیں",
  stopReadingNotesBtn: "آواز روکیں",
  quizHeading: "مشقی کوئز",
  quizSubheading:
    "مفت ڈیجیٹل سرٹیفکیٹ حاصل کرنے کے لیے کم از کم 60 فیصد نمبر حاصل کریں۔",
  submitQuizBtn: "جوابات چیک کریں",
  retakeQuizBtn: "دوبارہ کوئز دیں",
  quizScoreLabel: "آپ کا اسکور",
  quizPassMsg:
    "شاباش! آپ نے 60 فیصد یا اس سے زیادہ نمبروں کے ساتھ کامیابی حاصل کی۔",
  quizFailMsg:
    "ہمت نہ ہاریں! اوپر دیے گئے نوٹس دوبارہ پڑھیں اور 60 فیصد کے لیے پھر کوشش کریں۔",
  correctLabel: "درست",
  incorrectLabel: "دوبارہ دیکھیں",
  certificateUnlockTitle: "اپنا مفت سرٹیفکیٹ حاصل کریں",
  enterFullName: "سرٹیفکیٹ کے لیے اپنا پورا نام لکھیں",
  fullNamePlaceholder: "مثال: عائشہ خان",
  generateCertificateBtn: "ڈیجیٹل سرٹیفکیٹ بنائیں",
  viewCertificatesBtn: "میرے سرٹیفکیٹس دیکھیں",
  offlineLibraryTitle: "آف لائن محفوظ شدہ نوٹس",
  offlineLibrarySubtitle:
    "موبائل ڈیٹا یا وائی فائی کے بغیر اپنے محفوظ اسباق کسی بھی وقت پڑھیں۔",
  searchOfflinePlaceholder: "محفوظ نوٹس تلاش کریں...",
  offlineEmptyTitle: "ابھی کوئی نوٹس آف لائن محفوظ نہیں ہیں",
  offlineEmptyBody:
    'کسی بھی سبق کو کھول کر "نوٹس آف لائن محفوظ کریں" پر ٹیپ کریں تاکہ بغیر انٹرنیٹ پڑھ سکیں۔',
  savedOnLabel: "محفوظ تاریخ",
  readOfflineBtn: "نوٹس پڑھیں",
  storageUsedLabel: "فون اسٹوریج استعمال",
  tutorTitle: "سمجھائیں مجھے — 24/7 اے آئی استاد",
  tutorSubtitle:
    "کسی بھی زبان میں بول کر یا لکھ کر سوال پوچھیں۔ ہر جواب کو سننے کے لیے بول کر سنیں دبائیں۔",
  tutorPlaceholder:
    "جماعت 9 فزکس، ایل ایل ایم، پی ایچ ڈی یا کوئی بھی سوال لکھیں...",
  tutorSendBtn: "پوچھیں",
  tutorListening: "سن رہا ہوں... صاف آواز میں بولیں",
  tutorVoiceStart: "آواز سے پوچھیں",
  tutorVoiceStop: "مائیک بند کریں",
  tutorVoiceUnsupported:
    "اس براؤزر میں آواز کی سہولت دستیاب نہیں۔ براہ کرم اپنا سوال لکھیں۔",
  tutorReadAloud: "بول کر سنیں",
  tutorStopReading: "روکیں",
  tutorClearChat: "نئی گفتگو",
  tutorThinking: "پاکٹ استاد آسان مرحلہ وار جواب لکھ رہا ہے...",
  tutorContextBanner: "سبق کی وضاحت:",
  tutorClearContext: "ہٹائیں",
  tutorStarterTitle: "یہ سوالات پوچھ کر دیکھیں:",
  tutorVoiceLangLabel: "بولنے کی زبان:",
  tutorQuickExplainAction: "آسان الفاظ میں قدم بہ قدم سمجھائیں",
  tutorQuickExampleAction: "روزمرہ کی آسان مثال دیں",
  certificatesTitle: "میرے مفت سرٹیفکیٹس",
  certificatesSubtitle:
    "کسی بھی سبق کے کوئز میں 60 فیصد یا زیادہ نمبر لے کر پرنٹ ایبل سرٹیفکیٹ حاصل کریں۔",
  certificatesEmptyTitle: "ابھی کوئی سرٹیفکیٹ نہیں بنا",
  certificatesEmptyBody:
    "کسی سبق کے آخر میں مشقی کوئز 60 فیصد یا زیادہ نمبروں سے پاس کریں اور اپنا سرٹیفکیٹ حاصل کریں۔",
  certificateFormalHeading: "سندِ تکمیل",
  certificateAwardedTo: "یہ سرٹیفکیٹ پیش کیا جاتا ہے",
  certificateForCompleting:
    "درج ذیل سبق اور امتحان کامیابی سے مکمل کرنے پر",
  certificateScoreText: "امتحانی اسکور",
  certificateIssuedOn: "تاریخِ اجراء",
  certificateIdLabel: "سرٹیفکیٹ نمبر",
  downloadPngBtn: "تصویر ڈاؤن لوڈ کریں",
  printCertBtn: "پرنٹ / پی ڈی ایف",
  closePreviewBtn: "بند کریں",
  previewCertBtn: "دیکھیں اور ڈاؤن لوڈ",
  passedBadge: "کامیاب",
  savedCountSingle: "سبق محفوظ ہے",
  savedCountPlural: "اسباق محفوظ ہیں",
};

export const UI_COPY: Record<string, UiCopy> = {
  en: EN_COPY,
  roman: ROMAN_COPY,
  ur: UR_COPY,
};

export function getUiCopy(language: Language): UiCopy {
  return UI_COPY[language] ?? EN_COPY;
}

export const TUTOR_STARTER_QUESTIONS: Record<string, string[]> = {
  en: [
    "Explain Newton's 2nd Law like I'm in Class 9.",
    "Explain LLM Constitutional Law separation of powers simply.",
    "How does gradient descent work in PhD Machine Learning?",
    "Give me a 3-line Python loop example and explain it.",
  ],
  roman: [
    "Class 9 Physics ka Newton's 2nd Law aasaan misal se samjhayein.",
    "Present Simple aur Present Continuous mein kya farq hai?",
    "LLM Constitutional Law mein separation of powers kya hota hai?",
    "Freelancing mein pehla order kaise lein?",
  ],
  ur: [
    "کلاس 9 فزکس کا نیوٹن کا دوسرا قانون آسان مثال سے سمجھائیں۔",
    "سائنس میں خلیہ (Cell) کیا ہوتا ہے؟",
    "قرآن تجوید کے بنیادی قواعد مختصراً بتائیں۔",
    "فری لانسنگ شروع کرنے کا آسان طریقہ بتائیں۔",
  ],
};

export function getStarterQuestions(
  language: Language,
  languageName: string
): string[] {
  if (TUTOR_STARTER_QUESTIONS[language]) {
    return TUTOR_STARTER_QUESTIONS[language];
  }
  return [
    `Explain fractions simply in ${languageName}.`,
    `Explain Class 9 Physics Newton's Laws in ${languageName}.`,
    `Explain how to write a Python loop in ${languageName}.`,
    `Explain Constitutional Law separation of powers in ${languageName}.`,
  ];
}

export const COURSE_SEARCH_EXAMPLES = [
  "Class 9 Physics",
  "LLM Constitutional Law",
  "PhD Machine Learning",
  "Mobile Repairing",
  "Quran Tajweed",
  "BSc Organic Chemistry",
];

export const EDUCATION_LEVEL_OPTIONS: Array<{
  id: EducationLevel;
  copyKey: keyof UiCopy;
}> = [
  { id: "all", copyKey: "levelAll" },
  { id: "school", copyKey: "levelSchool" },
  { id: "college", copyKey: "levelCollege" },
  { id: "bachelors", copyKey: "levelBachelors" },
  { id: "masters", copyKey: "levelMasters" },
  { id: "phd", copyKey: "levelPhd" },
  { id: "vocational", copyKey: "levelVocational" },
];
