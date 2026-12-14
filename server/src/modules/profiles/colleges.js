// KSU colleges and their majors, for the profile pickers. The College Feed
// groups students by college, so both come from fixed lists instead of
// free text ("CCIS", "CS" and "Computer Science" would be 3 feeds).
//
// Colleges: from ksu.edu.sa/en/colleges (read 2026-12-14).
// Majors: from each college's own website (read 2026-12-14). Colleges marked
// `majorsUnconfirmed: true` don't publish a bachelor list online, so their
// majors are taken from their department names and need checking.
// Arabic names marked (*) in comments are our translation, not the site's.
//
// The ids are what's stored in the database: never change an id once used.

export const COLLEGES = [
  // ── Science colleges ────────────────────────────────────────────────
  {
    id: 'ccis', en: 'Computer and Information Sciences', ar: 'علوم الحاسب والمعلومات',
    majors: [ // ccis.ksu.edu.sa/ccis-bachelor (Arabic names official; English ours)
      { id: 'computer-science', en: 'Computer Science', ar: 'علوم الحاسب' },
      { id: 'computer-engineering', en: 'Computer Engineering', ar: 'هندسة الحاسب' },
      { id: 'information-technology', en: 'Information Technology', ar: 'تقنية المعلومات' },
      { id: 'software-engineering', en: 'Software Engineering', ar: 'هندسة البرمجيات' },
      { id: 'information-systems', en: 'Information Systems', ar: 'نظم المعلومات' },
    ],
  },
  {
    id: 'engineering', en: 'Engineering', ar: 'الهندسة', // ar (*)
    majors: [ // engineering.ksu.edu.sa/en/node/3899; ar (*)
      { id: 'civil-engineering', en: 'Civil Engineering', ar: 'الهندسة المدنية' },
      { id: 'surveying-engineering', en: 'Surveying Engineering', ar: 'هندسة المساحة' },
      { id: 'electrical-engineering', en: 'Electrical Engineering', ar: 'الهندسة الكهربائية' },
      { id: 'mechanical-engineering', en: 'Mechanical Engineering', ar: 'الهندسة الميكانيكية' },
      { id: 'chemical-engineering', en: 'Chemical Engineering', ar: 'الهندسة الكيميائية' },
      { id: 'industrial-engineering', en: 'Industrial Engineering', ar: 'الهندسة الصناعية' },
      { id: 'petroleum-engineering', en: 'Petroleum and Natural Gas Engineering', ar: 'هندسة البترول والغاز الطبيعي' },
    ],
  },
  {
    id: 'science', en: 'Sciences', ar: 'العلوم', // ar (*)
    majors: [ // sciences.ksu.edu.sa/en/node/14330 (English and Arabic official)
      { id: 'statistics', en: 'Statistics', ar: 'الإحصاء' },
      { id: 'operations-research', en: 'Operations Research', ar: 'بحوث العمليات' },
      { id: 'geology', en: 'Geology', ar: 'الجيولوجيا' },
      { id: 'geophysics', en: 'Geophysics', ar: 'الجيوفيزياء' },
      { id: 'mathematics', en: 'Mathematics', ar: 'الرياضيات' },
      { id: 'actuarial-mathematics', en: 'Actuarial and Financial Mathematics', ar: 'الرياضيات الاكتوارية والمالية' },
      { id: 'physics', en: 'Physics', ar: 'الفيزياء' },
      { id: 'chemistry', en: 'Chemistry', ar: 'الكيمياء' },
      { id: 'biochemistry', en: 'Biochemistry', ar: 'الكيمياء الحيوية' },
      { id: 'zoology', en: 'Zoology', ar: 'علم الحيوان' },
      { id: 'botany', en: 'Botany', ar: 'علم النبات' },
      { id: 'microbiology', en: 'Microbiology', ar: 'الأحياء الدقيقة' },
    ],
  },
  {
    id: 'business', en: 'Business Administration', ar: 'إدارة الأعمال', // ar (*)
    majors: [ // cba.ksu.edu.sa/en/node/33733; ar (*)
      { id: 'management', en: 'Management', ar: 'الإدارة' },
      { id: 'human-resources', en: 'Human Resource Management', ar: 'إدارة الموارد البشرية' },
      { id: 'marketing', en: 'Marketing', ar: 'التسويق' },
      { id: 'economics', en: 'Economics', ar: 'الاقتصاد' },
      { id: 'financial-management', en: 'Financial Management', ar: 'الإدارة المالية' },
      { id: 'accounting', en: 'Accounting', ar: 'المحاسبة' },
      { id: 'mis', en: 'Management Information Systems', ar: 'نظم المعلومات الإدارية' },
    ],
  },
  {
    id: 'architecture', en: 'Architecture and Planning', ar: 'العمارة والتخطيط',
    majors: [ // cap.ksu.edu.sa/en/cap-departments; ar (*)
      { id: 'architecture', en: 'Architecture and Building Sciences', ar: 'العمارة وعلوم البناء' },
      { id: 'urban-planning', en: 'Urban Planning', ar: 'التخطيط العمراني' },
    ],
  },
  {
    id: 'food-agriculture', en: 'Food and Agricultural Sciences', ar: 'علوم الأغذية والزراعة', // ar (*)
    majors: [ // cfas.ksu.edu.sa/en/node/4323; ar (*)
      { id: 'agricultural-economics', en: 'Applied Economics', ar: 'الاقتصاد التطبيقي' },
      { id: 'animal-production', en: 'Animal Production', ar: 'الإنتاج الحيواني' },
      { id: 'plant-production', en: 'Plant Production Sciences', ar: 'علوم الإنتاج النباتي' },
      { id: 'plant-protection', en: 'Plant Protection', ar: 'وقاية النبات' },
      { id: 'food-nutrition', en: 'Food Sciences and Human Nutrition', ar: 'علوم الأغذية والتغذية' },
      { id: 'agricultural-engineering', en: 'Agricultural Engineering', ar: 'الهندسة الزراعية' },
    ],
  },

  // ── Health colleges ─────────────────────────────────────────────────
  {
    id: 'medicine', en: 'Medicine', ar: 'الطب', // ar (*)
    majors: [{ id: 'medicine-surgery', en: 'Medicine and Surgery (MBBS)', ar: 'الطب والجراحة' }],
  },
  {
    id: 'dentistry', en: 'Dentistry', ar: 'طب الأسنان', // ar (*)
    majors: [{ id: 'dental-surgery', en: 'Dental Surgery (BDS)', ar: 'طب وجراحة الفم والأسنان' }],
  },
  {
    id: 'pharmacy', en: 'Pharmacy', ar: 'الصيدلة', // ar (*)
    majors: [{ id: 'pharmd', en: 'Doctor of Pharmacy (PharmD)', ar: 'دكتور صيدلة' }],
  },
  {
    id: 'applied-medical-sciences', en: 'Applied Medical Sciences', ar: 'العلوم الطبية التطبيقية',
    majorsUnconfirmed: true, // site says 12+ programs but lists only departments
    majors: [
      { id: 'radiological-sciences', en: 'Radiological Sciences', ar: 'العلوم الإشعاعية' },
      { id: 'optometry', en: 'Optometry', ar: 'البصريات' },
      { id: 'rehabilitation', en: 'Health Rehabilitation Sciences', ar: 'علوم التأهيل الصحي' },
      { id: 'biomedical-technology', en: 'Biomedical Technology', ar: 'التكنولوجيا الطبية الحيوية' },
      { id: 'community-health', en: 'Community Health Sciences', ar: 'علوم صحة المجتمع' },
      { id: 'clinical-laboratory', en: 'Clinical Laboratory Sciences', ar: 'علوم المختبرات الإكلينيكية' },
      { id: 'dental-health', en: 'Dental Health', ar: 'صحة الأسنان' },
    ],
  },
  {
    id: 'nursing', en: 'Nursing', ar: 'التمريض', // ar (*)
    majors: [ // nursing.ksu.edu.sa "Bachelor's Programs"; ar (*)
      { id: 'nursing', en: 'Nursing', ar: 'التمريض' },
      { id: 'midwifery', en: 'Midwifery', ar: 'القبالة' },
    ],
  },
  {
    id: 'emergency-medical-services', en: 'Emergency Medical Services', ar: 'الخدمات الطبية الطارئة', // ar (*)
    majors: [{ id: 'emergency-medical-services', en: 'Emergency Medical Services', ar: 'الخدمات الطبية الطارئة' }],
  },

  // ── Humanities colleges ─────────────────────────────────────────────
  {
    id: 'law', en: 'Law and Political Sciences', ar: 'الحقوق والعلوم السياسية',
    majors: [ // clps.ksu.edu.sa/ar/node/2947 (Arabic official)
      { id: 'law', en: 'Law', ar: 'الحقوق' },
      { id: 'political-science', en: 'Political Science', ar: 'العلوم السياسية' },
    ],
  },
  {
    id: 'languages', en: 'Language Sciences', ar: 'اللغات وعلومها',
    majorsUnconfirmed: true, // no bachelor list online; from departments and news
    majors: [
      { id: 'english', en: 'English Language', ar: 'اللغة الإنجليزية' },
      { id: 'french', en: 'French Language', ar: 'اللغة الفرنسية' },
      { id: 'spanish', en: 'Spanish Language', ar: 'اللغة الإسبانية' },
      { id: 'chinese', en: 'Chinese Language', ar: 'اللغة الصينية' },
      { id: 'linguistics', en: 'Linguistics', ar: 'اللسانيات' },
    ],
  },
  {
    id: 'humanities', en: 'Humanities and Social Sciences', ar: 'العلوم الإنسانية والاجتماعية', // ar (*)
    majorsUnconfirmed: true, // departments only
    majors: [
      { id: 'history', en: 'History', ar: 'التاريخ' },
      { id: 'geography', en: 'Geography', ar: 'الجغرافيا' },
      { id: 'arabic-literature', en: 'Arabic Language and Literature', ar: 'اللغة العربية وآدابها' },
      { id: 'english-literature', en: 'English Language and Literature', ar: 'اللغة الإنجليزية وآدابها' },
      { id: 'social-studies', en: 'Social Studies', ar: 'الدراسات الاجتماعية' },
      { id: 'information-science', en: 'Information Science', ar: 'علم المعلومات' },
      { id: 'mass-communication', en: 'Mass Communication', ar: 'الإعلام' },
    ],
  },
  {
    id: 'arts', en: 'Arts', ar: 'الآداب', // ar (*)
    majorsUnconfirmed: true, // departments only (Arabic names official)
    majors: [
      { id: 'design', en: 'Design', ar: 'التصميم' },
      { id: 'performing-arts', en: 'Performing Arts', ar: 'الفنون الأدائية' },
      { id: 'visual-arts', en: 'Visual Arts', ar: 'الفنون البصرية' },
    ],
  },
  {
    id: 'education', en: 'Education', ar: 'التربية',
    majorsUnconfirmed: true, // departments only
    majors: [
      { id: 'islamic-studies', en: 'Islamic Studies', ar: 'الدراسات الإسلامية' },
      { id: 'quranic-studies', en: 'Quranic Studies', ar: 'الدراسات القرآنية' },
      { id: 'psychology', en: 'Psychology', ar: 'علم النفس' },
      { id: 'special-education', en: 'Special Education', ar: 'التربية الخاصة' },
      { id: 'early-childhood', en: 'Early Childhood', ar: 'الطفولة المبكرة' },
    ],
  },
  {
    id: 'tourism', en: 'Tourism and Archaeology', ar: 'السياحة والآثار',
    majorsUnconfirmed: true, // departments only
    majors: [
      { id: 'archaeology', en: 'Archaeology', ar: 'الآثار' },
      { id: 'heritage-tourist-guidance', en: 'Heritage Resources Management and Tourist Guidance', ar: 'إدارة موارد التراث والإرشاد السياحي' },
      { id: 'tourism-hotel-management', en: 'Tourism and Hotel Management', ar: 'الإدارة السياحية والفندقية' },
    ],
  },
  {
    id: 'sport-sciences', en: 'Sport Sciences and Physical Activity', ar: 'علوم الرياضة والنشاط البدني', // ar (*)
    majors: [ // csspa.ksu.edu.sa/en/node/545: one bachelor with four tracks; ar (*)
      { id: 'physical-education', en: 'Physical Education', ar: 'التربية البدنية' },
      { id: 'sport-management', en: 'Sport and Recreation Management', ar: 'الإدارة الرياضية والترويح' },
      { id: 'physical-fitness', en: 'Physical Fitness', ar: 'اللياقة البدنية' },
      { id: 'sport-training', en: 'Sport Training', ar: 'التدريب الرياضي' },
    ],
  },

  // ── Applied studies and Al-Muzahimiyah branch ───────────────────────
  {
    id: 'applied-studies', en: 'Applied Studies', ar: 'الدراسات التطبيقية',
    majors: [ // cas.ksu.edu.sa/en/node/865 (bachelor programs only); ar (*)
      { id: 'applied-computing-networking', en: 'Applied Computing (Networking)', ar: 'الحوسبة التطبيقية (الشبكات)' },
      { id: 'applied-computing-cybersecurity', en: 'Applied Computing (Cybersecurity)', ar: 'الحوسبة التطبيقية (الأمن السيبراني)' },
    ],
  },
  {
    id: 'applied-engineering', en: 'Applied Engineering (Al-Muzahimiyah)', ar: 'الهندسة التطبيقية (المزاحمية)', // ar (*)
    majorsUnconfirmed: true, // degree level not stated
    majors: [
      { id: 'applied-electrical-engineering', en: 'Applied Electrical Engineering', ar: 'الهندسة الكهربائية التطبيقية' },
      { id: 'applied-mechanical-engineering', en: 'Applied Mechanical Engineering', ar: 'الهندسة الميكانيكية التطبيقية' },
    ],
  },
  {
    id: 'applied-business', en: 'Applied Business Administration (Al-Muzahimiyah)', ar: 'إدارة الأعمال التطبيقية (المزاحمية)',
    majorsUnconfirmed: true, // degree level not stated
    majors: [
      { id: 'applied-marketing', en: 'Applied Marketing', ar: 'التسويق التطبيقي' },
      { id: 'applied-finance', en: 'Applied Finance', ar: 'المالية التطبيقية' },
    ],
  },
  {
    id: 'applied-computer-science', en: 'Applied Computer Science (Al-Muzahimiyah)', ar: 'علوم الحاسب التطبيقية (المزاحمية)', // ar (*)
    majorsUnconfirmed: true, // degree level not stated
    majors: [
      { id: 'applied-computer-science', en: 'Applied Computer Science', ar: 'علوم الحاسب التطبيقية' },
      { id: 'applied-information-systems', en: 'Applied Information Systems', ar: 'نظم المعلومات التطبيقية' },
    ],
  },
]

const BY_ID = new Map(COLLEGES.map((c) => [c.id, c]))

export function isCollege(id) {
  return BY_ID.has(id)
}

export function isMajorOf(collegeId, majorId) {
  return BY_ID.get(collegeId)?.majors.some((m) => m.id === majorId) ?? false
}
