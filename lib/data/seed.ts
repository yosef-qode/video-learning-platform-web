import type {
  ContactMessage,
  Course,
  Instructor,
  Lecture,
  LectureKind,
  Plan,
  Section,
  Student,
  Subject,
  Subscription,
} from "./types";

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  role: "owner" | "assistant" | "support" | "student";
  passwordHash: string;
}

export interface Store {
  subjects: Subject[];
  instructors: Instructor[];
  courses: Course[];
  sections: Section[];
  lectures: Lecture[];
  plans: Plan[];
  students: Student[];
  subscriptions: Subscription[];
  messages: ContactMessage[];
  textOverrides: Record<string, { ar: string; en: string }>;
  users: LocalUser[];
}

const subjects: Subject[] = [
  { id: "sub_anatomy", slug: "anatomy", nameAr: "التشريح", nameEn: "Anatomy", year: 1 },
  { id: "sub_histology", slug: "histology", nameAr: "الأنسجة", nameEn: "Histology", year: 1 },
  { id: "sub_physiology", slug: "physiology", nameAr: "الفسيولوجي", nameEn: "Physiology", year: 2 },
  { id: "sub_pathology", slug: "pathology", nameAr: "الباثولوجي", nameEn: "Pathology", year: 3 },
  { id: "sub_pharmacology", slug: "pharmacology", nameAr: "الفارماكولوجي", nameEn: "Pharmacology", year: 3 },
  { id: "sub_microbiology", slug: "microbiology", nameAr: "الميكروبيولوجي", nameEn: "Microbiology", year: 3 },
  { id: "sub_internal", slug: "internal-medicine", nameAr: "الباطنة", nameEn: "Internal Medicine", year: 4 },
];

const instructors: Instructor[] = [
  {
    id: "ins_anatomy",
    nameAr: "د. أحمد سليم",
    nameEn: "Dr. Ahmed Selim",
    titleAr: "أستاذ التشريح",
    titleEn: "Professor of Anatomy",
    bioAr: "يدرّس التشريح لطلبة السنة الأولى منذ اثني عشر عامًا، ويعتمد على الخرائط والمقاطع قبل الحفظ.",
    bioEn: "Has taught first-year anatomy for twelve years, building from maps and sections before memorising.",
  },
  {
    id: "ins_histology",
    nameAr: "د. سارة منصور",
    nameEn: "Dr. Sara Mansour",
    titleAr: "أستاذة الأنسجة والباثولوجي",
    titleEn: "Professor of Histology and Pathology",
    bioAr: "شرحها يقوم على الشرائح والمقارنة بين الصور، مع ملخص لكل قسم.",
    bioEn: "Teaches from slides and side-by-side comparison, with a summary for every section.",
  },
  {
    id: "ins_physiology",
    nameAr: "د. طارق حسين",
    nameEn: "Dr. Tarek Hussein",
    titleAr: "أستاذ الفسيولوجي",
    titleEn: "Professor of Physiology",
    bioAr: "يربط كل وظيفة برسم بياني واحد واضح، ويراجع الأسئلة الشائعة في نهاية كل محاضرة.",
    bioEn: "Ties every function to one clear diagram and closes each lecture with the questions students ask most.",
  },
  {
    id: "ins_pharma",
    nameAr: "د. خالد عبد الرحمن",
    nameEn: "Dr. Khaled Abdelrahman",
    titleAr: "أستاذ الفارماكولوجي والميكروبيولوجي",
    titleEn: "Professor of Pharmacology and Microbiology",
    bioAr: "يركّز على آلية الدواء قبل اسمه التجاري، وعلى المضادات الحيوية ومقاومتها.",
    bioEn: "Focuses on how a drug works before its brand name, and on antibiotics and resistance.",
  },
  {
    id: "ins_internal",
    nameAr: "د. منى فؤاد",
    nameEn: "Dr. Mona Fouad",
    titleAr: "أستاذة الباطنة",
    titleEn: "Professor of Internal Medicine",
    bioAr: "تبدأ من التاريخ المرضي والفحص، وتصل إلى القرار العلاجي بخطوات واضحة.",
    bioEn: "Starts from the history and examination, and reaches the management plan in clear steps.",
  },
];

