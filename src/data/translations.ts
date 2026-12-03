import { EducationLevel, Language } from "../types/education";

export interface UiCopy {
  brandName: string;
  navHome: string;
  navOffline: string;
  navTutor: string;
  navCertificates: string;
  onlineStatusLabel: string;
  offlineReadyLabel: string;
  liteBoostLabel: string;
  installAppBtn: string;
  pwaBannerTitle: string;
  pwaBannerSub: string;
  pwaBigInstallBtn: string;
  pwaChromeGuideTitle: string;
  pwaChromeStep1: string;
  pwaChromeStep2: string;
  pwaIosStep1: string;
  pwaIosStep2: string;
  pwaDismissLabel: string;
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
  boardQuickChipsLabel: string;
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
  practicalBoardBtn: string;
  practicalBoardTitle: string;
  watchYoutubeOption: string;
  practicalBoardOption: string;
  playBoardBtn: string;
  pauseBoardBtn: string;
  nextStepBtn: string;
  prevStepBtn: string;
  replayBoardBtn: string;
  voiceOnLabel: string;
  voiceOffLabel: string;
  stepLabel: string;
  generatingBoardMsg: string;
  closeBoardBtn: string;
  offlineNotesHeading: string;
  saveOfflineBtn: string;
  savedOfflineBtn: string;
  removeOfflineBtn: string;
  keyTakeaways: string;
  stepGuideHeading: string;
  workedExample: string;
  practicalHandsOnHeading: string;
  practicalExerciseLabel: string;
  practicalProTipsLabel: string;
  conceptMapLabel: string;
  explainToMeBtn: string;
  readNotesAloudBtn: string;
  pauseReadingNotesBtn: string;
  resumeReadingNotesBtn: string;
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
  createdByDeveloper: string;
  developerTagline: string;
  learnLanguageHeading: string;
  learnLanguageSubheading: string;
  moreLanguagesBtn: string;
  generatingLangPackBtn: string;
  alphabetsTab: string;
  dailySentencesTab: string;
  speakingQuizTab: string;
  tapToHearLetter: string;
  closeLanguageLesson: string;
  tapAnyLanguageHint: string;
  nextSentencesBtn: string;
  listenAudioBtn: string;
  slowAudioBtn: string;
  speakNowBtn: string;
  listeningNowBtn: string;
  pronunciationMatched: string;
  pronunciationTryAgain: string;
  checkMeaningQuizTitle: string;
  playQuestionAudioBtn: string;
  levelBeginner: string;
  levelElementary: string;
  levelIntermediate: string;
  levelFluent: string;
  levelCompletedLabel: string;
  markLevelDoneBtn: string;
  girlsVocationalHeading: string;
  girlsVocationalSubheading: string;
  openingSkillMsg: string;
  openSkillBtn: string;
  syllabusHeading: string;
  zeroAuthBadge: string;
  zeroAuthShort: string;
  antiScamBanner: string;
  rateLimitWaitMsg: string;
  unsafeInputWarning: string;
  safeEduLinkNote: string;
  diplomaFormalHeading: string;
  diplomaGeneratorTitle: string;
  diplomaGeneratorSubtitle: string;
  studentNameLabel: string;
  fatherNameLabel: string;
  fatherNamePlaceholder: string;
  fatherNameDisplayPrefix: string;
  diplomaCourseLabel: string;
  diplomaCoursePlaceholder: string;
  gradeScoreLabel: string;
  issueDateLabel: string;
  officialSealLabel: string;
  generateDiplomaBtn: string;
  downloadPrintDiplomaBtn: string;
  govtBookOpenBtn: string;
  govtBookHeading: string;
  govtBookSubheading: string;
  govtBookTitleLabel: string;
  govtBookTitlePlaceholder: string;
  govtBookFileLabel: string;
  govtBookPasteLabel: string;
  govtBookPastePlaceholder: string;
  govtBookGenerateBtn: string;
  govtBookGeneratingBtn: string;
  govtBookSavedListTitle: string;
  govtBookOpenCourseBtn: string;
  govtBookAskTutorBtn: string;
  govtBookOfflineNote: string;
  govtBookFileTooLarge: string;
  govtBookPdfOfflineHint: string;
  apiNetworkFriendlyError: string;
  voiceSearchBtn: string;
  voiceSearchListening: string;
  aiVoiceTeacherHeading: string;
  voiceTeacherListenBtn: string;
  voiceTeacherPauseBtn: string;
  voiceTeacherResumeBtn: string;
  voiceTeacherStopBtn: string;
  voiceSpeedLabel: string;
  visualDiagramsHeading: string;
  visualDiagramsSub: string;
  videoSectionLabel: string;
  textbookChapterHeading: string;
  textbookGeneratingMsg: string;
  textbookObjectivesLabel: string;
  textbookExamplesLabel: string;
  textbookFormulasLabel: string;
  textbookSummaryLabel: string;
  textbookPracticeLabel: string;
  textbookShowAnswerBtn: string;
  textbookHideAnswerBtn: string;
  saveChapterOfflineBtn: string;
  savedChapterOfflineBtn: string;
  fontSizeLabel: string;
  videoEnglishTab: string;
  videoSelectedLangTab: string;
  videoSearchEnglishBtn: string;
  videoSearchLocalBtn: string;
  bilingualOriginalEnglishLabel: string;
  bilingualTeacherExplainLabel: string;
  bilingualModeBadge: string;
  englishOnlyModeBadge: string;
  textbookTranslationPassagesLabel: string;
  textbookShortQuestionsLabel: string;
  textbookSynonymsLabel: string;
  textbookMoralThemeLabel: string;
  boardQuickCheckLabel: string;
  boardTryExerciseHint: string;
  boardCorrectMsg: string;
  boardTryAgainMsg: string;
  translatingLessonMsg: string;
  pakBoardQuickHeading: string;
  visualGalleryHeading: string;
  visualGallerySub: string;
  studioTabVideo: string;
  studioTabVisuals: string;
  studioTabSteps: string;
  studioTabPractical: string;
  studioTabVoice: string;
  practicalHandsOnKicker: string;
  zoomImageBtn: string;
  closePreviewImageBtn: string;
}

