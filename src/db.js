'use strict';

const crypto = require('node:crypto');
const util = require('node:util');
const mysql = require('mysql2');
const { DB_CONFIG, ADMIN_USER, ADMIN_PASS } = require('./config');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// -----------------------------------------------------------------------------
// Official Management Committee (3 Members) — exact records provided
// -----------------------------------------------------------------------------
const SEED_MANAGEMENT = [
  { sort_order: 1, name: 'Late Adv. Dilip N. Kale', designation: 'Former President', is_former: 1 },
  { sort_order: 2, name: 'Adv. Shobha D. Kale', designation: 'President', is_former: 0 },
  { sort_order: 3, name: 'Mr. Sandip D. Kale', designation: 'Secretary', is_former: 0 },
];

// -----------------------------------------------------------------------------
// Official School Staff (61 Members Total: 27 High School + 24 JC + 10 NT)
// Exact names, prefixes, designations, and subjects/roles — zero inventions
// -----------------------------------------------------------------------------
const SEED_STAFF = [
  // HIGH SCHOOL TEACHING STAFF (27 MEMBERS)
  { sort_order: 1, department: 'high_school', name: 'Shri. Pravin D. Hore', designation: 'Principal', subject_role: 'English' },
  { sort_order: 2, department: 'high_school', name: 'Shri. R. M. Dongardeo', designation: 'Asst H.M.', subject_role: 'Marathi' },
  { sort_order: 3, department: 'high_school', name: 'Shri C. D. Girhale', designation: 'Supervisor', subject_role: 'Phy. Education' },
  { sort_order: 4, department: 'high_school', name: 'Shri. Y. P. Kamble', designation: 'Asst. Teacher', subject_role: 'English' },
  { sort_order: 5, department: 'high_school', name: 'Sau. M. S. Ghode', designation: 'Asst. Teacher', subject_role: 'English' },
  { sort_order: 6, department: 'high_school', name: 'Shri. V. D. Chafle', designation: 'Asst. Teacher', subject_role: 'Marathi' },
  { sort_order: 7, department: 'high_school', name: 'Sau. B. S. Yawale', designation: 'Asst. Teacher', subject_role: 'Hindi, Sanskrit' },
  { sort_order: 8, department: 'high_school', name: 'Shri S. S. Kayande', designation: 'Asst. Teacher', subject_role: 'Soc. Science' },
  { sort_order: 9, department: 'high_school', name: 'Ku. G. P. Wagh', designation: 'Asst. Teacher', subject_role: 'English' },
  { sort_order: 10, department: 'high_school', name: 'Shri. N. S. Deshmukh', designation: 'Asst. Teacher', subject_role: 'Marathi' },
  { sort_order: 11, department: 'high_school', name: 'Sau. K. A. Kharade', designation: 'Asst. Teacher', subject_role: 'Marathi' },
  { sort_order: 12, department: 'high_school', name: 'Shri P. S. Jambhale', designation: 'Asst. Teacher', subject_role: 'English' },
  { sort_order: 13, department: 'high_school', name: 'Shri N. R. Bedarkar', designation: 'Asst. Teacher', subject_role: 'Science' },
  { sort_order: 14, department: 'high_school', name: 'Ku. V. V. Gulsundare', designation: 'Asst. Teacher', subject_role: 'English' },
  { sort_order: 15, department: 'high_school', name: 'Shri V. J. Shende', designation: 'Asst. Teacher', subject_role: 'Mathematics' },
  { sort_order: 16, department: 'high_school', name: 'Shri A. V. Patond', designation: 'Asst. Teacher', subject_role: 'Mathematics' },
  { sort_order: 17, department: 'high_school', name: 'Shri K. P. Dolas', designation: 'Asst. Teacher', subject_role: 'Soc. Science' },
  { sort_order: 18, department: 'high_school', name: 'Shri M. B. Digrase', designation: 'Asst. Teacher', subject_role: 'Marathi' },
  { sort_order: 19, department: 'high_school', name: 'Shri H. C. Agarkar', designation: 'Asst. Teacher', subject_role: 'Soc. Science' },
  { sort_order: 20, department: 'high_school', name: 'Shri P. M. Jalit', designation: 'Music Teacher', subject_role: 'Music' },
  { sort_order: 21, department: 'high_school', name: 'Ku. S. B. Suradkar', designation: 'Asst. Teacher', subject_role: 'Science' },
  { sort_order: 22, department: 'high_school', name: 'Ku. S. B. Thakre', designation: 'Asst. Teacher', subject_role: 'All Subject' },
  { sort_order: 23, department: 'high_school', name: 'Ku. N. N. Kadwe', designation: 'Asst. Teacher', subject_role: 'All Subject' },
  { sort_order: 24, department: 'high_school', name: 'Shri P. M. Irpache', designation: 'Asst. Teacher', subject_role: 'All Subject' },
  { sort_order: 25, department: 'high_school', name: 'Shri S. B. Suryawanshi', designation: 'Asst. Teacher', subject_role: 'All Subject' },
  { sort_order: 26, department: 'high_school', name: 'Shri M. M. Wagh', designation: 'Sport Teacher', subject_role: 'All Subject' },
  { sort_order: 27, department: 'high_school', name: 'Shri B. S. Chavhan', designation: 'Asst. Teacher', subject_role: 'All Subject' },

  // JUNIOR COLLEGE TEACHING STAFF (24 MEMBERS)
  { sort_order: 1, department: 'junior_college', name: 'Shri. J. N. Hiwarkar', designation: 'JCT', subject_role: 'English' },
  { sort_order: 2, department: 'junior_college', name: 'Sau. M. M. There', designation: 'JCT', subject_role: 'Economics' },
  { sort_order: 3, department: 'junior_college', name: 'Shri. M. B. Appanwar', designation: 'JCT', subject_role: 'History' },
  { sort_order: 4, department: 'junior_college', name: 'Shri. V. N. Rathod', designation: 'JCT', subject_role: 'Political Sci' },
  { sort_order: 5, department: 'junior_college', name: 'Shri. S. P. Aghao', designation: 'JCT', subject_role: 'Economics' },
  { sort_order: 6, department: 'junior_college', name: 'Sau. N. G. Paliwal', designation: 'JCT', subject_role: 'Marathi' },
  { sort_order: 7, department: 'junior_college', name: 'Shri. V. P. Khangar', designation: 'JCT', subject_role: 'Political Sci.' },
  { sort_order: 8, department: 'junior_college', name: 'Sau. L. R. Dhote', designation: 'JCT', subject_role: 'Sociology' },
  { sort_order: 9, department: 'junior_college', name: 'Shri. S. M. Chauthale', designation: 'JCT', subject_role: 'Mathematics' },
  { sort_order: 10, department: 'junior_college', name: 'Shri. N. B. Jawanjal', designation: 'JCT', subject_role: 'Chemistry' },
  { sort_order: 11, department: 'junior_college', name: 'Shri. S. M. Dighade', designation: 'JCT', subject_role: 'Marathi' },
  { sort_order: 12, department: 'junior_college', name: 'Ku. S. W. Gedam', designation: 'JCT', subject_role: 'Biology' },
  { sort_order: 13, department: 'junior_college', name: 'Shri. V. N. Shende', designation: 'JCT', subject_role: 'English' },
  { sort_order: 14, department: 'junior_college', name: 'Shri. D. G. Uikey', designation: 'JCT', subject_role: 'Marathi' },
  { sort_order: 15, department: 'junior_college', name: 'Sau. J. U. Meshram', designation: 'JCT', subject_role: 'Biology' },
  { sort_order: 16, department: 'junior_college', name: 'Shri. R. V. Nistane', designation: 'JCT', subject_role: 'Mathematics' },
  { sort_order: 17, department: 'junior_college', name: 'Shri. S. N. Pakhale', designation: 'JCT', subject_role: 'English' },
  { sort_order: 18, department: 'junior_college', name: 'Shri. A. B. Ghagre', designation: 'JCT', subject_role: 'Physics' },
  { sort_order: 19, department: 'junior_college', name: 'Sau. P. R. Diwane', designation: 'JCT', subject_role: 'Physics' },
  { sort_order: 20, department: 'junior_college', name: 'Shri. G. I. Chaudhari', designation: 'JCT', subject_role: 'Chemistry' },
  { sort_order: 21, department: 'junior_college', name: 'Shri. R. K. Dhande', designation: 'JCT', subject_role: 'I.T.' },
  { sort_order: 22, department: 'junior_college', name: 'Shri. M. J. Sheikh', designation: 'JCT', subject_role: 'Account & Mgnt.' },
  { sort_order: 23, department: 'junior_college', name: 'Shri. V. R. Kshirsagar', designation: 'JCT', subject_role: 'Marathi.' },
  { sort_order: 24, department: 'junior_college', name: 'Shri. S. M. Jachak', designation: 'JCT', subject_role: 'I.T.' },

  // NON-TEACHING STAFF (10 MEMBERS)
  { sort_order: 1, department: 'non_teaching', name: 'Shri D. L. Pawar', designation: 'Sr. Clerk', subject_role: 'Administration' },
  { sort_order: 2, department: 'non_teaching', name: 'Shri A. B. Kharade', designation: 'Clerk', subject_role: 'Administration' },
  { sort_order: 3, department: 'non_teaching', name: 'Smt K. R. Kadu', designation: 'Clerk', subject_role: 'Accounts & Fees' },
  { sort_order: 4, department: 'non_teaching', name: 'Shri. G. R. Sarode', designation: 'Clerk', subject_role: 'Scholarship' },
  { sort_order: 5, department: 'non_teaching', name: 'Shri P. S. Hutkey', designation: 'Librarian', subject_role: 'Library Management' },
  { sort_order: 6, department: 'non_teaching', name: 'Sau R. K. Meshram', designation: 'Peon', subject_role: 'General Services' },
  { sort_order: 7, department: 'non_teaching', name: 'Shri S. M. Mankar', designation: 'Peon', subject_role: 'General Services' },
  { sort_order: 8, department: 'non_teaching', name: 'Shri S. B. Shete', designation: 'Peon', subject_role: 'General Services' },
  { sort_order: 9, department: 'non_teaching', name: 'Shri S. D. Bhusari', designation: 'Lab Assistant', subject_role: 'Science Lab' },
  { sort_order: 10, department: 'non_teaching', name: 'Shri A. S. Kaminkar', designation: 'Lab Assistant', subject_role: 'Science Lab' },
];

