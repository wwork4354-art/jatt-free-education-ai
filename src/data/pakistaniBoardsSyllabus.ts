export interface PakistaniBoardSyllabusMatch {
  id: string;
  boardLabel: string;
  classLabel: string;
  subjectLabel: string;
  matchedChapterHint?: string;
  syllabusOutline: string[];
  authoritativeContext: string;
  defaultYoutubeQueryEn: string;
  defaultYoutubeQueryLocal: string;
}

interface BoardCatalogEntry extends PakistaniBoardSyllabusMatch {
  keywords: RegExp[];
  chaptersByNumber?: Record<number, { title: string; author?: string; coreFacts: string }>;
}

const PAKISTANI_BOARD_CATALOG: BoardCatalogEntry[] = [
  {
    id: "pctb-11-english",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "11th Class / 1st Year (HSSC-I)",
    subjectLabel: "English Book I (Short Stories) & Book III (Plays & Poems)",
    syllabusOutline: [
      "Ch 1: Button, Button (Richard Matheson)",
      "Ch 2: Clearing in the Sky (Jesse Stuart)",
      "Ch 3: Dark They Were, and Golden-Eyed (Ray Bradbury)",
      "Ch 4: Thank You, M'am (Langston Hughes)",
      "Ch 5: The Piece of String (Guy de Maupassant)",
      "Ch 6: The Reward (Lord Dunsany)",
      "Ch 7: The Use of Force (William Carlos Williams)",
      "Ch 8: The Gulistan of Sa'di (Sheikh Sa'di)",
      "Ch 9: The Foolish Quack",
      "Ch 10: A Mild Attack of Locusts (Doris Lessing)",
      "Ch 11: I Have a Dream (Martin Luther King Jr.)",
      "Ch 12: The Gift of the Magi (O. Henry)",
      "Ch 13: God Be Praised (Ahmad Nadeem Qasmi)",
      "Ch 14: Overcoat (Ghulam Abbas)",
      "Ch 15: The Angel and the Author — and Others (Jerome K. Jerome)",
    ],
    authoritativeContext:
      "Official Punjab/FBISE 1st Year / 11th Class English Book I contains 15 short stories. Chapter 1 is strictly 'Button, Button' by Richard Matheson (characters: Norma Lewis, Arthur Lewis, Mr. Steward; plot: wooden box with push-button unit offering $50,000 if someone they don't know dies; moral: greed and moral corruption destroy human relationships). Include board-exam Summary, Paragraph Translation, Important Short Questions & Answers, Synonyms/MCQs, and Moral/Theme.",
    defaultYoutubeQueryEn: "11th class English chapter 1 Button Button summary English",
    defaultYoutubeQueryLocal: "1st year English chapter 1 Button Button Urdu translation Punjab Board",
    keywords: [
      /\b(11th|1st\s*year|first\s*year|xi|hssc[\s-]*1|inter\s*part[\s-]*1)\b.*\benglish\b/i,
      /\benglish\b.*\b(11th|1st\s*year|first\s*year|xi|hssc[\s-]*1)\b/i,
      /\bbutton[\s,]*button\b/i,
      /\brichard\s*matheson\b/i,
      /\bclearing\s+in\s+the\s+sky\b/i,
      /\bdark\s+they\s+were\b/i,
      /\bthank\s+you\s+m'?am\b/i,
      /\bpiece\s+of\s+string\b/i,
      /\buse\s+of\s+force\b/i,
      /\bgulistan\s+of\s+sa'?di\b/i,
      /\bgift\s+of\s+the\s+magi\b/i,
      /\bgod\s+be\s+praised\b/i,
    ],
    chaptersByNumber: {
      1: {
        title: "Chapter 1: Button, Button by Richard Matheson",
        author: "Richard Matheson",
        coreFacts:
          "Characters: Norma Lewis, Arthur Lewis, Mr. Steward. A small sealed wooden box with a glass dome and push-button is delivered to their New York apartment. Mr. Steward offers $50,000 if Norma pushes the button, claiming someone she does not know will die. Arthur refuses on moral grounds, calling it murder. Tempted by money, Norma pushes the button when Arthur is away; Arthur dies in a subway accident, and his life insurance pays $25,000 doubled for accident = $50,000. Mr. Steward calls and asks: 'My dear lady, do you really think you knew your husband?' Theme/Moral: Greed, selfishness, and unethical ambition ruin lives.",
      },
      2: {
        title: "Chapter 2: Clearing in the Sky by Jesse Stuart",
        author: "Jesse Stuart",
        coreFacts:
          "Jess's 70-year-old father defies doctors' warnings about a weak heart to clear and cultivate a secret fertile patch of land high on a steep mountain ridge, showing willpower, love of nature, and dignity of hard work.",
      },
      3: {
        title: "Chapter 3: Dark They Were, and Golden-Eyed by Ray Bradbury",
        author: "Ray Bradbury",
        coreFacts:
          "Harry Bittering and his family move to Mars to escape atomic war on Earth. Martian air, food, and climate gradually transform the settlers' physical appearance and identity into golden-eyed Martians.",
      },
      4: {
        title: "Chapter 4: Thank You, M'am by Langston Hughes",
        author: "Langston Hughes",
        coreFacts:
          "Roger tries to snatch Mrs. Luella Bates Washington Jones's purse to buy blue suede shoes. Instead of calling police, she takes him home, feeds him, gives him $10, and reforms him with kindness and trust.",
      },
      5: {
        title: "Chapter 5: The Piece of String by Guy de Maupassant",
        author: "Guy de Maupassant",
        coreFacts:
          "Master Hubert, a thrifty peasant in France, picks up a tiny piece of string in the market. His enemy Malandain accuses him of stealing a lost pocketbook. Even after the wallet is returned, people disbelieve Hubert, breaking his heart.",
      },
      6: {
        title: "Chapter 6: The Reward by Lord Dunsany",
        author: "Lord Dunsany",
        coreFacts:
          "Jorkens argues that determination beats mere opportunity, telling the story of Gorgios who spends years persevering to become Court Acrobat.",
      },
      7: {
        title: "Chapter 7: The Use of Force by William Carlos Williams",
        author: "William Carlos Williams",
        coreFacts:
          "A doctor examines young Mathilda Olson suspected of diphtheria. She resists violently; the doctor uses force to open her mouth and confirms the deadly disease to save her life.",
      },
    },
  },
  {
    id: "pctb-12-english",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "12th Class / 2nd Year (HSSC-II)",
    subjectLabel: "English Book II (Modern Prose & Heroes) & Goodbye, Mr. Chips",
    syllabusOutline: [
      "Ch 1: The Dying Sun (Sir James Jeans)",
      "Ch 2: Using the Scientific Method (Darrell Barnard & Lon Edwards)",
      "Ch 3: Why Boys Fail in College (Herbert E. Hawkes)",
      "Ch 4: End of Term (David Daiches)",
      "Ch 5: On Destroying Books (J.C. Squire)",
      "Ch 6: The Man Who Was a Hospital (Jerome K. Jerome)",
      "Ch 7: My Financial Career (Stephen Leacock)",
      "Ch 8: China's Way to Progress (Galeazzo Santini)",
      "Ch 9: Hunger and Population Explosion (Anna McKenzie)",
      "Ch 10: The Jewel of the World (Philip K. Hitti)",
      "Ch 11-15 Heroes: First Year at Harrow, Hitch-hiking Across the Sahara, Sir Alexander Fleming, Louis Pasteur, Mustafa Kamal",
      "Novel: Goodbye, Mr. Chips (James Hilton)",
    ],
    authoritativeContext:
      "Official Punjab/FBISE 2nd Year / 12th Class English Book II comprises 10 Modern Prose lessons (Ch 1 'The Dying Sun' by Sir James Jeans through Ch 10 'The Jewel of the World'), 5 Heroes essays (Ch 11-15 including Mustafa Kamal), plus the novel 'Goodbye, Mr. Chips' by James Hilton.",
    defaultYoutubeQueryEn: "12th class English chapter 1 The Dying Sun summary",
    defaultYoutubeQueryLocal: "2nd year English chapter 1 The Dying Sun Urdu translation",
    keywords: [
      /\b(12th|2nd\s*year|second\s*year|xii|hssc[\s-]*2|inter\s*part[\s-]*2)\b.*\benglish\b/i,
      /\benglish\b.*\b(12th|2nd\s*year|second\s*year|xii|hssc[\s-]*2)\b/i,
      /\bthe\s+dying\s+sun\b/i,
      /\bgoodbye\s*,?\s*mr\.?\s*chips\b/i,
      /\busing\s+the\s+scientific\s+method\b/i,
      /\bwhy\s+boys\s+fail\s+in\s+college\b/i,
    ],
    chaptersByNumber: {
      1: {
        title: "Chapter 1: The Dying Sun by Sir James Jeans",
        author: "Sir James Jeans",
        coreFacts:
          "Explains the vastness of the universe, millions of stars, how a wandering star pulled tidal matter from the sun to form planets including Earth, and the rare narrow temperature belt that supports life.",
      },
    },
  },
  {
    id: "pctb-9-english",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "9th Class (Matric Part-I / SSC-I)",
    subjectLabel: "English 9th Class",
    syllabusOutline: [
      "Unit 1: The Saviour of Mankind",
      "Unit 2: Patriotism",
      "Unit 3: Media and Its Impact",
      "Unit 4: Hazrat Asma (R.A)",
      "Unit 5: Daffodils (William Wordsworth)",
      "Unit 6: The Quaid's Vision and Pakistan",
      "Unit 7: Sultan Ahmad Masjid",
      "Unit 8: Stopping by Woods on a Snowy Evening (Robert Frost)",
      "Unit 9: All is Not Lost",
      "Unit 10: Drug Addiction",
      "Unit 11: Noise in the Environment",
      "Unit 12: Three Days to See (Helen Keller)",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 9 English textbook has 12 Units starting with Unit 1 'The Saviour of Mankind' (about the Holy Prophet Hazrat Muhammad SAW and pre-Islamic Arabia), Unit 2 'Patriotism', Unit 4 'Hazrat Asma (RA)', Unit 5 'Daffodils'.",
    defaultYoutubeQueryEn: "9th class English chapter 1 The Saviour of Mankind summary",
    defaultYoutubeQueryLocal: "9th class English chapter 1 Urdu translation Punjab Board",
    keywords: [
      /\b(9th|ninth|class\s*9|grade\s*9|matric\s*part[\s-]*1)\b.*\benglish\b/i,
      /\benglish\b.*\b(9th|ninth|class\s*9|grade\s*9)\b/i,
      /\bsaviour\s+of\s+mankind\b/i,
      /\bhazrat\s+asma\b/i,
      /\bsultan\s+ahmad\s+masjid\b/i,
    ],
    chaptersByNumber: {
      1: {
        title: "Unit 1: The Saviour of Mankind",
        coreFacts:
          "Describes pre-Islamic Arabia (land of charm and beauty, trade city of Makkah, eloquent Arabic poetry, age of ignorance), the spiritual solitude of Hazrat Muhammad (SAW) in Cave Hira, the first revelation (Surah Al-Alaq verses 1-5), and transformation of humanity.",
      },
    },
  },
  {
    id: "pctb-10-english",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "10th Class (Matric Part-II / SSC-II)",
    subjectLabel: "English 10th Class",
    syllabusOutline: [
      "Unit 1: Hazrat Muhammad (SAW) an Embodiment of Justice",
      "Unit 2: Chinese New Year",
      "Unit 3: Try Again (W.E. Hickson)",
      "Unit 4: First Aid",
      "Unit 5: The Rain (W.H. Davies)",
      "Unit 6: Television vs. Newspapers",
      "Unit 7: Little by Little One Walks Far!",
      "Unit 8: Peace (Dr. Hartmann)",
      "Unit 9: Selecting the Right Career",
      "Unit 10: A World Without Books",
      "Unit 11: Great Expectations (Charles Dickens)",
      "Unit 12: Population Growth and World Food Supplies",
      "Unit 13: Faithfulness",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 10 English textbook has 13 Units starting with Unit 1 'Hazrat Muhammad (SAW) an Embodiment of Justice', Unit 2 'Chinese New Year', Unit 3 'Try Again', Unit 4 'First Aid'.",
    defaultYoutubeQueryEn: "10th class English unit 1 Embodiment of Justice",
    defaultYoutubeQueryLocal: "10th class English chapter 1 Urdu translation Punjab Board",
    keywords: [
      /\b(10th|tenth|class\s*10|grade\s*10|matric\s*part[\s-]*2)\b.*\benglish\b/i,
      /\benglish\b.*\b(10th|tenth|class\s*10|grade\s*10)\b/i,
      /\bembodiment\s+of\s+justice\b/i,
      /\bchinese\s+new\s+year\b/i,
    ],
    chaptersByNumber: {
      1: {
        title: "Unit 1: Hazrat Muhammad (SAW) an Embodiment of Justice",
        coreFacts:
          "Highlights the supreme standard of justice practiced by Hazrat Muhammad (SAW) without bias toward rich, poor, friend, or foe — including the Quraish woman theft case, Black Stone placement, and equal justice for non-Muslims.",
      },
    },
  },
  {
    id: "pctb-9-physics",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "9th Class (Matric Part-I / SSC-I)",
    subjectLabel: "Physics 9th Class",
    syllabusOutline: [
      "Ch 1: Physical Quantities and Measurement",
      "Ch 2: Kinematics",
      "Ch 3: Dynamics",
      "Ch 4: Turning Effect of Forces",
      "Ch 5: Gravitation",
      "Ch 6: Work and Energy",
      "Ch 7: Properties of Matter",
      "Ch 8: Thermal Properties of Matter",
      "Ch 9: Transfer of Heat",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 9 Physics syllabus has 9 Chapters: Ch 1 Physical Quantities & Measurement (SI Base/Derived units, Vernier Callipers, Screw Gauge, Significant Figures), Ch 2 Kinematics (Equations of motion), Ch 3 Dynamics (Newton's 3 Laws, F=ma, Momentum, Friction), Ch 4 Turning Effect of Forces (Torque), Ch 5 Gravitation, Ch 6 Work & Energy, Ch 7 Properties of Matter, Ch 8 Thermal Properties, Ch 9 Transfer of Heat.",
    defaultYoutubeQueryEn: "Class 9 Physics Punjab Board lecture English",
    defaultYoutubeQueryLocal: "9th class Physics Punjab Board Urdu Hindi lecture",
    keywords: [
      /\b(9th|ninth|class\s*9|grade\s*9)\b.*\bphysics\b/i,
      /\bphysics\b.*\b(9th|ninth|class\s*9|grade\s*9)\b/i,
    ],
    chaptersByNumber: {
      1: {
        title: "Chapter 1: Physical Quantities and Measurement",
        coreFacts:
          "Covers physical quantities (base vs derived), 7 SI base units, prefixes, scientific notation, Vernier Callipers (least count 0.01 cm / 0.1 mm), Screw Gauge (least count 0.01 mm), Stopwatch, Physical Balance, and Significant Figures.",
      },
      2: {
        title: "Chapter 2: Kinematics",
        coreFacts:
          "Covers rest & motion, types of motion (translatory, rotatory, vibratory), scalars & vectors, speed/velocity/acceleration, distance-time & speed-time graphs, and the 3 equations of uniformly accelerated motion.",
      },
      3: {
        title: "Chapter 3: Dynamics",
        coreFacts:
          "Covers Force, Inertia, Momentum (p=mv), Newton's First, Second (F=ma), and Third Laws of Motion, Law of Conservation of Momentum, Friction, and Centripetal Force (Fc = mv^2/r).",
      },
    },
  },
  {
    id: "pctb-10-physics",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "10th Class (Matric Part-II / SSC-II)",
    subjectLabel: "Physics 10th Class",
    syllabusOutline: [
      "Ch 10: Simple Harmonic Motion and Waves",
      "Ch 11: Sound",
      "Ch 12: Geometrical Optics",
      "Ch 13: Electrostatics",
      "Ch 14: Current Electricity",
      "Ch 15: Electromagnetism",
      "Ch 16: Basic Electronics",
      "Ch 17: Information and Communication Technology",
      "Ch 18: Atomic and Nuclear Physics",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 10 Physics continues numbering from Chapter 10 (Simple Harmonic Motion & Waves) to Chapter 18 (Atomic & Nuclear Physics).",
    defaultYoutubeQueryEn: "Class 10 Physics Punjab Board lecture English",
    defaultYoutubeQueryLocal: "10th class Physics Punjab Board Urdu lecture",
    keywords: [
      /\b(10th|tenth|class\s*10|grade\s*10)\b.*\bphysics\b/i,
      /\bphysics\b.*\b(10th|tenth|class\s*10|grade\s*10)\b/i,
    ],
  },
  {
    id: "pctb-9-chemistry",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "9th Class (SSC-I)",
    subjectLabel: "Chemistry 9th Class",
    syllabusOutline: [
      "Ch 1: Fundamentals of Chemistry",
      "Ch 2: Structure of Atoms",
      "Ch 3: Periodic Table and Periodicity of Properties",
      "Ch 4: Structure of Molecules",
      "Ch 5: Physical States of Matter",
      "Ch 6: Solutions",
      "Ch 7: Electrochemistry",
      "Ch 8: Chemical Reactivity",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 9 Chemistry includes Ch 1 Fundamentals of Chemistry (branches, element/compound/mixture, mole, Avogadro's number 6.02x10^23), Ch 2 Structure of Atoms (Rutherford, Bohr, electronic configuration, isotopes), Ch 3 Periodic Table, Ch 4 Chemical Bonding.",
    defaultYoutubeQueryEn: "9th class Chemistry Punjab Board lecture English",
    defaultYoutubeQueryLocal: "9th class Chemistry Punjab Board Urdu lecture",
    keywords: [
      /\b(9th|ninth|class\s*9|grade\s*9)\b.*\bchemistry\b/i,
      /\bchemistry\b.*\b(9th|ninth|class\s*9|grade\s*9)\b/i,
    ],
  },
  {
    id: "pctb-9-biology",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "9th Class (SSC-I)",
    subjectLabel: "Biology 9th Class",
    syllabusOutline: [
      "Ch 1: Introduction to Biology",
      "Ch 2: Solving a Biological Problem",
      "Ch 3: Biodiversity",
      "Ch 4: Cells and Tissues",
      "Ch 5: Cell Cycle",
      "Ch 6: Enzymes",
      "Ch 7: Bioenergetics",
      "Ch 8: Nutrition",
      "Ch 9: Transport",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 9 Biology has 9 Chapters from Ch 1 Introduction to Biology (divisions, careers, Muslim scientists Jabir bin Hayan, Abdul Malik Asmai, Bu Ali Sina) to Ch 9 Transport.",
    defaultYoutubeQueryEn: "9th class Biology Punjab Board lecture English",
    defaultYoutubeQueryLocal: "9th class Biology Punjab Board Urdu lecture",
    keywords: [
      /\b(9th|ninth|class\s*9|grade\s*9)\b.*\bbiology\b/i,
      /\bbiology\b.*\b(9th|ninth|class\s*9|grade\s*9)\b/i,
    ],
  },
  {
    id: "pctb-9-math",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "9th Class (SSC-I)",
    subjectLabel: "Mathematics 9th Class",
    syllabusOutline: [
      "Ch 1: Matrices and Determinants",
      "Ch 2: Real and Complex Numbers",
      "Ch 3: Logarithms",
      "Ch 4: Algebraic Expressions and Algebraic Formulas",
      "Ch 5: Factorization",
      "Ch 6: Algebraic Manipulation",
      "Ch 7: Linear Equations and Inequalities",
      "Ch 8: Linear Graphs and Their Application",
      "Ch 9: Introduction to Coordinate Geometry",
      "Ch 10-17: Geometry & Theorems (Congruent Triangles, Pythagoras, Areas)",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 9 Mathematics covers Matrices & Determinants (Cramer's rule, inversion method), Real & Complex Numbers, Logarithms, Algebraic Formulas, Factorization, Linear Equations, and Geometry Theorems.",
    defaultYoutubeQueryEn: "9th class Math Punjab Board chapter 1 Matrices lecture",
    defaultYoutubeQueryLocal: "9th class Math Punjab Board Urdu lecture",
    keywords: [
      /\b(9th|ninth|class\s*9|grade\s*9)\b.*\b(math|mathematics)\b/i,
      /\b(math|mathematics)\b.*\b(9th|ninth|class\s*9|grade\s*9)\b/i,
    ],
  },
  {
    id: "pctb-10-math",
    boardLabel: "Punjab Textbook Board (PCTB) / Federal Board (FBISE)",
    classLabel: "10th Class (SSC-II)",
    subjectLabel: "Mathematics 10th Class",
    syllabusOutline: [
      "Ch 1: Quadratic Equations",
      "Ch 2: Theory of Quadratic Equations",
      "Ch 3: Variations",
      "Ch 4: Partial Fractions",
      "Ch 5: Sets and Functions",
      "Ch 6: Basic Statistics",
      "Ch 7: Introduction to Trigonometry",
      "Ch 8-13: Circle Theorems & Practical Geometry",
    ],
    authoritativeContext:
      "Official Punjab/FBISE Class 10 Mathematics covers Quadratic Equations (Factorization, Completing Square, Quadratic Formula), Theory of Quadratic Equations (Discriminant, Sum & Product of roots), Variations, Partial Fractions, Sets, Statistics, Trigonometry, and Circle Theorems.",
    defaultYoutubeQueryEn: "10th class Math chapter 1 Quadratic Equations Punjab Board",
    defaultYoutubeQueryLocal: "10th class Math chapter 1 Urdu lecture Punjab Board",
    keywords: [
      /\b(10th|tenth|class\s*10|grade\s*10)\b.*\b(math|mathematics)\b/i,
      /\b(math|mathematics)\b.*\b(10th|tenth|class\s*10|grade\s*10)\b/i,
    ],
  },
  {
    id: "pctb-7-urdu",
    boardLabel: "Punjab Textbook Board (PCTB) / SNC Pakistan",
    classLabel: "7th Class (Seven Class)",
    subjectLabel: "Urdu (اردو) — جماعت ہفتم",
    syllabusOutline: [
      "سبق 1: حمد (Hamd — اللہ تعالیٰ کی تعریف)",
      "سبق 2: نعت (Naat — حضور اکرم ﷺ کی شان)",
      "سبق 3: آدابِ معاشرت / سیرتِ طیبہ کے اخلاقی پہلو",
      "سبق 4: دیہاتی اور شہری زندگی / وطن کی محبت",
      "سبق 5: علامہ محمد اقبال / قائداعظم محمد علی جناح",
      "سبق 6: یومِ دفاع / قومی ہیروز (میجر عزیز بھٹی شہید)",
      "سبق 7: ماحولیاتی آلودگی اور درختوں کی اہمیت",
      "سبق 8: ورزش اور صحت / کھیلوں کے فوائد",
      "سبق 9: کسان کی محنت / محنت کی عظمت",
      "سبق 10: قواعد و انشاء (مضمون، درخواست، خط، تشریح)",
    ],
    authoritativeContext:
      "Official Pakistani 7th Class (Seven Class) Urdu book (Punjab Textbook Board / SNC) starts with Hamd (سبق 1: حمد), Naat (سبق 2: نعت), Islamic & civic character lessons, National Heroes, Clean Environment, and Urdu Grammar/Tashreeh. Provide Ash'aar/Paragraph Tashreeh, Difficult Word Meanings (الفاظ معانی), Summary (مرکزی خیال / خلاصہ), Short Questions & Answers, and MCQs.",
    defaultYoutubeQueryEn: "7th class Urdu chapter 1 Hamd Punjab Textbook Board",
    defaultYoutubeQueryLocal: "7th class Urdu book chapter 1 Hamd Naat Punjab Board",
    keywords: [
      /\b(7th|seven|seventh|class\s*7|grade\s*7)\b.*\burdu\b/i,
      /\burdu\b.*\b(7th|seven|seventh|class\s*7|grade\s*7)\b/i,
    ],
  },
  {
    id: "fbise-matric-overview",
    boardLabel: "Federal Board (FBISE Islamabad)",
    classLabel: "Matric (Class 9 & 10 / SSC)",
    subjectLabel: "FBISE SLO-Based Matric Science & English",
    syllabusOutline: [
      "FBISE English 9th & 10th (Comprehension, Grammar, Units)",
      "FBISE Physics 9th & 10th (SLO Conceptual & Numericals)",
      "FBISE Chemistry 9th & 10th (Atomic Structure, Equations, Organic)",
      "FBISE Biology 9th & 10th (Cell Biology, Genetics, Physiology)",
      "FBISE Mathematics 9th & 10th (Matrices, Quadratics, Theorems)",
      "FBISE Pakistan Studies & Islamiat",
    ],
    authoritativeContext:
      "Federal Board of Intermediate and Secondary Education (FBISE Islamabad) uses Student Learning Outcomes (SLO) based exams with conceptual short questions, unseen comprehension/application, numerical problems, and MCQs.",
    defaultYoutubeQueryEn: "FBISE Federal Board Matric Physics Math English SLO lecture",
    defaultYoutubeQueryLocal: "Federal Board FBISE Matric Urdu Hindi lecture",
    keywords: [/\b(fbise|federal\s*board)\b.*\b(matric|9th|10th|ssc)\b/i],
  },
];

function extractChapterNumber(query: string): number | null {
  const m = query.match(/\b(?:ch(?:apter)?|unit|lesson|sabaq)\s*#?\s*(\d{1,2})\b/i);
  if (m?.[1]) return Number(m[1]);
  if (/\bfirst\s+(?:chapter|unit|lesson)\b/i.test(query)) return 1;
  if (/\bsecond\s+(?:chapter|unit|lesson)\b/i.test(query)) return 2;
  if (/\bthird\s+(?:chapter|unit|lesson)\b/i.test(query)) return 3;
  return null;
}

export function findPakistaniBoardReference(
  query: string
): PakistaniBoardSyllabusMatch | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  for (const entry of PAKISTANI_BOARD_CATALOG) {
    if (entry.keywords.some((re) => re.test(trimmed))) {
      const chNum = extractChapterNumber(trimmed);
      const chDetail = chNum && entry.chaptersByNumber ? entry.chaptersByNumber[chNum] : undefined;

      // Also check if user named a specific story like "Button Button"
      let matchedHint = chDetail
        ? `${chDetail.title}${chDetail.author ? ` — Author: ${chDetail.author}` : ""}. Key Details: ${chDetail.coreFacts}`
        : undefined;

      if (!matchedHint && /\bbutton[\s,]*button\b/i.test(trimmed) && entry.chaptersByNumber?.[1]) {
        const c1 = entry.chaptersByNumber[1];
        matchedHint = `${c1.title}. Key Details: ${c1.coreFacts}`;
      }

      return {
        id: entry.id,
        boardLabel: entry.boardLabel,
        classLabel: entry.classLabel,
        subjectLabel: entry.subjectLabel,
        matchedChapterHint: matchedHint,
        syllabusOutline: entry.syllabusOutline,
        authoritativeContext: entry.authoritativeContext,
        defaultYoutubeQueryEn: entry.defaultYoutubeQueryEn,
        defaultYoutubeQueryLocal: entry.defaultYoutubeQueryLocal,
      };
    }
  }

  return null;
}