const EN_COPY: UiCopy = {
  brandName: "Free Educational Complex AI",
  navHome: "Home",
  navOffline: "Offline Notes",
  navTutor: "AI Tutor",
  navCertificates: "Certificates",
  onlineStatusLabel: "Online",
  offlineReadyLabel: "Offline Ready",
  liteBoostLabel: "Lite · 2GB RAM Boost",
  installAppBtn: "Install App",
  pwaBannerTitle: "Install App (Download Mobile App)",
  pwaBannerSub: "Full-screen standalone app · Works offline · Ultra-lightweight",
  pwaBigInstallBtn: "Install Free Educational Complex AI App (100% Free & Offline)",
  pwaChromeGuideTitle: "2-Step Install Guide",
  pwaChromeStep1: "Step 1: Tap the 3 dots (⋮) or Share icon in your browser.",
  pwaChromeStep2: "Step 2: Tap \"Install App\" or \"Add to Home Screen\".",
  pwaIosStep1: "Step 1: Tap the Share icon or 3 dots (⋮) in your browser.",
  pwaIosStep2: "Step 2: Tap \"Add to Home Screen\" or \"Install App\".",
  pwaDismissLabel: "Dismiss install banner",
  allWorldLanguagesBtn: "All Languages",
  searchLanguagePlaceholder: "Search 60 world & regional languages...",
  noLanguageFound: "No matching language found",
  heroHeading: "Free Educational Complex AI — Grade 1 to PhD",
  heroSubheading:
    "Learn any school subject, university degree, coding, or skill in your own language. Ultra-lightweight for 2GB RAM phones and slow internet.",
  dataSaverHint: "Data-Saver Active · Works Online & Offline",
  searchCourseHeading: "Search Any Board Syllabus, Book, Course, or Degree",
  searchCoursePlaceholder:
    "e.g., Punjab Board Class 9 Physics, Federal Board Matric, CBSE Class 10, LLM Law...",
  generateCourseBtn: "Create Syllabus",
  generatingCourseBtn: "Fetching Syllabus...",
  suggestedTopicsLabel: "Popular topics:",
  boardQuickChipsLabel: "Auto Govt Board Syllabi:",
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
    "Tap Play Video only if you want to stream (~12 MB). Or switch to Visual Blackboard for zero heavy data.",
  videoSearchDesc:
    "Data-saver mode: Notes, Visual Blackboard & quiz work offline. Open YouTube lecture only if needed.",
  loadVideoBtn: "Play Video",
  watchOnYoutubeBtn: "Watch Lecture on YouTube",
  hideVideoBtn: "Switch to Notes-Only",
  notesOnlyMode: "Notes-Only Mode",
  practicalBoardBtn: "Practical / Visual Samjhein",
  practicalBoardTitle: "AI Live Visual Blackboard",
  watchYoutubeOption: "Watch YouTube Video",
  practicalBoardOption: "AI Step-by-Step Practical Board",
  playBoardBtn: "Play",
  pauseBoardBtn: "Pause",
  nextStepBtn: "Next Step",
  prevStepBtn: "Prev",
  replayBoardBtn: "Replay",
  voiceOnLabel: "Voice On",
  voiceOffLabel: "Muted",
  stepLabel: "Step",
  generatingBoardMsg: "Preparing step-by-step visual blackboard...",
  closeBoardBtn: "Close Board",
  offlineNotesHeading: "Step-by-Step Easy Lesson Notes",
  saveOfflineBtn: "Save Full Lesson Offline",
  savedOfflineBtn: "Full Lesson Saved Offline",
  removeOfflineBtn: "Remove Offline Copy",
  keyTakeaways: "Key Points to Remember",
  stepGuideHeading: "Step-by-Step Easy Lesson Guide",
  workedExample: "Simple Example",
  practicalHandsOnHeading: "Practical Hands-On Exercise & Pro Tips",
  practicalExerciseLabel: "Real-World Practical Exercise",
  practicalProTipsLabel: "Pro Tips",
  conceptMapLabel: "Concept Map",
  explainToMeBtn: "Samajh Nahi Aaya? Ask AI",
  readNotesAloudBtn: "Listen (Read Aloud)",
  pauseReadingNotesBtn: "Pause",
  resumeReadingNotesBtn: "Resume",
  stopReadingNotesBtn: "Stop",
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
  offlineLibraryTitle: "Offline Saved Lessons",
  offlineLibrarySubtitle:
    "Watch Visual Blackboard steps, read notes, and take quizzes anytime with 0 internet.",
  searchOfflinePlaceholder: "Search saved lessons...",
  offlineEmptyTitle: "No offline lessons saved yet",
  offlineEmptyBody:
    'Open any lesson and tap "Save Full Lesson Offline" to watch Visual Blackboard slides, read notes, and take quizzes without internet.',
  savedOnLabel: "Saved",
  readOfflineBtn: "Open Offline Lesson",
  storageUsedLabel: "Local storage used",
  tutorTitle: "Samjhaye Mujhe — 24/7 AI Teacher",
  tutorSubtitle:
    "Speak, type, or open Visual Blackboard for step-by-step animated explanations.",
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
  createdByDeveloper:
    "Created by Salman Jatt • Free Education & AI Tools for Everyone",
  developerTagline: "Free lightweight learning for every student",
  learnLanguageHeading: "Learn Any Language (Zero to Fluent)",
  learnLanguageSubheading:
    "Tap any language below to open beginner alphabets, daily spoken sentences, normal & slow audio, and speaking practice quizzes.",
  moreLanguagesBtn: "More Languages (50+ World & Regional)...",
  generatingLangPackBtn: "Creating Language Pack...",
  alphabetsTab: "Alphabets & Basics",
  dailySentencesTab: "Daily Sentences",
  speakingQuizTab: "Speaking & Quiz",
  tapToHearLetter: "Tap any tile to hear pronunciation",
  closeLanguageLesson: "Close Lesson",
  tapAnyLanguageHint:
    "Tap any language button above to launch your interactive Zero-to-Fluent lesson.",
  nextSentencesBtn: "Next: Daily Sentences",
  listenAudioBtn: "Listen",
  slowAudioBtn: "Slow",
  speakNowBtn: "Speak Now",
  listeningNowBtn: "Listening...",
  pronunciationMatched: "Great pronunciation!",
  pronunciationTryAgain: "Good effort! Listen once more and repeat clearly.",
  checkMeaningQuizTitle: "Listening & Meaning Quiz",
  playQuestionAudioBtn: "Play Audio",
  levelBeginner: "01. Beginner",
  levelElementary: "02. Elementary",
  levelIntermediate: "03. Intermediate",
  levelFluent: "04. Fluent",
  levelCompletedLabel: "Completed",
  markLevelDoneBtn: "Complete Level",
  girlsVocationalHeading: "Girls Vocational & Parlor Skills (Hunar Seekhein)",
  girlsVocationalSubheading:
    "1-click practical courses with step-by-step syllabus, Visual Blackboard guide, video tutorials, and offline notes.",
  openingSkillMsg: "Preparing syllabus...",
  openSkillBtn: "Open Course",
  syllabusHeading: "Course Syllabus",
  zeroAuthBadge:
    "No Sign-Up • No Login • 100% Free Forever — We Never Ask For Your Email, Password, or Money",
  zeroAuthShort: "No Login · 100% Free",
  antiScamBanner: "Verified Official App — Never Pay Any Agent or Scammer",
  rateLimitWaitMsg:
    "Please wait a few seconds before sending another request.",
  unsafeInputWarning:
    "Please enter clean study text only (scripts or unsafe links are blocked).",
  safeEduLinkNote:
    "Verified educational links only — external scams & redirects are blocked.",
  diplomaFormalHeading: "Certificate of Diploma / Completion",
  diplomaGeneratorTitle: "Official Diploma & Course Certificate Generator",
  diplomaGeneratorSubtitle:
    "Completed any vocational skill, computer course, or school grade? Generate your official printable diploma with Father's Name, Grade, Certificate ID & Official Seal.",
  studentNameLabel: "Student Full Name",
  fatherNameLabel: "Father's Name",
  fatherNamePlaceholder: "e.g., Muhammad Tariq",
  fatherNameDisplayPrefix: "S/O · D/O",
  diplomaCourseLabel: "Course / Diploma Title",
  diplomaCoursePlaceholder:
    "e.g., Beauty Parlor & Makeup Diploma, Mobile Repairing, Class 10...",
  gradeScoreLabel: "Grade / Score",
  issueDateLabel: "Issue Date",
  officialSealLabel: "Official Seal · Free Educational Complex AI",
  generateDiplomaBtn: "Generate Official Diploma Certificate",
  downloadPrintDiplomaBtn: "Download / Print Certificate",
  govtBookOpenBtn: "Paste / Upload Custom Book Notes",
  govtBookHeading: "Govt Syllabus, Books & Notes Reader",
  govtBookSubheading:
    "Paste any textbook chapter or upload a .txt / .md / .pdf syllabus file. Instantly creates lessons, Visual Blackboard steps, MCQ quizzes, and AI Teacher support — even offline!",
  govtBookTitleLabel: "Book / Syllabus Title",
  govtBookTitlePlaceholder:
    "e.g., Punjab Class 9 Physics New Syllabus 2026, CSS Pakistan Affairs...",
  govtBookFileLabel: "Upload File (.pdf, .txt, .md — Max 3.5 MB)",
  govtBookPasteLabel: "Or Paste Book / Syllabus Notes Text",
  govtBookPastePlaceholder:
    "Paste chapter text, definitions, or government syllabus outline here...",
  govtBookGenerateBtn: "Create Lessons, Blackboard & Quiz",
  govtBookGeneratingBtn: "Reading Book & Creating Course...",
  govtBookSavedListTitle: "Your Uploaded Govt Books & Syllabi",
  govtBookOpenCourseBtn: "Study Lessons & Quiz",
  govtBookAskTutorBtn: "Ask AI Teacher",
  govtBookOfflineNote:
    "Saved locally on your phone — lessons, Visual Blackboard & MCQ quizzes work 100% offline.",
  govtBookFileTooLarge:
    "File is too large for 2GB RAM phones. Please choose a file under 3.5 MB or paste text.",
  govtBookPdfOfflineHint:
    "Scanned image PDF detected while offline. Connect briefly to extract text, or paste the chapter text below.",
  apiNetworkFriendlyError:
    "Unable to reach AI right now. Please check your internet or API key and try again.",
  voiceSearchBtn: "Speak to Search",
  voiceSearchListening: "Listening... speak clearly",
  aiVoiceTeacherHeading: "Listen to AI Teacher (AI Bol Kar Samjhaye)",
  voiceTeacherListenBtn: "Listen to AI Teacher",
  voiceTeacherPauseBtn: "Pause",
  voiceTeacherResumeBtn: "Resume",
  voiceTeacherStopBtn: "Stop",
  voiceSpeedLabel: "Speed",
  visualDiagramsHeading: "Visual Diagrams & Concept Images",
  visualDiagramsSub: "Tap any diagram card to hear it explained in your language.",
  videoSectionLabel: "Video Lecture",
  textbookChapterHeading: "Full Written Textbook Chapter",
  textbookGeneratingMsg: "Writing your detailed 800–1200 word textbook chapter...",
  textbookObjectivesLabel: "Learning Objectives",
  textbookExamplesLabel: "Real-Life Examples & Solved Steps",
  textbookFormulasLabel: "Key Formulas & Important Definitions",
  textbookSummaryLabel: "Quick Revision Summary",
  textbookPracticeLabel: "3 Practice Questions",
  textbookShowAnswerBtn: "Show Answer",
  textbookHideAnswerBtn: "Hide Answer",
  saveChapterOfflineBtn: "Save Chapter to Offline Notes",
  savedChapterOfflineBtn: "Chapter Saved Offline",
  fontSizeLabel: "Text Size",
  videoEnglishTab: "English Lecture",
  videoSelectedLangTab: "Urdu / Local Lecture",
  videoSearchEnglishBtn: "Watch English Lecture on YouTube",
  videoSearchLocalBtn: "Watch Lecture on YouTube",
  bilingualOriginalEnglishLabel: "Original English Text / Concept",
  bilingualTeacherExplainLabel: "Teacher Explanation & Translation",
  bilingualModeBadge: "Classroom Bilingual Mode (English + Local)",
  englishOnlyModeBadge: "Pure English Mode",
  textbookTranslationPassagesLabel: "Key Paragraphs — English & Translation",
  textbookShortQuestionsLabel: "Board-Pattern Short Questions & Answers",
  textbookSynonymsLabel: "Important Synonyms & Vocabulary",
  textbookMoralThemeLabel: "Moral & Central Theme",
  boardQuickCheckLabel: "Interactive Board Exercise",
  boardTryExerciseHint: "Tap the correct option to test your understanding:",
  boardCorrectMsg: "Correct! Great job.",
  boardTryAgainMsg: "Not quite — read the explanation and try again.",
  translatingLessonMsg: "Translating lesson & textbook into selected language...",
  pakBoardQuickHeading: "Pakistani Board Textbooks (PCTB · FBISE · Sindh · KPK):",
  visualGalleryHeading: "Topic Photo Gallery & Visual Cards",
  visualGallerySub: "Tap any picture to zoom in or listen to an explanation.",
  studioTabVideo: "1. Video",
  studioTabVisuals: "2. Images & Diagram",
  studioTabSteps: "3. Easy Steps",
  studioTabPractical: "4. Hands-On",
  studioTabVoice: "5. AI Voice",
  practicalHandsOnKicker: "Try It Yourself",
  zoomImageBtn: "Zoom",
  closePreviewImageBtn: "Close",
};

