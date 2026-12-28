export type ExamCategory =
  | 'Central Govt'
  | 'Banking'
  | 'Railways'
  | 'State PSC'
  | 'Entrance Exams'
  | 'Defence'
  | 'Engineering';

export type OutputFormat = 'image/jpeg' | 'image/png';

export interface ImageSpec {
  widthPx: number;
  heightPx: number;
  minKB: number;
  maxKB: number;
  format: OutputFormat;
  aspectRatio: number; // width / height
  note?: string;
}

export interface ExamPreset {
  id: string;
  name: string;
  shortName: string;
  conductingBody: string;
  category: ExamCategory;
  popular?: boolean;
  photo: ImageSpec;
  signature: ImageSpec;
  pdfMaxKB: number;
  defaultStampSuggested?: boolean;
  officialUrl: string;
}

export const EXAM_PRESETS: ExamPreset[] = [
  {
    id: 'ssc-cgl-chsl',
    name: 'SSC CGL / CHSL / MTS',
    shortName: 'SSC CGL/CHSL',
    conductingBody: 'Staff Selection Commission',
    category: 'Central Govt',
    popular: true,
    photo: {
      widthPx: 350,
      heightPx: 450,
      minKB: 20,
      maxKB: 50,
      format: 'image/jpeg',
      aspectRatio: 3.5 / 4.5,
      note: '3.5 cm × 4.5 cm, light background, without cap/spectacles.',
    },
    signature: {
      widthPx: 400,
      heightPx: 200,
      minKB: 10,
      maxKB: 20,
      format: 'image/jpeg',
      aspectRatio: 4 / 2,
      note: '4.0 cm × 2.0 cm, black or blue ink on white paper.',
    },
    pdfMaxKB: 500,
    defaultStampSuggested: true,
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'upsc-cse',
    name: 'UPSC Civil Services / CDS / NDA',
    shortName: 'UPSC',
    conductingBody: 'Union Public Service Commission',
    category: 'Central Govt',
    popular: true,
    photo: {
      widthPx: 500,
      heightPx: 500,
      minKB: 20,
      maxKB: 300,
      format: 'image/jpeg',
      aspectRatio: 1,
      note: 'Square photo (350–1000 px). Name & DOP stamp recommended.',
    },
    signature: {
      widthPx: 500,
      heightPx: 350,
      minKB: 20,
      maxKB: 300,
      format: 'image/jpeg',
      aspectRatio: 10 / 7,
      note: 'Clear signature on white background (350–1000 px).',
    },
    pdfMaxKB: 300,
    defaultStampSuggested: true,
    officialUrl: 'https://upsconline.nic.in',
  },
  {
    id: 'ibps-sbi',
    name: 'IBPS PO / Clerk / SBI',
    shortName: 'IBPS/SBI',
    conductingBody: 'IBPS & State Bank of India',
    category: 'Banking',
    popular: true,
    photo: {
      widthPx: 200,
      heightPx: 230,
      minKB: 20,
      maxKB: 50,
      format: 'image/jpeg',
      aspectRatio: 200 / 230,
      note: 'Exact 200 × 230 px passport photo on light background.',
    },
    signature: {
      widthPx: 140,
      heightPx: 60,
      minKB: 10,
      maxKB: 20,
      format: 'image/jpeg',
      aspectRatio: 140 / 60,
      note: 'Exact 140 × 60 px, black ink only. No CAPITAL letters.',
    },
    pdfMaxKB: 500,
    defaultStampSuggested: false,
    officialUrl: 'https://www.ibps.in',
  },
  {
    id: 'rrb-ntpc',
    name: 'RRB NTPC / Group D / ALP',
    shortName: 'RRB NTPC',
    conductingBody: 'Railway Recruitment Board',
    category: 'Railways',
    popular: true,
    photo: {
      widthPx: 320,
      heightPx: 400,
      minKB: 30,
      maxKB: 70,
      format: 'image/jpeg',
      aspectRatio: 320 / 400,
      note: '35 mm × 45 mm colour photo with plain white background.',
    },
    signature: {
      widthPx: 350,
      heightPx: 150,
      minKB: 30,
      maxKB: 70,
      format: 'image/jpeg',
      aspectRatio: 350 / 150,
      note: 'Running handwriting in black or blue ink on white paper.',
    },
    pdfMaxKB: 400,
    defaultStampSuggested: false,
    officialUrl: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'mppsc',
    name: 'MPPSC State Service / Forest',
    shortName: 'MPPSC',
    conductingBody: 'MP Public Service Commission',
    category: 'State PSC',
    popular: true,
    photo: {
      widthPx: 350,
      heightPx: 450,
      minKB: 20,
      maxKB: 100,
      format: 'image/jpeg',
      aspectRatio: 3.5 / 4.5,
      note: 'Recent passport photo with Name & Date recommended.',
    },
    signature: {
      widthPx: 350,
      heightPx: 150,
      minKB: 10,
      maxKB: 100,
      format: 'image/jpeg',
      aspectRatio: 350 / 150,
      note: 'Black ink signature inside a rectangular box.',
    },
    pdfMaxKB: 500,
    defaultStampSuggested: true,
    officialUrl: 'https://mppsc.mp.gov.in',
  },
  {
    id: 'neet-jee',
    name: 'NEET UG / JEE Main (NTA)',
    shortName: 'NEET/JEE',
    conductingBody: 'National Testing Agency',
    category: 'Entrance Exams',
    popular: true,
    photo: {
      widthPx: 350,
      heightPx: 450,
      minKB: 10,
      maxKB: 200,
      format: 'image/jpeg',
      aspectRatio: 3.5 / 4.5,
      note: '80% face coverage, white background, ears clearly visible.',
    },
    signature: {
      widthPx: 350,
      heightPx: 120,
      minKB: 4,
      maxKB: 30,
      format: 'image/jpeg',
      aspectRatio: 350 / 120,
      note: 'Full signature in running handwriting on white paper.',
    },
    pdfMaxKB: 300,
    defaultStampSuggested: true,
    officialUrl: 'https://exams.nta.ac.in',
  },
  {
    id: 'uppsc',
    name: 'UPPSC PCS / RO-ARO',
    shortName: 'UPPSC',
    conductingBody: 'UP Public Service Commission',
    category: 'State PSC',
    photo: {
      widthPx: 350,
      heightPx: 450,
      minKB: 20,
      maxKB: 50,
      format: 'image/jpeg',
      aspectRatio: 3.5 / 4.5,
      note: '3.5 cm × 4.5 cm colour photo on plain background.',
    },
    signature: {
      widthPx: 350,
      heightPx: 150,
      minKB: 10,
      maxKB: 30,
      format: 'image/jpeg',
      aspectRatio: 3.5 / 1.5,
      note: 'Clear signature on white sheet.',
    },
    pdfMaxKB: 500,
    defaultStampSuggested: false,
    officialUrl: 'https://uppsc.up.nic.in',
  },
  {
    id: 'gate',
    name: 'GATE (IIT / IISc)',
    shortName: 'GATE',
    conductingBody: 'Organising Institute (IITs / IISc)',
    category: 'Engineering',
    photo: {
      widthPx: 480,
      heightPx: 640,
      minKB: 5,
      maxKB: 1000,
      format: 'image/jpeg',
      aspectRatio: 3 / 4,
      note: '3.5 cm × 4.5 cm, face covering 60–70% of photo area.',
    },
    signature: {
      widthPx: 560,
      heightPx: 160,
      minKB: 3,
      maxKB: 1000,
      format: 'image/jpeg',
      aspectRatio: 7 / 2,
      note: '2 cm × 7 cm, dark blue or black pen only.',
    },
    pdfMaxKB: 500,
    defaultStampSuggested: false,
    officialUrl: 'https://gate2027.iitm.ac.in',
  },
  {
    id: 'afcat',
    name: 'AFCAT (Indian Air Force)',
    shortName: 'AFCAT',
    conductingBody: 'Indian Air Force',
    category: 'Defence',
    photo: {
      widthPx: 350,
      heightPx: 450,
      minKB: 10,
      maxKB: 50,
      format: 'image/jpeg',
      aspectRatio: 3.5 / 4.5,
      note: 'Recent passport photo with Name & Date slate optional.',
    },
    signature: {
      widthPx: 300,
      heightPx: 120,
      minKB: 10,
      maxKB: 50,
      format: 'image/jpeg',
      aspectRatio: 5 / 2,
      note: 'Clear black ink signature.',
    },
    pdfMaxKB: 500,
    defaultStampSuggested: false,
    officialUrl: 'https://afcat.cdac.in',
  },
];

export const POPULAR_PRESETS = EXAM_PRESETS.filter((preset) => preset.popular);

export function getPresetById(id: string | null): ExamPreset {
  return EXAM_PRESETS.find((p) => p.id === id) ?? EXAM_PRESETS[0];
}
