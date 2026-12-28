export type DeadlineCategory =
  | 'Central Govt'
  | 'Banking'
  | 'State Exams'
  | 'Scholarships'
  | 'Internships';

export type DeadlineStatus = 'Open Now' | 'Closing in 3 Days' | 'Upcoming' | 'Closed';

export interface RawDeadlineItem {
  id: string;
  examName: string;
  conductingBody: string;
  category: DeadlineCategory;
  lastDate: string; // ISO date YYYY-MM-DD
  startDate: string; // ISO date YYYY-MM-DD
  qualification: string;
  officialUrl: string;
  admitCardUrl?: string;
  feeSummary: string;
  vacancies?: string;
  presetId?: string;
  status?: DeadlineStatus;
}

export interface DeadlineItem extends RawDeadlineItem {
  status: DeadlineStatus;
}

export const DEADLINE_CATEGORIES: DeadlineCategory[] = [
  'Central Govt',
  'Banking',
  'State Exams',
  'Scholarships',
  'Internships',
];

export const DEADLINES: DeadlineItem[] = [
  {
    id: 'ssc-gd-2027',
    examName: 'SSC GD Constable 2027',
    conductingBody: 'Staff Selection Commission',
    category: 'Central Govt',
    startDate: '2026-12-01',
    lastDate: '2026-12-31',
    qualification: '10th Pass (Matriculation)',
    officialUrl: 'https://ssc.gov.in',
    feeSummary: '₹100 (SC/ST/Women Exempt)',
    vacancies: '39,000+ Posts',
    presetId: 'ssc-cgl-chsl',
    status: 'Closing in 3 Days',
  },
  {
    id: 'ibps-so-2027',
    examName: 'IBPS Specialist Officer (SO) XVII',
    conductingBody: 'Institute of Banking Personnel Selection',
    category: 'Banking',
    startDate: '2026-12-10',
    lastDate: '2027-01-12',
    qualification: 'Graduate / B.Tech / MBA / LLB',
    officialUrl: 'https://www.ibps.in',
    feeSummary: '₹850 (SC/ST/PwBD ₹175)',
    vacancies: '1,250 Posts',
    presetId: 'ibps-sbi',
    status: 'Open Now',
  },
  {
    id: 'sbi-clerk-2027',
    examName: 'SBI Junior Associate (Clerk) 2027',
    conductingBody: 'State Bank of India',
    category: 'Banking',
    startDate: '2026-12-15',
    lastDate: '2027-01-08',
    qualification: 'Any Graduation',
    officialUrl: 'https://sbi.co.in/careers',
    feeSummary: '₹750 (SC/ST/PwBD Nil)',
    vacancies: '8,500+ Posts',
    presetId: 'ibps-sbi',
    status: 'Open Now',
  },
  {
    id: 'mppsc-pre-2027',
    examName: 'MPPSC State Service Exam 2027',
    conductingBody: 'MP Public Service Commission',
    category: 'State Exams',
    startDate: '2026-12-20',
    lastDate: '2027-01-19',
    qualification: 'Any Graduation',
    officialUrl: 'https://mppsc.mp.gov.in',
    feeSummary: '₹500 (MP Reserved ₹250)',
    vacancies: '280+ Posts',
    presetId: 'mppsc',
    status: 'Open Now',
  },
  {
    id: 'nsp-post-matric-2026',
    examName: 'NSP Post-Matric Scholarship',
    conductingBody: 'National Scholarship Portal (Govt of India)',
    category: 'Scholarships',
    startDate: '2026-11-15',
    lastDate: '2026-12-30',
    qualification: 'Class 11 to PhD Students',
    officialUrl: 'https://scholarships.gov.in',
    feeSummary: 'Free Application',
    status: 'Closing in 3 Days',
  },
  {
    id: 'upsc-cse-2027',
    examName: 'UPSC Civil Services (IAS/IPS) 2027',
    conductingBody: 'Union Public Service Commission',
    category: 'Central Govt',
    startDate: '2027-01-20',
    lastDate: '2027-02-11',
    qualification: 'Any Graduation',
    officialUrl: 'https://upsconline.nic.in',
    feeSummary: '₹100 (SC/ST/Women Exempt)',
    vacancies: '1,000+ Expected',
    presetId: 'upsc-cse',
    status: 'Upcoming',
  },
  {
    id: 'rrb-ntpc-2027',
    examName: 'RRB NTPC Graduate & UG Posts',
    conductingBody: 'Railway Recruitment Board',
    category: 'Central Govt',
    startDate: '2026-12-18',
    lastDate: '2027-01-25',
    qualification: '12th Pass / Graduation',
    officialUrl: 'https://www.rrbapply.gov.in',
    feeSummary: '₹500 (Refundable ₹400 after CBT)',
    vacancies: '11,558 Posts',
    presetId: 'rrb-ntpc',
    status: 'Open Now',
  },
  {
    id: 'aicte-internship-2027',
    examName: 'AICTE National Winter Internship Drive',
    conductingBody: 'All India Council for Technical Education',
    category: 'Internships',
    startDate: '2026-12-12',
    lastDate: '2027-01-15',
    qualification: 'UG / PG Students (All Streams)',
    officialUrl: 'https://internship.aicte-india.org',
    feeSummary: 'Free • Stipend up to ₹15,000/mo',
    status: 'Open Now',
  },
  {
    id: 'uppsc-ro-aro-2027',
    examName: 'UPPSC RO / ARO Prelims 2027',
    conductingBody: 'UP Public Service Commission',
    category: 'State Exams',
    startDate: '2027-01-10',
    lastDate: '2027-02-10',
    qualification: 'Graduation + O-Level (for ARO)',
    officialUrl: 'https://uppsc.up.nic.in',
    feeSummary: '₹125 (SC/ST ₹65)',
    vacancies: '411 Posts',
    presetId: 'uppsc',
    status: 'Upcoming',
  },
  {
    id: 'pm-yasasvi-2027',
    examName: 'PM YASASVI Scholarship Scheme',
    conductingBody: 'Ministry of Social Justice & Empowerment',
    category: 'Scholarships',
    startDate: '2026-12-05',
    lastDate: '2027-01-20',
    qualification: 'OBC / EBC / DNT Students (Class 9–12)',
    officialUrl: 'https://yet.nta.ac.in',
    feeSummary: 'Free • Up to ₹1.25 Lakh/yr',
    status: 'Open Now',
  },
  {
    id: 'niti-aayog-intern',
    examName: 'NITI Aayog Student Internship Scheme',
    conductingBody: 'NITI Aayog, Govt of India',
    category: 'Internships',
    startDate: '2027-01-01',
    lastDate: '2027-01-10',
    qualification: 'UG (4th sem+) / PG / Research Scholars',
    officialUrl: 'https://workforindia.niti.gov.in',
    feeSummary: 'Free • Unpaid Govt Certificate',
    status: 'Upcoming',
  },
  {
    id: 'ssc-chsl-2027',
    examName: 'SSC CHSL (10+2) Tier-I 2027',
    conductingBody: 'Staff Selection Commission',
    category: 'Central Govt',
    startDate: '2027-02-02',
    lastDate: '2027-03-04',
    qualification: '12th Pass (Any Stream)',
    officialUrl: 'https://ssc.gov.in',
    feeSummary: '₹100 (SC/ST/Women Exempt)',
    vacancies: '3,700+ Expected',
    presetId: 'ssc-cgl-chsl',
    status: 'Upcoming',
  },
];

export function formatIndianDate(isoDate: string): string {
  const date = new Date(isoDate + 'T00:00:00');
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getDaysRemaining(isoDate: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(isoDate + 'T00:00:00');
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function computeDeadlineStatus(startDate: string, lastDate: string): DeadlineStatus {
  const daysLeft = getDaysRemaining(lastDate);
  if (daysLeft < 0) return 'Closed';
  const daysUntilStart = getDaysRemaining(startDate);
  if (daysUntilStart > 0) return 'Upcoming';
  if (daysLeft <= 3) return 'Closing in 3 Days';
  return 'Open Now';
}