const ROMAN_COPY: UiCopy = {
  ...EN_COPY,
  brandName: "Free Educational Complex AI",
  navHome: "Home",
  navOffline: "Offline Notes",
  navTutor: "AI Ustaad",
  navCertificates: "Certificates",
  onlineStatusLabel: "Online",
  offlineReadyLabel: "Offline Ready",
  liteBoostLabel: "Lite · 2GB RAM Boost",
  installAppBtn: "App Install Karein",
  pwaBannerTitle: "Install App (Mobile App Download Karein)",
  pwaBannerSub: "Full-screen app · Offline chalti hai · 2GB RAM super-fast",
  pwaBigInstallBtn: "Install Free Educational Complex AI App (100% Free & Offline)",
  pwaChromeGuideTitle: "2-Step Install Guide",
  pwaChromeStep1: "Step 1: Browser mein 3 dots (⋮) ya Share icon par tap karein.",
  pwaChromeStep2: "Step 2: \"Install App\" ya \"Add to Home Screen\" par tap karein.",
  pwaIosStep1: "Step 1: Browser mein Share icon ya 3 dots (⋮) par tap karein.",
  pwaIosStep2: "Step 2: \"Add to Home Screen\" ya \"Install App\" par tap karein.",
  pwaDismissLabel: "Banner band karein",
  allWorldLanguagesBtn: "Tamam Zubanein",
  searchLanguagePlaceholder: "60 world aur regional zubanein talash karein...",
  noLanguageFound: "Koi zuban nahi mili",
  heroHeading: "Free Educational Complex AI — Class 1 se PhD Tak",
  heroSubheading:
    "School, College, University, LLM, PhD ya koi bhi hunar apni zuban mein seekhein. 2GB RAM phone aur slow net ke liye super-fast.",
  dataSaverHint: "Data-Saver On · Online aur Offline Dono Mein Chalti Hai",
  searchCourseHeading: "Koi Bhi Board Syllabus, Kitab, Course ya Degree Talash Karein",
  searchCoursePlaceholder:
    "Maslan: Punjab Board Class 9 Physics, Federal Board Matric, Sindh Board, CBSE...",
  generateCourseBtn: "Syllabus Banayein",
  generatingCourseBtn: "Syllabus Taiyar Ho Raha Hai...",
  suggestedTopicsLabel: "Mashhoor topics:",
  boardQuickChipsLabel: "Auto Govt Board Syllabus:",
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
    "Video dekhni ho to Play dabayein (~12 MB), ya bina data ke Visual Blackboard chalayein.",
  videoSearchDesc:
    "Data-saver mode: Notes, Visual Blackboard aur quiz offline tayyar hain.",
  loadVideoBtn: "Video Chalayein",
  watchOnYoutubeBtn: "YouTube Par Lecture Dekhein",
  hideVideoBtn: "Sirf Notes Dekhein",
  notesOnlyMode: "Sirf Notes Mode",
  practicalBoardBtn: "Practical / Visual Samjhein",
  practicalBoardTitle: "AI Live Visual Blackboard",
  watchYoutubeOption: "Watch YouTube Video",
  practicalBoardOption: "AI Step-by-Step Practical Board",
  playBoardBtn: "Chalayein",
  pauseBoardBtn: "Rokein",
  nextStepBtn: "Agla Step",
  prevStepBtn: "Pichla",
  replayBoardBtn: "Dobara",
  voiceOnLabel: "Awaaz On",
  voiceOffLabel: "Mute",
  stepLabel: "Step",
  generatingBoardMsg: "Step-by-step visual blackboard tayyar ho raha hai...",
  closeBoardBtn: "Board Band Karein",
  offlineNotesHeading: "Qadam-ba-Qadam Aasaan Sabaq Notes",
  saveOfflineBtn: "Save Full Lesson Offline",
  savedOfflineBtn: "Poora Sabaq Offline Save Hai",
  removeOfflineBtn: "Offline Copy Hatayein",
  keyTakeaways: "Yaad Rakhne Wali Ahem Baatein",
  stepGuideHeading: "Qadam-ba-Qadam Aasaan Sabaq (Step-by-Step)",
  workedExample: "Aasaan Misal",
  practicalHandsOnHeading: "Practical Hands-On Mashq aur Pro Tips",
  practicalExerciseLabel: "Rozmarra Amli Mashq (Practical Exercise)",
  practicalProTipsLabel: "Ustaad ki Pro Tips",
  conceptMapLabel: "Tasawwurati Khaka (Concept Map)",
  explainToMeBtn: "Samajh Nahi Aaya? AI se Poochein",
  readNotesAloudBtn: "Bol Kar Sunayein (Read Aloud)",
  pauseReadingNotesBtn: "Rokein",
  resumeReadingNotesBtn: "Dobara Chalayein",
  stopReadingNotesBtn: "Band Karein",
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
  offlineLibraryTitle: "Offline Save Kiye Hue Asbaaq",
  offlineLibrarySubtitle:
    "Bina internet Visual Blackboard chalayein, notes parhein aur quiz hal karein.",
  searchOfflinePlaceholder: "Save kiye asbaaq talash karein...",
  offlineEmptyTitle: "Abhi koi sabaq offline save nahi hai",
  offlineEmptyBody:
    'Kisi bhi sabaq ko khol kar "Save Full Lesson Offline" par tap karein taake bina internet parh sakein.',
  savedOnLabel: "Save tareekh",
  readOfflineBtn: "Offline Sabaq Kholein",
  storageUsedLabel: "Phone storage istemal",
  tutorTitle: "Samjhaye Mujhe — 24/7 AI Ustaad",
  tutorSubtitle:
    "Bol kar ya likh kar poochein, ya Visual Blackboard par step-by-step samjhein.",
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
  createdByDeveloper:
    "Created by Salman Jatt • Free Education & AI Tools for Everyone",
  developerTagline: "Har talib-e-ilm ke liye muft aur tez taleem",
  learnLanguageHeading: "Learn Any Language (Zero to Fluent)",
  learnLanguageSubheading:
    "Kisi bhi zuban par tap karein aur Beginner alphabets, rozmarra jumle, tez/aahista audio aur speaking quiz shuru karein.",
  moreLanguagesBtn: "Mazeed Zubanein (50+ World & Regional)...",
  generatingLangPackBtn: "Zuban Course Ban Raha Hai...",
  alphabetsTab: "Haroof & Basics",
  dailySentencesTab: "Rozmarra Jumle",
  speakingQuizTab: "Speaking & Quiz",
  tapToHearLetter: "Talaffuz sunne ke liye kisi bhi harf par tap karein",
  closeLanguageLesson: "Band Karein",
  tapAnyLanguageHint:
    "Upar kisi bhi zuban par tap karein aur foran Zero-to-Fluent sabaq shuru karein.",
  nextSentencesBtn: "Agla: Rozmarra Jumle",
  listenAudioBtn: "Sunein",
  slowAudioBtn: "Aahista",
  speakNowBtn: "Ab Bolein",
  listeningNowBtn: "Sun Raha Hoon...",
  pronunciationMatched: "Zabardast! Aap ka talaffuz bilkul sahi raha.",
  pronunciationTryAgain: "Acha try! Ek baar phir sun kar saaf doharayein.",
  checkMeaningQuizTitle: "Sun Kar Matlab Pechanein Quiz",
  playQuestionAudioBtn: "Awaaz Chalayein",
  levelBeginner: "01. Beginner",
  levelElementary: "02. Elementary",
  levelIntermediate: "03. Intermediate",
  levelFluent: "04. Fluent",
  levelCompletedLabel: "Mukammal",
  markLevelDoneBtn: "Level Mukammal Karein",
  girlsVocationalHeading: "Girls Vocational & Parlor Skills (Hunar Seekhein)",
  girlsVocationalSubheading:
    "1-click practical courses — step-by-step syllabus, Visual Blackboard, video tutorials aur offline notes ke sath.",
  openingSkillMsg: "Syllabus tayyar ho raha hai...",
  openSkillBtn: "Course Kholein",
  syllabusHeading: "Course Syllabus",
  zeroAuthBadge:
    "No Sign-Up • No Login • 100% Free Forever — We Never Ask For Your Email, Password, or Money",
  zeroAuthShort: "Bina Login · 100% Muft",
  antiScamBanner: "Verified Official App — Never Pay Any Agent or Scammer",
  rateLimitWaitMsg:
    "Meherbani farma kar aglay sawal se pehle chand second intezar karein.",
  unsafeInputWarning:
    "Sirf saaf taleemi sawal likhein — scripts aur mashkook links block hain.",
  safeEduLinkNote:
    "Sirf verified taleemi links chaltay hain — scam links block hain.",
  diplomaFormalHeading: "Certificate of Diploma / Completion",
  diplomaGeneratorTitle: "Official Diploma aur Course Certificate Generator",
  diplomaGeneratorSubtitle:
    "Beauty Parlor, Mehndi, Mobile Repairing, Computer ya School Grade mukammal kiya? Walid ka naam, Grade, Certificate ID aur Official Seal ke sath diploma banayein.",
  studentNameLabel: "Talib-e-Ilm ka Poora Naam",
  fatherNameLabel: "Walid ka Naam (Father's Name)",
  fatherNamePlaceholder: "Maslan: Muhammad Tariq",
  fatherNameDisplayPrefix: "S/O · D/O",
  diplomaCourseLabel: "Course / Diploma ka Naam",
  diplomaCoursePlaceholder:
    "Maslan: Beauty Parlor Diploma, Mobile Repairing, Class 10...",
  gradeScoreLabel: "Grade / Score",
  issueDateLabel: "Tareekh-e-Ijra (Issue Date)",
  officialSealLabel: "Official Seal · Free Educational Complex AI",
  generateDiplomaBtn: "Official Diploma Certificate Banayein",
  downloadPrintDiplomaBtn: "Download / Print Certificate",
  govtBookOpenBtn: "Paste / Upload Custom Book Notes",
  govtBookHeading: "Govt Syllabus, Kitab aur Notes Reader",
  govtBookSubheading:
    "Naya sarkaari syllabus ya kitab ka text paste karein ya .pdf / .txt file upload karein. Foran Lessons, Visual Blackboard, MCQ Quiz aur AI Ustaad tayyar — offline bhi!",
  govtBookTitleLabel: "Kitab / Syllabus ka Naam",
  govtBookTitlePlaceholder:
    "Maslan: Punjab Class 9 Physics New Book, Matric English Notes...",
  govtBookFileLabel: "File Upload Karein (.pdf, .txt, .md — Max 3.5 MB)",
  govtBookPasteLabel: "Ya Kitab / Syllabus ka Text Yahan Paste Karein",
  govtBookPastePlaceholder:
    "Kitab ka chapter, definitions ya sarkaari syllabus yahan paste karein...",
  govtBookGenerateBtn: "Lessons, Blackboard aur Quiz Banayein",
  govtBookGeneratingBtn: "Kitab Parh Kar Course Ban Raha Hai...",
  govtBookSavedListTitle: "Aap Ki Upload Ki Hui Kitabein aur Syllabi",
  govtBookOpenCourseBtn: "Asbaaq aur Quiz Kholein",
  govtBookAskTutorBtn: "AI Ustaad se Samjhein",
  govtBookOfflineNote:
    "Phone mein mahfooz — asbaaq, Visual Blackboard aur MCQs 100% offline chalte hain.",
  govtBookFileTooLarge:
    "File bari hai. 2GB RAM phone ke liye 3.5 MB se choti file chunein ya text paste karein.",
  govtBookPdfOfflineHint:
    "Ye scanned PDF lagti hai aur internet band hai. Text extract karne ke liye net on karein ya text paste karein.",
  apiNetworkFriendlyError:
    "Abhi AI se rabta nahi ho saka. Apna internet ya API key check karein aur dobara koshish karein.",
  voiceSearchBtn: "Bol Kar Search",
  voiceSearchListening: "Sun raha hoon... apni zuban mein bolein",
  aiVoiceTeacherHeading: "AI Bol Kar Samjhaye — Listen Mode",
  voiceTeacherListenBtn: "AI Bol Kar Samjhaye",
  voiceTeacherPauseBtn: "Rokein",
  voiceTeacherResumeBtn: "Dobara Chalayein",
  voiceTeacherStopBtn: "Band Karein",
  voiceSpeedLabel: "Raftaar",
  visualDiagramsHeading: "Image Ke Zariye Samjhein (Visual Diagrams)",
  visualDiagramsSub: "Kisi bhi tasveer ya khake par tap karein aur awaaz mein sunein.",
  videoSectionLabel: "Video Ke Zariye Seekhein",
  textbookChapterHeading: "Kitaab Ki Tarah Likha Hua Chapter",
  textbookGeneratingMsg: "Aap ke liye tafseeli kitaabi chapter likha ja raha hai...",
  textbookObjectivesLabel: "Seekhne Ke Maqasid (Objectives)",
  textbookExamplesLabel: "Rozmarra Misalein aur Hal Shuda Sawalat",
  textbookFormulasLabel: "Ahem Formulas aur Tareefein",
  textbookSummaryLabel: "Mukhtasar Khulasa (Quick Revision)",
  textbookPracticeLabel: "3 Mashqi Sawalat (Practice Questions)",
  textbookShowAnswerBtn: "Jawab Dekhein",
  textbookHideAnswerBtn: "Jawab Chhupayein",
  saveChapterOfflineBtn: "Save Chapter to Offline Notes",
  savedChapterOfflineBtn: "Chapter Offline Save Hai",
  fontSizeLabel: "Likhai Size",
  videoEnglishTab: "English Lecture",
  videoSelectedLangTab: "Apni Zuban Lecture",
  videoSearchEnglishBtn: "YouTube Par English Lecture Dekhein",
  videoSearchLocalBtn: "YouTube Par Apni Zuban Mein Dekhein",
  bilingualOriginalEnglishLabel: "Asal English Jumla / Sabaq",
  bilingualTeacherExplainLabel: "Ustaad ki Wazahat aur Tarjuma",
  bilingualModeBadge: "Teacher Style (English + Roman Urdu)",
  englishOnlyModeBadge: "Pure English Mode",
  textbookTranslationPassagesLabel: "Ahem Paragraphs — English aur Tarjuma",
  textbookShortQuestionsLabel: "Board Imtehan ke Short Questions & Answers",
  textbookSynonymsLabel: "Ahem Synonyms aur Alfaaz Maani",
  textbookMoralThemeLabel: "Akhlaqi Sabaq aur Markazi Khayal (Theme)",
  boardQuickCheckLabel: "Interactive Board Mashq",
  boardTryExerciseHint: "Sahi jawab par tap karein aur check karein:",
  boardCorrectMsg: "Shabash! Bilkul sahi jawab.",
  boardTryAgainMsg: "Dobara sochein — neeche wazahat dekhein.",
  translatingLessonMsg: "Sabaq aur kitab ko aap ki zuban mein tarjuma kiya ja raha hai...",
  pakBoardQuickHeading: "Pakistani Board Kitabein (Class 7 · 9 · 10 · 1st/2nd Year):",
  visualGalleryHeading: "Asal Tasaveer aur Visual Gallery",
  visualGallerySub: "Kisi bhi tasveer par tap karein taake bara dekhein ya awaaz mein sunein.",
  studioTabVideo: "1. Video",
  studioTabVisuals: "2. Tasaveer o Khaka",
  studioTabSteps: "3. Aasaan Steps",
  studioTabPractical: "4. Practical",
  studioTabVoice: "5. AI Samjhaye",
  practicalHandsOnKicker: "Ab Khud Karke Dekhein",
  zoomImageBtn: "Bara Dekhein",
  closePreviewImageBtn: "Band Karein",
};

