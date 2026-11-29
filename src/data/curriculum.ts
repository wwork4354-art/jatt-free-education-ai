import { CategoryMeta, Course } from "../types/education";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "school",
    imagePath: "/src/assets/images/cat_school_classes_1795940080826.jpg",
    title: {
      en: "School Classes (Grades 1–10)",
      roman: "School Classes (Class 1–10)",
      ur: "اسکول کلاسز (جماعت 1 تا 10)",
    },
    subtitle: {
      en: "Math, Science & English made clear",
      roman: "Math, Science aur English aasaan andaaz mein",
      ur: "ریاضی، سائنس اور انگریزی آسان انداز میں",
    },
  },
  {
    id: "english",
    imagePath: "/src/assets/images/cat_spoken_english_1795940080317.jpg",
    title: {
      en: "Spoken English",
      roman: "Spoken English",
      ur: "اسپوکن انگلش",
    },
    subtitle: {
      en: "Daily sentences, grammar & confidence",
      roman: "Rozmarra jumle, grammar aur bol chaal",
      ur: "روزمرہ جملے، گرامر اور بول چال",
    },
  },
  {
    id: "coding",
    imagePath: "/src/assets/images/cat_computer_coding_1795940080672.jpg",
    title: {
      en: "Computer & Coding",
      roman: "Computer aur Coding",
      ur: "کمپیوٹر اور کوڈنگ",
    },
    subtitle: {
      en: "MS Office, HTML & Python basics",
      roman: "MS Office, HTML aur Python ki buniyad",
      ur: "ایم ایس آفس، ایچ ٹی ایم ایل اور پائتھن",
    },
  },
  {
    id: "skills",
    imagePath: "/src/assets/images/cat_hunarmand_skills_1795940080712.jpg",
    title: {
      en: "Hunarmand Skills",
      roman: "Hunarmand / Skills",
      ur: "ہنرمند اسکلز",
    },
    subtitle: {
      en: "Freelancing, mobile repair & graphic design",
      roman: "Freelancing, mobile repair aur graphic design",
      ur: "فری لانسنگ، موبائل ریپئرنگ اور گرافک ڈیزائن",
    },
  },
];