const SEED_BLOGS = [
  {
    slug: 'top-reasons-to-choose-model-highschool-karanja-ghadge',
    title: 'Why Model Highschool And Junior College Is Karanja Ghadge’s Trusted Choice Since 1960',
    meta_title: 'Best School in Karanja Ghadge Since 1960 | Model Highschool',
    meta_description: 'Established in 1960 and managed by Bharat Education Society, Arvi, Model Highschool And Junior College offers School up to 10th, Arts, Commerce, Science & HSC Vocational.',
    meta_keywords: 'best school in Karanja Ghadge, Model Highschool And Junior College, Bharat Education Society Arvi, UDISE 27080501213, school since 1960 Wardha',
    category: 'Local Education',
    author: 'Academic Council, Model Highschool',
    cover_image: 'assets/images/campus-hero.svg',
    cover_alt: 'Model Highschool And Junior College campus on Court Road, Karanja Ghadge, Wardha district',
    reading_time: 6,
    featured: 1,
    published_at: '2026-11-18',
    excerpt: 'Serving families since 1960 under Bharat Education Society, Arvi, explore why Model Highschool And Junior College remains a cornerstone of education in Karanja Ghadge.',
    content: `
<p>Established in <strong>1960</strong> and managed by <strong>Bharat Education Society, Arvi</strong>, <strong>Model Highschool And Junior College, Karanja Ghadge</strong> (UDISE No.: <strong>27080501213</strong>) has guided generations of students along Court Road in Wardha district, Maharashtra.</p>

<h2>1. Complete Educational Journey Under One Roof</h2>
<p>Students benefit from a continuous academic ecosystem spanning School education up to 10th Standard, Junior College streams, and practical vocational pathways:</p>
<ul>
  <li><strong>School Section (Up to 10th Standard):</strong> Strong foundations in Marathi, English, Hindi, Sanskrit, Mathematics, Science, Social Science, Music, and Physical Education.</li>
  <li><strong>Junior College (Arts, Commerce &amp; Science):</strong> Taught by 24 dedicated Junior College Teachers (JCTs) across Languages, Social Sciences, Accountancy, Mathematics, Physics, Chemistry, Biology, and Information Technology.</li>
  <li><strong>HSC Vocational Courses:</strong> Career-oriented training in <strong>Electrical Technology, Construction Technology, and Automobile Technology</strong>.</li>
</ul>

<h2>2. Experienced Faculty &amp; Dedicated Support Staff</h2>
<p>Behind every confident student stands a committed team—27 High School Teaching Staff led by Principal <strong>Shri. Pravin D. Hore</strong>, 24 Junior College Teachers, and 10 Non-Teaching Staff supporting Administration, Accounts &amp; Fees, Scholarship, Library Management, and Science Laboratories.</p>

<h2>3. Accessible Local Campus in Karanja Ghadge</h2>
<p>Located at <strong>Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203</strong>, our institution offers families quality, disciplined education right in their own community.</p>

<blockquote>“Learn • Grow • Excel — Over six decades of dedicated service to students across Karanja Ghadge and Wardha district.”</blockquote>

<h2>Plan Your Visit</h2>
<p>Explore our complete <a href="/staff">Faculty &amp; Staff Directory</a>, browse <a href="/academics">Academic Streams &amp; HSC Vocational Courses</a>, or submit an <a href="/admissions">online admission enquiry</a>.</p>
`.trim(),
  },
  {
    slug: 'science-vs-commerce-vs-arts-after-10th-maharashtra-guide',
    title: 'Science vs Commerce vs Arts After 10th SSC: Complete Stream Selection Guide for Maharashtra Students',
    meta_title: 'Science vs Commerce vs Arts After 10th SSC Guide | Wardha',
    meta_description: 'Confused about choosing Science, Commerce, Arts, or HSC Vocational after Class 10 SSC? Read our guide for students and parents in Karanja Ghadge.',
    meta_keywords: 'Science vs Commerce vs Arts after 10th, Maharashtra SSC stream selection, junior college streams Karanja Ghadge, career after 10th HSC, best stream after SSC',
    category: 'Career Guidance',
    author: 'Career Guidance Cell',
    cover_image: 'assets/images/classroom-digital.svg',
    cover_alt: 'Interactive classroom session helping Class 10 SSC students select their Junior College stream',
    reading_time: 7,
    featured: 1,
    published_at: '2026-11-24',
    excerpt: 'Choosing your stream after Class 10 Maharashtra SSC shouldn’t rely on peer pressure. Compare Science, Commerce, Arts, and HSC Vocational pathways.',
    content: `
<p>Every summer after the Maharashtra State Board SSC results, thousands of students and parents across <strong>Karanja Ghadge and Wardha district</strong> ask: <em>Which stream is right after Class 10—Science, Commerce, Arts, or HSC Vocational?</em></p>

<h2>Option 1: Science Stream</h2>
<ul>
  <li><strong>Core Subjects:</strong> Physics, Chemistry, Mathematics, Biology, English, Languages, and Information Technology.</li>
  <li><strong>Top Career Pathways:</strong> Engineering, Medicine, Pharmacy, Agriculture, Biotechnology, Architecture, Data Science, and Defence Services.</li>
</ul>

<h2>Option 2: Commerce Stream</h2>
<ul>
  <li><strong>Core Subjects:</strong> Accountancy &amp; Management, Economics, Languages, and IT options.</li>
  <li><strong>Top Career Pathways:</strong> Chartered Accountancy (CA), Company Secretary (CS), Banking, Finance, BBA/MBA, Law, and Entrepreneurship.</li>
</ul>

<h2>Option 3: Arts &amp; Humanities Stream</h2>
<ul>
  <li><strong>Core Subjects:</strong> History, Political Science, Sociology, Economics, Marathi, and English.</li>
  <li><strong>Top Career Pathways:</strong> Civil Services (UPSC / MPSC), Law, Journalism, Teaching, Public Policy, and Social Work.</li>
</ul>

<h2>Option 4: HSC Vocational Courses</h2>
<p>For hands-on learners aiming directly at technical skills, entrepreneurship, or engineering diplomas, our campus offers <strong>Electrical Technology, Construction Technology, and Automobile Technology</strong>. Read our <a href="/blogs/hsc-vocational-courses-electrical-construction-automobile-karanja-ghadge">dedicated HSC Vocational guide</a>.</p>

<p>At <strong>Model Highschool And Junior College, Karanja Ghadge</strong>, explore all options on our <a href="/academics">Academics page</a> or reach out via <a href="/contact">model.principal@rediffmail.com</a>.</p>
`.trim(),
  },
  {
    slug: 'hsc-vocational-courses-electrical-construction-automobile-karanja-ghadge',
    title: 'HSC Vocational Courses in Karanja Ghadge: Electrical, Construction & Automobile Technology Guide',
    meta_title: 'HSC Vocational Courses Karanja Ghadge | Electrical, Construction, Auto',
    meta_description: 'Explore career-ready HSC Vocational courses in Electrical, Construction & Automobile Technology at Model Highschool And Junior College, Karanja Ghadge.',
    meta_keywords: 'HSC Vocational courses Karanja Ghadge, Electrical Technology HSC Wardha, Construction Technology junior college, Automobile Technology HSC Maharashtra, MCVC Karanja Ghadge',
    category: 'Vocational Education',
    author: 'Junior College Academic Desk',
    cover_image: 'assets/images/science-exhibition.svg',
    cover_alt: 'Practical technical models showcasing HSC Vocational Electrical, Construction and Automobile Technology',
    reading_time: 6,
    featured: 1,
    published_at: '2026-12-18',
    excerpt: 'Discover how HSC Vocational trades in Electrical, Construction, and Automobile Technology prepare students for skilled technical careers, diplomas, and self-employment.',
    content: `
<p>Not every bright student wants a purely theoretical desk track after Class 10. <strong>HSC Vocational Courses</strong> combine Maharashtra State Board Class 11–12 qualification with practical, industry-aligned technical skills—opening fast pathways to jobs, polytechnic/engineering diplomas, and independent workshops.</p>

<h2>1. Electrical Technology</h2>
<p>Students gain practical grounding in domestic and industrial wiring, electrical machines, safety standards, circuit troubleshooting, and maintenance fundamentals. Career pathways include electrical contracting, utility services, appliance servicing, solar installation support, and higher technical diplomas.</p>

<h2>2. Construction Technology</h2>
<p>Focuses on building materials, surveying concepts, structural drawing basics, estimation, and site supervision fundamentals—ideal for students aspiring toward civil diplomas, quantity surveying, drafting, or family construction enterprises.</p>

<h2>3. Automobile Technology</h2>
<p>Covers engine systems, electrical circuits, chassis/brake assemblies, preventive maintenance, and workshop diagnostics. Graduates can pursue automobile service careers, dealership technician roles, specialized diplomas, or entrepreneurial workshops.</p>

<h2>Who Should Consider HSC Vocational?</h2>
<ul>
  <li>Students who learn best through hands-on workshops, tools, and practical projects.</li>
  <li>Learners seeking early career readiness right after Class 12 alongside higher-study eligibility.</li>
  <li>Young entrepreneurs in Karanja Ghadge and Wardha district interested in technical services.</li>
</ul>

<p>Interested in enrolling? Visit our <a href="/academics#vocational">Academics — HSC Vocational section</a> or submit an <a href="/admissions">Admission Enquiry</a>.</p>
`.trim(),
  },
  {
    slug: 'crack-mht-cet-neet-jee-alongside-12th-hsc-board',
    title: 'How to Prepare for MHT-CET, NEET & JEE Alongside Maharashtra 12th HSC Board Exams',
    meta_title: 'MHT-CET, NEET & JEE Prep with 12th HSC Board | Karanja',
    meta_description: 'Smart dual-preparation timetable to score high in Maharashtra 12th HSC Board exams while preparing for MHT-CET, NEET, and JEE with balanced daily practice.',
    meta_keywords: 'MHT-CET preparation Karanja Ghadge, NEET preparation Wardha, JEE preparation with HSC board, 12th Science study plan Maharashtra, junior college entrance prep',
    category: 'Exam Prep',
    author: 'Science Faculty Desk',
    cover_image: 'assets/images/science-lab.svg',
    cover_alt: 'Junior college students conducting practical physics and chemistry experiments for HSC and competitive exam prep',
    reading_time: 8,
    featured: 0,
    published_at: '2026-12-01',
    excerpt: 'You do not have to sacrifice your 12th HSC Board percentage to perform well in MHT-CET, NEET, or JEE. Learn the unified study strategy recommended for Science students.',
    content: `
<p>Many Class 11 and 12 Science students worry that preparing for competitive exams like <strong>MHT-CET, NEET, or JEE</strong> will hurt their Maharashtra HSC Board scores—or vice versa. Because core Physics, Chemistry, Mathematics, and Biology concepts overlap heavily, a single integrated plan works best.</p>

<h2>Step 1: Build Concept Mastery Using Textbooks First</h2>
<p>Maharashtra State Board (Balbharati) textbooks are the foundation for both HSC descriptive exams and MHT-CET objective questions, while NCERT supports NEET and JEE Main. Read each chapter line by line, verify every derivation, and master solved numericals first.</p>

<h2>Step 2: Use the 60 / 40 Daily Study Split</h2>
<ul>
  <li><strong>60% Time — Concept &amp; Board Theory:</strong> Structured written answers, derivations, diagrams, and practical lab journal readiness.</li>
  <li><strong>40% Time — MCQ Speed &amp; Accuracy:</strong> Timed sets of 30–45 MCQs per chapter focusing on eliminating careless mistakes.</li>
</ul>

<h2>Step 3: Maintain an Error Notebook</h2>
<p>Log every mock-test mistake with three lines: concept missed, error made, and correct approach. Reviewing it weekly delivers massive score gains without burnout.</p>

<p>Explore our <a href="/academics#science">Junior College Science division</a> at Model Highschool And Junior College, Karanja Ghadge.</p>
`.trim(),
  },
  {
    slug: 'ssc-class-10-maharashtra-board-study-plan-tips',
    title: 'Class 10 SSC Maharashtra Board Study Plan: Proven Time-Table & Scoring Strategies',
    meta_title: 'Class 10 SSC Study Plan & Tips | Maharashtra Board',
    meta_description: 'Practical weekly study timetable, paper presentation tips, and subject-wise revision strategies to excel in the Maharashtra State Board Class 10 SSC exam.',
    meta_keywords: 'Class 10 SSC study plan, Maharashtra board exam tips, score 90 plus in SSC, SSC time table Karanja Ghadge, high school exam strategy',
    category: 'Exam Prep',
    author: 'High School Academic Team',
    cover_image: 'assets/images/library-study.svg',
    cover_alt: 'Organized study desk and reference books inside Model Highschool library for Class 10 SSC exam preparation',
    reading_time: 6,
    featured: 0,
    published_at: '2026-12-05',
    excerpt: 'Excelling in the Maharashtra SSC Class 10 Board exam comes down to steady daily habits, smart revision cycles, and crisp answer presentation.',
    content: `
<p>The Class 10 SSC Board exam is a proud milestone for every student in Maharashtra. Whether you choose Science, Commerce, Arts, or HSC Vocational next year, a calm timetable turns exam stress into steady confidence.</p>

<h2>Build a Realistic Weekday Study Block</h2>
<ul>
  <li><strong>Morning Fresh-Mind Slot:</strong> Science definitions, History dates, Geography maps, or Marathi/Hindi/Sanskrit/English vocabulary.</li>
  <li><strong>Evening Problem-Solving Slot:</strong> Mathematics proofs and Science numericals solved with pen on paper.</li>
  <li><strong>Night Revision Slot:</strong> Grammar practice, writing skills, and 15 minutes reviewing class notes.</li>
</ul>

<h2>Subject-Wise Scoring Habits</h2>
<ul>
  <li><strong>Mathematics:</strong> Write step-by-step reasons in Geometry proofs to secure full step marks.</li>
  <li><strong>Science:</strong> Draw neat, labeled pencil diagrams and underline key terms.</li>
  <li><strong>Languages &amp; Social Science:</strong> Keep answers structured with clean bullet points and headings.</li>
</ul>

<p>Have questions about School admissions (Up to 10th Standard)? Visit our <a href="/admissions">Admissions page</a>.</p>
`.trim(),
  },
  {
    slug: 'benefits-of-co-curricular-activities-and-sports-in-high-school',
    title: 'Beyond Textbooks: How Sports, Music & Science Exhibitions Build Future Leaders in Wardha District',
    meta_title: 'Sports, Music & Co-Curricular Benefits | Karanja Ghadge School',
    meta_description: 'Learn how school sports, music education, science exhibitions, and cultural activities improve focus, teamwork, and confidence for students.',
    meta_keywords: 'sports in high school Karanja Ghadge, music teacher school Wardha, science exhibition Wardha, holistic education Maharashtra, co-curricular activities benefits',
    category: 'Campus Life',
    author: 'Sports & Cultural Committee',
    cover_image: 'assets/images/sports-campus.svg',
    cover_alt: 'Green school sports ground fostering physical education, teamwork and athletics in Karanja Ghadge',
    reading_time: 5,
    featured: 0,
    published_at: '2026-12-10',
    excerpt: 'Balanced co-curricular participation—from physical education and music to science exhibitions—sharpens focus and nurtures confident citizenship.',
    content: `
<p>Parents sometimes wonder whether time spent on sports, music, or exhibitions takes away from exam preparation. In reality, balanced co-curricular participation strengthens memory, focus, and resilience.</p>

<h2>1. Physical Education &amp; Sports</h2>
<p>Guided Physical Education helps teenagers build stamina, discipline, teamwork, and screen-free mental balance throughout the academic year.</p>

<h2>2. Music &amp; Cultural Expression</h2>
<p>Dedicated music instruction and cultural programs celebrate Maharashtra’s heritage while helping students develop stage confidence and creative expression.</p>

<h2>3. Science Exhibitions &amp; Practical Learning</h2>
<p>Presenting working models to teachers and parents connects classroom Physics, Chemistry, Biology, and Mathematics directly to real-world innovation.</p>

<p>Meet the dedicated teachers leading these programs on our <a href="/staff">Faculty &amp; Staff Directory</a>.</p>
`.trim(),
  },
  {
    slug: 'school-admission-checklist-2026-27-karanja-ghadge-parents',
    title: '2026–27 Admission Checklist for Parents in Karanja Ghadge: Documents, Streams & Key Steps',
    meta_title: '2026-27 School Admission Checklist | Karanja Ghadge Parents',
    meta_description: 'Complete 2026-27 admission checklist for School (Up to 10th), Junior College (Arts, Commerce, Science) and HSC Vocational in Karanja Ghadge.',
    meta_keywords: 'school admission 2026-27 Karanja Ghadge, documents required for 11th admission Maharashtra, Model Highschool admission form, UDISE 27080501213',
    category: 'Admissions',
    author: 'Admissions Desk, Model Highschool',
    cover_image: 'assets/images/campus-hero.svg',
    cover_alt: 'Model Highschool And Junior College campus welcoming families for admissions in Karanja Ghadge',
    reading_time: 5,
    featured: 0,
    published_at: '2026-12-16',
    excerpt: 'Preparing documents early makes school, junior college, and HSC Vocational admissions smooth and stress-free for parents in Karanja Ghadge.',
    content: `
<p>Whether your child is enrolling in our School division (Up to 10th Standard), Junior College (Arts, Commerce, or Science), or HSC Vocational Courses (Electrical, Construction, or Automobile Technology), keeping your paperwork ready helps ensure a smooth process.</p>

<h2>Essential Documents Checklist</h2>
<ul>
  <li><strong>Original School Leaving Certificate (LC) / Transfer Certificate (TC)</strong> plus photocopies.</li>
  <li><strong>Previous Class / SSC Board Marksheet</strong> (original + photocopies).</li>
  <li><strong>Aadhaar Card Copy</strong> of the student.</li>
  <li><strong>Recent Passport-Size Photographs</strong> (4–6 copies).</li>
  <li><strong>Birth Certificate</strong> (for school-level admissions).</li>
  <li><strong>Caste / Non-Creamy Layer / Income Certificate</strong> (if applicable for scholarship schemes supported by our dedicated Scholarship Desk).</li>
  <li><strong>Migration / Eligibility Certificate</strong> (only for out-of-state or non-MSBSHSE transfers).</li>
</ul>

<h2>Easy Online Enquiry</h2>
<p>Start today through our <a href="/admissions">Admission Enquiry Form</a> or contact our office at <a href="mailto:model.principal@rediffmail.com">model.principal@rediffmail.com</a> (UDISE No.: <strong>27080501213</strong>).</p>
`.trim(),
  },
];