const UR_COPY: UiCopy = {
  ...EN_COPY,
  brandName: "Free Educational Complex AI",
  navHome: "ہوم",
  navOffline: "آف لائن نوٹس",
  navTutor: "اے آئی استاد",
  navCertificates: "اسناد",
  onlineStatusLabel: "آن لائن",
  offlineReadyLabel: "آف لائن موڈ",
  liteBoostLabel: "لائٹ · 2GB ریم بوسٹ",
  installAppBtn: "ایپ انسٹال کریں",
  pwaBannerTitle: "ایپ انسٹال کریں (موبائل ایپ ڈاؤن لوڈ)",
  pwaBannerSub: "فل اسکرین اسٹینڈ الون ایپ · آف لائن چلتی ہے · کم ریم کے لیے تیز",
  pwaBigInstallBtn: "Install Free Educational Complex AI App (100% Free & Offline)",
  pwaChromeGuideTitle: "ایپ انسٹال کرنے کے 2 آسان مراحل",
  pwaChromeStep1: "مرحلہ 1: براؤزر میں 3 نقطوں (⋮) یا Share آئیکن پر ٹیپ کریں۔",
  pwaChromeStep2: "مرحلہ 2: \"Install App\" یا \"Add to Home Screen\" پر ٹیپ کریں۔",
  pwaIosStep1: "مرحلہ 1: براؤزر میں Share آئیکن یا 3 نقطوں (⋮) پر ٹیپ کریں۔",
  pwaIosStep2: "مرحلہ 2: \"Add to Home Screen\" یا \"Install App\" پر ٹیپ کریں۔",
  pwaDismissLabel: "بینر بند کریں",
  allWorldLanguagesBtn: "تمام زبانیں",
  searchLanguagePlaceholder: "60 عالمی اور علاقائی زبانیں تلاش کریں...",
  noLanguageFound: "کوئی زبان نہیں ملی",
  heroHeading: "Free Educational Complex AI — جماعت 1 سے پی ایچ ڈی تک",
  heroSubheading:
    "اسکول، کالج، یونیورسٹی، ایل ایل ایم، پی ایچ ڈی یا کوئی بھی ہنر اپنی زبان میں سیکھیں۔ کم ریم والے فون اور سست انٹرنیٹ کے لیے تیز ترین ایپ۔",
  dataSaverHint: "ڈیٹا سیور فعال · آن لائن اور آف لائن مکمل دستیاب",
  searchCourseHeading: "کوئی بھی بورڈ نصاب، کتاب، کورس یا ڈگری تلاش کریں",
  searchCoursePlaceholder:
    "مثال: Punjab Board Class 9 Physics، Federal Board Matric، CBSE، LLM...",
  generateCourseBtn: "نصاب بنائیں",
  generatingCourseBtn: "نصاب تیار ہو رہا ہے...",
  suggestedTopicsLabel: "مشہور موضوعات:",
  boardQuickChipsLabel: "خودکار بورڈ نصاب:",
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
    "ویڈیو دیکھنے کے لیے پلے دبائیں (~12 ایم بی)، یا بغیر ڈیٹا کے بصری بلیک بورڈ چلائیں۔",
  videoSearchDesc:
    "ڈیٹا سیور موڈ: نوٹس، بلیک بورڈ اور کوئز آف لائن دستیاب ہیں۔ ضرورت پر یوٹیوب لیکچر کھولیں۔",
  loadVideoBtn: "ویڈیو چلائیں",
  watchOnYoutubeBtn: "یوٹیوب پر لیکچر دیکھیں",
  hideVideoBtn: "صرف نوٹس دیکھیں",
  notesOnlyMode: "صرف نوٹس موڈ",
  practicalBoardBtn: "عملی اور بصری بلیک بورڈ",
  practicalBoardTitle: "اے آئی لائیو بصری بلیک بورڈ",
  watchYoutubeOption: "یوٹیوب ویڈیو دیکھیں",
  practicalBoardOption: "اے آئی مرحلہ وار پریکٹیکل بورڈ",
  playBoardBtn: "چلائیں",
  pauseBoardBtn: "روکیں",
  nextStepBtn: "اگلا مرحلہ",
  prevStepBtn: "پچھلا",
  replayBoardBtn: "دوبارہ",
  voiceOnLabel: "آواز آن",
  voiceOffLabel: "خاموش",
  stepLabel: "مرحلہ",
  generatingBoardMsg: "مرحلہ وار بصری بلیک بورڈ تیار ہو رہا ہے...",
  closeBoardBtn: "بورڈ بند کریں",
  offlineNotesHeading: "مرحلہ وار آسان سبق نوٹس",
  saveOfflineBtn: "پورا سبق آف لائن محفوظ کریں",
  savedOfflineBtn: "پورا سبق آف لائن محفوظ ہے",
  removeOfflineBtn: "آف لائن کاپی ہٹائیں",
  keyTakeaways: "یاد رکھنے کے اہم نکات",
  stepGuideHeading: "مرحلہ وار آسان سبق (Step-by-Step)",
  workedExample: "آسان مثال",
  practicalHandsOnHeading: "عملی مشق اور پروفیشنل ٹپس (Practical Section)",
  practicalExerciseLabel: "حقیقی عملی مشق (Practical Exercise)",
  practicalProTipsLabel: "اہم پرو ٹپس (Pro Tips)",
  conceptMapLabel: "تصوراتی خاکہ (Concept Map)",
  explainToMeBtn: "سمجھ نہیں آیا؟ اے آئی سے پوچھیں",
  readNotesAloudBtn: "بول کر سنیں (Read Aloud)",
  pauseReadingNotesBtn: "وقفہ",
  resumeReadingNotesBtn: "جاری رکھیں",
  stopReadingNotesBtn: "بند کریں",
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
  offlineLibraryTitle: "آف لائن محفوظ شدہ اسباق",
  offlineLibrarySubtitle:
    "بغیر انٹرنیٹ بصری بلیک بورڈ دیکھیں، نوٹس پڑھیں اور کوئز حل کریں۔",
  searchOfflinePlaceholder: "محفوظ اسباق تلاش کریں...",
  offlineEmptyTitle: "ابھی کوئی سبق آف لائن محفوظ نہیں ہے",
  offlineEmptyBody:
    'کسی بھی سبق کو کھول کر "پورا سبق آف لائن محفوظ کریں" پر ٹیپ کریں تاکہ بغیر انٹرنیٹ پڑھ سکیں۔',
  savedOnLabel: "محفوظ تاریخ",
  readOfflineBtn: "آف لائن سبق کھولیں",
  storageUsedLabel: "فون اسٹوریج استعمال",
  tutorTitle: "سمجھائیں مجھے — 24/7 اے آئی استاد",
  tutorSubtitle:
    "بول کر یا لکھ کر پوچھیں، یا بصری بلیک بورڈ پر مرحلہ وار سمجھیں۔",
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
  createdByDeveloper:
    "Created by Salman Jatt • Free Education & AI Tools for Everyone",
  developerTagline: "ہر طالب علم کے لیے مفت اور تیز رفتار تعلیم",
  learnLanguageHeading: "کوئی بھی زبان سیکھیں (Zero to Fluent)",
  learnLanguageSubheading:
    "نیچے کسی بھی زبان پر ٹیپ کریں اور حروفِ تہجی، روزمرہ جملے، تیز/آہستہ تلفظ آڈیو اور بولنے کی مشق فوراً شروع کریں۔",
  moreLanguagesBtn: "مزید زبانیں (50+ عالمی و علاقائی)...",
  generatingLangPackBtn: "زبان کورس تیار ہو رہا ہے...",
  alphabetsTab: "حروف اور بنیادی باتیں",
  dailySentencesTab: "روزمرہ جملے",
  speakingQuizTab: "بولنے کی مشق اور کوئز",
  tapToHearLetter: "تلفظ سننے کے لیے کسی بھی حرف پر ٹیپ کریں",
  closeLanguageLesson: "بند کریں",
  tapAnyLanguageHint:
    "اوپر کسی بھی زبان کے بٹن پر ٹیپ کر کے فوری طور پر سبق شروع کریں۔",
  nextSentencesBtn: "اگلا: روزمرہ جملے",
  listenAudioBtn: "سنیں",
  slowAudioBtn: "آہستہ",
  speakNowBtn: "بولیں",
  listeningNowBtn: "سن رہا ہوں...",
  pronunciationMatched: "شاباش! آپ کا تلفظ بہت عمدہ ہے۔",
  pronunciationTryAgain: "اچھی کوشش! ایک بار پھر سن کر صاف دہرائیں۔",
  checkMeaningQuizTitle: "سن کر مطلب پہچاننے کا کوئز",
  playQuestionAudioBtn: "آڈیو سنیں",
  levelBeginner: "01. ابتدائی",
  levelElementary: "02. بنیادی",
  levelIntermediate: "03. درمیانی",
  levelFluent: "04. روانی",
  levelCompletedLabel: "مکمل",
  markLevelDoneBtn: "لیول مکمل کریں",
  girlsVocationalHeading: "لڑکیوں کے ہنر اور پارلر اسکلز (ہنر سیکھیں)",
  girlsVocationalSubheading:
    "1 کلک پریکٹیکل کورسز — مکمل نصاب، بصری بلیک بورڈ گائیڈ، ویڈیو لیکچرز اور آف لائن نوٹس کے ساتھ۔",
  openingSkillMsg: "نصاب تیار ہو رہا ہے...",
  openSkillBtn: "کورس کھولیں",
  syllabusHeading: "کورس کا نصاب",
  zeroAuthBadge:
    "No Sign-Up • No Login • 100% Free Forever — We Never Ask For Your Email, Password, or Money",
  zeroAuthShort: "بغیر لاگ ان · 100% مفت",
  antiScamBanner: "Verified Official App — Never Pay Any Agent or Scammer",
  rateLimitWaitMsg:
    "براہ کرم اگلی درخواست بھیجنے سے پہلے چند سیکنڈ انتظار کریں۔",
  unsafeInputWarning:
    "براہ کرم صرف صاف تعلیمی متن لکھیں — اسکرپٹ یا مشکوک لنکس بلاک ہیں۔",
  safeEduLinkNote:
    "صرف تصدیق شدہ تعلیمی لنکس چلتے ہیں — اسکیم اور جعلی لنکس بلاک ہیں۔",
  diplomaFormalHeading: "سرٹیفکیٹ آف ڈپلومہ / سندِ تکمیل",
  diplomaGeneratorTitle: "آفیشل ڈپلومہ اور کورس سرٹیفکیٹ جنریٹر",
  diplomaGeneratorSubtitle:
    "بیوٹی پارلر، مہندی، موبائل ریپئرنگ، کمپیوٹر یا اسکول کلاس مکمل کی؟ والد کا نام، گریڈ، سرٹیفکیٹ آئی ڈی اور آفیشل مہر کے ساتھ ڈپلومہ بنائیں۔",
  studentNameLabel: "طالب علم کا پورا نام",
  fatherNameLabel: "والد کا نام",
  fatherNamePlaceholder: "مثال: محمد طارق",
  fatherNameDisplayPrefix: "ولد / بنت",
  diplomaCourseLabel: "کورس / ڈپلومہ کا عنوان",
  diplomaCoursePlaceholder:
    "مثال: بیوٹی پارلر ڈپلومہ، موبائل ریپئرنگ، جماعت دہم...",
  gradeScoreLabel: "گریڈ / نمبر",
  issueDateLabel: "تاریخِ اجراء",
  officialSealLabel: "آفیشل مہر · Free Educational Complex AI",
  generateDiplomaBtn: "آفیشل ڈپلومہ سرٹیفکیٹ بنائیں",
  downloadPrintDiplomaBtn: "ڈاؤن لوڈ / پرنٹ سرٹیفکیٹ",
  govtBookOpenBtn: "ذاتی کتاب یا نوٹس پیسٹ / اپ لوڈ کریں",
  govtBookHeading: "سرکاری نصاب، کتب اور نوٹس ریڈر",
  govtBookSubheading:
    "نیا سرکاری نصاب یا کتاب کا متن پیسٹ کریں یا .pdf / .txt فائل اپ لوڈ کریں۔ فوری طور پر اسباق، بصری بلیک بورڈ، کوئز اور اے آئی استاد تیار — آف لائن بھی!",
  govtBookTitleLabel: "کتاب / نصاب کا نام",
  govtBookTitlePlaceholder:
    "مثال: پنجاب کلاس 9 فزکس نیا نصاب 2026، میٹرک انگلش نوٹس...",
  govtBookFileLabel: "فائل اپ لوڈ کریں (.pdf, .txt, .md — زیادہ سے زیادہ 3.5 MB)",
  govtBookPasteLabel: "یا کتاب / نصاب کا متن یہاں پیسٹ کریں",
  govtBookPastePlaceholder:
    "کتاب کا باب، اہم تعریفیں یا سرکاری نصاب کا متن یہاں پیسٹ کریں...",
  govtBookGenerateBtn: "اسباق، بلیک بورڈ اور کوئز بنائیں",
  govtBookGeneratingBtn: "کتاب پڑھ کر کورس تیار ہو رہا ہے...",
  govtBookSavedListTitle: "آپ کی اپ لوڈ کردہ کتب اور نصاب",
  govtBookOpenCourseBtn: "اسباق اور کوئز کھولیں",
  govtBookAskTutorBtn: "اے آئی استاد سے سمجھیں",
  govtBookOfflineNote:
    "فون میں محفوظ — اسباق، بصری بلیک بورڈ اور کوئز 100% آف لائن چلتے ہیں۔",
  govtBookFileTooLarge:
    "فائل کا سائز بڑا ہے۔ براہ کرم 3.5 MB سے کم فائل منتخب کریں یا متن پیسٹ کریں۔",
  govtBookPdfOfflineHint:
    "یہ اسکین شدہ پی ڈی ایف ہے۔ ٹیکسٹ نکالنے کے لیے انٹرنیٹ آن کریں یا نیچے متن پیسٹ کریں۔",
  apiNetworkFriendlyError:
    "اس وقت اے آئی سے رابطہ نہیں ہو سکا۔ براہ کرم اپنا انٹرنیٹ یا API کی چیک کریں اور دوبارہ کوشش کریں۔",
  voiceSearchBtn: "بول کر تلاش کریں",
  voiceSearchListening: "سن رہا ہوں... اپنی زبان میں بولیں",
  aiVoiceTeacherHeading: "اے آئی بول کر سمجھائے (Listen Mode)",
  voiceTeacherListenBtn: "اے آئی استاد سے سنیں",
  voiceTeacherPauseBtn: "وقفہ",
  voiceTeacherResumeBtn: "جاری رکھیں",
  voiceTeacherStopBtn: "بند کریں",
  voiceSpeedLabel: "رفتار",
  visualDiagramsHeading: "تصاویر اور خاکوں سے سمجھیں",
  visualDiagramsSub: "کسی بھی خاکے پر ٹیپ کریں اور آواز میں سنیں۔",
  videoSectionLabel: "ویڈیو کے ذریعے سیکھیں",
  textbookChapterHeading: "کتاب کی طرح مکمل تحریری باب",
  textbookGeneratingMsg: "آپ کے لیے 800 سے 1200 الفاظ کا تفصیلی کتابی باب لکھا جا رہا ہے...",
  textbookObjectivesLabel: "سیکھنے کے مقاصد",
  textbookExamplesLabel: "روزمرہ مثالیں اور حل شدہ مراحل",
  textbookFormulasLabel: "اہم فارمولے اور تعریفیں",
  textbookSummaryLabel: "مختصر خلاصہ (دہرائی)",
  textbookPracticeLabel: "3 مشقی سوالات",
  textbookShowAnswerBtn: "جواب دیکھیں",
  textbookHideAnswerBtn: "جواب چھپائیں",
  saveChapterOfflineBtn: "پورا باب آف لائن محفوظ کریں",
  savedChapterOfflineBtn: "باب آف لائن محفوظ ہے",
  fontSizeLabel: "تحریر کا سائز",
  videoEnglishTab: "انگریزی لیکچر (English)",
  videoSelectedLangTab: "اردو لیکچر",
  videoSearchEnglishBtn: "یوٹیوب پر انگریزی لیکچر دیکھیں",
  videoSearchLocalBtn: "یوٹیوب پر اردو لیکچر دیکھیں",
  bilingualOriginalEnglishLabel: "اصل انگریزی عبارت / تصور",
  bilingualTeacherExplainLabel: "استاد کی وضاحت اور اردو ترجمہ",
  bilingualModeBadge: "استاد انداز (انگریزی + اردو ترجمہ)",
  englishOnlyModeBadge: "خالص انگریزی موڈ",
  textbookTranslationPassagesLabel: "اہم پیراگراف — انگریزی اور اردو ترجمہ",
  textbookShortQuestionsLabel: "بورڈ امتحان کے اہم مختصر سوالات و جوابات",
  textbookSynonymsLabel: "اہم الفاظ معنی اور مترادفات (Synonyms)",
  textbookMoralThemeLabel: "اخلاقی سبق اور مرکزی خیال",
  boardQuickCheckLabel: "بورڈ انٹرایکٹو مشق",
  boardTryExerciseHint: "اپنا جواب چیک کرنے کے لیے درست آپشن منتخب کریں:",
  boardCorrectMsg: "شاباش! بالکل درست جواب۔",
  boardTryAgainMsg: "دوبارہ کوشش کریں — نیچے وضاحت پڑھیں۔",
  translatingLessonMsg: "سبق اور کتاب کو منتخب زبان میں منتقل کیا جا رہا ہے...",
  pakBoardQuickHeading: "پاکستانی بورڈ نصاب (کلاس 7، 9، 10، فرسٹ ایئر، سیکنڈ ایئر):",
  visualGalleryHeading: "تصویری گیلری (اصل تصاویر اور بصری کارڈز)",
  visualGallerySub: "کسی بھی تصویر پر ٹیپ کر کے بڑا دیکھیں یا آواز میں وضاحت سنیں۔",
  studioTabVideo: "1. ویڈیو لیکچر",
  studioTabVisuals: "2. تصاویر و خاکہ",
  studioTabSteps: "3. آسان مراحل",
  studioTabPractical: "4. عملی مشق",
  studioTabVoice: "5. اے آئی استاد",
  practicalHandsOnKicker: "اب خود کر کے دیکھیں",
  zoomImageBtn: "بڑا دیکھیں",
  closePreviewImageBtn: "بند کریں",
};