export const COURSES: Course[] = [
  {
    id: "school-math-1-5",
    categoryId: "school",
    educationLevel: "school",
    gradeBand: "1-5",
    subjectTag: {
      en: "Grades 1–5 · Mathematics",
      roman: "Class 1–5 · Math",
      ur: "جماعت 1–5 · ریاضی",
    },
    title: {
      en: "Fractions & Everyday Math",
      roman: "Fractions aur Rozmarra Hisab",
      ur: "کسور (Fractions) اور روزمرہ حساب",
    },
    description: {
      en: "Understand parts of a whole, adding fractions, and smart mental multiplication.",
      roman: "Hisse banana, fractions jorna aur zehni zarb seekhein.",
      ur: "کسی چیز کے حصے بنانا، کسور کو جمع کرنا اور زبانی ضرب سیکھیں۔",
    },
    lessons: [
      {
        id: "math-fractions-intro",
        courseId: "school-math-1-5",
        order: 1,
        durationMin: 6,
        youtubeId: "n0FZhQ_GkKw",
        title: {
          en: "Understanding Fractions Simply",
          roman: "Fractions Ko Aasani Se Samjhein",
          ur: "کسور (Fractions) کو آسانی سے سمجھیں",
        },
        summary: {
          en: "Learn what numerator and denominator mean using bread slices and equal shares.",
          roman: "Roti ya pizza ke tukron se numerator aur denominator ko samjhein.",
          ur: "روٹی یا پیزا کے ٹکڑوں کی مثال سے شمار کنندہ اور مخرج کو سمجھیں۔",
        },
        notes: {
          en: {
            overview:
              "A fraction shows equal parts of one whole object. The bottom number (Denominator) tells how many total equal pieces were made. The top number (Numerator) tells how many pieces we took.",
            keyPoints: [
              "1/2 means 1 piece out of 2 equal halves.",
              "Top number = Numerator (parts taken). Bottom number = Denominator (total equal parts).",
              "All pieces must be equal in size to form a true fraction.",
              "When adding fractions with the same bottom number, add only the top numbers: 1/4 + 2/4 = 3/4.",
            ],
            exampleTitle: "Sharing a Paratha",
            exampleBody:
              "Cut 1 paratha into 4 equal quarters. If Ali eats 1 piece (1/4) and Sara eats 2 pieces (2/4), together they ate 3/4 of the paratha. Only 1/4 is left!",
          },
          roman: {
            overview:
              "Fraction kisi ek poori cheez ke barabar hisson ko dikhata hai. Neeche wala number (Denominator) batata hai ke kul kitne barabar tukre kiye gaye. Upar wala number (Numerator) batata hai ke hum ne kitne tukre liye.",
            keyPoints: [
              "1/2 ka matlab hai 2 barabar hisson mein se 1 hissa (aadha).",
              "Upar wala number = Numerator (liye gaye hisse). Neeche wala number = Denominator (kul barabar hisse).",
              "Sahi fraction ke liye sab tukron ka size barabar hona zaroori hai.",
              "Agar neeche wala number ek jaisa ho to sirf upar wale numbers jorte hain: 1/4 + 2/4 = 3/4.",
            ],
            exampleTitle: "Paratha Baantne Ki Misal",
            exampleBody:
              "Ek parathe ke 4 barabar tukre karein. Agar Ali ne 1 tukra (1/4) aur Sara ne 2 tukre (2/4) khaye, to dono ne mil kar 3/4 paratha khaya. Sirf 1/4 baqi bacha!",
          },
          ur: {
            overview:
              "کسر (Fraction) کسی ایک مکمل چیز کے برابر حصوں کو ظاہر کرتی ہے۔ نیچے والا عدد (مخرج / Denominator) بتاتا ہے کہ کل کتنے برابر حصے بنائے گئے، اور اوپر والا عدد (شمار کنندہ / Numerator) بتاتا ہے کہ ہم نے کتنے حصے لیے۔",
            keyPoints: [
              "1/2 کا مطلب ہے 2 برابر حصوں میں سے 1 حصہ (آدھا)۔",
              "اوپر والا عدد = شمار کنندہ (لیے گئے حصے) اور نیچے والا عدد = مخرج (کل برابر حصے)۔",
              "درست کسر کے لیے تمام ٹکڑوں کا سائز برابر ہونا ضروری ہے۔",
              "اگر مخرج ایک جیسا ہو تو صرف اوپر والے اعداد جمع کرتے ہیں: 1/4 + 2/4 = 3/4۔",
            ],
            exampleTitle: "پراٹھا بانٹنے کی مثال",
            exampleBody:
              "ایک پراٹھے کے 4 برابر ٹکڑے کریں۔ اگر علی نے 1 ٹکڑا (1/4) اور سارہ نے 2 ٹکڑے (2/4) کھائے، تو دونوں نے مل کر 3/4 پراٹھا کھایا۔ اب صرف 1/4 باقی بچا ہے!",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "In the fraction 3/5, what does the number 5 represent?",
              roman: "Fraction 3/5 mein neeche wala number 5 kya dikhata hai?",
              ur: "کسر 3/5 میں نیچے والا عدد 5 کیا ظاہر کرتا ہے؟",
            },
            options: {
              en: ["Total equal parts in the whole", "Parts shaded or taken", "The final sum", "Zero parts"],
              roman: ["Kul barabar hisse", "Liye gaye hisse", "Kul jama", "Khali hisse"],
              ur: ["کل برابر حصے", "لیے گئے حصے", "مجموعہ", "خالی حصے"],
            },
            correctIndex: 0,
            explanation: {
              en: "5 is the denominator (bottom number), showing the whole is divided into 5 equal parts.",
              roman: "5 denominator hai jo batata hai ke poori cheez 5 barabar hisson mein banti gayi hai.",
              ur: "5 مخرج ہے جو بتاتا ہے کہ مکمل چیز کو 5 برابر حصوں میں تقسیم کیا گیا ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "What is 2/6 + 3/6?",
              roman: "2/6 + 3/6 kitna hota hai?",
              ur: "2/6 + 3/6 کس کے برابر ہے؟",
            },
            options: {
              en: ["5/12", "5/6", "1/6", "6/5"],
              roman: ["5/12", "5/6", "1/6", "6/5"],
              ur: ["5/12", "5/6", "1/6", "6/5"],
            },
            correctIndex: 1,
            explanation: {
              en: "Keep the same denominator (6) and add the numerators: 2 + 3 = 5, so 5/6.",
              roman: "Denominator 6 wahi rahega aur upar wale 2 + 3 = 5 ho jayenge, yani 5/6.",
              ur: "مخرج 6 وہی رہے گا اور اوپر والے اعداد 2 + 3 = 5 ہو جائیں گے، یعنی 5/6۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "If you cut an apple into 4 equal slices and eat 1 slice, what fraction is LEFT?",
              roman: "Agar aap seb ke 4 barabar tukre karein aur 1 kha lein, to kitna hissa BAQI bacha?",
              ur: "اگر آپ سیب کے 4 برابر ٹکڑے کریں اور 1 کھا لیں، تو کتنا حصہ باقی بچا؟",
            },
            options: {
              en: ["1/4", "2/4", "3/4", "4/4"],
              roman: ["1/4", "2/4", "3/4", "4/4"],
              ur: ["1/4", "2/4", "3/4", "4/4"],
            },
            correctIndex: 2,
            explanation: {
              en: "Out of 4 slices, 1 was eaten, so 3 out of 4 slices (3/4) remain.",
              roman: "4 mein se 1 tukra khaya gaya, is liye 3 tukre (3/4) baqi bache.",
              ur: "4 میں سے 1 ٹکڑا کھایا گیا، اس لیے 3 ٹکڑے یعنی 3/4 باقی بچے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Which fraction is equal to one half?",
              roman: "In mein se kaun sa fraction aadhe (one half) ke barabar hai?",
              ur: "ان میں سے کون سی کسر آدھے (Half) کے برابر ہے؟",
            },
            options: {
              en: ["1/3", "2/4", "3/4", "1/5"],
              roman: ["1/3", "2/4", "3/4", "1/5"],
              ur: ["1/3", "2/4", "3/4", "1/5"],
            },
            correctIndex: 1,
            explanation: {
              en: "2 is half of 4, so 2/4 is equal to 1/2.",
              roman: "4 ka aadha 2 hota hai, is liye 2/4 aur 1/2 barabar hain.",
              ur: "4 کا آدھا 2 ہوتا ہے، اس لیے 2/4 دراصل 1/2 کے برابر ہے۔",
            },
          },
        ],
      },
      {
        id: "math-multiplication-tricks",
        courseId: "school-math-1-5",
        order: 2,
        durationMin: 5,
        youtubeId: "mvOkMYCygps",
        title: {
          en: "Fast Multiplication & Place Value",
          roman: "Tezz Zarb (Multiplication) aur Place Value",
          ur: "تیز ضرب اور مقامی قیمت (Place Value)",
        },
        summary: {
          en: "Multiply numbers by breaking tens and ones apart without needing a calculator.",
          roman: "Dahai aur ikai alag kar ke calculator ke baghair tezz zarb karna seekhein.",
          ur: "دہائی اور اکائی کو الگ کر کے کیلکولیٹر کے بغیر تیزی سے ضرب کرنا سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "Multiplication is repeated addition. By splitting a two-digit number into tens and ones, you can solve shop and school math quickly in your head.",
            keyPoints: [
              "Multiplying any whole number by 10 simply adds a 0 at the end (24 × 10 = 240).",
              "Split big numbers: 14 × 3 = (10 × 3) + (4 × 3) = 30 + 12 = 42.",
              "Order does not change the answer: 6 × 4 is the same as 4 × 6 = 24.",
              "Any number multiplied by 0 always equals 0.",
            ],
            exampleTitle: "Buying Notebooks",
            exampleBody:
              "If 1 notebook costs 25 rupees and you buy 4 notebooks: split 25 into 20 + 5. (20 × 4 = 80) and (5 × 4 = 20). Total = 80 + 20 = 100 rupees!",
          },
          roman: {
            overview:
              "Zarb (multiplication) darasal bar-bar jama karne ka tezz tareeqa hai. Do hindson wale number ko dahai (tens) aur ikai (ones) mein tod kar aap dimaag mein hi aasani se hisab kar sakte hain.",
            keyPoints: [
              "Kisi bhi poore number ko 10 se zarb dene par bas aakhir mein 0 laga dein (24 × 10 = 240).",
              "Bade number ko torein: 14 × 3 = (10 × 3) + (4 × 3) = 30 + 12 = 42.",
              "Tarteeb badalne se jawab nahi badalta: 6 × 4 aur 4 × 6 dono 24 hote hain.",
              "Kisi bhi number ko 0 se zarb dein to jawab hamesha 0 aata hai.",
            ],
            exampleTitle: "Copies Kharidne Ki Misal",
            exampleBody:
              "Agar 1 copy 25 rupay ki hai aur aap 4 copies kharidein: 25 ko 20 + 5 mein torein. (20 × 4 = 80) aur (5 × 4 = 20). Kul qeemat = 80 + 20 = 100 rupay!",
          },
          ur: {
            overview:
              "ضرب دراصل بار بار جمع کرنے کا تیز طریقہ ہے۔ دو ہندسوں والے عدد کو دہائی اور اکائی میں تقسیم کر کے آپ کیلکولیٹر کے بغیر ذہن میں ہی حساب لگا سکتے ہیں۔",
            keyPoints: [
              "کسی بھی مکمل عدد کو 10 سے ضرب دینے کے لیے آخر میں ایک صفر لگا دیں (24 × 10 = 240)۔",
              "بڑے عدد کو توڑ کر ضرب دیں: 14 × 3 = (10 × 3) + (4 × 3) = 30 + 12 = 42۔",
              "ترتیب بدلنے سے جواب نہیں بدلتا: 6 × 4 اور 4 × 6 دونوں کا جواب 24 ہوتا ہے۔",
              "کسی بھی عدد کو 0 سے ضرب دینے پر جواب ہمیشہ 0 آتا ہے۔",
            ],
            exampleTitle: "کاپیاں خریدنے کی مثال",
            exampleBody:
              "اگر 1 کاپی 25 روپے کی ہے اور آپ 4 کاپیاں خریدتے ہیں: 25 کو 20 اور 5 میں توڑیں۔ (20 × 4 = 80) اور (5 × 4 = 20)۔ کل قیمت = 80 + 20 = 100 روپے!",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "What is 15 × 4 using the split method?",
              roman: "Split method se 15 × 4 ka jawab kya hoga?",
              ur: "توڑ کر ضرب دینے کے طریقے سے 15 × 4 کا جواب کیا ہوگا؟",
            },
            options: {
              en: ["45", "50", "60", "75"],
              roman: ["45", "50", "60", "75"],
              ur: ["45", "50", "60", "75"],
            },
            correctIndex: 2,
            explanation: {
              en: "(10 × 4) + (5 × 4) = 40 + 20 = 60.",
              roman: "(10 × 4) + (5 × 4) = 40 + 20 = 60.",
              ur: "(10 × 4) + (5 × 4) = 40 + 20 = 60۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "What is 38 × 0?",
              roman: "38 × 0 kitna hota hai?",
              ur: "38 × 0 کس کے برابر ہے؟",
            },
            options: {
              en: ["38", "380", "1", "0"],
              roman: ["38", "380", "1", "0"],
              ur: ["38", "380", "1", "0"],
            },
            correctIndex: 3,
            explanation: {
              en: "Any number multiplied by zero is always 0.",
              roman: "Kisi bhi number ko zero se zarb dene par jawab hamesha 0 aata hai.",
              ur: "کسی بھی عدد کو صفر سے ضرب دینے پر جواب ہمیشہ 0 آتا ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "What is 47 × 10?",
              roman: "47 × 10 kitna hota hai?",
              ur: "47 × 10 کس کے برابر ہے؟",
            },
            options: {
              en: ["407", "470", "57", "4700"],
              roman: ["407", "470", "57", "4700"],
              ur: ["407", "470", "57", "4700"],
            },
            correctIndex: 1,
            explanation: {
              en: "Multiplying by 10 shifts digits left and adds one 0: 470.",
              roman: "10 se zarb dene par aakhir mein ek 0 lag jata hai: 470.",
              ur: "10 سے ضرب دینے پر آخر میں ایک صفر بڑھ جاتا ہے: 470۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "If 7 × 8 = 56, what is 8 × 7?",
              roman: "Agar 7 × 8 = 56 hai, to 8 × 7 kya hoga?",
              ur: "اگر 7 × 8 = 56 ہے، تو 8 × 7 کیا ہوگا؟",
            },
            options: {
              en: ["48", "54", "56", "64"],
              roman: ["48", "54", "56", "64"],
              ur: ["48", "54", "56", "64"],
            },
            correctIndex: 2,
            explanation: {
              en: "Multiplication order does not change the product: 8 × 7 = 56.",
              roman: "Zarb mein tarteeb badalne se jawab nahi badalta, is liye 56.",
              ur: "ضرب میں ترتیب بدلنے سے حاصل ضرب نہیں بدلتا، اس لیے جواب 56 ہے۔",
            },
          },
        ],
      },
    ],
  },
  {
    id: "school-science-6-8",
    categoryId: "school",
    educationLevel: "school",
    gradeBand: "6-8",
    subjectTag: {
      en: "Grades 6–8 · General Science",
      roman: "Class 6–8 · Science",
      ur: "جماعت 6–8 · جنرل سائنس",
    },
    title: {
      en: "Cells, Photosynthesis & Energy",
      roman: "Cells, Photosynthesis aur Energy",
      ur: "خلیات، ضیائی تالیف اور توانائی",
    },
    description: {
      en: "Discover the building blocks of life and how plants turn sunlight into food.",
      roman: "Zindagi ki buniyadi ikai (cell) aur paudon ki khurak banane ka amal samjhein.",
      ur: "جانداروں کے بنیادی خلیات اور پودوں کے خوراک بنانے کا عمل سمجھیں۔",
    },
    lessons: [
      {
        id: "science-plant-animal-cells",
        courseId: "school-science-6-8",
        order: 1,
        durationMin: 7,
        youtubeId: "URUJD5NEXC8",
        title: {
          en: "Inside Plant & Animal Cells",
          roman: "Paudon aur Janwaron ke Cells",
          ur: "نباتاتی اور حیوانی خلیات",
        },
        summary: {
          en: "Compare nucleus, mitochondria, cell wall, and chloroplasts in simple terms.",
          roman: "Nucleus, mitochondria, cell wall aur chloroplast ka farq aasani se seekhein.",
          ur: "مرکزہ، مائٹوکونڈریا، سیل وال اور کلوروپلاسٹ کا فرق آسان زبان میں سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "Every living thing is made of tiny rooms called cells. Just like bricks build a house, cells build plants, animals, and humans.",
            keyPoints: [
              "Nucleus is the 'control center' of the cell that holds DNA instructions.",
              "Mitochondria are the 'powerhouse' — they convert food into usable energy.",
              "Plant cells have a rigid Cell Wall and green Chloroplasts; animal cells do not.",
              "Cell membrane acts like a gatekeeper controlling what enters and exits.",
            ],
            exampleTitle: "Cell Like a School",
            exampleBody:
              "Think of the Nucleus as the Principal's office giving instructions, the Cell Membrane as the school gatekeeper, and Mitochondria as the school generator producing electricity.",
          },
          roman: {
            overview:
              "Har zinda cheez chote chote kamron se bani hoti hai jinhein cells (khaliye) kehte hain. Jaise eenton se ghar banta hai, waise hi cells se paude, janwar aur insan bante hain.",
            keyPoints: [
              "Nucleus cell ka 'control center' hai jis mein DNA ki hidayat hoti hain.",
              "Mitochondria ko cell ka 'powerhouse' kehte hain kyunke ye khurak se energy banata hai.",
              "Paudon ke cells mein mazboot Cell Wall aur sabz Chloroplasts hote hain, janwaron mein nahi.",
              "Cell membrane ek chowkidar ki tarah andar aur bahar jane wali cheezon ko control karti hai.",
            ],
            exampleTitle: "School Wali Misal",
            exampleBody:
              "Nucleus ko Principal ka office samjhein jo order deta hai, Cell Membrane ko gatekeeper, aur Mitochondria ko bijli banane wala generator samjhein.",
          },
          ur: {
            overview:
              "ہر جاندار چیز چھوٹے چھوٹے خانوں سے مل کر بنی ہوتی ہے جنہیں خلیات (Cells) کہتے ہیں۔ جس طرح اینٹوں سے مکان بنتا ہے، اسی طرح خلیات سے پودے، جانور اور انسان بنتے ہیں۔",
            keyPoints: [
              "مرکزہ (Nucleus) خلیے کا کنٹرول سینٹر ہے جس میں ڈی این اے کی ہدایات ہوتی ہیں۔",
              "مائٹوکونڈریا (Mitochondria) کو پاور ہاؤس کہتے ہیں کیونکہ یہ خوراک سے توانائی بناتا ہے۔",
              "پودوں کے خلیات میں مضبوط سیل وال اور سبز کلوروپلاسٹ ہوتے ہیں، جبکہ حیوانی خلیات میں نہیں ہوتے۔",
              "سیل ممبرین چوکیدار کی طرح خلیے کے اندر اور باہر جانے والی چیزوں کو کنٹرول کرتی ہے۔",
            ],
            exampleTitle: "اسکول کی مثال",
            exampleBody:
              "مرکزے کو پرنسپل کا دفتر سمجھیں جو ہدایات دیتا ہے، سیل ممبرین کو اسکول کا گیٹ، اور مائٹوکونڈریا کو بجلی پیدا کرنے والا جنریٹر سمجھیں۔",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Which part of the cell is known as the powerhouse because it releases energy?",
              roman: "Cell ke kis hisse ko 'powerhouse' kaha jata hai jo energy banata hai?",
              ur: "خلیے کے کس حصے کو توانائی بنانے کی وجہ سے پاور ہاؤس کہا جاتا ہے؟",
            },
            options: {
              en: ["Cell wall", "Mitochondria", "Vacuole", "Chloroplast"],
              roman: ["Cell wall", "Mitochondria", "Vacuole", "Chloroplast"],
              ur: ["سیل وال", "مائٹوکونڈریا", "ویکیول", "کلوروپلاسٹ"],
            },
            correctIndex: 1,
            explanation: {
              en: "Mitochondria convert nutrients into usable cellular energy.",
              roman: "Mitochondria khurak se cell ke liye energy tayyar karta hai.",
              ur: "مائٹوکونڈریا خوراک کو خلیے کے لیے قابلِ استعمال توانائی میں بدلتا ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "Which two structures are found in plant cells but NOT in animal cells?",
              roman: "Kaun si do cheezein sirf paudon ke cells mein hoti hain, janwaron mein nahi?",
              ur: "کون سی دو ساختیں صرف پودوں کے خلیات میں ہوتی ہیں، جانوروں میں نہیں؟",
            },
            options: {
              en: ["Nucleus and Membrane", "Cell Wall and Chloroplasts", "Mitochondria and Cytoplasm", "Ribosomes and Nucleus"],
              roman: ["Nucleus aur Membrane", "Cell Wall aur Chloroplasts", "Mitochondria aur Cytoplasm", "Ribosomes aur Nucleus"],
              ur: ["مرکزہ اور ممبرین", "سیل وال اور کلوروپلاسٹ", "مائٹوکونڈریا اور سائٹوپلازم", "رائبوسوم اور مرکزہ"],
            },
            correctIndex: 1,
            explanation: {
              en: "Plants need a rigid Cell Wall for support and Chloroplasts to make food from sunlight.",
              roman: "Paudon ko sahare ke liye Cell Wall aur dhoop se khurak banane ke liye Chloroplasts chahiye hote hain.",
              ur: "پودوں کو سہارے کے لیے سیل وال اور دھوپ سے خوراک بنانے کے لیے کلوروپلاسٹ کی ضرورت ہوتی ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "What is the main job of the Nucleus?",
              roman: "Nucleus ka sab se ahem kaam kya hai?",
              ur: "مرکزے (Nucleus) کا بنیادی کام کیا ہے؟",
            },
            options: {
              en: ["Controls cell activities and stores DNA", "Stores extra water only", "Makes green color", "Breaks down waste only"],
              roman: ["Cell ke kaam control karna aur DNA rakhna", "Sirf pani jama karna", "Sabz rang banana", "Sirf kachra saaf karna"],
              ur: ["خلیے کے کام کنٹرول کرنا اور ڈی این اے محفوظ رکھنا", "صرف پانی جمع کرنا", "سبز رنگ بنانا", "صرف فالتو مادے نکالنا"],
            },
            correctIndex: 0,
            explanation: {
              en: "The nucleus acts as the brain/control center of the cell.",
              roman: "Nucleus cell ke dimaag aur control center ki tarah kaam karta hai.",
              ur: "مرکزہ خلیے کے دماغ اور کنٹرول سینٹر کے طور پر کام کرتا ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Which layer acts like a gatekeeper around every cell?",
              roman: "Har cell ke gird gatekeeper ki tarah kaam karne wali teh kaun si hai?",
              ur: "ہر خلیے کے گرد چوکیدار کی طرح کام کرنے والی جھلی کون سی ہے؟",
            },
            options: {
              en: ["Cell membrane", "Chloroplast", "Nucleolus", "Starch grain"],
              roman: ["Cell membrane", "Chloroplast", "Nucleolus", "Starch grain"],
              ur: ["سیل ممبرین", "کلوروپلاسٹ", "نیوکلیولس", "اسٹارچ"],
            },
            correctIndex: 0,
            explanation: {
              en: "The cell membrane regulates what enters and leaves the cell.",
              roman: "Cell membrane tay karti hai ke cell ke andar kya aayega aur kya bahar jayega.",
              ur: "سیل ممبرین کنٹرول کرتی ہے کہ خلیے کے اندر کیا داخل ہوگا اور کیا باہر جائے گا۔",
            },
          },
        ],
      },
      {
        id: "science-photosynthesis",
        courseId: "school-science-6-8",
        order: 2,
        durationMin: 6,
        youtubeId: "UPBMG5EYydo",
        title: {
          en: "How Plants Make Food (Photosynthesis)",
          roman: "Paude Khurak Kaise Banate Hain (Photosynthesis)",
          ur: "پودے خوراک کیسے بناتے ہیں (ضیائی تالیف)",
        },
        summary: {
          en: "Learn the 3 ingredients plants need—sunlight, water, and carbon dioxide—and why oxygen is released.",
          roman: "Dhoop, pani aur carbon dioxide se glucose aur oxygen banne ka amal samjhein.",
          ur: "سورج کی روشنی، پانی اور کاربن ڈائی آکسائیڈ سے خوراک اور آکسیجن بننے کا عمل سمجھیں۔",
        },
        notes: {
          en: {
            overview:
              "Unlike humans, green plants cook their own food inside their leaves. This process is called Photosynthesis ('photo' = light, 'synthesis' = putting together).",
            keyPoints: [
              "Inputs needed: Sunlight + Water (from roots) + Carbon Dioxide (from air through stomata).",
              "Green pigment Chlorophyll traps sunlight energy inside the leaf.",
              "Outputs produced: Glucose (sugar/food for the plant) + Oxygen gas (for humans and animals to breathe).",
              "Word equation: Carbon Dioxide + Water --(Sunlight)--> Glucose + Oxygen.",
            ],
            exampleTitle: "Leaf Kitchen",
            exampleBody:
              "Imagine a green leaf as a solar kitchen: roots pipe in water, tiny leaf pores (stomata) breathe in carbon dioxide, sunlight turns on the stove, and fresh glucose + oxygen come out!",
          },
          roman: {
            overview:
              "Insanon ke baraks, sabz paude apni khurak khud apne patton ke andar banate hain. Is amal ko Photosynthesis kehte hain ('photo' yani roshni, 'synthesis' yani banana).",
            keyPoints: [
              "Zaroori cheezein: Dhoop + Pani (jaron se) + Carbon Dioxide (hawa se patton ke chote surakhon ya stomata ke zariye).",
              "Sabz rang ka Chlorophyll dhoop ki taaqat ko pakarta hai.",
              "Nateeja: Glucose (paude ki khurak) + Oxygen gas (jo insan aur janwar saans lene ke liye istemal karte hain).",
              "Formula: Carbon Dioxide + Pani --(Dhoop)--> Glucose + Oxygen.",
            ],
            exampleTitle: "Patte Ka Kitchen",
            exampleBody:
              "Sabz patte ko ek solar kitchen samjhein: jarein pani bhejti hain, stomata carbon dioxide andar late hain, dhoop choolha jalati hai, aur khurak + taza oxygen tayyar hoti hai!",
          },
          ur: {
            overview:
              "انسانوں کے برعکس سبز پودے اپنی خوراک خود اپنے پتوں کے اندر تیار کرتے ہیں۔ اس عمل کو ضیائی تالیف (Photosynthesis) کہتے ہیں۔",
            keyPoints: [
              "ضروری اجزاء: سورج کی روشنی + پانی (جڑوں سے) + کاربن ڈائی آکسائیڈ (ہوا سے پتوں کے مساموں یا اسٹومیٹا کے ذریعے)۔",
              "سبز مادہ کلوروفل سورج کی روشنی کو جذب کرتا ہے۔",
              "حاصل ہونے والی چیزیں: گلوکوز (پودے کی خوراک) + آکسیجن گیس (جس سے انسان اور جانور سانس لیتے ہیں)۔",
              "مساوات: کاربن ڈائی آکسائیڈ + پانی —(سورج کی روشنی)—> گلوکوز + آکسیجن۔",
            ],
            exampleTitle: "پتے کا باورچی خانہ",
            exampleBody:
              "سبز پتے کو ایک شمسی باورچی خانہ سمجھیں: جڑیں پانی پہنچاتی ہیں، اسٹومیٹا کاربن ڈائی آکسائیڈ لیتے ہیں، دھوپ توانائی دیتی ہے، اور خوراک کے ساتھ تازہ آکسیجن بنتی ہے!",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Which gas do plants absorb from the air for photosynthesis?",
              roman: "Photosynthesis ke liye paude hawa se kaun si gas lete hain?",
              ur: "ضیائی تالیف کے لیے پودے ہوا سے کون سی گیس جذب کرتے ہیں؟",
            },
            options: {
              en: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"],
              roman: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"],
              ur: ["آکسیجن", "نائٹروجن", "کاربن ڈائی آکسائیڈ", "ہیلیم"],
            },
            correctIndex: 2,
            explanation: {
              en: "Plants take in carbon dioxide through leaf stomata and release oxygen.",
              roman: "Paude carbon dioxide andar lete hain aur oxygen bahar chhorte hain.",
              ur: "پودے کاربن ڈائی آکسائیڈ جذب کرتے ہیں اور آکسیجن خارج کرتے ہیں۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "What is the green substance that traps sunlight in leaves?",
              roman: "Patton mein maujood wo sabz madda kaun sa hai jo dhoop ko jazb karta hai?",
              ur: "پتوں میں موجود وہ سبز مادہ کون سا ہے جو سورج کی روشنی جذب کرتا ہے؟",
            },
            options: {
              en: ["Glucose", "Chlorophyll", "Calcium", "Starch"],
              roman: ["Glucose", "Chlorophyll", "Calcium", "Starch"],
              ur: ["گلوکوز", "کلوروفل", "کیلشیم", "اسٹارچ"],
            },
            correctIndex: 1,
            explanation: {
              en: "Chlorophyll gives leaves their green color and captures solar energy.",
              roman: "Chlorophyll patton ko sabz rang deta hai aur roshni ki taaqat pakarta hai.",
              ur: "کلوروفل پتوں کو سبز رنگ دیتا ہے اور شمسی توانائی جذب کرتا ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "Which gas is released as a helpful byproduct for humans and animals?",
              roman: "Is amal ke nateeje mein insanon ke liye kaun si faida-mand gas nikalti hai?",
              ur: "اس عمل کے نتیجے میں انسانوں کے لیے کون سی مفید گیس خارج ہوتی ہے؟",
            },
            options: {
              en: ["Oxygen", "Carbon monoxide", "Methane", "Argon"],
              roman: ["Oxygen", "Carbon monoxide", "Methane", "Argon"],
              ur: ["آکسیجن", "کاربن مونو آکسائیڈ", "میتھین", "آرگون"],
            },
            correctIndex: 0,
            explanation: {
              en: "Plants release oxygen, which we need to breathe.",
              roman: "Paude oxygen chhorte hain jo hamare saans lene ke liye zaroori hai.",
              ur: "پودے آکسیجن خارج کرتے ہیں جو ہمارے سانس لینے کے لیے ضروری ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Through which part do plants absorb water from the soil?",
              roman: "Paude zameen se pani kis hisse ke zariye chuste hain?",
              ur: "پودے زمین سے پانی کس حصے کے ذریعے جذب کرتے ہیں؟",
            },
            options: {
              en: ["Flowers", "Roots", "Seeds", "Bark"],
              roman: ["Phool", "Jarein (Roots)", "Beej", "Chhaal"],
              ur: ["پھول", "جڑیں", "بیج", "چھال"],
            },
            correctIndex: 1,
            explanation: {
              en: "Roots absorb water and minerals from the soil and carry them upward.",
              roman: "Jarein (Roots) mitti se pani aur namkiyat jazb kar ke upar bhejti hain.",
              ur: "جڑیں مٹی سے پانی اور نمکیات جذب کر کے اوپر پتوں تک پہنچاتی ہیں۔",
            },
          },
        ],
      },
    ],
  },
  {
    id: "school-math-9-10",
    categoryId: "school",
    educationLevel: "school",
    gradeBand: "9-10",
    subjectTag: {
      en: "Grades 9–10 · Algebra & English",
      roman: "Class 9–10 · Algebra aur English",
      ur: "جماعت 9–10 · الجبرا اور انگریزی",
    },
    title: {
      en: "Linear Equations & Exam Writing",
      roman: "Linear Equations aur Exam Grammar",
      ur: "یک درجی مساوات اور امتحانی گرامر",
    },
    description: {
      en: "Solve one-variable equations step by step and master active/passive voice for board exams.",
      roman: "x ki qeemat nikalna aur board exam ke liye active/passive sentences seekhein.",
      ur: "ایکس (x) کی قیمت معلوم کرنا اور بورڈ امتحان کے لیے گرامر سیکھیں۔",
    },
    lessons: [
      {
        id: "math-linear-equations",
        courseId: "school-math-9-10",
        order: 1,
        durationMin: 7,
        youtubeId: "bAerID24QJ0",
        title: {
          en: "Solving Linear Equations (Find x)",
          roman: "Linear Equations Hal Karna (x Maloom Karein)",
          ur: "یک درجی مساوات حل کرنا (x معلوم کریں)",
        },
        summary: {
          en: "Balance both sides of an equation to isolate x cleanly every time.",
          roman: "Tarazu ke dono palron ki tarah equation ko balance kar ke x nikalna seekhein.",
          ur: "ترازو کے دونوں پلڑوں کی طرح مساوات کو متوازن کر کے x کی قیمت نکالنا سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "An equation is like a weighing balance scale: whatever operation you do on the left side, you must do the exact same thing on the right side to keep it equal.",
            keyPoints: [
              "Goal: Get the unknown letter (x) alone on one side of the '=' sign.",
              "When a term moves across '=', its sign flips (+ becomes -, × becomes ÷).",
              "Always check your answer by putting the value of x back into the original equation.",
              "Do addition/subtraction moves first, then multiplication/division.",
            ],
            exampleTitle: "Step-by-Step: 2x + 5 = 17",
            exampleBody:
              "Step 1: Subtract 5 from both sides -> 2x = 17 - 5 -> 2x = 12.\nStep 2: Divide both sides by 2 -> x = 12 / 2 -> x = 6.\nCheck: 2(6) + 5 = 12 + 5 = 17. Correct!",
          },
          roman: {
            overview:
              "Equation ek tarazu ki tarah hoti hai: barabar ('=') ke bayein taraf jo amal karein, wahi dayein taraf bhi karna zaroori hai taake dono taraf barabar rahein.",
            keyPoints: [
              "Maqsad: x ko '=' ke ek taraf bilkul akela karna hota hai.",
              "Jab koi number '=' ke paar jata hai to uski alamat badal jati hai (+ se -, aur × se ÷).",
              "Hamesha pehle jama/tafreeq (addition/subtraction) hatayein, phir zarb/taqseem.",
              "Jawab check karne ke liye x ki qeemat wapas sawal mein rakh kar dekhein.",
            ],
            exampleTitle: "Misal: 2x + 5 = 17",
            exampleBody:
              "Step 1: Dono taraf se 5 kam karein -> 2x = 17 - 5 -> 2x = 12.\nStep 2: Dono taraf 2 se taqseem karein -> x = 12 / 2 -> x = 6.\nTasdeeq: 2(6) + 5 = 12 + 5 = 17. Bilkul sahi!",
          },
          ur: {
            overview:
              "مساوات (Equation) ایک ترازو کی طرح ہوتی ہے: برابر (=) کی بائیں طرف جو عمل کریں، وہی دائیں طرف بھی کرنا ضروری ہے تاکہ توازن برقرار رہے۔",
            keyPoints: [
              "مقصد: نامعلوم عدد (x) کو '=' کے ایک طرف بالکل اکیلا کرنا ہوتا ہے۔",
              "جب کوئی عدد '=' کے دوسری طرف جاتا ہے تو اس کی علامت بدل جاتی ہے (+ سے -، اور × سے ÷)۔",
              "پہلے جمع یا تفریق ختم کریں، اس کے بعد ضرب یا تقسیم حل کریں۔",
              "جواب کی تصدیق کے لیے x کی قیمت واپس اصل مساوات میں رکھ کر چیک کریں۔",
            ],
            exampleTitle: "مثال: 2x + 5 = 17",
            exampleBody:
              "مرحلہ 1: دونوں طرف سے 5 منفی کریں -> 2x = 17 - 5 -> 2x = 12۔\nمرحلہ 2: دونوں طرف 2 سے تقسیم کریں -> x = 12 / 2 -> x = 6۔\nتصدیق: 2(6) + 5 = 12 + 5 = 17۔ بالکل درست!",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Solve for x: x + 9 = 15",
              roman: "x ki qeemat nikalen: x + 9 = 15",
              ur: "x کی قیمت معلوم کریں: x + 9 = 15",
            },
            options: {
              en: ["24", "6", "5", "9"],
              roman: ["24", "6", "5", "9"],
              ur: ["24", "6", "5", "9"],
            },
            correctIndex: 1,
            explanation: {
              en: "Subtract 9 from both sides: x = 15 - 9 = 6.",
              roman: "Dono taraf se 9 ghatayein: x = 15 - 9 = 6.",
              ur: "دونوں طرف سے 9 تفریق کریں: x = 15 - 9 = 6۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "Solve for x: 3x - 4 = 11",
              roman: "Hal karein: 3x - 4 = 11",
              ur: "حل کریں: 3x - 4 = 11",
            },
            options: {
              en: ["3", "4", "5", "15"],
              roman: ["3", "4", "5", "15"],
              ur: ["3", "4", "5", "15"],
            },
            correctIndex: 2,
            explanation: {
              en: "Add 4 to get 3x = 15, then divide by 3 to get x = 5.",
              roman: "Pehle 4 jama karein to 3x = 15, phir 3 se taqseem kar ke x = 5.",
              ur: "پہلے 4 جمع کریں تو 3x = 15، پھر 3 سے تقسیم کر کے x = 5۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "When +7 moves to the other side of '=', what does it become?",
              roman: "Jab +7 barabar ('=') ke doosri taraf jata hai to kya ban jata hai?",
              ur: "جب +7 برابر (=) کے دوسری طرف جاتا ہے تو کیا بن جاتا ہے؟",
            },
            options: {
              en: ["+7", "×7", "-7", "÷7"],
              roman: ["+7", "×7", "-7", "÷7"],
              ur: ["+7", "×7", "-7", "÷7"],
            },
            correctIndex: 2,
            explanation: {
              en: "Addition changes to subtraction (-7) when crossing the equals sign.",
              roman: "Jama (+) ki alamat '=' ke paar ja kar tafreeq (-7) ho jati hai.",
              ur: "جمع (+) کی علامت برابر کے پار جا کر تفریق (-7) ہو جاتی ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "If 4x = 28, what is x?",
              roman: "Agar 4x = 28 hai to x kya hoga?",
              ur: "اگر 4x = 28 ہے تو x کی قیمت کیا ہوگی؟",
            },
            options: {
              en: ["6", "7", "8", "24"],
              roman: ["6", "7", "8", "24"],
              ur: ["6", "7", "8", "24"],
            },
            correctIndex: 1,
            explanation: {
              en: "Divide 28 by 4: 28 ÷ 4 = 7.",
              roman: "28 ko 4 se taqseem karein: 28 ÷ 4 = 7.",
              ur: "28 کو 4 سے تقسیم کریں: 28 ÷ 4 = 7۔",
            },
          },
        ],
      },
      {
        id: "english-active-passive",
        courseId: "school-math-9-10",
        order: 2,
        durationMin: 6,
        youtubeId: "hOoFlstyZF0",
        title: {
          en: "Active & Passive Voice for Exams",
          roman: "Exam ke liye Active aur Passive Voice",
          ur: "امتحان کے لیے Active اور Passive Voice",
        },
        summary: {
          en: "Turn active sentences into passive voice cleanly using the 3-step formula.",
          roman: "3 aasaan steps se Active jumlon ko Passive mein badalna seekhein.",
          ur: "3 آسان مراحل کے ذریعے Active جملوں کو Passive میں بدلنا سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "In Active Voice, the doer (subject) comes first. In Passive Voice, the receiver (object) comes first and we always use the 3rd form (past participle) of the verb.",
            keyPoints: [
              "Step 1: Move the Object to the front as the new Subject.",
              "Step 2: Add the correct helping verb (is/am/are for present, was/were for past) + 3rd form of verb.",
              "Step 3: Add 'by' + the original doer (he -> him, she -> her, they -> them).",
              "Never change the tense! Present stays present; past stays past.",
            ],
            exampleTitle: "Present & Past Transformation",
            exampleBody:
              "Active: Ali writes a letter.\nPassive: A letter is written by Ali.\n\nActive: Sara baked a cake.\nPassive: A cake was baked by Sara.",
          },
          roman: {
            overview:
              "Active Voice mein kaam karne wala (Subject) shuru mein aata hai. Passive Voice mein jis par kaam hua (Object) wo shuru mein aata hai aur verb ki hamesha 3rd form lagti hai.",
            keyPoints: [
              "Step 1: Object ko jumle ke shuru mein le aayein.",
              "Step 2: Sahi helping verb lagayein (is/am/are ya was/were) aur verb ki 3rd form istemal karein.",
              "Step 3: 'by' laga kar kaam karne wala likhein (he se him, she se her, they se them).",
              "Tense kabhi na badlein: Present ka passive present mein aur Past ka past mein rahega.",
            ],
            exampleTitle: "Aasaan Misalein",
            exampleBody:
              "Active: Ali writes a letter.\nPassive: A letter is written by Ali.\n\nActive: Sara baked a cake.\nPassive: A cake was baked by Sara.",
          },
          ur: {
            overview:
              "Active Voice میں کام کرنے والا (فاعل) جملے کے شروع میں آتا ہے۔ Passive Voice میں جس پر کام ہوا (مفعول) اسے شروع میں لاتے ہیں اور فعل (Verb) کی ہمیشہ تیسری فارم استعمال کرتے ہیں۔",
            keyPoints: [
              "مرحلہ 1: مفعول (Object) کو جملے کے شروع میں لے آئیں۔",
              "مرحلہ 2: زمانے کے مطابق امدادی فعل (is/am/are یا was/were) اور فعل کی تیسری فارم لگائیں۔",
              "مرحلہ 3: آخر میں 'by' کے ساتھ فاعل لکھیں (he سے him، she سے her، they سے them)۔",
              "زمانہ (Tense) کبھی تبدیل نہ کریں: حال حال میں اور ماضی ماضی میں رہے گا۔",
            ],
            exampleTitle: "آسان مثالیں",
            exampleBody:
              "Active: Ali writes a letter.\nPassive: A letter is written by Ali.\n\nActive: Sara baked a cake.\nPassive: A cake was baked by Sara.",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Which form of the verb is ALWAYS used in Passive Voice?",
              roman: "Passive Voice mein verb ki kaun si form hamesha istemal hoti hai?",
              ur: "Passive Voice میں فعل (Verb) کی کون سی فارم ہمیشہ استعمال ہوتی ہے؟",
            },
            options: {
              en: ["1st form", "2nd form", "3rd form (Past Participle)", "-ing form only"],
              roman: ["1st form", "2nd form", "3rd form (Past Participle)", "Sirf -ing form"],
              ur: ["پہلی فارم", "دوسری فارم", "تیسری فارم (Past Participle)", "صرف -ing فارم"],
            },
            correctIndex: 2,
            explanation: {
              en: "Every passive voice sentence uses the 3rd form of the main verb.",
              roman: "Har passive voice jumle mein verb ki 3rd form aati hai.",
              ur: "ہر Passive جملے میں فعل کی تیسری فارم استعمال ہوتی ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "Change to Passive: 'She helps the poor.'",
              roman: "Passive mein badlein: 'She helps the poor.'",
              ur: "Passive میں تبدیل کریں: 'She helps the poor.'",
            },
            options: {
              en: [
                "The poor are helped by her.",
                "The poor was helped by her.",
                "The poor is helping by she.",
                "She is helped by the poor.",
              ],
              roman: [
                "The poor are helped by her.",
                "The poor was helped by her.",
                "The poor is helping by she.",
                "She is helped by the poor.",
              ],
              ur: [
                "The poor are helped by her.",
                "The poor was helped by her.",
                "The poor is helping by she.",
                "She is helped by the poor.",
              ],
            },
            correctIndex: 0,
            explanation: {
              en: "'The poor' is plural in present tense, so we use 'are helped by her'.",
              roman: "'The poor' jama (plural) aur present tense hai, is liye 'are helped by her' sahi hai.",
              ur: "'The poor' جمع ہے اور جملہ حال (Present) میں ہے، اس لیے 'are helped by her' درست ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "Change to Passive: 'He cleaned the room.'",
              roman: "Passive mein badlein: 'He cleaned the room.'",
              ur: "Passive میں تبدیل کریں: 'He cleaned the room.'",
            },
            options: {
              en: [
                "The room is cleaned by him.",
                "The room was cleaned by him.",
                "The room cleaned by he.",
                "The room were cleaned by him.",
              ],
              roman: [
                "The room is cleaned by him.",
                "The room was cleaned by him.",
                "The room cleaned by he.",
                "The room were cleaned by him.",
              ],
              ur: [
                "The room is cleaned by him.",
                "The room was cleaned by him.",
                "The room cleaned by he.",
                "The room were cleaned by him.",
              ],
            },
            correctIndex: 1,
            explanation: {
              en: "Since 'cleaned' is past simple and 'room' is singular, use 'was cleaned by him'.",
              roman: "Jumla past tense mein hai aur room wahid hai, is liye 'was cleaned by him' aayega.",
              ur: "چونکہ جملہ ماضی میں ہے اور کمرہ واحد ہے، اس لیے 'was cleaned by him' درست ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "What does 'they' change into after 'by' in Passive Voice?",
              roman: "Passive Voice mein 'by' ke baad 'they' kis mein badalta hai?",
              ur: "Passive Voice میں 'by' کے بعد 'they' کس میں تبدیل ہوتا ہے؟",
            },
            options: {
              en: ["their", "they", "them", "those"],
              roman: ["their", "they", "them", "those"],
              ur: ["their", "they", "them", "those"],
            },
            correctIndex: 2,
            explanation: {
              en: "Subject pronoun 'they' changes to object pronoun 'them'.",
              roman: "'they' badal kar 'them' ho jata hai (maslan: by them).",
              ur: "'they' تبدیل ہو کر 'them' بن جاتا ہے (مثلاً: by them)۔",
            },
          },
        ],
      },
    ],
  },
  {
    id: "spoken-english-daily",
    categoryId: "english",
    educationLevel: "vocational",
    subjectTag: {
      en: "Spoken English · Daily Use",
      roman: "Spoken English · Rozmarra",
      ur: "اسپوکن انگلش · روزمرہ",
    },
    title: {
      en: "Daily Conversations & Polite Phrases",
      roman: "Rozmarra Baat Cheet aur Aasaan Jumle",
      ur: "روزمرہ بات چیت اور شائستہ جملے",
    },
    description: {
      en: "Speak confidently at markets, bus stops, offices, and phone calls with ready sentences.",
      roman: "Bazaar, safar aur office mein be-jhijhak bolne ke liye tayyar jumle seekhein.",
      ur: "بازار، سفر اور دفتر میں اعتماد سے بولنے کے لیے تیار انگریزی جملے سیکھیں۔",
    },
    lessons: [
      {
        id: "english-greetings-market",
        courseId: "spoken-english-daily",
        order: 1,
        durationMin: 5,
        youtubeId: "e2j2284vA4g",
        title: {
          en: "20 Essential Daily Use Sentences",
          roman: "Rozmarra Istemal Ke 20 Ahem Jumle",
          ur: "روزمرہ استعمال کے 20 اہم جملے",
        },
        summary: {
          en: "Polite greetings, asking prices, asking directions, and thanking people naturally.",
          roman: "Salam dua, qeemat poochna, rasta poochna aur shukriya ada karna seekhein.",
          ur: "سلام دعا، قیمت پوچھنا، راستہ معلوم کرنا اور شکریہ ادا کرنا سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "You do not need difficult vocabulary to speak good English. Short, polite phrases used clearly build instant confidence.",
            keyPoints: [
              "Asking politely: 'Excuse me, could you please tell me the way to the station?'",
              "Shopping: 'How much does this cost?' / 'Can you give a small discount?'",
              "When you didn't hear clearly: 'Sorry, could you please repeat that slowly?'",
              "Friendly replies: 'I am doing well, thank you. How about you?'",
            ],
            exampleTitle: "At a Fruit Stall",
            exampleBody:
              "Customer: 'Excuse me, how much are these mangoes per kilo?'\nShopkeeper: 'They are 250 rupees per kilo.'\nCustomer: 'Please give me two kilos. Thank you!'",
          },
          roman: {
            overview:
              "Acchi English bolne ke liye mushkil alfaz ki zaroorat nahi hoti. Chote aur meethay jumle saaf lehje mein bolne se foran aitemaad aata hai.",
            keyPoints: [
              "Tameez se rasta poochna: 'Excuse me, could you please tell me the way to the station?'",
              "Kharidari: 'How much does this cost?' (Is ki qeemat kya hai?) / 'Can you give a small discount?'",
              "Agar baat samajh na aaye: 'Sorry, could you please repeat that slowly?'",
              "Haal chaal ka jawab: 'I am doing well, thank you. How about you?'",
            ],
            exampleTitle: "Phal Ki Dukan Par Baat Cheet",
            exampleBody:
              "Customer: 'Excuse me, how much are these mangoes per kilo?'\nShopkeeper: 'They are 250 rupees per kilo.'\nCustomer: 'Please give me two kilos. Thank you!'",
          },
          ur: {
            overview:
              "اچھی انگریزی بولنے کے لیے مشکل الفاظ کی ضرورت نہیں ہوتی۔ چھوٹے اور شائستہ جملے صاف انداز میں بولنے سے فوری اعتماد پیدا ہوتا ہے۔",
            keyPoints: [
              "ادب سے راستہ پوچھنا: 'Excuse me, could you please tell me the way to the station?'",
              "خریداری کے وقت: 'How much does this cost?' (اس کی قیمت کیا ہے؟)",
              "اگر بات سمجھ نہ آئے: 'Sorry, could you please repeat that slowly?'",
              "خیریت پوچھنے کا جواب: 'I am doing well, thank you. How about you?'",
            ],
            exampleTitle: "دکان پر گفتگو کی مثال",
            exampleBody:
              "گاہک: 'Excuse me, how much are these mangoes per kilo?'\nدکاندار: 'They are 250 rupees per kilo.'\nگاہک: 'Please give me two kilos. Thank you!'",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Which phrase is most polite when asking someone to repeat something?",
              roman: "Kisi se baat dohrane ke liye sab se acha aur tameezdar jumla kaun sa hai?",
              ur: "کسی سے بات دہرانے کی درخواست کرنے کے لیے سب سے شائستہ جملہ کون سا ہے؟",
            },
            options: {
              en: [
                "Speak loud!",
                "What did you say?",
                "Could you please repeat that slowly?",
                "I don't care.",
              ],
              roman: [
                "Speak loud!",
                "What did you say?",
                "Could you please repeat that slowly?",
                "I don't care.",
              ],
              ur: [
                "Speak loud!",
                "What did you say?",
                "Could you please repeat that slowly?",
                "I don't care.",
              ],
            },
            correctIndex: 2,
            explanation: {
              en: "'Could you please repeat that slowly?' is polite and clear.",
              roman: "'Could you please repeat that slowly?' sab se shaishta tareeqa hai.",
              ur: "'Could you please repeat that slowly?' سب سے شائستہ اور واضح انداز ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "How do you ask for the price of an item in a shop?",
              roman: "Dukan par kisi cheez ki qeemat poochne ke liye kya kahenge?",
              ur: "دکان پر کسی چیز کی قیمت پوچھنے کے لیے کیا کہیں گے؟",
            },
            options: {
              en: ["How many is this?", "How much does this cost?", "Where is this?", "Who is this?"],
              roman: ["How many is this?", "How much does this cost?", "Where is this?", "Who is this?"],
              ur: ["How many is this?", "How much does this cost?", "Where is this?", "Who is this?"],
            },
            correctIndex: 1,
            explanation: {
              en: "We use 'How much does this cost?' to ask about prices.",
              roman: "Qeemat poochne ke liye 'How much does this cost?' istemal hota hai.",
              ur: "قیمت پوچھنے کے لیے 'How much does this cost?' استعمال کیا جاتا ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "What is the best reply to 'How are you?'",
              roman: "'How are you?' ka sab se behtar jawab kya hai?",
              ur: "'How are you?' کا سب سے اچھا جواب کیا ہے؟",
            },
            options: {
              en: [
                "I am doing well, thank you.",
                "Yes, yesterday.",
                "My name is shop.",
                "Good night.",
              ],
              roman: [
                "I am doing well, thank you.",
                "Yes, yesterday.",
                "My name is shop.",
                "Good night.",
              ],
              ur: [
                "I am doing well, thank you.",
                "Yes, yesterday.",
                "My name is shop.",
                "Good night.",
              ],
            },
            correctIndex: 0,
            explanation: {
              en: "'I am doing well, thank you.' is natural and polite.",
              roman: "'I am doing well, thank you.' bilkul sahi aur qudrati jawab hai.",
              ur: "'I am doing well, thank you.' بالکل درست اور شائستہ جواب ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Which word should you start with before asking a stranger for directions?",
              roman: "Kisi ajnabi se rasta poochne se pehle kis lafz se baat shuru karni chahiye?",
              ur: "کسی اجنبی سے راستہ پوچھنے سے پہلے کن الفاظ سے بات شروع کرنی چاہیے؟",
            },
            options: {
              en: ["Excuse me", "Listen", "Hey you", "Goodbye"],
              roman: ["Excuse me", "Listen", "Hey you", "Goodbye"],
              ur: ["Excuse me", "Listen", "Hey you", "Goodbye"],
            },
            correctIndex: 0,
            explanation: {
              en: "'Excuse me' politely gets someone's attention.",
              roman: "Kisi ki tawajjah hasil karne ke liye 'Excuse me' kehna adab ki nishani hai.",
              ur: "کسی کی توجہ حاصل کرنے کے لیے 'Excuse me' کہنا ادب کی نشانی ہے۔",
            },
          },
        ],
      },
      {
        id: "english-tenses-easy",
        courseId: "spoken-english-daily",
        order: 2,
        durationMin: 6,
        youtubeId: "d0wFw_q2M8k",
        title: {
          en: "Present, Past & Future Tenses Made Easy",
          roman: "Present, Past aur Future Tenses Aasani Se",
          ur: "حال، ماضی اور مستقبل کے زمانے آسانی سے",
        },
        summary: {
          en: "Master the 3 core timelines using is/am/are, was/were, and will.",
          roman: "Is/am/are, was/were aur will ki madad se 3 buniyadi tenses bolna seekhein.",
          ur: "is/am/are، was/were اور will کی مدد سے تین بنیادی زمانے بولنا سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "Every sentence lives in one of three times: Today (Present), Yesterday (Past), or Tomorrow (Future). Learning the helper word makes speaking effortless.",
            keyPoints: [
              "Present (Today): Use I + am, He/She/It + is, You/We/They + are.",
              "Past (Yesterday): Use I/He/She + was, You/We/They + were, or verb + -ed (walked, played).",
              "Future (Tomorrow): Simply add 'will' before the action word (I will learn, She will call).",
              "For daily habits, use Present Simple: 'I wake up at 7 AM.' / 'He works hard.'",
            ],
            exampleTitle: "One Idea Across 3 Times",
            exampleBody:
              "Present: I am learning English today.\nPast: I learned two new words yesterday.\nFuture: I will practice speaking tomorrow.",
          },
          roman: {
            overview:
              "Har jumla 3 waqton mein se kisi ek mein hota hai: Aaj (Present), Kal guzra hua (Past), ya Aane wala kal (Future). Helper lafz seekh lene se bolna aasaan ho jata hai.",
            keyPoints: [
              "Present (Aaj): I ke sath am, He/She/It ke sath is, You/We/They ke sath are lagayein.",
              "Past (Guzra waqt): I/He/She ke sath was, You/We/They ke sath were, ya verb ki 2nd form (walked, played).",
              "Future (Aane wala waqt): Bas kaam se pehle 'will' laga dein (I will learn, She will call).",
              "Rozana ki aadat ke liye: 'I wake up at 7 AM.' / 'He works hard.'",
            ],
            exampleTitle: "Ek Baat Teen Zamanon Mein",
            exampleBody:
              "Present: I am learning English today.\nPast: I learned two new words yesterday.\nFuture: I will practice speaking tomorrow.",
          },
          ur: {
            overview:
              "ہر جملہ تین وقتوں میں سے کسی ایک میں ہوتا ہے: آج (حال)، گزرا ہوا کل (ماضی)، یا آنے والا کل (مستقبل)۔ امدادی الفاظ سیکھ لینے سے انگریزی بولنا نہایت آسان ہو جاتا ہے۔",
            keyPoints: [
              "حال (Present): I کے ساتھ am، He/She/It کے ساتھ is، اور You/We/They کے ساتھ are لگائیں۔",
              "ماضی (Past): I/He/She کے ساتھ was، You/We/They کے ساتھ were، یا فعل کی دوسری فارم استعمال کریں۔",
              "مستقبل (Future): کام سے پہلے بس 'will' لگا دیں (مثلاً I will learn، She will call)۔",
              "روزمرہ کی عادت کے لیے: 'I wake up at 7 AM.' / 'He works hard.'",
            ],
            exampleTitle: "ایک بات تین زمانوں میں",
            exampleBody:
              "حال: I am learning English today.\nماضی: I learned two new words yesterday.\nمستقبل: I will practice speaking tomorrow.",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Complete the sentence: 'They ___ going to school now.'",
              roman: "Jumla mukammal karein: 'They ___ going to school now.'",
              ur: "جملہ مکمل کریں: 'They ___ going to school now.'",
            },
            options: {
              en: ["am", "is", "are", "was"],
              roman: ["am", "is", "are", "was"],
              ur: ["am", "is", "are", "was"],
            },
            correctIndex: 2,
            explanation: {
              en: "'They' takes 'are' in the present tense ('now').",
              roman: "'They' ke sath maujooda waqt ('now') mein 'are' lagta hai.",
              ur: "'They' کے ساتھ موجودہ زمانے ('now') میں 'are' استعمال ہوتا ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "Which sentence talks about the FUTURE?",
              roman: "Kaun sa jumla aane wale waqt (Future) ke bare mein hai?",
              ur: "ان میں سے کون سا جملہ مستقبل (Future) کے بارے میں ہے؟",
            },
            options: {
              en: [
                "I visited Lahore last year.",
                "She is reading a book.",
                "We will start a business next month.",
                "He plays cricket every Sunday.",
              ],
              roman: [
                "I visited Lahore last year.",
                "She is reading a book.",
                "We will start a business next month.",
                "He plays cricket every Sunday.",
              ],
              ur: [
                "I visited Lahore last year.",
                "She is reading a book.",
                "We will start a business next month.",
                "He plays cricket every Sunday.",
              ],
            },
            correctIndex: 2,
            explanation: {
              en: "'will start' clearly expresses a future action.",
              roman: "'will start' aane wale waqt (Future) ko zahir karta hai.",
              ur: "'will start' آنے والے زمانے (مستقبل) کو ظاہر کرتا ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "Complete the past sentence: 'Yesterday, I ___ very tired.'",
              roman: "Past ka jumla mukammal karein: 'Yesterday, I ___ very tired.'",
              ur: "ماضی کا جملہ مکمل کریں: 'Yesterday, I ___ very tired.'",
            },
            options: {
              en: ["am", "was", "are", "will"],
              roman: ["am", "was", "are", "will"],
              ur: ["am", "was", "are", "will"],
            },
            correctIndex: 1,
            explanation: {
              en: "With 'I' in the past ('Yesterday'), we use 'was'.",
              roman: "'Yesterday' yani guzre kal ke liye 'I' ke sath 'was' aata hai.",
              ur: "گزرے ہوئے کل ('Yesterday') کے لیے 'I' کے ساتھ 'was' استعمال ہوتا ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Choose the correct daily habit sentence:",
              roman: "Rozana ki aadat wala sahi jumla chunein:",
              ur: "روزمرہ کی عادت کا درست جملہ منتخب کریں:",
            },
            options: {
              en: [
                "He work in an office.",
                "He works in an office.",
                "He working in an office.",
                "He will worked in an office.",
              ],
              roman: [
                "He work in an office.",
                "He works in an office.",
                "He working in an office.",
                "He will worked in an office.",
              ],
              ur: [
                "He work in an office.",
                "He works in an office.",
                "He working in an office.",
                "He will worked in an office.",
              ],
            },
            correctIndex: 1,
            explanation: {
              en: "With He/She/It in Present Simple, we add -s to the verb: 'works'.",
              roman: "Present Simple mein He/She/It ke sath verb par 's' lagta hai: 'works'.",
              ur: "Present Simple میں He/She/It کے ساتھ فعل میں 's' لگایا جاتا ہے: 'works'۔",
            },
          },
        ],
      },
    ],
  },
  {
    id: "coding-office-basics",
    categoryId: "coding",
    educationLevel: "vocational",
    subjectTag: {
      en: "Computer · MS Office",
      roman: "Computer · MS Office",
      ur: "کمپیوٹر · ایم ایس آفس",
    },
    title: {
      en: "MS Word & Excel Essentials",
      roman: "MS Word aur Excel ki Buniyad",
      ur: "ایم ایس ورڈ اور ایکسل کی بنیاد",
    },
    description: {
      en: "Create clean resumes in MS Word and calculate monthly budgets automatically in Excel.",
      roman: "MS Word mein CV banana aur Excel mein hisab kitab ke formulas lagana seekhein.",
      ur: "ایم ایس ورڈ میں سی وی بنانا اور ایکسل میں خودکار حساب کے فارمولے لگانا سیکھیں۔",
    },
    lessons: [
      {
        id: "office-word-shortcuts",
        courseId: "coding-office-basics",
        order: 1,
        durationMin: 6,
        youtubeId: "S-nHYzK-BVg",
        title: {
          en: "MS Word Formatting & Keyboard Shortcuts",
          roman: "MS Word Formatting aur Shortcuts",
          ur: "ایم ایس ورڈ فارمیٹنگ اور شارٹ کٹس",
        },
        summary: {
          en: "Format clean documents, align headings, and save hours with Ctrl+C, Ctrl+V, and Ctrl+S.",
          roman: "Saaf document banana, headings set karna aur Ctrl+S jaise tezz shortcuts seekhein.",
          ur: "صاف دستاویز بنانا، ہیڈنگز ترتیب دینا اور Ctrl+S جیسے تیز شارٹ کٹس سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "Microsoft Word is used in almost every office, school, and shop to write letters, CVs, and reports. Mastering 5 shortcuts makes you twice as fast.",
            keyPoints: [
              "Ctrl + S saves your file right away (save every 5 minutes so power cuts don't erase work!).",
              "Ctrl + C copies selected text; Ctrl + V pastes it; Ctrl + X cuts and moves it.",
              "Ctrl + Z undoes your last mistake instantly.",
              "Use Headings and clean fonts (like Arial or Calibri 11–12pt) instead of random colors.",
            ],
            exampleTitle: "Writing a Clean CV",
            exampleBody:
              "Put your Name in 18pt Bold at the top. Add Contact Info below. Use bullet lists for Skills and Education. Press Ctrl + S and export as PDF before sending!",
          },
          roman: {
            overview:
              "Microsoft Word har daftar, school aur dukan mein khat, CV aur report likhne ke liye istemal hota hai. Sirf 5 shortcuts seekh kar aap dugni raftar se kaam kar sakte hain.",
            keyPoints: [
              "Ctrl + S se file foran save hoti hai (bijli jane ke darr se har 5 minute baad save karein!).",
              "Ctrl + C se text copy hota hai, Ctrl + V se paste, aur Ctrl + X se cut hota hai.",
              "Ctrl + Z dabane se aakhri ghalti foran wapas theek ho jati hai.",
              "Ajeeb rangon ke bajaye saaf font (Calibri ya Arial 11-12pt) aur headings istemal karein.",
            ],
            exampleTitle: "Saaf CV Banane Ka Tareeqa",
            exampleBody:
              "Sab se upar apna Naam 18pt Bold likhein. Neeche phone aur email dein. Skills aur Taleem ke liye bullet points lagayein. Ctrl + S dabayein aur PDF bana kar bhejein!",
          },
          ur: {
            overview:
              "مائیکروسافٹ ورڈ تقریباً ہر دفتر، اسکول اور دکان میں درخواست، سی وی اور رپورٹ لکھنے کے لیے استعمال ہوتا ہے۔ صرف 5 شارٹ کٹس سیکھ کر آپ دگنی رفتار سے کام کر سکتے ہیں۔",
            keyPoints: [
              "Ctrl + S دبانے سے فائل فوراً محفوظ ہو جاتی ہے (بجلی جانے کے خدشے سے بچنے کے لیے ہر 5 منٹ بعد محفوظ کریں)۔",
              "Ctrl + C سے متن کاپی، Ctrl + V سے پیسٹ، اور Ctrl + X سے کٹ ہوتا ہے۔",
              "Ctrl + Z دبانے سے آخری غلطی فوراً واپس درست ہو جاتی ہے۔",
              "بے ترتیب رنگوں کے بجائے صاف فونٹ (11-12pt) اور واضح سرخیوں کا استعمال کریں۔",
            ],
            exampleTitle: "بہترین سی وی بنانے کا طریقہ",
            exampleBody:
              "سب سے اوپر اپنا نام 18pt Bold میں لکھیں۔ نیچے فون نمبر اور ای میل دیں۔ تعلیم اور ہنر کے لیے بلٹ پوائنٹس استعمال کریں اور محفوظ کر کے PDF بنائیں!",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Which shortcut saves your document quickly?",
              roman: "Document ko tezzi se save karne ka shortcut kaun sa hai?",
              ur: "دستاویز کو تیزی سے محفوظ (Save) کرنے کا شارٹ کٹ کون سا ہے؟",
            },
            options: {
              en: ["Ctrl + P", "Ctrl + S", "Ctrl + Z", "Ctrl + X"],
              roman: ["Ctrl + P", "Ctrl + S", "Ctrl + Z", "Ctrl + X"],
              ur: ["Ctrl + P", "Ctrl + S", "Ctrl + Z", "Ctrl + X"],
            },
            correctIndex: 1,
            explanation: {
              en: "Ctrl + S stands for Save.",
              roman: "Ctrl + S ka matlab Save hota hai.",
              ur: "Ctrl + S کا مطلب Save (محفوظ کرنا) ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "If you accidentally deleted a paragraph, which shortcut brings it back?",
              roman: "Agar ghalti se koi paragraph delete ho jaye to wapas laane ka shortcut kya hai?",
              ur: "اگر غلطی سے کوئی پیراگراف حذف ہو جائے تو واپس لانے کا شارٹ کٹ کیا ہے؟",
            },
            options: {
              en: ["Ctrl + Z (Undo)", "Ctrl + B (Bold)", "Ctrl + C (Copy)", "Ctrl + F (Find)"],
              roman: ["Ctrl + Z (Undo)", "Ctrl + B (Bold)", "Ctrl + C (Copy)", "Ctrl + F (Find)"],
              ur: ["Ctrl + Z (Undo)", "Ctrl + B (Bold)", "Ctrl + C (Copy)", "Ctrl + F (Find)"],
            },
            correctIndex: 0,
            explanation: {
              en: "Ctrl + Z undoes your last action immediately.",
              roman: "Ctrl + Z (Undo) aakhri ghalti ko foran wapas theek kar deta hai.",
              ur: "Ctrl + Z (Undo) آخری غلطی کو فوراً واپس درست کر دیتا ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "Which key combination copies selected text?",
              roman: "Select kiye hue text ko copy karne ka shortcut kya hai?",
              ur: "منتخب کیے گئے متن کو کاپی کرنے کا شارٹ کٹ کیا ہے؟",
            },
            options: {
              en: ["Ctrl + V", "Ctrl + A", "Ctrl + C", "Ctrl + U"],
              roman: ["Ctrl + V", "Ctrl + A", "Ctrl + C", "Ctrl + U"],
              ur: ["Ctrl + V", "Ctrl + A", "Ctrl + C", "Ctrl + U"],
            },
            correctIndex: 2,
            explanation: {
              en: "Ctrl + C copies text; Ctrl + V pastes it.",
              roman: "Ctrl + C se copy aur Ctrl + V se paste hota hai.",
              ur: "Ctrl + C سے کاپی اور Ctrl + V سے پیسٹ ہوتا ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Which file format is best for sending your finished CV so formatting stays locked?",
              roman: "Mukammal CV bhejne ke liye kaun sa format sab se behtar hai taake setting kharab na ho?",
              ur: "مکمل سی وی بھیجنے کے لیے کون سا فارمیٹ سب سے بہتر ہے تاکہ ترتیب خراب نہ ہو؟",
            },
            options: {
              en: [".txt", ".pdf", ".mp3", ".exe"],
              roman: [".txt", ".pdf", ".mp3", ".exe"],
              ur: [".txt", ".pdf", ".mp3", ".exe"],
            },
            correctIndex: 1,
            explanation: {
              en: "PDF keeps fonts, spacing, and layout identical on every phone and computer.",
              roman: "PDF har mobile aur computer par bilkul ek jaisa aur saaf dikhta hai.",
              ur: "PDF ہر موبائل اور کمپیوٹر پر بالکل یکساں اور صاف نظر آتا ہے۔",
            },
          },
        ],
      },
      {
        id: "office-excel-formulas",
        courseId: "coding-office-basics",
        order: 2,
        durationMin: 6,
        youtubeId: "rwbho0CgEAE",
        title: {
          en: "Excel Tables & SUM / AVERAGE Formulas",
          roman: "Excel Tables aur SUM / AVERAGE Formulas",
          ur: "ایکسل ٹیبلز اور SUM / AVERAGE فارمولے",
        },
        summary: {
          en: "Start every Excel formula with '=' and total shop expenses or marks automatically.",
          roman: "Har formula '=' se shuru karein aur dukan ya school ke marks khudkar jorein.",
          ur: "ہر فارمولا '=' سے شروع کریں اور دکان کے اخراجات یا نمبر خودکار طریقے سے جمع کریں۔",
        },
        notes: {
          en: {
            overview:
              "Excel organizes data into Rows (1, 2, 3...) and Columns (A, B, C...). Each box is called a Cell (like A1 or B4). Every formula in Excel MUST begin with an equals sign (=).",
            keyPoints: [
              "Always start a formula with '=' (e.g., =SUM(B2:B6)).",
              "=SUM(A1:A5) adds all numbers from cell A1 down to A5.",
              "=AVERAGE(A1:A5) finds the mean score automatically.",
              "If you change one number in a cell, Excel updates the total immediately!",
            ],
            exampleTitle: "Monthly Grocery Sheet",
            exampleBody:
              "Put Prices in cells B2, B3, B4 (e.g. 500, 1200, 300). Click cell B5 and type: =SUM(B2:B4) then press Enter. Excel displays 2000 automatically.",
          },
          roman: {
            overview:
              "Excel mein data Rows (1, 2, 3...) aur Columns (A, B, C...) mein hota hai. Har khane ko Cell kehte hain (jaise A1 ya B4). Excel ka har formula '=' se shuru hona zaroori hai.",
            keyPoints: [
              "Har formula '=' se shuru karein (maslan: =SUM(B2:B6)).",
              "=SUM(A1:A5) se A1 se A5 tak ke sab numbers jama ho jate hain.",
              "=AVERAGE(A1:A5) se ausat (average) khud nikal aati hai.",
              "Agar aap kisi cell ka number badlein to total apne aap update ho jata hai!",
            ],
            exampleTitle: "Mahana Kharch Ki Sheet",
            exampleBody:
              "Qeemat B2, B3, B4 mein likhein (500, 1200, 300). Phir B5 par click kar ke likhein: =SUM(B2:B4) aur Enter dabayein. Excel khud 2000 dikha dega.",
          },
          ur: {
            overview:
              "ایکسل میں ڈیٹا قطاروں (1, 2, 3...) اور کالموں (A, B, C...) میں ہوتا ہے۔ ہر خانے کو Cell کہتے ہیں (جیسے A1 یا B4)۔ ایکسل میں ہر فارمولا '=' کی علامت سے شروع ہونا ضروری ہے۔",
            keyPoints: [
              "ہر فارمولا '=' سے شروع کریں (مثلاً: =SUM(B2:B6))۔",
              "=SUM(A1:A5) خانہ A1 سے A5 تک تمام اعداد کو خودکار جمع کر دیتا ہے۔",
              "=AVERAGE(A1:A5) سے خودکار اوسط معلوم کی جا سکتی ہے۔",
              "اگر آپ کسی خانے کا عدد بدلیں تو کل مجموعہ خود بخود تبدیل ہو جاتا ہے!",
            ],
            exampleTitle: "ماہانہ خرچ کی شیٹ",
            exampleBody:
              "قیمتیں B2, B3, B4 میں لکھیں (500، 1200، 300)۔ پھر B5 میں جا کر =SUM(B2:B4) لکھیں اور Enter دبائیں۔ ایکسل خود 2000 دکھا دے گا۔",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Every Excel formula MUST start with which symbol?",
              roman: "Excel mein har formula kis nishan se shuru hota hai?",
              ur: "ایکسل میں ہر فارمولا کس علامت سے شروع ہونا ضروری ہے؟",
            },
            options: {
              en: ["+", "=", "#", "@"],
              roman: ["+", "=", "#", "@"],
              ur: ["+", "=", "#", "@"],
            },
            correctIndex: 1,
            explanation: {
              en: "The equals sign (=) tells Excel to calculate a formula.",
              roman: "Barabar (=) ka nishan Excel ko batata hai ke hisab lagana hai.",
              ur: "برابر (=) کی علامت ایکسل کو بتاتی ہے کہ فارمولا حل کرنا ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "Which formula adds cells B2 through B10?",
              roman: "B2 se B10 tak ke numbers jorne ka sahi formula kaun sa hai?",
              ur: "B2 سے B10 تک کے اعداد جمع کرنے کا درست فارمولا کون سا ہے؟",
            },
            options: {
              en: ["=ADD(B2:B10)", "=SUM(B2:B10)", "SUM(B2-B10)", "=TOTAL(B2:B10)"],
              roman: ["=ADD(B2:B10)", "=SUM(B2:B10)", "SUM(B2-B10)", "=TOTAL(B2:B10)"],
              ur: ["=ADD(B2:B10)", "=SUM(B2:B10)", "SUM(B2-B10)", "=TOTAL(B2:B10)"],
            },
            correctIndex: 1,
            explanation: {
              en: "=SUM(B2:B10) is the standard Excel formula to add a range.",
              roman: "=SUM(B2:B10) range jorne ka sahi formula hai.",
              ur: "=SUM(B2:B10) کسی رینج کو جمع کرنے کا درست فارمولا ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "In Excel, what is the box where column C and row 5 meet called?",
              roman: "Excel mein jahan column C aur row 5 milte hain, us khane ka naam kya hoga?",
              ur: "ایکسل میں جہاں کالم C اور قطار 5 ملتے ہیں، اس خانے کا نام کیا ہوگا؟",
            },
            options: {
              en: ["5C", "C5", "RowC", "Box5"],
              roman: ["5C", "C5", "RowC", "Box5"],
              ur: ["5C", "C5", "RowC", "Box5"],
            },
            correctIndex: 1,
            explanation: {
              en: "Cell addresses always put the column letter first, then the row number: C5.",
              roman: "Cell ke naam mein pehle column (C) aur phir row number (5) aata hai: C5.",
              ur: "خانے کے پتے میں پہلے کالم کا حرف (C) اور پھر قطار کا نمبر (5) آتا ہے: C5۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Which formula calculates the average of A1 to A4?",
              roman: "A1 se A4 ki ausat (average) nikalne ka formula kya hai?",
              ur: "A1 سے A4 کی اوسط نکالنے کا فارمولا کیا ہے؟",
            },
            options: {
              en: ["=AVG(A1:A4)", "=AVERAGE(A1:A4)", "=MEAN(A1:A4)", "=DIVIDE(A1:A4)"],
              roman: ["=AVG(A1:A4)", "=AVERAGE(A1:A4)", "=MEAN(A1:A4)", "=DIVIDE(A1:A4)"],
              ur: ["=AVG(A1:A4)", "=AVERAGE(A1:A4)", "=MEAN(A1:A4)", "=DIVIDE(A1:A4)"],
            },
            correctIndex: 1,
            explanation: {
              en: "Excel uses the full word =AVERAGE(A1:A4).",
              roman: "Excel mein poora lafz =AVERAGE(A1:A4) likha jata hai.",
              ur: "ایکسل میں پورا لفظ =AVERAGE(A1:A4) استعمال ہوتا ہے۔",
            },
          },
        ],
      },
    ],
  },
  {
    id: "coding-html-python",
    categoryId: "coding",
    educationLevel: "college",
    subjectTag: {
      en: "Computer · HTML & Python",
      roman: "Computer · HTML aur Python",
      ur: "کمپیوٹر · ایچ ٹی ایم ایل اور پائتھن",
    },
    title: {
      en: "HTML Web Pages & Python Basics",
      roman: "HTML Website aur Python Coding",
      ur: "ایچ ٹی ایم ایل ویب پیج اور پائتھن کوڈنگ",
    },
    description: {
      en: "Build your first webpage with HTML tags and write simple Python programs with variables.",
      roman: "HTML tags se apna pehla web page banayein aur Python mein pehla program likhein.",
      ur: "HTML ٹیگز سے اپنا پہلا ویب پیج بنائیں اور پائتھن میں بنیادی پروگرام لکھیں۔",
    },
    lessons: [
      {
        id: "coding-html-tags",
        courseId: "coding-html-python",
        order: 1,
        durationMin: 6,
        youtubeId: "qz0aGYrrlhU",
        title: {
          en: "HTML Structure: Headings, Paragraphs & Links",
          roman: "HTML Tags: Heading, Paragraph aur Link",
          ur: "ایچ ٹی ایم ایل ٹیگز: سرخی، پیراگراف اور لنک",
        },
        summary: {
          en: "Every website on the internet starts with simple HTML tags inside angle brackets < >.",
          roman: "Duniya ki har website < > wale aasaan HTML tags se banti hai.",
          ur: "انٹرنیٹ کی ہر ویب سائٹ < > والے سادہ HTML ٹیگز سے بنتی ہے۔",
        },
        notes: {
          en: {
            overview:
              "HTML (HyperText Markup Language) is the skeleton of every web page. Most tags come in pairs: an opening tag like <p> and a closing tag with a slash like </p>.",
            keyPoints: [
              "<h1> to <h6> create headings (<h1> is the biggest main title).",
              "<p> creates a text paragraph.",
              "<a href='https://...'> creates a clickable link.",
              "Save your code file as index.html and open it in any browser—even offline!",
            ],
            exampleTitle: "Your First Mini Webpage",
            exampleBody:
              "<h1>Salam World!</h1>\n<p>I am learning HTML on my phone.</p>\n<a href='https://example.com'>Visit Page</a>",
          },
          roman: {
            overview:
              "HTML (HyperText Markup Language) har website ka dhancha hoti hai. Zyadatar tags jore mein aate hain: shuru karne wala tag <p> aur band karne wala slash tag </p>.",
            keyPoints: [
              "<h1> se <h6> tak headings banti hain (<h1> sab se badi heading hoti hai).",
              "<p> tag se text ka paragraph likha jata hai.",
              "<a href='...'> tag se clickable link banta hai.",
              "Apni file ko index.html ke naam se save karein aur bina internet bhi browser mein khol lein!",
            ],
            exampleTitle: "Aap Ka Pehla Mini Web Page",
            exampleBody:
              "<h1>Salam World!</h1>\n<p>Main apne phone par HTML seekh raha hoon.</p>\n<a href='https://example.com'>Visit Page</a>",
          },
          ur: {
            overview:
              "HTML ہر ویب سائٹ کا بنیادی ڈھانچہ ہے۔ زیادہ تر ٹیگز جوڑے کی شکل میں آتے ہیں: شروع کرنے والا ٹیگ <p> اور بند کرنے والا ٹیگ </p>۔",
            keyPoints: [
              "<h1> سے <h6> تک سرخیاں (Headings) بنتی ہیں (<h1> سب سے بڑی سرخی ہے)۔",
              "<p> ٹیگ سے پیراگراف لکھا جاتا ہے۔",
              "<a href='...'> ٹیگ سے کلک ہونے والا لنک بنایا جاتا ہے۔",
              "فائل کو index.html کے نام سے محفوظ کریں اور انٹرنیٹ کے بغیر بھی براؤزر میں کھول کر دیکھیں!",
            ],
            exampleTitle: "آپ کا پہلا منی ویب پیج",
            exampleBody:
              "<h1>Salam World!</h1>\n<p>Main apne phone par HTML seekh raha hoon.</p>\n<a href='https://example.com'>Visit Page</a>",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Which tag makes the largest main heading in HTML?",
              roman: "HTML mein sab se badi heading kis tag se banti hai?",
              ur: "HTML میں سب سے بڑی سرخی کس ٹیگ سے بنتی ہے؟",
            },
            options: {
              en: ["<h6>", "<p>", "<h1>", "<head>"],
              roman: ["<h6>", "<p>", "<h1>", "<head>"],
              ur: ["<h6>", "<p>", "<h1>", "<head>"],
            },
            correctIndex: 2,
            explanation: {
              en: "<h1> is the top-level and largest heading tag.",
              roman: "<h1> sab se badi aur buniyadi heading ka tag hai.",
              ur: "<h1> سب سے بڑی اور بنیادی سرخی کا ٹیگ ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "How do you write a closing paragraph tag?",
              roman: "Paragraph tag ko band kaise karte hain?",
              ur: "پیراگراف ٹیگ کو بند کیسے کیا جاتا ہے؟",
            },
            options: {
              en: ["<p/>", "</p>", "<end-p>", "<p>"],
              roman: ["<p/>", "</p>", "<end-p>", "<p>"],
              ur: ["<p/>", "</p>", "<end-p>", "<p>"],
            },
            correctIndex: 1,
            explanation: {
              en: "Closing tags always start with a forward slash: </p>.",
              roman: "Band karne wale tag mein shuru mein slash lagta hai: </p>.",
              ur: "بند کرنے والے ٹیگ کے شروع میں سلیش لگتا ہے: </p>۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "Which tag creates a clickable web link?",
              roman: "Clickable link banane ke liye kaun sa tag istemal hota hai?",
              ur: "کلک ہونے والا ویب لنک بنانے کے لیے کون سا ٹیگ استعمال ہوتا ہے؟",
            },
            options: {
              en: ["<link>", "<a>", "<p>", "<div>"],
              roman: ["<link>", "<a>", "<p>", "<div>"],
              ur: ["<link>", "<a>", "<p>", "<div>"],
            },
            correctIndex: 1,
            explanation: {
              en: "The anchor tag <a href='...'> creates clickable links.",
              roman: "Anchor tag <a href='...'> se clickable links bante hain.",
              ur: "اینکر ٹیگ <a href='...'> سے کلک ہونے والے لنکس بنتے ہیں۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "What extension should you use when saving a webpage file?",
              roman: "Webpage file ko save karte waqt aakhir mein kya likhna chahiye?",
              ur: "ویب پیج کی فائل محفوظ کرتے وقت آخر میں کیا لکھنا چاہیے؟",
            },
            options: {
              en: [".docx", ".html", ".jpg", ".py"],
              roman: [".docx", ".html", ".jpg", ".py"],
              ur: [".docx", ".html", ".jpg", ".py"],
            },
            correctIndex: 1,
            explanation: {
              en: "Browsers open .html files directly as webpages.",
              roman: "Browser .html files ko seedha webpage ki tarah kholta hai.",
              ur: "براؤزر .html فائلوں کو براہِ راست ویب پیج کے طور پر کھولتا ہے۔",
            },
          },
        ],
      },
      {
        id: "coding-python-basics",
        courseId: "coding-html-python",
        order: 2,
        durationMin: 7,
        youtubeId: "kqtD5dpn9C8",
        title: {
          en: "Python First Steps: Print, Variables & Loops",
          roman: "Python ki Buniyad: Print, Variables aur Loops",
          ur: "پائتھن کے بنیادی اسباق: پرنٹ، متغیرات اور لوپس",
        },
        summary: {
          en: "Write readable Python code using print(), variables for storing data, and simple for-loops.",
          roman: "print(), variables aur for-loop ki madad se Python code likhna seekhein.",
          ur: "print()، متغیرات اور for-loop کی مدد سے پائتھن کوڈ لکھنا سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "Python is one of the easiest programming languages because it reads almost like plain English. It powers websites, data science, and AI.",
            keyPoints: [
              "print('Hello') displays text on the screen.",
              "A Variable is a labeled box that stores data: name = 'Zain', age = 16.",
              "Text values (Strings) go inside quotes ' '; numbers do not need quotes.",
              "A for-loop repeats an action automatically: for i in range(3): print('Hi').",
            ],
            exampleTitle: "Simple Marks Checker",
            exampleBody:
              "student = 'Hina'\nmarks = 85\nif marks >= 60:\n    print(student, 'Passed!')",
          },
          roman: {
            overview:
              "Python sab se aasaan programming zubanon mein se ek hai kyunke ye bilkul aam English ki tarah parhi jati hai. Is se websites aur AI apps bante hain.",
            keyPoints: [
              "print('Hello') screen par koi bhi paigham dikhane ke liye likhte hain.",
              "Variable ek naam wale dabbe ki tarah data rakhta hai: name = 'Zain', age = 16.",
              "Text (Strings) quotes ' ' ke andar aata hai, jabke numbers ke liye quotes nahi lagte.",
              "for-loop ek kaam ko bar-bar chalata hai: for i in range(3): print('Hi').",
            ],
            exampleTitle: "Aasaan Marks Check Program",
            exampleBody:
              "student = 'Hina'\nmarks = 85\nif marks >= 60:\n    print(student, 'Passed!')",
          },
          ur: {
            overview:
              "پائتھن (Python) سب سے آسان پروگرامنگ زبانوں میں سے ایک ہے کیونکہ یہ عام انگریزی کی طرح پڑھی جاتی ہے۔ اس سے ویب سائٹس اور جدید سافٹ ویئر بنتے ہیں۔",
            keyPoints: [
              "print('Hello') اسکرین پر کوئی پیغام دکھانے کے لیے استعمال ہوتا ہے۔",
              "Variable ایک نام والے ڈبے کی طرح ڈیٹا محفوظ کرتا ہے: name = 'Zain'، age = 16۔",
              "الفاظ (Strings) کو ہمیشہ کوٹس ' ' میں لکھتے ہیں جبکہ اعداد کو بغیر کوٹس لکھتے ہیں۔",
              "for-loop ایک ہی کام کو بار بار دہرانے کے لیے استعمال ہوتا ہے۔",
            ],
            exampleTitle: "آسان نمبر چیک کرنے کا کوڈ",
            exampleBody:
              "student = 'Hina'\nmarks = 85\nif marks >= 60:\n    print(student, 'Passed!')",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "Which Python command prints text on the screen?",
              roman: "Python mein screen par text dikhane ke liye kya likhte hain?",
              ur: "پائتھن میں اسکرین پر متن دکھانے کے لیے کون سی کمانڈ استعمال ہوتی ہے؟",
            },
            options: {
              en: ["show()", "echo()", "print()", "write()"],
              roman: ["show()", "echo()", "print()", "write()"],
              ur: ["show()", "echo()", "print()", "write()"],
            },
            correctIndex: 2,
            explanation: {
              en: "print() outputs text or numbers to the console.",
              roman: "print() screen par text ya numbers dikhata hai.",
              ur: "print() اسکرین پر الفاظ یا اعداد دکھانے کے لیے استعمال ہوتا ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "Which is a valid way to store a number in a Python variable?",
              roman: "Python variable mein number save karne ka sahi tareeqa kaun sa hai?",
              ur: "پائتھن متغیر (Variable) میں عدد محفوظ کرنے کا درست طریقہ کون سا ہے؟",
            },
            options: {
              en: ["score = 90", "90 = score", "var score == 90", "score -> 90"],
              roman: ["score = 90", "90 = score", "var score == 90", "score -> 90"],
              ur: ["score = 90", "90 = score", "var score == 90", "score -> 90"],
            },
            correctIndex: 0,
            explanation: {
              en: "Variable name comes on the left, '=' in the middle, and value on the right.",
              roman: "Variable ka naam bayein taraf aur uski qeemat dayein taraf aati hai: score = 90.",
              ur: "متغیر کا نام بائیں طرف اور اس کی قیمت دائیں طرف آتی ہے: score = 90۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "How many times will `for i in range(4): print('Hi')` print 'Hi'?",
              roman: "`for i in range(4): print('Hi')` kitni martaba 'Hi' likhega?",
              ur: "`for i in range(4): print('Hi')` کتنی بار 'Hi' پرنٹ کرے گا؟",
            },
            options: {
              en: ["3 times", "4 times", "5 times", "1 time"],
              roman: ["3 baar", "4 baar", "5 baar", "1 baar"],
              ur: ["3 بار", "4 بار", "5 بار", "1 بار"],
            },
            correctIndex: 1,
            explanation: {
              en: "range(4) loops 4 times (0, 1, 2, 3).",
              roman: "range(4) poori 4 martaba chalta hai (0, 1, 2, 3).",
              ur: "range(4) کل 4 مرتبہ چلتا ہے (0, 1, 2, 3)۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "What must surround text values (strings) in Python?",
              roman: "Python mein text (string) ke dono taraf kya lagana zaroori hai?",
              ur: "پائتھن میں الفاظ (Strings) کے دونوں طرف کیا لگانا ضروری ہے؟",
            },
            options: {
              en: ["Quotes (' ' or \" \")", "Square brackets [ ]", "Hash # #", "Percent % %"],
              roman: ["Quotes (' ' ya \" \")", "Square brackets [ ]", "Hash # #", "Percent % %"],
              ur: ["کوٹس (' ' یا \" \")", "بریکٹس [ ]", "ہیش # #", "فیصد % %"],
            },
            correctIndex: 0,
            explanation: {
              en: "Strings are wrapped in single or double quotation marks.",
              roman: "Text ko hamesha single ya double quotes ke andar rakhte hain.",
              ur: "الفاظ کو ہمیشہ سنگل یا ڈبل کوٹس کے اندر لکھا جاتا ہے۔",
            },
          },
        ],
      },
    ],
  },
  {
    id: "skills-hunarmand",
    categoryId: "skills",
    educationLevel: "vocational",
    subjectTag: {
      en: "Hunarmand · Earning Skills",
      roman: "Hunarmand · Rozgar Skills",
      ur: "ہنرمند · روزگار اسکلز",
    },
    title: {
      en: "Freelancing, Mobile Repair & Design",
      roman: "Freelancing, Mobile Repair aur Graphic Design",
      ur: "فری لانسنگ، موبائل ریپئرنگ اور گرافک ڈیزائن",
    },
    description: {
      en: "Practical income skills: win freelance clients, diagnose phone hardware safely, and design clean posters.",
      roman: "Online kaam pakarna, phone hardware ki hifazati checkup aur saaf design banana seekhein.",
      ur: "آن لائن کمائی، موبائل ہارڈویئر کی بنیادی جانچ اور صاف پوسٹر ڈیزائن کرنا سیکھیں۔",
    },
    lessons: [
      {
        id: "skills-freelancing-start",
        courseId: "skills-hunarmand",
        order: 1,
        durationMin: 6,
        youtubeId: "7p2K_x0Q6W8",
        title: {
          en: "Freelancing Basics: Winning Your First Client",
          roman: "Freelancing: Pehla Order Kaise Hasil Karein",
          ur: "فری لانسنگ: پہلا آرڈر کیسے حاصل کریں",
        },
        summary: {
          en: "Pick one clear skill, build 3 sample works, and write short client-focused proposals.",
          roman: "Ek hunar chunein, 3 sample tayyar karein aur client ke liye mukhtasar proposal likhein.",
          ur: "ایک ہنر منتخب کریں، 3 نمونے بنائیں اور کلائنٹ کے لیے مختصر تجویز (Proposal) لکھیں۔",
        },
        notes: {
          en: {
            overview:
              "Freelancing means offering a skill (typing, logo design, Excel sheets, video editing, or coding) directly to clients online and getting paid per project.",
            keyPoints: [
              "Start with ONE specific service (e.g., 'Clean Urdu/English Data Entry & Excel Reports') rather than saying 'I do everything'.",
              "Create 2–3 sample projects on your own first so clients can see your quality.",
              "In proposals, talk about the client's problem in the first 2 lines—not just about yourself.",
              "Never pay anyone a 'registration fee' for freelance jobs—real platforms are free to join.",
            ],
            exampleTitle: "A Winning 4-Line Proposal",
            exampleBody:
              "'Hi! I noticed you need 50 product entries formatted into an Excel sheet. I checked your sample and can deliver a clean, error-free sheet within 24 hours. Would you like me to format 3 rows free as a quick sample?'",
          },
          roman: {
            overview:
              "Freelancing ka matlab hai apna hunar (data entry, logo design, Excel, video editing ya coding) online clients ko dena aur har kaam ka muawza hasil karna.",
            keyPoints: [
              "Sirf 'main sab kuch karta hoon' likhne ke bajaye ek khaas skill chunein (jaise 'Excel aur Data Entry').",
              "Pehle apni taraf se 2–3 sample tayyar rakhein taake client aap ka kaam dekh sake.",
              "Proposal ki pehli 2 linon mein client ke kaam ki baat karein, sirf apni tareef na karein.",
              "Kisi bhi kaam ke liye kisi ko 'registration fee' mat dein—asli freelancing sites muft hoti hain.",
            ],
            exampleTitle: "Behtareen 4-Line Proposal",
            exampleBody:
              "'Salam! Aap ko 50 products ka data Excel sheet mein chahiye. Main ye kaam 24 ghante mein bilkul ghalti ke baghair tayyar kar sakta hoon. Kya main pehle 3 rows ka muft sample bhej doon?'",
          },
          ur: {
            overview:
              "فری لانسنگ کا مطلب ہے اپنا کوئی ہنر (ڈیٹا انٹری، گرافک ڈیزائن، ایکسل، ویڈیو ایڈیٹنگ یا کوڈنگ) آن لائن کلائنٹس کو پیش کر کے معاوضہ کمانا۔",
            keyPoints: [
              "'میں سب کچھ کر سکتا ہوں' کہنے کے بجائے ایک واضح ہنر منتخب کریں (مثلاً ایکسل اور ڈیٹا انٹری)۔",
              "پہلے خود 2 سے 3 نمونے (Portfolio) تیار کریں تاکہ کلائنٹ آپ کے کام کا معیار دیکھ سکے۔",
              "پروپوزل کی پہلی دو سطروں میں کلائنٹ کے کام اور اس کے حل کی بات کریں۔",
              "آن لائن کام کے لیے کسی کو رجسٹریشن فیس ہرگز نہ دیں—اصل پلیٹ فارمز بالکل مفت ہیں۔",
            ],
            exampleTitle: "کامیاب پروپوزل کی مثال",
            exampleBody:
              "'السلام علیکم! آپ کو 50 مصنوعات کا ڈیٹا ایکسل شیٹ میں درکار ہے۔ میں یہ کام 24 گھنٹے میں بغیر کسی غلطی کے مکمل کر سکتا ہوں۔ کیا میں نمونے کے طور پر 3 لائنیں مفت تیار کر کے بھیجوں؟'",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "What is the smartest way to set up your first freelance profile?",
              roman: "Naye freelancer ke liye profile banane ka sab se behtar tareeqa kya hai?",
              ur: "نئے فری لانسر کے لیے پروفائل بنانے کا سب سے بہتر طریقہ کیا ہے؟",
            },
            options: {
              en: [
                "List 25 unrelated skills at once",
                "Focus on 1–2 specific skills with sample work",
                "Leave the description empty",
                "Pay a middleman for fake reviews",
              ],
              roman: [
                "Ek sath 25 mukhtalif skills likh dein",
                "1–2 khaas skills par focus karein aur sample lagayein",
                "Profile khali chhor dein",
                "Fake reviews ke liye paise dein",
              ],
              ur: [
                "ایک ساتھ 25 مختلف ہنر لکھ دیں",
                "1 یا 2 مخصوص ہنر اور اپنے نمونے شامل کریں",
                "تفصیل خالی چھوڑ دیں",
                "جعلی ریویوز کے لیے پیسے دیں",
              ],
            },
            correctIndex: 1,
            explanation: {
              en: "Clients trust specialists who show clear samples of their work.",
              roman: "Clients un logon par bharosa karte hain jo ek khaas hunar aur sample dikhate hain.",
              ur: "کلائنٹس ان ماہرین پر اعتماد کرتے ہیں جو واضح ہنر اور اپنے کام کے نمونے دکھاتے ہیں۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "What should the first two lines of a freelance proposal focus on?",
              roman: "Freelance proposal ki pehli do linon mein kya likhna chahiye?",
              ur: "فری لانس پروپوزل کی پہلی دو سطروں میں کس بات پر توجہ ہونی چاہیے؟",
            },
            options: {
              en: [
                "Your favorite hobbies",
                "The client's specific task and how you will solve it",
                "Asking for money before explaining",
                "Copy-pasting a generic greeting",
              ],
              roman: [
                "Apne shauk aur hobbies",
                "Client ka masla aur aap use kaise hal karenge",
                "Kaam samjhe baghair paise mangna",
                "Ek hi copy-paste paigham",
              ],
              ur: [
                "اپنے مشاغل",
                "کلائنٹ کا کام اور آپ اسے کیسے حل کریں گے",
                "کام سمجھے بغیر پیسے مانگنا",
                "کاپی پیسٹ پیغام",
              ],
            },
            correctIndex: 1,
            explanation: {
              en: "Showing you read the client's post immediately sets you apart.",
              roman: "Client ke kaam ki samajh dikhane se aap ka proposal alag aur behtar lagta hai.",
              ur: "کلائنٹ کے کام کو سمجھ کر حل بتانا آپ کو دیگر امیدواروں سے ممتاز کرتا ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "If someone asks you for an upfront 'security deposit' to give you typing work, what should you do?",
              roman: "Agar koi typing kaam dene ke liye pehle 'security deposit' mange to kya karna chahiye?",
              ur: "اگر کوئی ٹائپنگ کا کام دینے کے بدلے پہلے سیکیورٹی فیس مانگے تو کیا کرنا چاہیے؟",
            },
            options: {
              en: [
                "Pay immediately",
                "Send your bank PIN",
                "Refuse—real freelance clients pay you, not the other way around",
                "Borrow money to join",
              ],
              roman: [
                "Foran paise bhej dein",
                "Bank PIN bata dein",
                "Inkar karein—asli client aap ko paise deta hai, aap se nahi mangta",
                "Udhar le kar jama karwayein",
              ],
              ur: [
                "فوراً رقم بھیج دیں",
                "بینک پن بتا دیں",
                "انکار کریں—اصلی کلائنٹ آپ کو معاوضہ دیتا ہے، فیس نہیں مانگتا",
                "ادھار لے کر فیس بھریں",
              ],
            },
            correctIndex: 2,
            explanation: {
              en: "Legitimate freelance jobs never charge workers upfront registration fees.",
              roman: "Asli kaam mein kabhi pehle se fee nahi li jati; ye scam ki nishani hai.",
              ur: "اصل آن لائن کام میں پہلے سے کوئی فیس نہیں لی جاتی؛ یہ دھوکہ دہی کی علامت ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "Why is it smart to prepare 2–3 sample works before applying?",
              roman: "Kaam mangne se pehle 2–3 sample tayyar rakhna kyun zaroori hai?",
              ur: "کام مانگنے سے پہلے 2 سے 3 نمونے تیار رکھنا کیوں ضروری ہے؟",
            },
            options: {
              en: [
                "It proves you can actually do the work well",
                "It makes your phone heavier",
                "It hides your name",
                "It replaces communication",
              ],
              roman: [
                "Is se sabit hota hai ke aap ko kaam aata hai",
                "Is se phone bhari hota hai",
                "Naam chhupane ke liye",
                "Baat cheet band karne ke liye",
              ],
              ur: [
                "اس سے ثابت ہوتا ہے کہ آپ واقعی معیاری کام کر سکتے ہیں",
                "فون بھاری کرنے کے لیے",
                "نام چھپانے کے لیے",
                "بات چیت ختم کرنے کے لیے",
              ],
            },
            correctIndex: 0,
            explanation: {
              en: "Samples build instant trust even when you are a beginner.",
              roman: "Samples naye shuru karne walon par bhi bharosa paida karte hain.",
              ur: "کام کے نمونے نئے فری لانسرز پر بھی فوری اعتماد قائم کرتے ہیں۔",
            },
          },
        ],
      },
      {
        id: "skills-mobile-repair-design",
        courseId: "skills-hunarmand",
        order: 2,
        durationMin: 7,
        youtubeId: "jNQXAC9IVRw",
        title: {
          en: "Mobile Repair Safety & Graphic Design Basics",
          roman: "Mobile Repairing Safety aur Graphic Design",
          ur: "موبائل ریپئرنگ حفاظت اور گرافک ڈیزائن کی بنیاد",
        },
        summary: {
          en: "Learn safe phone battery/charging troubleshooting plus 3 golden rules of clean poster design.",
          roman: "Mobile charging/battery check karne ke hifazati usool aur saaf poster design ke 3 qanoon seekhein.",
          ur: "موبائل چارجنگ اور بیٹری جانچنے کے حفاظتی اصول اور پوسٹر ڈیزائن کے 3 سنہری قواعد سیکھیں۔",
        },
        notes: {
          en: {
            overview:
              "Hands-on technical skills like smartphone maintenance and digital poster design are always in demand in local markets and online.",
            keyPoints: [
              "Mobile Repair Rule #1: Always power off the phone and disconnect the battery connector using a plastic pry tool before touching any board.",
              "80% of 'phone not charging' issues start with lint/dust packed inside the USB port or a faulty cable—check cleanly before replacing parts.",
              "Graphic Design Rule #1 (Contrast): Dark text on bright backgrounds (or white on dark navy) makes posters readable from across the street.",
              "Graphic Design Rule #2 (2-Font Limit & Whitespace): Use at most 2 fonts and leave breathing space around text.",
            ],
            exampleTitle: "Quick Diagnostic Checklist",
            exampleBody:
              "Phone won't turn on? 1) Try a known working cable & 10W adapter for 15 mins. 2) Check port for dust with a wooden toothpick (not metal!). 3) Measure battery voltage (healthy Li-ion is ~3.7V–4.2V).",
          },
          roman: {
            overview:
              "Mobile repairing aur graphic design aise hunar hain jin ki maang har mohalle aur online bazaar mein hamesha rehti hai.",
            keyPoints: [
              "Mobile Repair Qanoon #1: Board ko chhoone se pehle phone band karein aur plastic tool se battery connector alag karein.",
              "'Charging nahi ho rahi' ke 80% masail port mein kachra phansne ya kharab cable ki wajah se hote hain—pehle safai aur cable check karein.",
              "Graphic Design Qanoon #1 (Contrast): Halke safed background par gehra rang likhein taake poster door se bhi parha ja sake.",
              "Graphic Design Qanoon #2 (Whitespace): Har design mein sirf 2 fonts rakhein aur text ke gird khali jagah chhorein.",
            ],
            exampleTitle: "Phone Check Karne Ki Tarteeb",
            exampleBody:
              "Phone on na ho to: 1) Sahi cable aur charger se 15 minute lagayein. 2) Lakri ki teeli se charging port ki mitti check karein (loha ya sui mat dalein!). 3) Battery voltage check karein (3.7V–4.2V sahi hota hai).",
          },
          ur: {
            overview:
              "موبائل ریپئرنگ اور گرافک ڈیزائن ایسے عملی ہنر ہیں جن کی مانگ مقامی بازاروں اور آن لائن دنیا دونوں میں ہمیشہ رہتی ہے۔",
            keyPoints: [
              "موبائل ریپئرنگ اصول #1: سرکٹ بورڈ کو چھونے سے پہلے فون بند کریں اور پلاسٹک ٹول سے بیٹری کنیکٹر الگ کریں۔",
              "چارجنگ نہ ہونے کے 80 فیصد مسائل پورٹ میں گرد پھنسنے یا خراب کیبل کی وجہ سے ہوتے ہیں—پرزہ بدلنے سے پہلے صفائی چیک کریں۔",
              "گرافک ڈیزائن اصول #1 (Contrast): ہلکے پس منظر پر گہرا رنگ لکھیں تاکہ پوسٹر دور سے بھی آسانی سے پڑھا جا سکے۔",
              "گرافک ڈیزائن اصول #2: پوسٹر میں زیادہ سے زیادہ 2 فونٹس استعمال کریں اور متن کے گرد خالی جگہ چھوڑیں۔",
            ],
            exampleTitle: "فون چیک کرنے کی آسان ترتیب",
            exampleBody:
              "اگر فون آن نہ ہو: 1) درست کیبل اور چارجر پر 15 منٹ لگائیں۔ 2) لکڑی کی تیلی سے چارجنگ پورٹ کی صفائی چیک کریں (لوہے کی سوئی ہرگز نہ ڈالیں!)۔ 3) بیٹری وولٹیج چیک کریں (3.7V تا 4.2V درست ہوتا ہے)۔",
          },
        },
        quiz: [
          {
            id: "q1",
            question: {
              en: "What should you do FIRST after opening a smartphone back cover before touching internal parts?",
              roman: "Mobile kholne ke baad andaruni purzon ko chhoone se pehle sab se pehle kya karna chahiye?",
              ur: "موبائل کھولنے کے بعد اندرونی پرزوں کو چھونے سے پہلے سب سے پہلا قدم کیا ہونا چاہیے؟",
            },
            options: {
              en: [
                "Disconnect the battery using a plastic tool",
                "Touch the board with a metal screwdriver",
                "Wash it with water",
                "Turn up screen brightness",
              ],
              roman: [
                "Plastic tool se battery connector alag karein",
                "Lohe ke pechkash se board chhooyein",
                "Pani se saaf karein",
                "Brightness tez karein",
              ],
              ur: [
                "پلاسٹک ٹول سے بیٹری کنیکٹر الگ کریں",
                "لوہے کے پیچ کس سے بورڈ چھوئیں",
                "پانی سے صاف کریں",
                "اسکرین کی روشنی بڑھائیں",
              ],
            },
            correctIndex: 0,
            explanation: {
              en: "Disconnecting the battery with a non-conductive plastic tool prevents short circuits.",
              roman: "Plastic tool se battery alag karne se short circuit ka khatra khatam ho jata hai.",
              ur: "پلاسٹک ٹول سے بیٹری الگ کرنے سے شارٹ سرکٹ کا خطرہ ختم ہو جاتا ہے۔",
            },
          },
          {
            id: "q2",
            question: {
              en: "Why should you NEVER poke inside a charging port with a metal needle?",
              roman: "Charging port saaf karne ke liye lohe ki sui kyun nahi dalni chahiye?",
              ur: "چارجنگ پورٹ صاف کرنے کے لیے لوہے کی سوئی کیوں نہیں ڈالنی چاہیے؟",
            },
            options: {
              en: [
                "It can bend pins and cause a short circuit",
                "It charges the phone too fast",
                "It cleans too well",
                "It turns on Bluetooth",
              ],
              roman: [
                "Is se pins mur sakti hain aur short circuit ho sakta hai",
                "Charging zyada tezz ho jati hai",
                "Safai zyada achi hoti hai",
                "Bluetooth khul jata hai",
              ],
              ur: [
                "اس سے پنیں مڑ سکتی ہیں اور شارٹ سرکٹ ہو سکتا ہے",
                "چارجنگ بہت تیز ہو جاتی ہے",
                "صفائی زیادہ اچھی ہوتی ہے",
                "بلوٹوتھ آن ہو جاتا ہے",
              ],
            },
            correctIndex: 0,
            explanation: {
              en: "Metal conducts electricity and easily damages delicate gold pins.",
              roman: "Loha bijli guzarta hai aur port ki barik pins ko nuqsan pahuncha sakta hai.",
              ur: "دھات بجلی گزارتی ہے اور پورٹ کی باریک پنوں کو نقصان پہنچا سکتی ہے۔",
            },
          },
          {
            id: "q3",
            question: {
              en: "In graphic design, what makes text easiest to read on a poster?",
              roman: "Graphic design mein poster ki tehreer parhne mein sab se aasaan kaise banti hai?",
              ur: "گرافک ڈیزائن میں پوسٹر کی تحریر پڑھنے میں سب سے آسان کیسے بنتی ہے؟",
            },
            options: {
              en: [
                "High contrast between text and background",
                "Using 7 different fancy fonts",
                "Putting yellow text on white",
                "Filling every inch with stickers",
              ],
              roman: [
                "Text aur background mein wazeh contrast",
                "7 mukhtalif fonts lagana",
                "Safed par peela rang likhna",
                "Poora poster stickers se bhar dena",
              ],
              ur: [
                "متن اور پس منظر میں واضح تضاد (Contrast)",
                "7 مختلف فونٹس لگانا",
                "سفید پر پیلا رنگ لکھنا",
                "پورا پوسٹر اسٹیکرز سے بھر دینا",
              ],
            },
            correctIndex: 0,
            explanation: {
              en: "Strong contrast (e.g., dark navy on white) guarantees instant legibility.",
              roman: "Mazboot contrast (jaise safed par gehra neela) parhne mein sab se saaf hota hai.",
              ur: "مضبوط تضاد (جیسے سفید پر گہرا نیلا رنگ) پڑھنے میں سب سے صاف ہوتا ہے۔",
            },
          },
          {
            id: "q4",
            question: {
              en: "What is the recommended maximum number of font families in one clean design?",
              roman: "Ek saaf design mein zyada se zyada kitne fonts istemal karne chahiye?",
              ur: "ایک صاف ڈیزائن میں زیادہ سے زیادہ کتنے فونٹس استعمال کرنے چاہئیں؟",
            },
            options: {
              en: ["1 to 2", "5 to 6", "8", "10"],
              roman: ["1 se 2", "5 se 6", "8", "10"],
              ur: ["1 سے 2", "5 سے 6", "8", "10"],
            },
            correctIndex: 0,
            explanation: {
              en: "Using 1 or 2 complementary fonts keeps posters clean and professional.",
              roman: "1 ya 2 fonts istemal karne se design professional aur saaf nazar aata hai.",
              ur: "1 یا 2 فونٹس استعمال کرنے سے ڈیزائن پروفیشنل اور صاف نظر آتا ہے۔",
            },
          },
        ],
      },
    ],
  },
];