type RawLecture = [string, string, LectureKind, number, boolean?];
interface RawSection {
  ar: string;
  en: string;
  lectures: RawLecture[];
}
interface RawCourse {
  slug: string;
  subjectId: string;
  instructorId: string;
  titleAr: string;
  titleEn: string;
  year: number;
  levelAr: string;
  levelEn: string;
  summaryAr: string;
  summaryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  priceEgp: number;
  isFree?: boolean;
  updatedAt: string;
  sections: RawSection[];
}

const rawCourses: RawCourse[] = [
  {
    slug: "anatomy-upper-limb",
    subjectId: "sub_anatomy",
    instructorId: "ins_anatomy",
    titleAr: "التشريح: الطرف العلوي",
    titleEn: "Anatomy: Upper Limb",
    year: 1,
    levelAr: "نظري",
    levelEn: "Theory",
    summaryAr: "العظام والمفاصل والعضلات والأعصاب، مرتبة على أربعة أقسام.",
    summaryEn: "Bones, joints, muscles and nerves, arranged in four sections.",
    descriptionAr:
      "يبدأ الكورس من تقسيم الطرف العلوي ومصطلحاته، ثم عظام العضد والساعد واليد، وبعدها المفاصل والعضلات، وينتهي بالضفيرة العضدية والأوعية. كل قسم ينتهي بامتحان قصير على نفس ترتيب المحاضرات، والملفات مرفقة مع القسم.",
    descriptionEn:
      "The course opens with the divisions and terms of the upper limb, then the bones of the arm, forearm and hand, then joints and muscles, and closes with the brachial plexus and the vessels. Every section ends with a short exam in lecture order, with the notes attached to that section.",
    priceEgp: 350,
    updatedAt: "2026-11-30",
    sections: [
      {
        ar: "مقدمة وعظام الطرف العلوي",
        en: "Introduction and bones",
        lectures: [
          ["تقسيم الطرف العلوي والمصطلحات", "Divisions and terminology", "video", 22, true],
          ["عظمة العضد", "The humerus", "video", 18],
          ["عظام الساعد", "Bones of the forearm", "video", 20],
          ["ملف: خريطة عظام الطرف العلوي", "File: bone map", "pdf", 12],
        ],
      },
      {
        ar: "المفاصل",
        en: "Joints",
        lectures: [
          ["مفصل الكتف", "The shoulder joint", "video", 24],
          ["مفصل الكوع", "The elbow joint", "video", 19],
          ["امتحان: المفاصل", "Exam: joints", "exam", 10],
        ],
      },
      {
        ar: "العضلات",
        en: "Muscles",
        lectures: [
          ["عضلات الجزء الأمامي للساعد", "Anterior forearm muscles", "video", 26],
          ["عضلات الجزء الخلفي للساعد", "Posterior forearm muscles", "video", 23],
          ["عضلات اليد", "Muscles of the hand", "video", 21],
          ["امتحان: العضلات", "Exam: muscles", "exam", 12],
        ],
      },
      {
        ar: "الأعصاب والأوعية",
        en: "Nerves and vessels",
        lectures: [
          ["الضفيرة العضدية", "The brachial plexus", "video", 28],
          ["الشريان العضدي وفروعه", "The brachial artery", "video", 17],
          ["ملف: ملخص الأعصاب", "File: nerve summary", "pdf", 8],
        ],
      },
    ],
  },
  {
    slug: "anatomy-lower-limb",
    subjectId: "sub_anatomy",
    instructorId: "ins_anatomy",
    titleAr: "التشريح: الطرف السفلي",
    titleEn: "Anatomy: Lower Limb",
    year: 1,
    levelAr: "نظري",
    levelEn: "Theory",
    summaryAr: "الحوض والفخذ والركبة والأعصاب، مع مقارنة دائمة بالطرف العلوي.",
    summaryEn: "Pelvis, thigh, knee and nerves, compared throughout with the upper limb.",
    descriptionAr:
      "يغطي الكورس عظام الحوض والفخذ والساق، ثم مفصل الورك والركبة، وينتهي بالأعصاب والأوعية. المقارنة بالطرف العلوي مبنية في الشرح لأن الأسئلة تعتمد عليها كثيرًا.",
    descriptionEn:
      "Covers the bones of the pelvis, thigh and leg, then the hip and knee joints, and closes with nerves and vessels. The comparison with the upper limb runs through the teaching because exam questions lean on it.",
    priceEgp: 300,
    updatedAt: "2026-11-22",
    sections: [
      {
        ar: "عظام الحوض والفخذ",
        en: "Pelvis and femur",
        lectures: [
          ["عظام الحوض", "Bones of the pelvis", "video", 25, true],
          ["عظمة الفخذ", "The femur", "video", 19],
          ["عظام الساق والقدم", "Tibia, fibula and foot", "video", 22],
        ],
      },
      {
        ar: "مفصل الورك والركبة",
        en: "Hip and knee",
        lectures: [
          ["مفصل الورك", "The hip joint", "video", 21],
          ["مفصل الركبة والأربطة", "The knee and its ligaments", "video", 27],
          ["امتحان: المفاصل", "Exam: joints", "exam", 10],
        ],
      },
      {
        ar: "الأعصاب والأوعية",
        en: "Nerves and vessels",
        lectures: [
          ["الضفيرة القطنية والعجزية", "Lumbar and sacral plexus", "video", 26],
          ["الشريان الفخذي", "The femoral artery", "video", 16],
          ["ملف: ملخص الطرف السفلي", "File: lower limb summary", "pdf", 9],
        ],
      },
    ],
  },
  {
    slug: "histology-four-tissues",
    subjectId: "sub_histology",
    instructorId: "ins_histology",
    titleAr: "الأنسجة: الخلايا والأنسجة الأربعة",
    titleEn: "Histology: Cells and the Four Tissues",
    year: 1,
    levelAr: "نظري",
    levelEn: "Theory",
    summaryAr: "مدخل مجاني للأنسجة الأربعة وطريقة قراءة الشريحة.",
    summaryEn: "A free introduction to the four tissues and how to read a slide.",
    descriptionAr:
      "مدخل قصير يشرح أنواع الأنسجة الأربعة، والمجهر الضوئي وطريقة تحضير الشريحة، والصبغات الشائعة. مناسب قبل بداية الترم، ومتاح بدون اشتراك.",
    descriptionEn:
      "A short introduction to the four tissue types, the light microscope and slide preparation, and the stains used most. Meant for the week before term, and open without a subscription.",
    priceEgp: 0,
    isFree: true,
    updatedAt: "2026-11-18",
    sections: [
      {
        ar: "مدخل إلى علم الأنسجة",
        en: "Introduction",
        lectures: [
          ["أنواع الأنسجة الأربعة", "The four tissue types", "video", 20, true],
          ["المجهر الضوئي وتحضير الشريحة", "The light microscope and slide prep", "video", 18, true],
          ["ملف: دليل الصبغات", "File: stain guide", "pdf", 10],
        ],
      },
      {
        ar: "النسيج الطلائي",
        en: "Epithelium",
        lectures: [
          ["تصنيف النسيج الطلائي", "Classifying epithelium", "video", 23],
          ["الأغشية والغدد", "Membranes and glands", "video", 17],
        ],
      },
      {
        ar: "النسيج الضام",
        en: "Connective tissue",
        lectures: [
          ["النسيج الضام الأصلي", "Connective tissue proper", "video", 21],
          ["الغضاريف والعظام", "Cartilage and bone", "video", 24],
          ["امتحان: الأنسجة الأربعة", "Exam: the four tissues", "exam", 9],
        ],
      },
    ],
  },
  {
    slug: "physiology-blood",
    subjectId: "sub_physiology",
    instructorId: "ins_physiology",
    titleAr: "الفسيولوجي: الدم والمناعة",
    titleEn: "Physiology: Blood and Immunity",
    year: 2,
    levelAr: "نظري",
    levelEn: "Theory",
    summaryAr: "مكونات الدم وتخثره والمناعة، برسم بياني واحد لكل وظيفة.",
    summaryEn: "Blood components, clotting and immunity, one diagram per function.",
    descriptionAr:
      "يبدأ بمكونات الدم ووظائف كل خلية، ثم تخثر الدم وخطواته، وينتهي بالمناعة الخلطية والخلوية. كل محاضرة تنتهي بثلاثة أسئلة قصيرة على الفكرة الأساسية.",
    descriptionEn:
      "Starts with blood components and what each cell does, then clotting and its steps, and ends with humoral and cell-mediated immunity. Each lecture closes with three short questions on the main idea.",
    priceEgp: 320,
    updatedAt: "2026-11-27",
    sections: [
      {
        ar: "مكونات الدم",
        en: "Blood components",
        lectures: [
          ["البلازما وبروتيناتها", "Plasma and its proteins", "video", 19, true],
          ["كرات الدم الحمراء والهيموجلوبين", "Red cells and haemoglobin", "video", 22],
          ["كرات الدم البيضاء", "White cells", "video", 24],
        ],
      },
      {
        ar: "تخثر الدم",
        en: "Clotting",
        lectures: [
          ["الصفائح الدموية", "Platelets", "video", 17],
          ["سلسلة التخثر", "The clotting cascade", "video", 26],
          ["امتحان: التخثر", "Exam: clotting", "exam", 11],
        ],
      },
      {
        ar: "المناعة",
        en: "Immunity",
        lectures: [
          ["المناعة الخلطية", "Humoral immunity", "video", 23],
          ["المناعة الخلوية", "Cell-mediated immunity", "video", 21],
          ["ملف: جدول الخلايا المناعية", "File: immune cell table", "pdf", 7],
        ],
      },
    ],
  },
  {
    slug: "pathology-cell-injury",
    subjectId: "sub_pathology",
    instructorId: "ins_histology",
    titleAr: "الباثولوجي: إصابة الخلية والالتهاب",
    titleEn: "Pathology: Cell Injury and Inflammation",
    year: 3,
    levelAr: "نظري",
    levelEn: "Theory",
    summaryAr: "من إصابة الخلية إلى الالتهاب والتئام الجروح، بمقاطع مجهرية.",
    summaryEn: "From cell injury to inflammation and healing, with microscope sections.",
    descriptionAr:
      "يشرح أسباب إصابة الخلية وأنواعها، ثم الالتهاب الحاد والمزمن ووسطاءه، وينتهي بالتئام الجروح. المقاطع المجهرية مرفقة مع كل محاضرة، والملخص في نهاية القسم.",
    descriptionEn:
      "Covers the causes and types of cell injury, then acute and chronic inflammation and its mediators, and ends with wound healing. Each lecture carries its microscope section, with a summary at the end of the section.",
    priceEgp: 360,
    updatedAt: "2026-12-02",
    sections: [
      {
        ar: "إصابة الخلية",
        en: "Cell injury",
        lectures: [
          ["أسباب الإصابة وأنواعها", "Causes and types of injury", "video", 24, true],
          ["الموت الخلوي: النخر والاستماتة", "Necrosis and apoptosis", "video", 26],
          ["التراكمات والتكلّس", "Accumulations and calcification", "video", 18],
          ["امتحان: إصابة الخلية", "Exam: cell injury", "exam", 12],
        ],
      },
      {
        ar: "الالتهاب",
        en: "Inflammation",
        lectures: [
          ["الالتهاب الحاد", "Acute inflammation", "video", 25],
          ["وسطاء الالتهاب", "Mediators of inflammation", "video", 22],
          ["الالتهاب المزمن", "Chronic inflammation", "video", 23],
        ],
      },
      {
        ar: "التئام الجروح",
        en: "Healing",
        lectures: [
          ["الالتئام الأول والثاني", "Healing by first and second intention", "video", 19],
          ["ملف: ملخص الالتهاب", "File: inflammation summary", "pdf", 8],
        ],
      },
    ],
  },
  {
    slug: "pharmacology-autonomic",
    subjectId: "sub_pharmacology",
    instructorId: "ins_pharma",
    titleAr: "الفارماكولوجي: الجهاز العصبي اللاإرادي",
    titleEn: "Pharmacology: The Autonomic Nervous System",
    year: 3,
    levelAr: "نظري",
    levelEn: "Theory",
    summaryAr: "المستقبلات والكوليني والأدريني، بالآلية قبل الاسم التجاري.",
    summaryEn: "Receptors, cholinergic and adrenergic drugs, mechanism before brand name.",
    descriptionAr:
      "يبدأ بالمستقبلات وتوزيعها، ثم أدوية الكوليني والأدريني، مع جدول مقارنة لكل مجموعة. الأسئلة في نهاية كل قسم على شكل حالات قصيرة.",
    descriptionEn:
      "Begins with receptors and where they sit, then cholinergic and adrenergic drugs, with a comparison table for each group. Section exams are short clinical cases.",
    priceEgp: 300,
    updatedAt: "2026-11-12",
    sections: [
      {
        ar: "مدخل ومستقبلات",
        en: "Introduction and receptors",
        lectures: [
          ["تقسيم الجهاز اللاإرادي", "Divisions of the autonomic system", "video", 18, true],
          ["المستقبلات وتوزيعها", "Receptors and distribution", "video", 20],
        ],
      },
      {
        ar: "أدوية الكوليني",
        en: "Cholinergic drugs",
        lectures: [
          ["المحاكيات المباشرة", "Direct agonists", "video", 22],
          ["مثبطات الكولينستراز", "Cholinesterase inhibitors", "video", 21],
          ["المضادات", "Antagonists", "video", 19],
        ],
      },
      {
        ar: "أدوية الأدريني",
        en: "Adrenergic drugs",
        lectures: [
          ["المحاكيات", "Agonists", "video", 23],
          ["حاصرات بيتا", "Beta blockers", "video", 24],
          ["امتحان: الجهاز اللاإرادي", "Exam: autonomic drugs", "exam", 10],
        ],
      },
    ],
  },
  {
    slug: "microbiology-bacteria",
    subjectId: "sub_microbiology",
    instructorId: "ins_pharma",
    titleAr: "الميكروبيولوجي: البكتيريا",
    titleEn: "Microbiology: Bacteria",
    year: 3,
    levelAr: "نظري",
    levelEn: "Theory",
    summaryAr: "التصنيف والصبغات والزراعة، ثم المضادات الحيوية ومقاومتها.",
    summaryEn: "Classification, stains and culture, then antibiotics and resistance.",
    descriptionAr:
      "يشرح تصنيف البكتيريا حسب الشكل والجدار، ثم الصبغات والزراعة، وينتهي بالمضادات الحيوية وآلية المقاومة. جداول التصنيف مرفقة كملفات.",
    descriptionEn:
      "Covers bacterial classification by shape and wall, then stains and culture, and ends with antibiotics and how resistance develops. The classification tables are attached as files.",
    priceEgp: 330,
    updatedAt: "2026-11-25",
    sections: [
      {
        ar: "تصنيف البكتيريا",
        en: "Classification",
        lectures: [
          ["الشكل والجدار", "Shape and cell wall", "video", 21, true],
          ["البكتيريا موجبة وسالبة الجرام", "Gram positive and negative", "video", 23],
          ["ملف: جدول التصنيف", "File: classification table", "pdf", 9],
        ],
      },
      {
        ar: "الصبغات والزراعة",
        en: "Stains and culture",
        lectures: [
          ["صبغة جرام", "Gram stain", "video", 17],
          ["الزراعة والوسط الغذائي", "Culture and media", "video", 22],
        ],
      },
      {
        ar: "المضادات الحيوية",
        en: "Antibiotics",
        lectures: [
          ["مثبطات الجدار", "Cell wall inhibitors", "video", 24],
          ["مثبطات البروتين", "Protein synthesis inhibitors", "video", 23],
          ["المقاومة", "Resistance", "video", 20],
          ["امتحان: البكتيريا", "Exam: bacteria", "exam", 11],
        ],
      },
    ],
  },
  {
    slug: "internal-medicine-cardiology",
    subjectId: "sub_internal",
    instructorId: "ins_internal",
    titleAr: "الباطنة: القلب",
    titleEn: "Internal Medicine: Cardiology",
    year: 4,
    levelAr: "إكلينيكي",
    levelEn: "Clinical",
    summaryAr: "من التاريخ المرضي إلى فشل القلب واضطرابات النظم، بحالات مسجّلة.",
    summaryEn: "From history taking to heart failure and arrhythmias, with recorded cases.",
    descriptionAr:
      "يبدأ بالتاريخ المرضي وفحص القلب، ثم الذبحة والنوبة القلبية، ثم فشل القلب واضطرابات النظم. كل قسم ينتهي بحالة مسجّلة تُناقش خطوة بخطوة.",
    descriptionEn:
      "Starts with the history and cardiac examination, then angina and myocardial infarction, then heart failure and arrhythmias. Each section ends with a recorded case discussed step by step.",
    priceEgp: 400,
    updatedAt: "2026-12-06",
    sections: [
      {
        ar: "التاريخ المرضي والفحص",
        en: "History and examination",
        lectures: [
          ["شكوى المريض وأهم الأسئلة", "The complaint and the key questions", "video", 22, true],
          ["فحص القلب", "Cardiac examination", "video", 25],
          ["ملف: ورقة الفحص", "File: examination sheet", "pdf", 6],
        ],
      },
      {
        ar: "الذبحة والنوبة القلبية",
        en: "Angina and infarction",
        lectures: [
          ["الذبحة المستقرة وغير المستقرة", "Stable and unstable angina", "video", 24],
          ["النوبة القلبية: التشخيص", "Infarction: diagnosis", "video", 26],
          ["النوبة القلبية: العلاج", "Infarction: management", "video", 23],
        ],
      },
      {
        ar: "فشل القلب",
        en: "Heart failure",
        lectures: [
          ["الأنواع والأسباب", "Types and causes", "video", 21],
          ["العلاج ومتابعة المريض", "Treatment and follow-up", "video", 24],
          ["امتحان: فشل القلب", "Exam: heart failure", "exam", 12],
        ],
      },
      {
        ar: "اضطرابات النظم",
        en: "Arrhythmias",
        lectures: [
          ["الرجفان الأذيني", "Atrial fibrillation", "video", 22],
          ["تخطيط القلب: قراءة سريعة", "ECG: a quick read", "video", 27],
          ["حالة مسجّلة", "Recorded case", "video", 19],
        ],
      },
    ],
  },
];