const HI_COPY: UiCopy = {
  ...EN_COPY,
  navHome: "होम",
  navOffline: "ऑफ़लाइन नोट्स",
  navTutor: "एआई शिक्षक",
  navCertificates: "प्रमाणपत्र",
  onlineStatusLabel: "ऑनलाइन",
  offlineReadyLabel: "ऑफ़लाइन तैयार",
  searchCourseHeading: "कोई भी बोर्ड पाठ्यक्रम, किताब या विषय खोजें",
  generateCourseBtn: "पाठ्यक्रम बनाएं",
  generatingCourseBtn: "पाठ्यक्रम तैयार हो रहा है...",
  backToCourses: "पाठ्यक्रमों पर वापस",
  backToHome: "सभी विषय",
  aiVoiceTeacherHeading: "एआई शिक्षक से सुनें (Listen Mode)",
  voiceTeacherListenBtn: "एआई शिक्षक से सुनें",
  voiceTeacherPauseBtn: "रोकें",
  voiceTeacherResumeBtn: "जारी रखें",
  voiceTeacherStopBtn: "बंद करें",
  voiceSpeedLabel: "गति",
  visualDiagramsHeading: "चित्र और आरेख से समझें",
  videoSectionLabel: "वीडियो लेक्चर",
  videoEnglishTab: "English Lecture",
  videoSelectedLangTab: "हिन्दी व्याख्यान",
  textbookChapterHeading: "पूरा लिखित पाठ्यपुस्तक अध्याय",
  textbookObjectivesLabel: "सीखने के उद्देश्य",
  textbookExamplesLabel: "व्यावहारिक उदाहरण",
  textbookFormulasLabel: "मुख्य सूत्र और परिभाषाएं",
  textbookSummaryLabel: "त्वरित सारांश",
  textbookPracticeLabel: "अभ्यास प्रश्न",
  bilingualOriginalEnglishLabel: "मूल अंग्रेज़ी पाठ / अवधारणा",
  bilingualTeacherExplainLabel: "शिक्षक की व्याख्या और हिन्दी अनुवाद",
  bilingualModeBadge: "द्विभाषी शिक्षक मोड (English + हिन्दी)",
  textbookTranslationPassagesLabel: "मुख्य अनुच्छेद — अंग्रेज़ी और अनुवाद",
  textbookShortQuestionsLabel: "बोर्ड परीक्षा के लघु प्रश्न और उत्तर",
  textbookSynonymsLabel: "मुख्य शब्दावली और समानार्थी",
  textbookMoralThemeLabel: "नैतिक शिक्षा और मुख्य भाव",
  boardQuickCheckLabel: "इंटरैक्टिव बोर्ड अभ्यास",
  translatingLessonMsg: "पाठ को हिन्दी में अनुवाद किया जा रहा है...",
  offlineNotesHeading: "चरण-दर-चरण आसान पाठ नोट्स",
  stepGuideHeading: "चरण-दर-चरण अध्ययन (Step-by-Step)",
  practicalHandsOnHeading: "व्यावहारिक अभ्यास और प्रो टिप्स",
  practicalExerciseLabel: "व्यावहारिक अभ्यास (Practical Exercise)",
  practicalProTipsLabel: "प्रो टिप्स (Pro Tips)",
  conceptMapLabel: "कॉन्सेप्ट मैप",
  readNotesAloudBtn: "सुनें (Read Aloud)",
  pauseReadingNotesBtn: "रोकें",
  resumeReadingNotesBtn: "जारी रखें",
  stopReadingNotesBtn: "बंद करें",
  visualGalleryHeading: "विषय फोटो गैलरी और विज़ुअल कार्ड्स",
  visualGallerySub: "किसी भी चित्र को बड़ा देखने या सुनने के लिए टैप करें।",
  studioTabVideo: "1. वीडियो",
  studioTabVisuals: "2. चित्र और आरेख",
  studioTabSteps: "3. आसान चरण",
  studioTabPractical: "4. व्यावहारिक",
  studioTabVoice: "5. एआई आवाज़",
  practicalHandsOnKicker: "अब खुद करके देखें",
  zoomImageBtn: "ज़ूम करें",
  closePreviewImageBtn: "बंद करें",
};