let poolInstance = null;
let queryFn = null;

function getPool() {
  if (poolInstance) return poolInstance;

  const isLocalHost = ['127.0.0.1', 'localhost', '::1'].includes(String(DB_CONFIG.host || '').toLowerCase());

  poolInstance = mysql.createPool({
    host: DB_CONFIG.host,
    port: DB_CONFIG.port,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
    database: DB_CONFIG.database,
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0,
    charset: 'utf8mb4',
    dateStrings: true,
    allowPublicKeyRetrieval: isLocalHost || process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });

  queryFn = util.promisify(poolInstance.query).bind(poolInstance);
  return poolInstance;
}

function query(sql, params = []) {
  if (!queryFn) getPool();
  return queryFn(sql, params);
}

async function initDb() {
  getPool();

  const tables = [
    `CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS admissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      reference_id VARCHAR(50) NOT NULL UNIQUE,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(191) NOT NULL,
      contact VARCHAR(30) NOT NULL,
      address TEXT NOT NULL,
      guardian_name VARCHAR(150) NOT NULL DEFAULT '',
      class_applying VARCHAR(100) NOT NULL,
      stream VARCHAR(100) NOT NULL DEFAULT 'General',
      previous_school VARCHAR(200) NOT NULL DEFAULT '',
      message TEXT,
      gdpr_consent TINYINT(1) NOT NULL DEFAULT 1,
      status VARCHAR(30) NOT NULL DEFAULT 'new',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_admissions_status (status, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      reference_id VARCHAR(50) NOT NULL UNIQUE,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(191) NOT NULL,
      contact VARCHAR(30) NOT NULL,
      address TEXT NOT NULL,
      subject VARCHAR(150) NOT NULL DEFAULT 'General Enquiry',
      message TEXT NOT NULL,
      gdpr_consent TINYINT(1) NOT NULL DEFAULT 1,
      status VARCHAR(30) NOT NULL DEFAULT 'new',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_contacts_status (status, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS blogs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(191) NOT NULL UNIQUE,
      title VARCHAR(255) NOT NULL,
      meta_title VARCHAR(255) NOT NULL,
      meta_description TEXT NOT NULL,
      meta_keywords TEXT NOT NULL,
      category VARCHAR(100) NOT NULL DEFAULT 'Education',
      author VARCHAR(150) NOT NULL DEFAULT 'Model Highschool Academic Team',
      cover_image VARCHAR(255) NOT NULL DEFAULT 'assets/images/campus-hero.svg',
      cover_alt VARCHAR(255) NOT NULL,
      reading_time INT NOT NULL DEFAULT 5,
      excerpt TEXT NOT NULL,
      content LONGTEXT NOT NULL,
      featured TINYINT(1) NOT NULL DEFAULT 0,
      published TINYINT(1) NOT NULL DEFAULT 1,
      published_at VARCHAR(30) NOT NULL,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_blogs_slug (slug),
      INDEX idx_blogs_published (published, published_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS management_committee (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sort_order INT NOT NULL DEFAULT 0,
      name VARCHAR(191) NOT NULL UNIQUE,
      designation VARCHAR(150) NOT NULL,
      is_former TINYINT(1) NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS staff_members (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sort_order INT NOT NULL DEFAULT 0,
      department ENUM('high_school', 'junior_college', 'non_teaching') NOT NULL,
      name VARCHAR(150) NOT NULL,
      designation VARCHAR(120) NOT NULL,
      subject_role VARCHAR(150) NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_staff_member (department, name, designation, subject_role),
      INDEX idx_staff_dept (department, sort_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS gdpr_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      reference_id VARCHAR(50) NOT NULL UNIQUE,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(191) NOT NULL,
      request_type VARCHAR(50) NOT NULL,
      details TEXT,
      status VARCHAR(30) NOT NULL DEFAULT 'pending',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS cookie_consents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      consent_id VARCHAR(100) NOT NULL,
      essential TINYINT(1) NOT NULL DEFAULT 1,
      functional TINYINT(1) NOT NULL DEFAULT 0,
      analytics TINYINT(1) NOT NULL DEFAULT 0,
      policy_version VARCHAR(20) NOT NULL DEFAULT '1.0',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ];

  for (const ddl of tables) {
    await query(ddl);
  }

  // Seed default admin if none exists for ADMIN_USER
  const existingAdmins = await query('SELECT id FROM admins WHERE username = ? LIMIT 1', [ADMIN_USER]);
  if (existingAdmins.length === 0) {
    await query('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [
      ADMIN_USER,
      hashPassword(ADMIN_PASS),
    ]);
  }

  // Seed Management Committee (3 exact records) idempotently
  for (const m of SEED_MANAGEMENT) {
    await query(
      `INSERT IGNORE INTO management_committee (sort_order, name, designation, is_former)
       VALUES (?, ?, ?, ?)`,
      [m.sort_order, m.name, m.designation, m.is_former]
    );
  }

  // Sync School Staff strictly to the 61 official records (27 HS + 24 JC + 10 NT)
  // Removes any stale/duplicate rows (e.g. from older name spellings) so count is always exactly 61
  const existingStaff = await query(
    'SELECT sort_order, department, name, designation, subject_role FROM staff_members'
  );
  const expectedKeys = new Set(
    SEED_STAFF.map((s) => `${s.sort_order}|${s.department}|${s.name}|${s.designation}|${s.subject_role}`)
  );
  const staffMatchesExactly =
    existingStaff.length === SEED_STAFF.length &&
    existingStaff.every((r) =>
      expectedKeys.has(`${r.sort_order}|${r.department}|${r.name}|${r.designation}|${r.subject_role}`)
    );

  if (!staffMatchesExactly) {
    await query('DELETE FROM staff_members');
    for (const s of SEED_STAFF) {
      await query(
        `INSERT INTO staff_members (sort_order, department, name, designation, subject_role)
         VALUES (?, ?, ?, ?, ?)`,
        [s.sort_order, s.department, s.name, s.designation, s.subject_role]
      );
    }
  }

  // Seed SEO blog articles (7 exact posts) idempotently
  for (const post of SEED_BLOGS) {
    await query(
      `INSERT IGNORE INTO blogs (
        slug, title, meta_title, meta_description, meta_keywords,
        category, author, cover_image, cover_alt, reading_time,
        excerpt, content, featured, published, published_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, NOW())`,
      [
        post.slug,
        post.title,
        post.meta_title,
        post.meta_description,
        post.meta_keywords,
        post.category,
        post.author,
        post.cover_image,
        post.cover_alt,
        post.reading_time,
        post.excerpt,
        post.content,
        post.featured,
        post.published_at,
      ]
    );
  }

  return poolInstance;
}

function generateRef(prefix) {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const yr = new Date().getFullYear();
  return `${prefix}-${yr}-${rand}`;
}

module.exports = {
  getPool,
  query,
  initDb,
  hashPassword,
  verifyPassword,
  generateRef,
};