const plans: Plan[] = [
  {
    id: "plan_subject",
    slug: "subject",
    nameAr: "خطة المادة",
    nameEn: "Single subject",
    priceEgp: 350,
    period: "term",
    descriptionAr: "مادة واحدة تختارها من مواد سنتك.",
    descriptionEn: "One subject of your choice from your year.",
    featuresAr: ["كل كورسات المادة المختارة", "الملازم وملفات PDF", "الامتحانات القصيرة", "متابعة التقدم في التطبيق"],
    featuresEn: ["Every course in that subject", "Notes and PDF files", "Short exams", "Progress tracking in the app"],
  },
  {
    id: "plan_year",
    slug: "year",
    nameAr: "خطة السنة",
    nameEn: "Full year",
    priceEgp: 1200,
    period: "term",
    descriptionAr: "كل مواد السنة الدراسية، والكورسات الجديدة تُضاف أثناء الاشتراك.",
    descriptionEn: "Every subject in your year, with new courses added while you are subscribed.",
    featuresAr: [
      "كل كورسات السنة الدراسية",
      "الملازم وملفات PDF",
      "الامتحانات القصيرة",
      "متابعة التقدم في التطبيق",
      "الكورسات الجديدة أثناء الاشتراك",
    ],
    featuresEn: [
      "Every course in the year",
      "Notes and PDF files",
      "Short exams",
      "Progress tracking in the app",
      "New courses added while subscribed",
    ],
  },
];