const PA_COPY: UiCopy = {
  ...EN_COPY,
  navHome: "ہوم / ਘਰ",
  navOffline: "آف لائن نوٹس",
  navTutor: "اے آئی استاد",
  aiVoiceTeacherHeading: "اے آئی استاد توں سنو (پنجابی)",
  voiceTeacherListenBtn: "اے آئی استاد توں سنو",
  videoEnglishTab: "English Lecture",
  videoSelectedLangTab: "پنجابی لیکچر",
  textbookChapterHeading: "کتاب دا پورا لکھیا باب",
  textbookObjectivesLabel: "سکھن دے مقصد",
  textbookSummaryLabel: "مختصر خلاصہ",
  bilingualOriginalEnglishLabel: "اصل انگریزی عبارت",
  bilingualTeacherExplainLabel: "استاد دی وضاحت تے پنجابی ترجمہ",
  bilingualModeBadge: "استاد انداز (English + پنجابی)",
  textbookTranslationPassagesLabel: "اہم پیراگراف — انگریزی تے پنجابی ترجمہ",
  textbookShortQuestionsLabel: "بورڈ امتحان دے مختصر سوال جواب",
  textbookSynonymsLabel: "اہم لفظ تے معنی",
  textbookMoralThemeLabel: "اخلاقی سبق تے مرکزی خیال",
  boardQuickCheckLabel: "انٹرایکٹو بورڈ مشق",
  translatingLessonMsg: "سبق نوں پنجابی وچ تبدیل کیتا جا رہیا اے...",
  visualGalleryHeading: "تصویراں دی گیلری (Visual Gallery)",
  visualGallerySub: "کسی وی تصویر تے ٹیپ کر کے وڈا ویکھو یا آواز وچ سنو۔",
  studioTabVideo: "1. ویڈیو",
  studioTabVisuals: "2. تصویراں و خاکہ",
  studioTabSteps: "3. آسان مرحلے",
  studioTabPractical: "4. عملی مشق",
  studioTabVoice: "5. اے آئی استاد",
  practicalHandsOnKicker: "ہن آپ کر کے ویکھو",
  zoomImageBtn: "وڈا ویکھو",
  closePreviewImageBtn: "بند کرو",
};

