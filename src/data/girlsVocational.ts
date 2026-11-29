import {
  Course,
  Language,
  LocalizedText,
} from "../types/education";

export interface GirlsVocationalSkillCard {
  id: "mehndi" | "parlor" | "stitching" | "cooking";
  accentColor: "emerald" | "navy";
  title: LocalizedText;
  subtitle: LocalizedText;
  topicPrompt: string;
  fallbackCourse: Course;
}

export const GIRLS_VOCATIONAL_SKILLS: GirlsVocationalSkillCard[] = [
  {
    id: "mehndi",
    accentColor: "emerald",
    title: {
      en: "Mehndi Design (Basic to Bridal)",
      roman: "Mehndi Design (Basic se Bridal)",
      ur: "مہندی ڈیزائن (بنیادی سے دلہن تک)",
    },
    subtitle: {
      en: "Cone grip, Arabic vines, mandala & bridal hands",
      roman: "Cone pakarna, Arabic bel, tikki aur dulhan mehndi",
      ur: "کون پکڑنا، عربی بیل، ٹکی اور دلہن مہندی",
    },
    topicPrompt:
      "Mehndi Design (Basic to Bridal step-by-step practical course covering cone control, Arabic vines, mandala shading, and full bridal hand motifs)",
    fallbackCourse: {
      id: "girls-skill-mehndi",
      categoryId: "skills",
      educationLevel: "vocational",
      subjectTag: {
        en: "Girls Vocational · Mehndi Art",
        roman: "Hunar Seekhein · Mehndi",
        ur: "ہنرمندی · مہندی ڈیزائن",
      },
      title: {
        en: "Mehndi Design: Basic to Bridal",
        roman: "Mehndi Design: Basic se Bridal Tak",
        ur: "مہندی ڈیزائن: بنیادی سے دلہن تک",
      },
      description: {
        en: "Step-by-step practical training from clean cone lines to full bridal hand layouts and home-earning tips.",
        roman: "Saaf lines se le kar dulhan mehndi aur ghar baithe kamai tak mukammal practical guide.",
        ur: "صاف لکیروں سے لے کر دلہن مہندی اور گھر بیٹھے کمائی تک مکمل عملی تربیت۔",
      },
      lessons: [
        {
          id: "mehndi-l1-cone-basics",
          courseId: "girls-skill-mehndi",
          moduleTitle: {
            en: "Module 1: Cone Control & Core Strokes",
            roman: "Module 1: Cone Control aur Buniyadi Naqsh",
            ur: "ماڈیول 1: کون کنٹرول اور بنیادی نقش",
          },
          order: 1,
          durationMin: 7,
          youtubeSearchQuery: "mehndi design basic cone practice step by step beginners",
          title: {
            en: "Cone Grip, Straight Lines & Basic Motifs",
            roman: "Cone Pakarna, Seedhi Lines aur Buniyadi Phool",
            ur: "کون پکڑنا، سیدھی لکیریں اور بنیادی پھول",
          },
          summary: {
            en: "Master steady cone pressure, dots, teardrops, humps (scallops), and clean border lines.",
            roman: "Cone ka dabao control karna, dots, boond, scallops aur saaf border banana seekhein.",
            ur: "کون کا دباؤ کنٹرول کرنا، نقطے، بوند اور صاف بارڈر بنانا سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "Great mehndi starts with steady cone pressure, not speed. Hold the cone lightly near the middle like a pen and keep the tip slightly raised above the practice sheet.",
              keyPoints: [
                "Practice 10 straight parallel lines and 10 clean spirals on plastic-covered paper daily.",
                "Use gentle steady pressure for thin outlines; pause and press slightly for bold dots and teardrops.",
                "Master 4 core shapes first: dot, teardrop (kairi), scalloped humps, and spiral.",
                "Wipe the cone tip gently with tissue after every 4–5 strokes to prevent smudging.",
              ],
              exampleTitle: "5-Minute Practice Sheet",
              exampleBody:
                "Draw 3 double-line borders -> fill the middle with small scalloped humps -> add 5 teardrop petals around a center dot to complete your first neat flower.",
            },
            roman: {
              overview:
                "Achi mehndi tezi se nahi balkay cone ke barabar dabao se banti hai. Cone ko pen ki tarah darmiyan se pakrein aur nok ko sheet se halka upar rakhein.",
              keyPoints: [
                "Rozana plastic sheet par 10 seedhi lines aur 10 saaf gol chakkar (spirals) banayein.",
                "Bareek outline ke liye halka dabao rakhein, aur dots ya kairi ke liye thora ruk kar dabao dein.",
                "Pehle 4 buniyadi shapes seekhein: dot, boond (kairi), kangooray (humps), aur spiral.",
                "Har 4–5 strokes ke baad cone ki nok tissue se saaf karein taake rang na phaile.",
              ],
              exampleTitle: "5-Minute Practice Sheet",
              exampleBody:
                "3 double border lines banayein -> darmiyan mein chote kangooray (humps) bharein -> beech mein dot ke gird 5 kairi pattiyan bana kar pehla phool mukammal karein.",
            },
            ur: {
              overview:
                "خوبصورت مہندی رفتار سے نہیں بلکہ کون کے متوازن دباؤ سے بنتی ہے۔ کون کو قلم کی طرح درمیان سے نرم گرفت میں پکڑیں اور نوک کو کاغذ سے ہلکا سا اوپر رکھیں۔",
              keyPoints: [
                "روزانہ پلاسٹک شیٹ پر 10 سیدھی لکیریں اور 10 صاف دائرے مشق کریں۔",
                "باریک آؤٹ لائن کے لیے ہلکا دباؤ اور نقطوں یا کیری کے لیے تھوڑا گہرا دباؤ رکھیں۔",
                "پہلے 4 بنیادی اشکال پکی کریں: نقطہ، بوند، کنگورے اور چکر۔",
                "ہر چند لکیروں کے بعد ٹشو سے کون کی نوک صاف کریں تاکہ صفائی برقرار رہے۔",
              ],
              exampleTitle: "5 منٹ کی مشق",
              exampleBody:
                "3 دوہری بارڈر لکیریں کھینچیں -> درمیان میں چھوٹے کنگورے بھریں -> مرکز میں ایک نقطہ لگا کر گرد 5 پتیاں بنائیں۔",
            },
          },
          blackboard: {
            en: [
              {
                stepNumber: 1,
                title: "Pen Grip & Cone Angle",
                visualType: "diagram",
                boardLines: [
                  "Hold cone at 45° angle, 1mm above skin",
                  "Never drag the plastic tip directly on skin",
                ],
                diagramNodes: ["Light Grip", "Steady Pressure", "Clean Line"],
                narration:
                  "Hold the mehndi cone gently at a 45-degree angle just above the surface so the paste flows smoothly.",
              },
              {
                stepNumber: 2,
                title: "4 Essential Practice Shapes",
                visualType: "steps",
                boardLines: [
                  "1. Thin & thick parallel border lines",
                  "2. Uniform dots & teardrop petals",
                  "3. Small scalloped humps & spirals",
                ],
                narration:
                  "Practice straight lines, dots, teardrops, humps, and spirals for ten minutes before starting full hands.",
              },
              {
                stepNumber: 3,
                title: "Build Your First Mandala Flower",
                visualType: "steps",
                boardLines: [
                  "Center spiral -> Ring of humps -> 6 bold petals",
                  "Add fine shading lines inside each petal",
                ],
                narration:
                  "Start with a center spiral, surround it with tiny humps, and finish with six bold shaded petals.",
              },
            ],
            roman: [
              {
                stepNumber: 1,
                title: "Cone Pakarne Ka Sahi Tareeqa",
                visualType: "diagram",
                boardLines: [
                  "Cone ko 45° angle par halka upar rakhein",
                  "Nok ko skin par ragar kar na chalayein",
                ],
                diagramNodes: ["Narm Girift", "Barabar Dabao", "Saaf Line"],
                narration:
                  "Mehndi cone ko pen ki tarah narm pakrein aur halka upar rakh kar barabar dabao se paste nikalain.",
              },
              {
                stepNumber: 2,
                title: "4 Buniyadi Shapes Ki Mashq",
                visualType: "steps",
                boardLines: [
                  "1. Seedhi aur double border lines",
                  "2. Barabar dots aur kairi (teardrop)",
                  "3. Chote kangooray (humps) aur spiral",
                ],
                narration:
                  "Haath par design lagane se pehle roz 10 minute lines, dots, kairi aur kangooron ki mashq karein.",
              },
              {
                stepNumber: 3,
                title: "Pehla Gol Mandala Phool Banayein",
                visualType: "steps",
                boardLines: [
                  "Bech mein spiral -> Gird kangooray -> 6 pattiyan",
                  "Pattiyon ke andar bareek shading lines lagayein",
                ],
                narration:
                  "Beech mein chota spiral bana kar gird kangooray lagayein aur 6 khoobsurat pattiyon se phool mukammal karein.",
              },
            ],
            ur: [
              {
                stepNumber: 1,
                title: "کون پکڑنے کا درست انداز",
                visualType: "diagram",
                boardLines: [
                  "کون کو 45 ڈگری زاویے پر ہلکا اوپر رکھیں",
                  "نوک کو جلد پر گھسیٹے بغیر لکیر کھینچیں",
                ],
                diagramNodes: ["نرم گرفت", "متوازن دباؤ", "صاف لکیر"],
                narration:
                  "مہندی کون کو نرم گرفت میں 45 ڈگری پر رکھیں تاکہ پیسٹ یکساں اور صاف نکلے۔",
              },
              {
                stepNumber: 2,
                title: "چار بنیادی اشکال",
                visualType: "steps",
                boardLines: [
                  "1. سیدھی اور دوہری بارڈر لکیریں",
                  "2. یکساں نقطے اور کیری (بوند)",
                  "3. چھوٹے کنگورے اور گول چکر",
                ],
                narration:
                  "ہاتھ پر ڈیزائن بنانے سے پہلے لکیروں، نقطوں، کیری اور کنگوروں کی روزانہ مشق کریں۔",
              },
              {
                stepNumber: 3,
                title: "پہلا گول منڈالا پھول",
                visualType: "steps",
                boardLines: [
                  "مرکز میں چکر -> گرد کنگورے -> 6 واضح پتیاں",
                  "ہر پتی میں باریک شیڈنگ لکیریں بھریں",
                ],
                narration:
                  "مرکز میں گول چکر بنا کر کنگورے لگائیں اور چھ پتیوں میں باریک شیڈنگ سے خوبصورتی بڑھائیں۔",
              },
            ],
          },
          quiz: [
            {
              id: "mh-q1",
              question: {
                en: "Why should you wipe the mehndi cone tip every few strokes?",
                roman: "Har chand strokes ke baad cone ki nok kyun saaf karni chahiye?",
                ur: "ہر چند لکیروں کے بعد کون کی نوک صاف کرنا کیوں ضروری ہے؟",
              },
              options: {
                en: [
                  "To keep lines crisp and stop smudging",
                  "To dry the paste inside the cone",
                  "To make lines crooked",
                  "To remove the plastic wrapper",
                ],
                roman: [
                  "Lines saaf rakhne aur rang phailne se bachane ke liye",
                  "Cone ko khushk karne ke liye",
                  "Lines tedhi karne ke liye",
                  "Cone kholne ke liye",
                ],
                ur: [
                  "لکیروں کو صاف رکھنے اور پھیلنے سے بچانے کے لیے",
                  "کون کو خشک کرنے کے لیے",
                  "لکیریں ٹیڑھی کرنے کے لیے",
                  "رنگ ہلکا کرنے کے لیے",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Extra paste builds up at the tip; wiping keeps outlines thin and neat.",
                roman: "Nok par jama faltu paste saaf karne se outline bareek aur saaf banti hai.",
                ur: "نوک پر جمع اضافی پیسٹ صاف کرنے سے آؤٹ لائن باریک اور صاف بنتی ہے۔",
              },
            },
            {
              id: "mh-q2",
              question: {
                en: "Which shape gives a clean scalloped border around circles?",
                roman: "Gol chakkar ke gird pyara border kis shape se banta hai?",
                ur: "گول دائرے کے گرد خوبصورت بارڈر کس شکل سے بنتا ہے؟",
              },
              options: {
                en: ["Uniform small humps (scallops)", "Random zigzags", "Large squares", "Blank space"],
                roman: ["Barabar chote kangooray (humps)", "Be-tarteeb lines", "Bare chaukone", "Khali jagah"],
                ur: ["یکساں چھوٹے کنگورے", "بے ترتیب لکیریں", "بڑے مربع", "خالی جگہ"],
              },
              correctIndex: 0,
              explanation: {
                en: "Uniform tiny humps frame spirals and mandalas neatly.",
                roman: "Chote barabar kangooray phool aur mandala ko saaf look dete hain.",
                ur: "چھوٹے یکساں کنگورے پھول اور منڈالا کو نفیس بناتے ہیں۔",
              },
            },
            {
              id: "mh-q3",
              question: {
                en: "How should you hold the cone for smooth paste flow?",
                roman: "Sahi paste flow ke liye cone kaise pakarna chahiye?",
                ur: "بہترین فلو کے لیے کون کیسے پکڑنا چاہیے؟",
              },
              options: {
                en: [
                  "Lightly like a pen, slightly raised above skin",
                  "Squeeze tightly from the very top edge",
                  "Press tip flat into the skin",
                  "Hold vertically at 90 degrees only",
                ],
                roman: [
                  "Pen ki tarah narm, skin se halka upar",
                  "Upar se zor se daba kar",
                  "Nok skin mein chubha kar",
                  "Bilkul seedha 90 degree par",
                ],
                ur: [
                  "قلم کی طرح نرم، جلد سے ہلکا سا اوپر",
                  "اوپر سے زور سے دبا کر",
                  "نوک جلد پر دبا کر",
                  "صرف 90 ڈگری عمودی",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Raising the tip 1mm lets paste drop smoothly in an even ribbon.",
                roman: "Halka upar rakhne se paste barabar ribbon ki tarah girta hai.",
                ur: "نوک کو ہلکا اوپر رکھنے سے پیسٹ یکساں اور صاف گرتا ہے۔",
              },
            },
          ],
        },
        {
          id: "mehndi-l2-arabic-bridal",
          courseId: "girls-skill-mehndi",
          moduleTitle: {
            en: "Module 2: Arabic Vines & Bridal Layout",
            roman: "Module 2: Arabic Bel aur Dulhan Design",
            ur: "ماڈیول 2: عربی بیل اور دلہن ڈیزائن",
          },
          order: 2,
          durationMin: 8,
          youtubeSearchQuery: "bridal arabic mehndi design full hand tutorial beginners",
          title: {
            en: "Arabic Bel, Grid Filling & Bridal Hand Balance",
            roman: "Arabic Bel, Jaali Filling aur Dulhan Mehndi Balance",
            ur: "عربی بیل، جالی بھرائی اور دلہن مہندی کا توازن",
          },
          summary: {
            en: "Connect diagonal Arabic floral trails, jaali grids, and balanced bridal wrist-to-finger composition.",
            roman: "Tirchi Arabic bel, jaali filling aur kalai se ungliyon tak dulhan mehndi ka balance seekhein.",
            ur: "ترچھی عربی بیل، جالی کی بھرائی اور کلائی سے انگلیوں تک دلہن مہندی کا توازن سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "Bridal and Arabic designs look professional when bold elements and fine jaali (net) fillings have breathing room between them.",
              keyPoints: [
                "Arabic bel flows diagonally from wrist toward the index or middle finger with S-curves.",
                "Contrast bold filled leaves against delicate crisscross jaali nets.",
                "For bridal hands, anchor three focal zones: wrist cuff, center palm lotus/peacock, and matching fingertips.",
                "Apply lemon-sugar sealant lightly after drying and avoid water for 6–8 hours for deep maroon stain.",
              ],
              exampleTitle: "Dark Natural Stain Checklist",
              exampleBody:
                "Wash hands with soap before applying -> let paste dry naturally for 45 mins -> dab lemon-sugar mix -> scrape off gently with butter or coconut oil instead of water.",
            },
            roman: {
              overview:
                "Arabic aur dulhan mehndi tab khoobsurat lagti hai jab mote phoolon aur bareek jaali ke darmiyan sahi balance aur saaf jagah ho.",
              keyPoints: [
                "Arabic bel kalai se shuru ho kar S-curve mein shahadat ya darmiyani ungli tak jati hai.",
                "Gehri bhari hui pattiyon ke sath halki bareek jaali (grid) bohat pyara contrast deti hai.",
                "Dulhan haath mein 3 hisse banayein: kalai ka cuff, hatheli ka phool, aur ek jaisi ungliyan.",
                "Gehre rang ke liye sukne ke baad halka lemon-chini lagayein aur 6–8 ghante pani se bachayein.",
              ],
              exampleTitle: "Gehre Rang Ka Tareeqa",
              exampleBody:
                "Mehndi se pehle sabun se haath dhoyein -> 45 minute qudrati sookhne dein -> halka lemon-sugar lagayein -> pani ke bajaye oil se utarein.",
            },
            ur: {
              overview:
                "عربی اور دلہن مہندی تب پیشہ ورانہ لگتی ہے جب نمایاں پھولوں اور باریک جالی کی بھرائی کے درمیان مناسب توازن رکھا جائے۔",
              keyPoints: [
                "عربی بیل کلائی سے شروع ہو کر S کی شکل میں شہادت یا درمیانی انگلی تک جاتی ہے۔",
                "گہری بھری ہوئی پتیوں کے ساتھ باریک جالی کا امتزاج بہترین لگتا ہے۔",
                "دلہن مہندی میں 3 حصوں کا توازن رکھیں: کلائی کا کڑا، ہتھیلی کا مرکزی پھول اور انگلیوں کے سرے۔",
                "گہرے رنگ کے لیے خشک ہونے کے بعد ہلکا لیموں چینی لگائیں اور 6 سے 8 گھنٹے پانی سے بچائیں۔",
              ],
              exampleTitle: "گہرا قدرتی رنگ پانے کا طریقہ",
              exampleBody:
                "مہندی سے پہلے صابن سے ہاتھ دھوئیں -> 45 منٹ قدرتی خشک ہونے دیں -> ہلکا لیموں چینی لگائیں -> پانی کے بجائے تیل سے اتاریں۔",
            },
          },
          quiz: [
            {
              id: "mh2-q1",
              question: {
                en: "Which shape gives an Arabic bel vine its graceful flow?",
                roman: "Arabic bel ko khoobsurat bahaao kis shape se milta hai?",
                ur: "عربی بیل کو خوبصورت بہاؤ کس شکل سے ملتا ہے؟",
              },
              options: {
                en: ["Smooth diagonal S-curve", "Vertical straight column", "Single square box", "Scattered dots only"],
                roman: ["Tircha S-curve", "Seedha khara danda", "Sirf ek chaukona", "Bikhre dots"],
                ur: ["ترچھا S کَرو", "سیدھی عمودی لکیر", "صرف ایک چوکور ڈبہ", "بکھرے نقطے"],
              },
              correctIndex: 0,
              explanation: {
                en: "Diagonal S-curves guide the eye naturally from the wrist to the fingers.",
                roman: "Tircha S-curve kalai se ungliyon tak qudrati khubsurti deta hai.",
                ur: "ترچھا S کَرو کلائی سے انگلیوں تک فطری خوبصورتی دیتا ہے۔",
              },
            },
            {
              id: "mh2-q2",
              question: {
                en: "What should you use instead of water to remove dried mehndi paste?",
                roman: "Sookhi mehndi utarne ke liye pani ki jagah kya istemal karein?",
                ur: "خشک مہندی اتارنے کے لیے پانی کی جگہ کیا استعمال کرنا چاہیے؟",
              },
              options: {
                en: ["Coconut or mustard oil", "Hot soapy water", "Bleach", "Ice cubes"],
                roman: ["Nariyal ya sarson ka tail", "Garam sabun wala pani", "Bleach", "Baraf"],
                ur: ["ناریل یا سرسوں کا تیل", "گرم صابن والا پانی", "بلیچ", "برف"],
              },
              correctIndex: 0,
              explanation: {
                en: "Oil removes dried flakes gently while letting the stain oxidize deeper overnight.",
                roman: "Tail se mehndi aaram se utarti hai aur rang raat bhar aur gehra hota hai.",
                ur: "تیل سے مہندی آسانی سے اترتی ہے اور رنگ مزید گہرا ہوتا ہے۔",
              },
            },
            {
              id: "mh2-q3",
              question: {
                en: "Why mix bold leaves with thin jaali nets in bridal mehndi?",
                roman: "Dulhan mehndi mein moti pattiyon ke sath bareek jaali kyun lagate hain?",
                ur: "دلہن مہندی میں موٹی پتیوں کے ساتھ باریک جالی کیوں لگائی جاتی ہے؟",
              },
              options: {
                en: [
                  "It creates balanced contrast so patterns stand out cleanly",
                  "It hides mistakes by filling everything solid black",
                  "It dries slower",
                  "It avoids drawing fingers",
                ],
                roman: [
                  "Taake behtareen contrast bane aur har naqsh ubhar kar aaye",
                  "Sab kuch kala karne ke liye",
                  "Der se sookhne ke liye",
                  "Ungliyan chhorne ke liye",
                ],
                ur: [
                  "تاکہ متوازن تضاد بنے اور ہر نقش نمایاں نظر آئے",
                  "سب کچھ کالا کرنے کے لیے",
                  "دیر سے خشک ہونے کے لیے",
                  "انگلیاں چھوڑنے کے لیے",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Alternating bold solids and airy nets keeps full-hand bridal designs readable and elegant.",
                roman: "Mote aur bareek naqsh ka milap design ko saaf aur shandaar banata hai.",
                ur: "گہرے اور باریک نقوش کا امتزاج ڈیزائن کو نفیس اور واضح رکھتا ہے۔",
              },
            },
          ],
        },
      ],
    },
  },
  {
    id: "parlor",
    accentColor: "navy",
    title: {
      en: "Beauty Parlor & Makeup Course",
      roman: "Beauty Parlor & Makeup Course",
      ur: "بیوٹی پارلر اور میک اپ کورس",
    },
    subtitle: {
      en: "Skin prep, base blending, party & bridal makeup",
      roman: "Skin prep, base blending, party aur bridal makeup",
      ur: "اسکن کیئر، بیس بلینڈنگ، پارٹی اور دلہن میک اپ",
    },
    topicPrompt:
      "Beauty Parlor & Makeup practical vocational course covering CTM skincare prep, flawless foundation blending, party/bridal eye makeup, and salon hygiene",
    fallbackCourse: {
      id: "girls-skill-parlor",
      categoryId: "skills",
      educationLevel: "vocational",
      subjectTag: {
        en: "Girls Vocational · Beauty Parlor",
        roman: "Hunar Seekhein · Beauty Parlor",
        ur: "ہنرمندی · بیوٹی پارلر",
      },
      title: {
        en: "Beauty Parlor & Makeup Mastery",
        roman: "Beauty Parlor aur Makeup Course",
        ur: "بیوٹی پارلر اور میک اپ کورس",
      },
      description: {
        en: "Learn hygienic skincare prep, crack-free foundation base, eye blending, and salon client care.",
        roman: "Saaf skin prep, na phatne wali base, eye makeup blending aur parlor chalane ke usool seekhein.",
        ur: "اسکن کیئر، بے داغ بیس بلینڈنگ، آئی میک اپ اور پارلر کے بنیادی اصول سیکھیں۔",
      },
      lessons: [
        {
          id: "parlor-l1-ctm-base",
          courseId: "girls-skill-parlor",
          moduleTitle: {
            en: "Module 1: Skin Prep & Flawless Base",
            roman: "Module 1: Skin Prep aur Behtareen Base",
            ur: "ماڈیول 1: اسکن پریپ اور بیس بلینڈنگ",
          },
          order: 1,
          durationMin: 7,
          youtubeSearchQuery: "beauty parlor makeup course ctm flawless base blending beginners",
          title: {
            en: "CTM Routine, Undertones & Long-Lasting Base",
            roman: "CTM Routine, Skin Tone aur Smooth Base",
            ur: "سی ٹی ایم روٹین، اسکن ٹون اور پائیدار بیس",
          },
          summary: {
            en: "Stop cakey or gray foundation by mastering Cleansing, Toning, Moisturizing, and color correction.",
            roman: "Base ko kala ya cakey hone se bachane ke liye CTM aur color corrector ka sahi istemal seekhein.",
            ur: "بیس کو کالا یا پھٹنے سے بچانے کے لیے سی ٹی ایم اور کلر کریکٹر کا درست استعمال سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "80% of smooth makeup comes from skin preparation before foundation touches the face. Always follow CTM: Cleanse, Tone, Moisturize.",
              keyPoints: [
                "Cleanse oil/dust -> apply gentle rose-water toner -> wait 2 minutes after lightweight moisturizer.",
                "Use a tiny dab of peach/orange corrector only on dark spots or under-eye shadows so base never turns gray.",
                "Dab foundation with a damp beauty sponge instead of rubbing; set T-zone lightly with loose powder.",
                "Sanitize brushes and sponges with warm mild soap between every client.",
              ],
              exampleTitle: "Matching Foundation Shade",
              exampleBody:
                "Test foundation along the jawline (never on the back of the hand). The right shade disappears smoothly between face and neck.",
            },
            roman: {
              overview:
                "80% acha makeup foundation lagane se pehle skin tayyar karne par munhasir hai. Hamesha CTM karein: Cleanse, Tone, Moisturize.",
              keyPoints: [
                "Chehra saaf karein -> toner ya arq-e-gulab lagayein -> halka moisturizer laga kar 2 minute intezar karein.",
                "Aankhon ke neeche halkon par sirf halka peach/orange corrector lagayein taake base gray na ho.",
                "Base ko ragadne ke bajaye geele beauty blender se dab-dab kar ke blend karein.",
                "Har client ke baad brushes aur sponges ko dho kar saaf rakhna parlor ka buniyadi usool hai.",
              ],
              exampleTitle: "Sahi Foundation Shade Kaise Chunein",
              exampleBody:
                "Shade hamesha haath par nahi balkay jabray (jawline) par check karein. Sahi shade chehre aur gardan ke rang mein ghul jata hai.",
            },
            ur: {
              overview:
                "80 فیصد عمدہ میک اپ فاؤنڈیشن لگانے سے پہلے جلد کی تیاری پر منحصر ہوتا ہے۔ ہمیشہ CTM یعنی کلینزنگ، ٹوننگ اور موئسچرائزنگ کریں۔",
              keyPoints: [
                "چہرہ صاف کریں -> عرقِ گلاب یا ٹونر لگائیں -> ہلکا موئسچرائزر لگا کر 2 منٹ جذب ہونے دیں۔",
                "سیاہ حلقوں یا داغوں پر ہلکا پیچ/اورنج کلر کریکٹر لگائیں تاکہ بیس گرے نہ ہو۔",
                "بیس کو رگڑنے کے بجائے نم بیوٹی بلینڈر سے تھپتھپا کر بلینڈ کریں۔",
                "ہر کلائنٹ کے بعد برش اور اسپنج اچھی طرح دھونا پارلر کی صفائی کا اولین اصول ہے۔",
              ],
              exampleTitle: "درست فاؤنڈیشن شیڈ کا انتخاب",
              exampleBody:
                "شیڈ ہمیشہ ہاتھ کے بجائے جبڑے کی ہڈی (jawline) پر چیک کریں جو چہرے اور گردن دونوں سے مل جائے۔",
            },
          },
          quiz: [
            {
              id: "pr-q1",
              question: {
                en: "What does CTM stand for before makeup?",
                roman: "Makeup se pehle CTM ka kya matlab hai?",
                ur: "میک اپ سے پہلے CTM سے کیا مراد ہے؟",
              },
              options: {
                en: [
                  "Cleansing, Toning, Moisturizing",
                  "Contour, Tint, Mascara",
                  "Cut, Trim, Massage",
                  "Cream, Talc, Mist",
                ],
                roman: [
                  "Cleansing, Toning, Moisturizing",
                  "Contour, Tint, Mascara",
                  "Cut, Trim, Massage",
                  "Cream, Talc, Mist",
                ],
                ur: [
                  "کلینزنگ، ٹوننگ، موئسچرائزنگ",
                  "کونٹور، ٹنٹ، مسکارا",
                  "کٹنگ، ٹرمنگ، مساج",
                  "کریم، ٹالک، مسٹ",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Cleansing, Toning, and Moisturizing hydrates skin so base stays smooth.",
                roman: "CTM se skin narm rehti hai aur base phat-ti nahi.",
                ur: "سی ٹی ایم سے جلد تر رہتی ہے اور بیس پھٹتی نہیں۔",
              },
            },
            {
              id: "pr-q2",
              question: {
                en: "Where should you test a foundation shade?",
                roman: "Foundation shade kahan check karna chahiye?",
                ur: "فاؤنڈیشن کا شیڈ کہاں چیک کرنا چاہیے؟",
              },
              options: {
                en: ["Along the jawline", "On the palm", "On the elbow", "On the forehead only"],
                roman: ["Jabray (jawline) par", "Hatheli par", "Kohni par", "Sirf mathe par"],
                ur: ["جبڑے کی لکیر (Jawline) پر", "ہتھیلی پر", "کہنی پر", "صرف ماتھے پر"],
              },
              correctIndex: 0,
              explanation: {
                en: "Matching the jawline ensures face and neck look naturally unified.",
                roman: "Jawline par test karne se chehra aur gardan ek rang mein nazar aate hain.",
                ur: "جا لائن پر ٹیسٹ کرنے سے چہرہ اور گردن یکساں دکھائی دیتے ہیں۔",
              },
            },
            {
              id: "pr-q3",
              question: {
                en: "How do you prevent dark circles from turning foundation gray?",
                roman: "Aankhon ke halkon par base ko gray hone se kaise bachayein?",
                ur: "آنکھوں کے حلقوں پر بیس کو گرے ہونے سے کیسے بچایا جائے؟",
              },
              options: {
                en: [
                  "Apply light peach/orange corrector first",
                  "Add extra white powder directly",
                  "Skip blending",
                  "Apply heavy oil over powder",
                ],
                roman: [
                  "Pehle halka peach/orange corrector lagayein",
                  "Seedha zyada white powder lagayein",
                  "Blend na karein",
                  "Powder ke upar tail lagayein",
                ],
                ur: [
                  "پہلے ہلکا پیچ/اورنج کلر کریکٹر لگائیں",
                  "سیدھا زیادہ سفید پاؤڈر لگائیں",
                  "بلینڈ نہ کریں",
                  "پاؤڈر پر تیل لگائیں",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Warm peach/orange neutralizes bluish-brown shadows before base goes on.",
                roman: "Peach corrector gehre halkon ko neutralize kar ke natural rang deta hai.",
                ur: "پیچ کریکٹر سیاہ حلقوں کو متوازن کر کے قدرتی رنگ دیتا ہے۔",
              },
            },
          ],
        },
        {
          id: "parlor-l2-eye-bridal",
          courseId: "girls-skill-parlor",
          moduleTitle: {
            en: "Module 2: Eye Blending & Party/Bridal Finish",
            roman: "Module 2: Eye Makeup aur Party/Bridal Finish",
            ur: "ماڈیول 2: آئی میک اپ اور پارٹی و دلہن لُک",
          },
          order: 2,
          durationMin: 8,
          youtubeSearchQuery: "soft smokey eye bridal makeup blending step by step urdu",
          title: {
            en: "Soft Transition Eyes, Eyeliner & Setting Spray",
            roman: "Eye Shadow Blending, Wing Liner aur Finishing",
            ur: "آئی شیڈو بلینڈنگ، آئی لائنر اور فنشنگ",
          },
          summary: {
            en: "Blend transition shades smoothly, balance bold eyes with soft lips, and lock makeup for hours.",
            roman: "Crease blending, aasaan eyeliner aur makeup ko ghanton tak set rakhna seekhein.",
            ur: "آئی شیڈو کی عمدہ بلینڈنگ، آسان آئی لائنر اور میک اپ کو دیرپا رکھنا سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "Clean eye makeup relies on a matte transition shade in the crease and seamless blending with a fluffy brush.",
              keyPoints: [
                "Always start with a light warm-brown matte transition shade above the crease in windshield-wiper motions.",
                "Deepen only the outer corner ('V' shape) and pat shimmer onto the center lid with a flat brush or clean finger.",
                "Balance Rule: Heavy smokey/glitter eyes pair best with soft nude-rose lips; bold red lips pair with softer eyes.",
                "Finish with 2–3 sprays of setting mist from arm's length so powder melts naturally into skin.",
              ],
              exampleTitle: "3-Step Party Eye Formula",
              exampleBody:
                "1. Soft brown in crease -> 2. Gold shimmer on center lid -> 3. Thin eyeliner + curled mascara.",
            },
            roman: {
              overview:
                "Khubsurat eye makeup ka raaz matte transition shade aur narm fluffy brush se aahista blending karna hai.",
              keyPoints: [
                "Sab se pehle halka matte brown shade aankh ki crease par aage-peeche ghumate hue lagayein.",
                "Sirf bahari kone (outer V) ko gehra karein aur darmiyan mein halka shimmer pat karein.",
                "Balance usool: Agar aankhein gehri smokey hon to lipstick halka rakhein; agar surkh lipstick ho to aankhein saadah rakhein.",
                "Aakhir mein door se halka setting spray karein taake makeup fresh aur natural lage.",
              ],
              exampleTitle: "3-Step Aasaan Party Eye",
              exampleBody:
                "1. Crease par halka brown -> 2. Beech mein sunehra shimmer -> 3. Bareek liner aur mascara.",
            },
            ur: {
              overview:
                "خوبصورت آئی میک اپ کا راز میٹ ٹرانزیشن شیڈ اور نرم فلفی برش کے ساتھ ہموار بلینڈنگ میں ہے۔",
              keyPoints: [
                "سب سے پہلے آنکھ کی کریز میں ہلکا میٹ براؤن شیڈ نرم ہاتھ سے بلینڈ کریں۔",
                "بیرونی کونے کو ہلکا گہرا کریں اور درمیان میں انگلی یا فلیٹ برش سے شمر لگائیں۔",
                "توازن کا اصول: گہرے آئی میک اپ کے ساتھ ہلکی لپ اسٹک اور گہری لپ اسٹک کے ساتھ نرم آئی میک اپ جچتا ہے۔",
                "آخر میں فاصلے سے سیٹنگ اسپرے کریں تاکہ میک اپ گھنٹوں تروتازہ رہے۔",
              ],
              exampleTitle: "3 مراحل میں آسان پارٹی آئی میک اپ",
              exampleBody:
                "1. کریز میں ہلکا براؤن -> 2. درمیان میں گولڈن شمر -> 3. باریک لائنر اور مسکارا۔",
            },
          },
          quiz: [
            {
              id: "pr2-q1",
              question: {
                en: "Which finish works best as the first transition shade in the eye crease?",
                roman: "Eye crease mein pehle transition shade ke liye kaunsa texture behtar hai?",
                ur: "آنکھ کی کریز میں پہلے ٹرانزیشن شیڈ کے لیے کون سا شیڈ بہتر ہے؟",
              },
              options: {
                en: ["Soft matte warm brown", "Chunky loose glitter", "Liquid gloss", "Black pencil only"],
                roman: ["Narm matte light brown", "Mota glitter", "Liquid gloss", "Sirf kali pencil"],
                ur: ["نرم میٹ ہلکا براؤن", "موٹا گلیٹر", "لیکوئڈ گلاس", "صرف کالی پنسل"],
              },
              correctIndex: 0,
              explanation: {
                en: "Matte transition shades blend smoothly and prevent harsh edges.",
                roman: "Matte shade aasani se blend ho kar qudrati depth deta hai.",
                ur: "میٹ شیڈ آسانی سے بلینڈ ہو کر فطری گہرائی دیتا ہے۔",
              },
            },
            {
              id: "pr2-q2",
              question: {
                en: "According to the makeup balance rule, bold red lips pair best with:",
                roman: "Makeup balance usool ke mutabiq tez surkh lipstick ke sath kya behtar lagta hai?",
                ur: "توازن کے اصول کے مطابق گہری سرخ لپ اسٹک کے ساتھ کیا جچتا ہے؟",
              },
              options: {
                en: ["Soft, clean eye makeup", "Heavy neon glitter eyes", "No moisturizer", "Dark black blush"],
                roman: ["Halka aur saaf eye makeup", "Tez chamakdar smokey eyes", "Dry skin", "Kala blush"],
                ur: ["ہلکا اور صاف آئی میک اپ", "انتہائی گہرا گلیٹر آئی میک اپ", "خشک جلد", "گہرا کالا بلش"],
              },
              correctIndex: 0,
              explanation: {
                en: "Highlighting one focal feature at a time keeps bridal and party looks classy.",
                roman: "Ek waqt mein ek hisse ko numayan rakhne se look classy lagta hai.",
                ur: "ایک وقت میں ایک حصے کو نمایاں رکھنے سے میک اپ باوقار لگتا ہے۔",
              },
            },
            {
              id: "pr2-q3",
              question: {
                en: "Why spray setting mist from arm's length?",
                roman: "Setting spray door se kyun lagaya jata hai?",
                ur: "سیٹنگ اسپرے فاصلے سے کیوں کیا جاتا ہے؟",
              },
              options: {
                en: [
                  "To melt layers together evenly without water spots",
                  "To wash off eyeshadow",
                  "To dry brushes",
                  "To remove lipstick",
                ],
                roman: [
                  "Taake pani ke dhabbe na banein aur makeup barabar set ho",
                  "Eyeshadow dhone ke liye",
                  "Brushes sukhane ke liye",
                  "Lipstick hatane ke liye",
                ],
                ur: [
                  "تاکہ پانی کے دھبے نہ بنیں اور میک اپ یکساں سیٹ ہو جائے",
                  "آئی شیڈو دھونے کے لیے",
                  "برش خشک کرنے کے لیے",
                  "لپ اسٹک اتارنے کے لیے",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Fine mist evenly locks foundation and powder without disturbing placement.",
                roman: "Halki phuhar poore chehre par barabar phail kar makeup lock karti hai.",
                ur: "باریک پھوار چہرے پر یکساں پھیل کر میک اپ کو دیرپا بناتی ہے۔",
              },
            },
          ],
        },
      ],
    },
  },
  {
    id: "stitching",
    accentColor: "emerald",
    title: {
      en: "Silai Kadhai (Stitching & Dress Design)",
      roman: "Silai Kadhai (Cutting & Stitching)",
      ur: "سلائی کڑھائی (کٹنگ اور ڈیزائننگ)",
    },
    subtitle: {
      en: "Measurements, kurti cutting, necklines & embroidery",
      roman: "Naap lena, kameez cutting, gala aur kadhai",
      ur: "ناپ لینا، قمیض کٹنگ، گلا پائپنگ اور کڑھائی",
    },
    topicPrompt:
      "Silai Kadhai (Stitching and Dress Designing step-by-step practical course covering accurate body measurements, kurti drafting/cutting, neckline piping, and hand embroidery stitches)",
    fallbackCourse: {
      id: "girls-skill-stitching",
      categoryId: "skills",
      educationLevel: "vocational",
      subjectTag: {
        en: "Girls Vocational · Silai Kadhai",
        roman: "Hunar Seekhein · Silai Kadhai",
        ur: "ہنرمندی · سلائی کڑھائی",
      },
      title: {
        en: "Silai Kadhai: Cutting & Stitching",
        roman: "Silai Kadhai: Cutting aur Dress Design",
        ur: "سلائی کڑھائی: کٹنگ اور ڈریس ڈیزائننگ",
      },
      description: {
        en: "Learn foolproof inch-tape measurements, neat kurti cutting, clean stitching margins, and basic embroidery.",
        roman: "Inch tape se sahi naap, kameez cutting, saaf silai aur buniyadi kadhai ke tanke seekhein.",
        ur: "انچ ٹیپ سے درست ناپ، قمیض کی کٹنگ، صفائی سے سلائی اور کڑھائی کے بنیادی ٹانکے سیکھیں۔",
      },
      lessons: [
        {
          id: "stitch-l1-measure-cut",
          courseId: "girls-skill-stitching",
          moduleTitle: {
            en: "Module 1: Measurements & Kurti Cutting",
            roman: "Module 1: Naap aur Kameez Cutting",
            ur: "ماڈیول 1: ناپ اور قمیض کی کٹنگ",
          },
          order: 1,
          durationMin: 8,
          youtubeSearchQuery: "simple kurti kameez cutting stitching step by step beginners",
          title: {
            en: "Accurate Measurements & Safe Seam Allowances",
            roman: "Sahi Naap Lena aur Cutting Ka Margin",
            ur: "درست ناپ لینا اور کٹنگ کا مارجن",
          },
          summary: {
            en: "Measure shoulder (teera), chest, waist, and hip accurately and mark safe 1.5-inch cutting margins.",
            roman: "Teera, chest, kamar aur hip ka sahi naap lena aur 1.5 inch ka silai margin rakhna seekhein.",
            ur: "تیرا، چیسٹ، کمر اور ہپ کا درست ناپ لینا اور سلائی کا محفوظ مارجن رکھنا سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "Good fitting starts before cutting cloth. Always iron the fabric flat, fold cleanly on grain, and measure twice before cutting once.",
              keyPoints: [
                "Four core measurements: Length (lambai), Shoulder/Teera, Chest (divided by 4 + margin), and Hip.",
                "Never cut directly on the stitching line — always add 1.5 to 2 inches of extra seam margin on side seams.",
                "Press folded fabric with an iron and pin edges before cutting so front and back panels don't shift.",
                "Keep separate sharp fabric shears for cloth only (never cut paper with cloth scissors).",
              ],
              exampleTitle: "Quick Kurti Width Formula",
              exampleBody:
                "If fitted Chest = 36 inches -> Quarter Chest = 9 inches -> Add 2 inches seam margin = mark 11 inches from fold before cutting.",
            },
            roman: {
              overview:
                "Achi fitting kainchi chalane se pehle shuru hoti hai. Kapre ko hamesha press kar ke barabar teh lagayein aur kaatne se pehle do baar naap check karein.",
              keyPoints: [
                "4 ahem naap: Lambai, Teera (shoulder), Chest (4 par taqseem + margin), aur Hip.",
                "Silai ki line par seedha na katein — side par hamesha 1.5 se 2 inch extra margin zaroor rakhein.",
                "Cutting se pehle kapre ko istari karein aur pins lagayein taake aage peeche ka palla na hile.",
                "Kapre kaatne wali kainchi sirf kapre ke liye rakhein, is se kagaz kabhi na katein.",
              ],
              exampleTitle: "Kameez Chaurai Ka Aasaan Formula",
              exampleBody:
                "Agar Chest 36 inch hai -> Chautha hissa = 9 inch -> Is mein 2 inch margin jor kar 11 inch par cutting nishan lagayein.",
            },
            ur: {
              overview:
                "عمدہ فٹنگ قینچی چلانے سے پہلے شروع ہوتی ہے۔ کپڑے کو ہمیشہ استری کر کے سیدھی تہہ لگائیں اور کاٹنے سے پہلے دو بار ناپ چیک کریں۔",
              keyPoints: [
                "4 بنیادی ناپ: لمبائی، تیرا، چیسٹ (4 پر تقسیم جمع مارجن) اور ہپ۔",
                "سلائی کے نشان پر براہِ راست نہ کاٹیں بلکہ اطراف میں 1.5 سے 2 انچ اضافی مارجن ضرور رکھیں۔",
                "کٹنگ سے پہلے کپڑے کو استری کریں اور پن لگائیں تاکہ آگے پیچھے کے پلّے نہ کھسکیں۔",
                "کپڑے والی قینچی سے کبھی کاغذ نہ کاٹیں تاکہ دھار تیز رہے۔",
              ],
              exampleTitle: "قمیض چوڑائی کا آسان فارمولا",
              exampleBody:
                "اگر چیسٹ 36 انچ ہے -> چوتھا حصہ = 9 انچ -> 2 انچ سلائی مارجن شامل کر کے 11 انچ پر کٹنگ کا نشان لگائیں۔",
            },
          },
          quiz: [
            {
              id: "st-q1",
              question: {
                en: "Why add 1.5–2 inches extra on side seams before cutting?",
                roman: "Side par 1.5 se 2 inch extra margin kyun rakhte hain?",
                ur: "سائیڈ کی سلائی پر 1.5 سے 2 انچ اضافی مارجن کیوں رکھا جاتا ہے؟",
              },
              options: {
                en: [
                  "For seam stitching and future fitting adjustments",
                  "To waste fabric",
                  "To make sleeves shorter",
                  "To skip ironing",
                ],
                roman: [
                  "Silai aur baad mein fitting dhili/tang karne ke liye",
                  "Kapra zaya karne ke liye",
                  "Bazu chote karne ke liye",
                  "Istari bachane ke liye",
                ],
                ur: [
                  "سلائی اور بعد میں فٹنگ کم یا زیادہ کرنے کے لیے",
                  "کپڑا ضائع کرنے کے لیے",
                  "آستین چھوٹی کرنے کے لیے",
                  "استری سے بچنے کے لیے",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Seam allowance gives room for neat stitching and later size adjustments.",
                roman: "Extra margin hone se kapra baad mein aasani se khula ya tang ho sakta hai.",
                ur: "اضافی مارجن ہونے سے کپڑے کی فٹنگ بعد میں بھی آسانی سے درست ہو سکتی ہے۔",
              },
            },
            {
              id: "st-q2",
              question: {
                en: "What should you do with cloth before folding and marking?",
                roman: "Teh lagane aur nishan lagane se pehle kapre ke sath kya karna chahiye?",
                ur: "تہہ لگانے اور نشان لگانے سے پہلے کپڑے کے ساتھ کیا کرنا چاہیے؟",
              },
              options: {
                en: ["Iron it flat so lines stay accurate", "Wet it with oil", "Cut it randomly", "Pull it diagonally"],
                roman: ["Istari kar ke seedha karein", "Tail lagayein", "Bina naap kaatein", "Tircha kheenchein"],
                ur: ["استری کر کے بالکل ہموار کریں", "تیل لگائیں", "بغیر ناپ کاٹیں", "ترچھا کھینچیں"],
              },
              correctIndex: 0,
              explanation: {
                en: "Creases distort measurements; ironing makes every mark exact.",
                roman: "Shikan nikalne se naap bilkul sahi aata hai.",
                ur: "شکن نکلنے سے ناپ بالکل درست آتا ہے۔",
              },
            },
            {
              id: "st-q3",
              question: {
                en: "For a 36-inch chest, what is the quarter chest measurement before adding margin?",
                roman: "36 inch chest ka chautha hissa (margin se pehle) kitna hoga?",
                ur: "36 انچ چیسٹ کا چوتھا حصہ (مارجن کے بغیر) کتنا ہوگا؟",
              },
              options: {
                en: ["9 inches", "18 inches", "6 inches", "12 inches"],
                roman: ["9 inch", "18 inch", "6 inch", "12 inch"],
                ur: ["9 انچ", "18 انچ", "6 انچ", "12 انچ"],
              },
              correctIndex: 0,
              explanation: {
                en: "36 divided by 4 equals 9 inches for each folded quarter panel.",
                roman: "36 ko 4 par taqseem karne se 9 inch aata hai.",
                ur: "36 کو 4 پر تقسیم کرنے سے 9 انچ حاصل ہوتا ہے۔",
              },
            },
          ],
        },
        {
          id: "stitch-l2-kadhai-neck",
          courseId: "girls-skill-stitching",
          moduleTitle: {
            en: "Module 2: Clean Necklines & Hand Embroidery",
            roman: "Module 2: Saaf Gala aur Kadhai Ke Tanke",
            ur: "ماڈیول 2: گلا پائپنگ اور کڑھائی کے ٹانکے",
          },
          order: 2,
          durationMin: 8,
          youtubeSearchQuery: "hand embroidery basic stitches chain lazy daisy neckline piping",
          title: {
            en: "Neckline Piping & 4 Essential Embroidery Stitches",
            roman: "Gala Piping aur 4 Buniyadi Kadhai Tanke",
            ur: "گلا پائپنگ اور کڑھائی کے 4 بنیادی ٹانکے",
          },
          summary: {
            en: "Turn curved necklines without puckering and master Running, Chain, Lazy Daisy, and French Knot stitches.",
            roman: "Gol gala bina jhol ke banana aur Tarpaai, Zanjeera (Chain), Lazy Daisy aur French Knot seekhein.",
            ur: "بغیر جھول کے گول گلا بنانا اور ترپائی، زنجیرہ، لیزی ڈیزی اور فرینچ ناٹ ٹانکے سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "Neatly clipped curves make collars and necklines lie flat, while 4 classic hand stitches add boutique value to plain dresses.",
              keyPoints: [
                "Make tiny 2mm snips (notches) along curved neckline seams before turning inside so the fabric lies flat without puckers.",
                "Chain Stitch (Zanjeera): Best for outlining floral stems and neck borders.",
                "Lazy Daisy Stitch: Creates fast, neat flower petals with one loop per petal.",
                "French Knot: Wrap thread twice around needle for crisp raised flower centers.",
              ],
              exampleTitle: "Boutique Kurti Finishing Trick",
              exampleBody:
                "Stitch a clean piped neckline -> add 3 Lazy Daisy flowers with French Knot centers along the placket -> press firmly with steam.",
            },
            roman: {
              overview:
                "Gol gale ko jhol se bachane ke liye chote cuts lagayein, aur 4 aasaan kadhai ke tankon se saadah suit ko boutique design banayein.",
              keyPoints: [
                "Gol gala palatne se pehle silai ke bahar chote-chote kat (notches) lagayein taake jhol na aaye.",
                "Zanjeera (Chain Stitch): Dandi aur border ki outline ke liye sab se behtar tanka hai.",
                "Lazy Daisy: Har patti ek gol loop se tezi aur safai se banti hai.",
                "French Knot: Sui par 2 baar dhaga lapet kar phool ke beech ubhra hua dana banayein.",
              ],
              exampleTitle: "Boutique Finishing Tip",
              exampleBody:
                "Saaf gala piping ke baad patti par 3 Lazy Daisy phool aur beech mein French Knot lagayein, phir halki istari karein.",
            },
            ur: {
              overview:
                "گول گلے کو جھول سے بچانے کے لیے چھوٹے کٹ لگائیں، اور کڑھائی کے 4 بنیادی ٹانکوں سے سادہ سوٹ کو دلکش بوتیک ڈیزائن بنائیں۔",
              keyPoints: [
                "گول گلا پلٹنے سے پہلے سلائی کے باہر چھوٹے چھوٹے کٹ لگائیں تاکہ کپڑے میں جھول نہ پڑے۔",
                "زنجیرہ ٹانکا (Chain Stitch): ڈنڈی اور بارڈر کی آؤٹ لائن کے لیے بہترین ہے۔",
                "لیزی ڈیزی ٹانکا: ایک ایک پھندے سے پھول کی صاف پتیاں جلدی بنتی ہیں۔",
                "فرینچ ناٹ: سوئی پر دھاگہ دو بار لپیٹ کر پھول کے مرکز میں خوبصورت ابھرا ہوا نقطہ بنائیں۔",
              ],
              exampleTitle: "بوتیک اسٹائل فنشنگ",
              exampleBody:
                "صفائی سے پائپنگ گلا بنانے کے بعد گلے کی پٹی پر 3 لیزی ڈیزی پھول اور مرکز میں فرینچ ناٹ بنا کر ہلکی استری کریں۔",
            },
          },
          quiz: [
            {
              id: "st2-q1",
              question: {
                en: "Why snip tiny notches along a curved neckline seam before turning?",
                roman: "Gol gala palatne se pehle silai ke paas chote kat kyun lagate hain?",
                ur: "گول گلا پلٹنے سے پہلے سلائی کے قریب چھوٹے کٹ کیوں لگاتے ہیں؟",
              },
              options: {
                en: [
                  "So the curve lies flat without puckering",
                  "To unravel the thread",
                  "To widen the shoulder",
                  "To make the collar stiff",
                ],
                roman: [
                  "Taake golai bina jhol ke bilkul seedhi baith jaye",
                  "Dhaga udherne ke liye",
                  "Teera bara karne ke liye",
                  "Kapra sakht karne ke liye",
                ],
                ur: [
                  "تاکہ گولائی بغیر جھول کے بالکل ہموار بیٹھ جائے",
                  "دھاگہ ادھیڑنے کے لیے",
                  "تیرا بڑا کرنے کے لیے",
                  "کپڑا سخت کرنے کے لیے",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Small snips release seam tension around curves so necklines lie smoothly.",
                roman: "Chote cuts se golai par khinchao khatam hota hai aur gala saaf baithta hai.",
                ur: "چھوٹے کٹ لگانے سے گولائی کا کھنچاؤ ختم ہو جاتا ہے اور گلا صاف بیٹھتا ہے۔",
              },
            },
            {
              id: "st2-q2",
              question: {
                en: "Which embroidery stitch forms flower petals with a single anchored loop?",
                roman: "Ek gol loop se phool ki patti kis kadhai tanke se banti hai?",
                ur: "ایک پھندے سے پھول کی پتی کس کڑھائی کے ٹانکے سے بنتی ہے؟",
              },
              options: {
                en: ["Lazy Daisy stitch", "Running stitch", "Hem stitch", "Back stitch"],
                roman: ["Lazy Daisy tanka", "Kacha tanka", "Tarpaai", "Ulta tanka"],
                ur: ["لیزی ڈیزی ٹانکا", "کچا ٹانکا", "ترپائی", "الٹا ٹانکا"],
              },
              correctIndex: 0,
              explanation: {
                en: "Lazy Daisy (detached chain) creates neat petals quickly.",
                roman: "Lazy Daisy tanka phoolon ki pattiyan banane ke liye sab se aasaan hai.",
                ur: "لیزی ڈیزی ٹانکا پھولوں کی پتیاں بنانے کا تیز اور خوبصورت طریقہ ہے۔",
              },
            },
            {
              id: "st2-q3",
              question: {
                en: "Which stitch creates raised dots for flower centers?",
                roman: "Phool ke darmiyan ubhra hua dana kis tanke se banta hai?",
                ur: "پھول کے مرکز میں ابھرا ہوا دانہ کس ٹانکے سے بنتا ہے؟",
              },
              options: {
                en: ["French Knot", "Straight basting", "Zigzag seam", "Piping"],
                roman: ["French Knot", "Kachi silai", "Zigzag", "Piping"],
                ur: ["فرینچ ناٹ", "کچی سلائی", "زگ زیگ", "پائپنگ"],
              },
              correctIndex: 0,
              explanation: {
                en: "Wrapping thread twice around the needle produces a crisp French Knot.",
                roman: "Sui par dhaga lapet kar French Knot ka khoobsurat dana banta hai.",
                ur: "سوئی پر دھاگہ لپیٹ کر فرینچ ناٹ کا خوبصورت ابھرا ہوا نقطہ بنتا ہے۔",
              },
            },
          ],
        },
      ],
    },
  },
  {
    id: "cooking",
    accentColor: "navy",
    title: {
      en: "Cooking & Baking",
      roman: "Cooking & Baking",
      ur: "کوکنگ اور بیکنگ",
    },
    subtitle: {
      en: "Home chef spices, oven-free cakes & tiffin business",
      roman: "Masalon ka tawazun, bina oven cake aur home food",
      ur: "مصالحوں کا توازن، بغیر اوون کیک اور گھریلو کھانے",
    },
    topicPrompt:
      "Cooking & Baking step-by-step practical home-chef course covering spice balancing, classic South Asian dishes, oven-free pateela cake baking, and home food business hygiene",
    fallbackCourse: {
      id: "girls-skill-cooking",
      categoryId: "skills",
      educationLevel: "vocational",
      subjectTag: {
        en: "Girls Vocational · Cooking & Baking",
        roman: "Hunar Seekhein · Cooking & Baking",
        ur: "ہنرمندی · کوکنگ اور بیکنگ",
      },
      title: {
        en: "Cooking & Oven-Free Baking",
        roman: "Cooking aur Bina Oven Baking",
        ur: "کوکنگ اور بغیر اوون بیکنگ",
      },
      description: {
        en: "Master bhunaai, spice ratios, fluffy pateela sponge cakes without an oven, and clean food packaging.",
        roman: "Sahi bhunaai, masalon ka hisab, pateelay mein narm cake aur home tiffin business seekhein.",
        ur: "صحیح بھنائی، مصالحوں کا تناسب، پتیلے میں نرم کیک اور گھریلو فوڈ بزنس کے اصول سیکھیں۔",
      },
      lessons: [
        {
          id: "cook-l1-spices-bhunaai",
          courseId: "girls-skill-cooking",
          moduleTitle: {
            en: "Module 1: Everyday Cooking & Flavor Balance",
            roman: "Module 1: Rozana Cooking aur Zaiqa",
            ur: "ماڈیول 1: روزمرہ کھانا اور ذائقے کا توازن",
          },
          order: 1,
          durationMin: 7,
          youtubeSearchQuery: "easy pakistani indian cooking basics bhunaai spice balance beginners",
          title: {
            en: "Mastering Onion Browning, Spices & Bhunaai",
            roman: "Piyaz Sunehri Karna, Masale aur Sahi Bhunaai",
            ur: "پیاز سنہری کرنا، مصالحے اور درست بھنائی",
          },
          summary: {
            en: "Avoid burnt spices and raw tastes by controlling flame levels and following clean measurement ratios.",
            roman: "Aanch par control, masalon ka sahi hisab aur zaiqedar salan ki bhunaai seekhein.",
            ur: "آنچ پر قابو، مصالحوں کا درست حساب اور ذائقے دار سالن کی بھنائی سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "Great everyday cooking depends on heat control and timing — never add dry powdered spices directly into screaming-hot oil without a splash of water or tomato.",
              keyPoints: [
                "Golden onions make sweet rich curry; dark burnt onions turn curry bitter.",
                "Add a 2-tablespoon splash of water right before turmeric/chili powder so spices toast gently without burning.",
                "Proper Bhunaai: Stir on medium heat until oil separates cleanly along the edges of the masala.",
                "Wash cutting boards and knives separately for raw meat vs fresh vegetables.",
              ],
              exampleTitle: "Standard 500g Curry Spice Ratio",
              exampleBody:
                "For 500g chicken/vegetables: 1 tsp salt, 1 tsp red chili, 1/2 tsp turmeric, 1 tbsp ginger-garlic paste, and 2 medium tomatoes.",
            },
            roman: {
              overview:
                "Mazedar khana aanch aur waqt ke sahi istemal se banta hai. Khushk masale kabhi tez garam tail mein bina pani ke na dalein.",
              keyPoints: [
                "Sunehri piyaz salan ko meetha zaiqa deti hai; ziada jali piyaz salan karwa kar deti hai.",
                "Mirch aur haldi dalne se pehle 2 chammach pani dalein taake masale jalen nahi.",
                "Sahi bhunaai ki pehchan ye hai ke masala tail chhor kar kinaron par aa jaye.",
                "Kachay gosht aur sabziyon ke liye cutting board alag aur saaf rakhein.",
              ],
              exampleTitle: "Aadha Kilo Salan Ka Sahi Hisab",
              exampleBody:
                "500g chicken ya sabzi mein: 1 tsp namak, 1 tsp laal mirch, 1/2 tsp haldi, 1 tbsp adrak-lehsan, aur 2 darmiyane tamatar.",
            },
            ur: {
              overview:
                "لذیذ کھانا آنچ کے درست استعمال اور وقت کے توازن سے بنتا ہے۔ خشک مصالحے کبھی تیز گرم تیل میں تھوڑے پانی یا ٹماٹر کے بغیر نہ ڈالیں۔",
              keyPoints: [
                "سنہری پیاز سالن کو بہترین ذائقہ دیتی ہے، جبکہ کالی جلی پیاز سالن کڑوا کر دیتی ہے۔",
                "ہلدی اور مرچ ڈالنے سے پہلے دو چمچ پانی کا چھینٹا دیں تاکہ مصالحے نہ جلیں۔",
                "صحیح بھنائی کی پہچان یہ ہے کہ مصالحہ تیل الگ کر دے۔",
                "کچے گوشت اور سبزیوں کے لیے کٹنگ بورڈ اور چھری الگ اور صاف رکھیں۔",
              ],
              exampleTitle: "آدھا کلو سالن کے مصالحوں کا تناسب",
              exampleBody:
                "500 گرام چکن یا سبزی میں: 1 چائے کا چمچ نمک، 1 چمچ سرخ مرچ، آدھا چمچ ہلدی، 1 کھانے کا چمچ ادرک لہسن پیسٹ اور 2 ٹماٹر۔",
            },
          },
          quiz: [
            {
              id: "ck-q1",
              question: {
                en: "How do you stop dry chili and turmeric from burning in hot oil?",
                roman: "Garam tail mein mirch aur haldi ko jalne se kaise bachayein?",
                ur: "گرم تیل میں مرچ اور ہلدی کو جلنے سے کیسے بچایا جائے؟",
              },
              options: {
                en: [
                  "Add a small splash of water or tomato right away",
                  "Turn heat to maximum",
                  "Fry dry spices for 10 minutes first",
                  "Add ice cubes",
                ],
                roman: [
                  "Thora sa pani ya tamatar foran shamil karein",
                  "Aanch bilkul tez kar dein",
                  "Masale 10 minute sukhe bhunein",
                  "Baraf dalein",
                ],
                ur: [
                  "فوراً تھوڑا سا پانی یا ٹماٹر شامل کریں",
                  "آنچ بالکل تیز کر دیں",
                  "مصالحے 10 منٹ خشک بھونیں",
                  "برف ڈالیں",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "A little water cools oil slightly so spices bloom smoothly without scorching.",
                roman: "Thora pani masalon ko jalne se rok kar achi khushboo nikalta hai.",
                ur: "تھوڑا پانی مصالحوں کو جلنے سے بچا کر خوشبو برقرار رکھتا ہے۔",
              },
            },
            {
              id: "ck-q2",
              question: {
                en: "What shows that masala bhunaai is complete?",
                roman: "Sahi bhunaai poori hone ki pehchan kya hai?",
                ur: "مصالحے کی صحیح بھنائی مکمل ہونے کی پہچان کیا ہے؟",
              },
              options: {
                en: ["Oil separates cleanly around the masala", "Water doubles", "Pan turns black", "Onions stay hard and white"],
                roman: ["Masale se tail alag ho kar kinaron par aa jaye", "Pani dugna ho jaye", "Degchi kali ho jaye", "Piyaz kachi rahe"],
                ur: ["مصالحے سے تیل الگ ہو کر کناروں پر آ جائے", "پانی دوگنا ہو جائے", "دیگچی کالی ہو جائے", "پیاز کچی رہے"],
              },
              correctIndex: 0,
              explanation: {
                en: "Oil separation means raw moisture evaporated and flavors blended richly.",
                roman: "Tail alag hone ka matlab hai kacha-pan khatam aur zaiqa tayyar hai.",
                ur: "تیل الگ ہونے کا مطلب ہے کہ کچا پن ختم ہو چکا اور ذائقہ تیار ہے۔",
              },
            },
            {
              id: "ck-q3",
              question: {
                en: "Why keep separate cutting tools for raw meat and fresh vegetables?",
                roman: "Kachay gosht aur sabziyon ke liye cutting board alag kyun rakhna chahiye?",
                ur: "کچے گوشت اور تازہ سبزیوں کے لیے کٹنگ بورڈ الگ کیوں رکھنا چاہیے؟",
              },
              options: {
                en: ["To prevent bacterial cross-contamination", "To save dish soap", "To make vegetables spicy", "To dull knives"],
                roman: ["Jarasim phailne (cross-contamination) se bachne ke liye", "Sabun bachane ke liye", "Sabzi tez karne ke liye", "Churi kharab karne ke liye"],
                ur: ["جراثیم پھیلنے سے بچاؤ اور صفائی کے لیے", "صابن بچانے کے لیے", "سبزی تیز کرنے کے لیے", "چھری خراب کرنے کے لیے"],
              },
              correctIndex: 0,
              explanation: {
                en: "Food safety prevents raw meat bacteria from transferring onto fresh salads or veggies.",
                roman: "Hifazat-e-sehat ke liye kachay gosht aur sabzi ko alag kaatna zaroori hai.",
                ur: "حفظان صحت کے تحت کچے گوشت کے جراثیم سبزیوں تک منتقل ہونے سے روکنا ضروری ہے۔",
              },
            },
          ],
        },
        {
          id: "cook-l2-baking-tiffin",
          courseId: "girls-skill-cooking",
          moduleTitle: {
            en: "Module 2: Oven-Free Cake Baking & Home Food Business",
            roman: "Module 2: Bina Oven Cake aur Home Business",
            ur: "ماڈیول 2: بغیر اوون کیک اور ہوم فوڈ بزنس",
          },
          order: 2,
          durationMin: 8,
          youtubeSearchQuery: "sponge cake without oven in pateela easy recipe beginners",
          title: {
            en: "Fluffy Pateela Sponge Cake & Home Business Tips",
            roman: "Pateelay Mein Narm Cake aur Ghar Se Kamai",
            ur: "پتیلے میں نرم کیک اور گھریلو کمائی کے اصول",
          },
          summary: {
            en: "Bake soft sponge cakes in any heavy pot without an oven using precise measuring cups and low steam heat.",
            roman: "Bina oven ke pateelay mein narm sponge cake banana aur saaf packing se order lena seekhein.",
            ur: "بغیر اوون کے پتیلے میں نرم اسپنج کیک بنانا اور صاف پیکنگ سے آرڈر لینا سیکھیں۔",
          },
          notes: {
            en: {
              overview:
                "Baking is exact science — always level cups cleanly and preheat a covered heavy pot (pateela) with a steel stand inside for 10 minutes.",
              keyPoints: [
                "Use room-temperature eggs, milk, and butter so batter mixes smoothly without lumps.",
                "Sift flour + baking powder twice to trap air for a tall, soft sponge.",
                "Never open the pateela lid during the first 25 minutes or the cake center will sink.",
                "Check readiness with a clean toothpick — if it comes out dry, turn off heat and cool 10 minutes before unmolding.",
              ],
              exampleTitle: "1-Pound Basic Vanilla Sponge",
              exampleBody:
                "1 cup sifted flour + 1 tsp baking powder + 3/4 cup powdered sugar + 2 eggs + 1/2 cup oil + 1/4 cup warm milk -> bake covered on low flame 35–40 mins.",
            },
            roman: {
              overview:
                "Baking mein har cheez ka naap bilkul barabar hona chahiye. Cake rakhne se pehle bhari pateelay mein steel stand rakh kar 10 minute dhak kar garam karein.",
              keyPoints: [
                "Anday aur doodh fridge se nikal kar kamre ke temperature par le aayein.",
                "Maida aur baking powder ko 2 baar chhan kar dalein taake cake phoola aur narm bane.",
                "Pehle 25 minute dhakkan bilkul na kholein warna cake beech se baith jayega.",
                "35 minute baad toothpick se check karein — agar khushk nikle to cake tayyar hai.",
              ],
              exampleTitle: "1-Pound Aasaan Vanilla Cake",
              exampleBody:
                "1 cup maida + 1 tsp baking powder + 3/4 cup pisi cheeni + 2 anday + 1/2 cup oil + 1/4 cup doodh -> halki aanch par pateelay mein 35–40 minute bake karein.",
            },
            ur: {
              overview:
                "بیکنگ میں اجزاء کا ناپ بالکل درست ہونا ضروری ہے۔ کیک رکھنے سے پہلے موٹے پتیلے میں اسٹینڈ رکھ کر 10 منٹ ڈھک کر گرم کر لیں۔",
              keyPoints: [
                "انڈے اور دودھ کمرے کے درجہ حرارت پر رکھیں تاکہ آمیزہ ہموار بنے۔",
                "میدہ اور بیکنگ پاؤڈر دو بار چھان کر ڈالیں تاکہ کیک پھولا اور نرم بنے۔",
                "پہلے 25 منٹ پتیلے کا ڈھکن ہرگز نہ کھولیں ورنہ کیک درمیان سے بیٹھ جائے گا۔",
                "35 منٹ بعد ٹوتھ پک سے چیک کریں، اگر صاف نکلے تو کیک تیار ہے۔",
              ],
              exampleTitle: "1 پاؤنڈ آسان ونیلا کیک",
              exampleBody:
                "1 کپ میدہ + 1 چمچ بیکنگ پاؤڈر + پونا کپ پسی چینی + 2 انڈے + آدھا کپ تیل + چوتھائی کپ دودھ -> ہلکی آنچ پر پتیلے میں 35 سے 40 منٹ بیک کریں۔",
            },
          },
          quiz: [
            {
              id: "ck2-q1",
              question: {
                en: "Why shouldn't you open the pot lid during the first 25 minutes of baking?",
                roman: "Baking ke pehle 25 minute pateelay ka dhakkan kyun nahi kholna chahiye?",
                ur: "بیکنگ کے پہلے 25 منٹ پتیلے کا ڈھکن کیوں نہیں کھولنا چاہیے؟",
              },
              options: {
                en: [
                  "Sudden cool air makes the rising cake sink in the middle",
                  "It burns the sugar immediately",
                  "It turns vanilla into chocolate",
                  "It melts the metal pot",
                ],
                roman: [
                  "Thandi hawa se phoolta hua cake beech se baith jata hai",
                  "Cheeni jal jati hai",
                  "Rang badal jata hai",
                  "Pateela pighal jata hai",
                ],
                ur: [
                  "ٹھنڈی ہوا لگنے سے پھولتا ہوا کیک درمیان سے بیٹھ جاتا ہے",
                  "چینی جل جاتی ہے",
                  "ذائقہ کڑوا ہو جاتا ہے",
                  "پتیلا خراب ہو جاتا ہے",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Heat escapes rapidly when opened early, collapsing delicate air pockets.",
                roman: "Dhakkan kholne se garam bhaap nikal jati hai aur cake phool nahi pata.",
                ur: "جلدی ڈھکن کھولنے سے گرمی نکل جاتی ہے اور کیک بیٹھ جاتا ہے۔",
              },
            },
            {
              id: "ck2-q2",
              question: {
                en: "Why sift flour and baking powder twice before mixing?",
                roman: "Maida aur baking powder ko do baar kyun chhana jata hai?",
                ur: "میدہ اور بیکنگ پاؤڈر دو بار کیوں چھانا جاتا ہے؟",
              },
              options: {
                en: [
                  "To remove lumps and trap air for a fluffy sponge",
                  "To make batter heavy and dense",
                  "To remove flour",
                  "To chill the bowl",
                ],
                roman: [
                  "Guthliyan khatam karne aur cake ko narm phoolane ke liye",
                  "Cake sakht karne ke liye",
                  "Maida kam karne ke liye",
                  "Bartanon ko thanda karne ke liye",
                ],
                ur: [
                  "گٹھلیاں ختم کرنے اور کیک کو نرم و پھولا ہوا بنانے کے لیے",
                  "کیک سخت کرنے کے لیے",
                  "میدہ کم کرنے کے لیے",
                  "برتن ٹھنڈا کرنے کے لیے",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "Sifting blends baking powder evenly and aerates the flour.",
                roman: "Chhan-ne se baking powder barabar mix hota hai aur cake narm banta hai.",
                ur: "چھاننے سے بیکنگ پاؤڈر یکساں ملتا ہے اور کیک ہلکا پھلکا بنتا ہے۔",
              },
            },
            {
              id: "ck2-q3",
              question: {
                en: "How do you test if a pateela cake is baked inside?",
                roman: "Pateelay mein cake andar se pak gaya hai ye kaise check karein?",
                ur: "پتیلے میں کیک اندر سے پک گیا ہے یا نہیں، کیسے چیک کریں؟",
              },
              options: {
                en: [
                  "Insert a toothpick in the center — it comes out clean and dry",
                  "Pour water on top",
                  "Press hard with a spoon",
                  "Shake the hot pot",
                ],
                roman: [
                  "Beech mein toothpick dal kar dekhein — saaf aur khushk nikle",
                  "Upar pani dalein",
                  "Chammach se dabayein",
                  "Pateela hilayein",
                ],
                ur: [
                  "درمیان میں ٹوتھ پک ڈال کر دیکھیں — اگر خشک نکلے تو کیک تیار ہے",
                  "اوپر پانی ڈالیں",
                  "چمچ سے دبائیں",
                  "پتیلا ہلائیں",
                ],
              },
              correctIndex: 0,
              explanation: {
                en: "A dry toothpick from the center confirms the crumb is cooked through.",
                roman: "Khushk toothpick is baat ka saboot hai ke cake andar tak pak chuka hai.",
                ur: "خشک ٹوتھ پک اس بات کی علامت ہے کہ کیک اندر تک پک چکا ہے۔",
              },
            },
          ],
        },
      ],
    },
  },
];