const students: Student[] = [
  { id: "stu_1", name: "ياسمين محمد", email: "yasmin.mohamed@example.com", phone: "01001234567", createdAt: "2026-09-14", planSlug: "year", status: "active" },
  { id: "stu_2", name: "عمر شريف", email: "omar.sherif@example.com", phone: "01112345678", createdAt: "2026-09-21", planSlug: "subject", status: "active" },
  { id: "stu_3", name: "ندى سامي", email: "nada.samy@example.com", phone: "01223456789", createdAt: "2026-12-09", planSlug: "subject", status: "pending" },
  { id: "stu_4", name: "كريم فتحي", email: "karim.fathy@example.com", phone: "01034567890", createdAt: "2026-10-02", planSlug: "year", status: "active" },
  { id: "stu_5", name: "هدير عادل", email: "hadir.adel@example.com", phone: "01545678901", createdAt: "2026-10-19", planSlug: "subject", status: "active" },
  { id: "stu_6", name: "مصطفى جابر", email: "mostafa.gaber@example.com", phone: "01056789012", createdAt: "2026-12-13", planSlug: null, status: "pending" },
];

const subscriptions: Subscription[] = [
  { id: "subr_1", studentEmail: "yasmin.mohamed@example.com", planSlug: "year", startedAt: "2026-09-14", expiresAt: "2027-02-14", status: "active" },
  { id: "subr_2", studentEmail: "omar.sherif@example.com", planSlug: "subject", startedAt: "2026-09-21", expiresAt: "2027-02-21", status: "active" },
  { id: "subr_3", studentEmail: "nada.samy@example.com", planSlug: "subject", startedAt: "2026-12-09", expiresAt: "2027-03-09", status: "pending" },
  { id: "subr_4", studentEmail: "karim.fathy@example.com", planSlug: "year", startedAt: "2026-10-02", expiresAt: "2027-03-02", status: "active" },
  { id: "subr_5", studentEmail: "hadir.adel@example.com", planSlug: "subject", startedAt: "2026-10-19", expiresAt: "2027-03-19", status: "active" },
];