const SD_COPY: UiCopy = {
  ...UR_COPY,
  aiVoiceTeacherHeading: "اي آءِ استاد کان ٻڌو (سنڌي)",
  voiceTeacherListenBtn: "اي آءِ استاد کان ٻڌو",
  videoSelectedLangTab: "سنڌي ليڪچر",
  bilingualOriginalEnglishLabel: "اصل انگريزي عبارت",
  bilingualTeacherExplainLabel: "استاد جي سمجهاڻي ۽ سنڌي ترجمو",
  bilingualModeBadge: "استاد انداز (English + سنڌي)",
  textbookTranslationPassagesLabel: "اهم پيراگراف — انگريزي ۽ سنڌي ترجمو",
  textbookShortQuestionsLabel: "بورڊ امتحان جا مختصر سوال ۽ جواب",
  textbookMoralThemeLabel: "اخلاقي سبق ۽ مرڪزي خيال",
  translatingLessonMsg: "سبق کي سنڌي ٻوليءَ ۾ ترجمو ڪيو پيو وڃي...",
};

const PS_COPY: UiCopy = {
  ...UR_COPY,
  aiVoiceTeacherHeading: "د AI استاد څخه واورئ (پښتو)",
  voiceTeacherListenBtn: "د AI استاد څخه واورئ",
  videoSelectedLangTab: "پښتو لیکچر",
  bilingualOriginalEnglishLabel: "اصلي انګلیسي متن",
  bilingualTeacherExplainLabel: "د استاد تشریح او پښتو ژباړه",
  bilingualModeBadge: "د استاد طریقه (English + پښتو)",
  textbookTranslationPassagesLabel: "مهم پراګرافونه — انګلیسي او پښتو ژباړه",
  textbookShortQuestionsLabel: "د بورډ ازموینې لنډې پوښتنې او ځوابونه",
  textbookMoralThemeLabel: "اخلاقي درس او مرکزي موضوع",
  translatingLessonMsg: "درس پښتو ژبې ته ژباړل کیږي...",
};

