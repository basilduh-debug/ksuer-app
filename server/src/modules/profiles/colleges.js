// KSU colleges a student can pick on their profile. The College Feed groups
// students by this value, so it comes from a fixed list instead of free
// text ("CCIS", "computer science" and "CS" would otherwise be 3 feeds).
//
// DRAFT: written from memory, needs checking against KSU's current list.
// The id is what's stored in the database; never change an id once used.
export const COLLEGES = [
  { id: 'ccis', en: 'Computer and Information Sciences', ar: 'علوم الحاسب والمعلومات' },
  { id: 'engineering', en: 'Engineering', ar: 'الهندسة' },
  { id: 'science', en: 'Science', ar: 'العلوم' },
  { id: 'medicine', en: 'Medicine', ar: 'الطب' },
  { id: 'dentistry', en: 'Dentistry', ar: 'طب الأسنان' },
  { id: 'pharmacy', en: 'Pharmacy', ar: 'الصيدلة' },
  { id: 'applied-medical-sciences', en: 'Applied Medical Sciences', ar: 'العلوم الطبية التطبيقية' },
  { id: 'nursing', en: 'Nursing', ar: 'التمريض' },
  { id: 'emergency-medical-services', en: 'Emergency Medical Services', ar: 'الخدمات الطبية الطارئة' },
  { id: 'business', en: 'Business Administration', ar: 'إدارة الأعمال' },
  { id: 'law', en: 'Law and Political Science', ar: 'الحقوق والعلوم السياسية' },
  { id: 'arts', en: 'Arts', ar: 'الآداب' },
  { id: 'education', en: 'Education', ar: 'التربية' },
  { id: 'languages', en: 'Languages and Translation', ar: 'اللغات والترجمة' },
  { id: 'tourism', en: 'Tourism and Archaeology', ar: 'السياحة والآثار' },
  { id: 'architecture', en: 'Architecture and Planning', ar: 'العمارة والتخطيط' },
  { id: 'food-agriculture', en: 'Food and Agriculture Sciences', ar: 'علوم الأغذية والزراعة' },
  { id: 'sport-sciences', en: 'Sport Sciences and Physical Activity', ar: 'علوم الرياضة والنشاط البدني' },
  { id: 'applied-studies', en: 'Applied Studies and Community Service', ar: 'الدراسات التطبيقية وخدمة المجتمع' },
]

const IDS = new Set(COLLEGES.map((c) => c.id))

export function isCollege(id) {
  return IDS.has(id)
}