const messages: ContactMessage[] = [
  {
    id: "msg_1",
    name: "مريم حسن",
    phone: "01098765432",
    email: "mariam.hassan@example.com",
    topic: "plan",
    body: "عايزة أعرف إزاي أفعّل خطة السنة، وهل الملازم بتتبعت على الإيميل ولا من التطبيق؟",
    createdAt: "2026-12-14",
    status: "new",
  },
  {
    id: "msg_2",
    name: "أحمد فؤاد",
    phone: "01187654321",
    email: "",
    topic: "course",
    body: "كورس الطرف العلوي بيغطي منهج كليتنا كله ولا محتاج معاه حاجة تانية؟",
    createdAt: "2026-12-13",
    status: "new",
  },
  {
    id: "msg_3",
    name: "سلمى إبراهيم",
    phone: "01276543210",
    email: "salma.ibrahim@example.com",
    topic: "other",
    body: "نسيت كلمة السر ومش عارفة أدخل من التطبيق، ممكن تساعدوني؟",
    createdAt: "2026-12-11",
    status: "answered",
  },
];

export const DEMO_PASSWORD = "minhaj-demo-2026";

export function buildSeed(passwordHash: string): Store {
  const courses: Course[] = [];
  const sections: Section[] = [];
  const lectures: Lecture[] = [];

  for (const raw of rawCourses) {
    const courseId = `crs_${raw.slug.replace(/-/g, "_")}`;
    courses.push({
      id: courseId,
      slug: raw.slug,
      subjectId: raw.subjectId,
      instructorId: raw.instructorId,
      titleAr: raw.titleAr,
      titleEn: raw.titleEn,
      year: raw.year,
      levelAr: raw.levelAr,
      levelEn: raw.levelEn,
      summaryAr: raw.summaryAr,
      summaryEn: raw.summaryEn,
      descriptionAr: raw.descriptionAr,
      descriptionEn: raw.descriptionEn,
      priceEgp: raw.priceEgp,
      isFree: Boolean(raw.isFree),
      updatedAt: raw.updatedAt,
    });
    raw.sections.forEach((section, sectionIndex) => {
      const sectionId = `${courseId}_s${sectionIndex + 1}`;
      sections.push({
        id: sectionId,
        courseId,
        titleAr: section.ar,
        titleEn: section.en,
        position: sectionIndex + 1,
      });
      section.lectures.forEach((lecture, lectureIndex) => {
        const [titleAr, titleEn, kind, durationMinutes, isPreview] = lecture;
        lectures.push({
          id: `${sectionId}_l${lectureIndex + 1}`,
          sectionId,
          titleAr,
          titleEn,
          kind,
          durationMinutes,
          isPreview: Boolean(isPreview),
          position: lectureIndex + 1,
        });
      });
    });
  }

  const users: LocalUser[] = [
    { id: "usr_owner", name: "د. صاحب المنصة", email: "owner@minhaj.example", role: "owner", passwordHash },
    { id: "usr_assistant", name: "منسّق المحتوى", email: "assistant@minhaj.example", role: "assistant", passwordHash },
    { id: "usr_support", name: "الدعم", email: "support@minhaj.example", role: "support", passwordHash },
    { id: "usr_student", name: "طالب تجريبي", email: "student@minhaj.example", role: "student", passwordHash },
  ];

  return {
    subjects,
    instructors,
    courses,
    sections,
    lectures,
    plans,
    students,
    subscriptions,
    messages,
    textOverrides: {},
    users,
  };
}