const AR_COPY: UiCopy = {
  ...EN_COPY,
  navHome: "الرئيسية",
  navOffline: "ملاحظات دون إنترنت",
  navTutor: "المعلم الذكي",
  navCertificates: "الشهادات",
  aiVoiceTeacherHeading: "استمع إلى المعلم الذكي",
  voiceTeacherListenBtn: "استمع الآن",
  voiceTeacherPauseBtn: "إيقاف مؤقت",
  voiceTeacherResumeBtn: "استئناف",
  voiceTeacherStopBtn: "إيقاف",
  videoSectionLabel: "محاضرة فيديو",
  videoEnglishTab: "English Lecture",
  videoSelectedLangTab: "شرح بالعربية",
  textbookChapterHeading: "الفصل النصي الكامل للكتاب",
  textbookObjectivesLabel: "أهداف التعلم",
  textbookSummaryLabel: "ملخص المراجعة السريعة",
  bilingualOriginalEnglishLabel: "النص الإنجليزي الأصلي",
  bilingualTeacherExplainLabel: "شرح المعلم والترجمة العربية",
  bilingualModeBadge: "الوضع ثنائي اللغة (English + العربية)",
  textbookTranslationPassagesLabel: "فقرات رئيسية — الإنجليزية والترجمة",
  textbookShortQuestionsLabel: "أسئلة وأجوبة قصيرة نمط الامتحان",
  textbookSynonymsLabel: "المفردات والمرادفات المهمة",
  textbookMoralThemeLabel: "الدرس الأخلاقي والفكرة الرئيسية",
  boardQuickCheckLabel: "تمرين تفاعلي على السبورة",
  translatingLessonMsg: "جارٍ ترجمة الدرس إلى العربية...",
  offlineNotesHeading: "ملاحظات الدرس السهلة خطوة بخطوة",
  stepGuideHeading: "دليل الدرس خطوة بخطوة",
  practicalHandsOnHeading: "التمرين العملي ونصائح مهمة",
  practicalExerciseLabel: "تمرين عملي تطبيقي",
  practicalProTipsLabel: "نصائح احترافية",
  conceptMapLabel: "خريطة المفاهيم",
  readNotesAloudBtn: "استمع للدرس",
  pauseReadingNotesBtn: "إيقاف مؤقت",
  resumeReadingNotesBtn: "استئناف",
  stopReadingNotesBtn: "إيقاف",
  visualGalleryHeading: "معرض الصور والبطاقات المرئية",
  visualGallerySub: "اضغط على أي صورة للتكبير أو الاستماع إلى الشرح.",
  studioTabVideo: "1. فيديو",
  studioTabVisuals: "2. صور ومخطط",
  studioTabSteps: "3. خطوات سهلة",
  studioTabPractical: "4. تطبيق عملي",
  studioTabVoice: "5. المعلم الصوتي",
  practicalHandsOnKicker: "جرّب بنفسك الآن",
  zoomImageBtn: "تكبير",
  closePreviewImageBtn: "إغلاق",
};

export const UI_COPY: Record<string, UiCopy> = {
  en: EN_COPY,
  roman: ROMAN_COPY,
  ur: UR_COPY,
  hi: HI_COPY,
  pa: PA_COPY,
  sd: SD_COPY,
  ps: PS_COPY,
  ar: AR_COPY,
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

export const BOARD_SYLLABUS_EXAMPLES = [
  "11th Class English Chapter 1 Button Button",
  "Punjab Board Class 9 Physics",
  "Class 10 English Punjab Board",
  "2nd Year English Punjab Board",
  "7th Class Urdu Book",
  "Federal Board Class 9 Chemistry",
  "Sindh Board Class 10 Math",
  "KPK Board Class 9 Biology",
];

export const COURSE_SEARCH_EXAMPLES = [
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
