import { EXAM_PRESETS, type ExamPreset } from '../data/examPresets';
import { DEADLINES, formatIndianDate, type DeadlineItem } from '../data/deadlines';

export interface AssistantAction {
  label: string;
  to: string;
}

export interface AssistantReply {
  text: string;
  actions?: AssistantAction[];
}

const MATCH_ALIASES: Record<string, string[]> = {
  'ssc-cgl-chsl': ['ssc', 'cgl', 'chsl', 'mts', 'staff selection', 'gd'],
  'upsc-cse': ['upsc', 'ias', 'ips', 'cse', 'cds', 'nda'],
  'ibps-sbi': ['ibps', 'sbi', 'bank', 'banking', 'po', 'clerk'],
  'rrb-ntpc': ['rrb', 'railway', 'ntpc', 'group d', 'alp'],
  mppsc: ['mppsc', 'mp psc', 'madhya pradesh'],
  'neet-jee': ['neet', 'jee', 'nta', 'mains', 'medical'],
  uppsc: ['uppsc', 'up psc', 'ro aro', 'pcs'],
  gate: ['gate', 'iit', 'iisc', 'mtech'],
  afcat: ['afcat', 'air force', 'iaf'],
};

function findMatchingPreset(q: string): ExamPreset | null {
  for (const [id, aliases] of Object.entries(MATCH_ALIASES)) {
    if (aliases.some((alias) => q.includes(alias))) {
      return EXAM_PRESETS.find((p) => p.id === id) ?? null;
    }
  }
  return (
    EXAM_PRESETS.find(
      (p) =>
        q.includes(p.shortName.toLowerCase()) || q.includes(p.name.toLowerCase())
    ) ?? null
  );
}

function formatDeadlineList(items: DeadlineItem[]): string {
  return items
    .slice(0, 4)
    .map((d) => `• ${d.examName} — Last Date: ${formatIndianDate(d.lastDate)} (${d.status})`)
    .join('\n');
}

export const QUICK_PROMPTS = [
  'SSC CGL photo & sig size?',
  'Closing soon forms?',
  'DOP stamp kaise lagaye?',
  'PDF compress kaise kare?',
  '12th pass exams?',
];

export function getAssistantReply(rawInput: string): AssistantReply {
  const q = rawInput.trim().toLowerCase();

  if (!q) {
    return {
      text: 'Kuch bhi pucho — exam photo/signature size, PDF compress, Name/DOP stamp, ya upcoming deadlines!',
    };
  }

  // Greetings
  if (/^(hi|hello|hey|hlo|namaste|yo|help|start)\b/.test(q)) {
    return {
      text: 'Hi! Main Saathi Assistant hoon. Main help kar sakta hoon:\n• Exam photo & signature exact size (SSC, UPSC, IBPS, RRB, NEET...)\n• Name & Date of Photo (DOP) stamp guide\n• PDF merge & compress\n• Upcoming exam & scholarship deadlines',
      actions: [
        { label: 'Open Resizer', to: '/resizer' },
        { label: 'View Deadlines', to: '/deadlines' },
      ],
    };
  }

  // Thanks
  if (/^(thanks|thank you|thx|shukriya|dhanyawad|nice|great|ok|okay)\b/.test(q)) {
    return {
      text: 'Anytime! All the best for your exam form. Koi aur doubt ho toh pooch lena.',
    };
  }

  // DOP / Name & Date stamp help
  if (q.includes('dop') || q.includes('stamp') || (q.includes('date') && q.includes('photo')) || q.includes('name')) {
    return {
      text: 'Photo par Name aur Date of Photo (DOP) lagane ke liye:\n1. Doc Resizer kholo aur Photo mode select karo.\n2. Apni photo upload & crop karo.\n3. "Add Name & Date of Photo (DOP) Stamp" checkbox ON karo.\n4. Apna Name aur DOP date bharo — white strip automatically add ho jayegi!',
      actions: [{ label: 'Add DOP Stamp Now', to: '/resizer?exam=ssc-cgl-chsl' }],
    };
  }

  // PDF merge / compress help
  if (q.includes('pdf') || q.includes('marksheet') || q.includes('merge') || q.includes('certificate')) {
    return {
      text: 'PDF merge ya compress karne ke liye:\n1. PDF Tools page par jao.\n2. Multiple JPG/PNG images ya PDFs upload karo.\n3. Order set karo aur target limit choose karo (100 KB, 300 KB, 500 KB, ya 1 MB).\n4. "Merge & Compress PDF" dabao aur download kar lo!',
      actions: [{ label: 'Open PDF Tools', to: '/pdf-tools' }],
    };
  }

  // Custom size help
  if (q.includes('custom') || (q.includes('resize') && !findMatchingPreset(q))) {
    return {
      text: 'Apni custom width, height (px), min/max KB, aur format (JPG/PNG) set karne ke liye Doc Resizer mein "Custom" tab select karo.',
      actions: [{ label: 'Open Custom Mode', to: '/resizer' }],
    };
  }

  // Deadlines by status/category/qualification
  if (q.includes('closing') || q.includes('urgent') || q.includes('last date') || q.includes('jaldi')) {
    const closing = DEADLINES.filter((d) => d.status === 'Closing in 3 Days');
    if (closing.length > 0) {
      return {
        text: `Ye forms jald close ho rahe hain:\n${formatDeadlineList(closing)}`,
        actions: [{ label: 'View All Deadlines', to: '/deadlines' }],
      };
    }
  }

  if (q.includes('scholarship') || q.includes('nsp') || q.includes('yasasvi')) {
    const list = DEADLINES.filter((d) => d.category === 'Scholarships');
    return {
      text: `Active Scholarships:\n${formatDeadlineList(list)}`,
      actions: [{ label: 'Open Deadlines', to: '/deadlines' }],
    };
  }

  if (q.includes('internship') || q.includes('intern')) {
    const list = DEADLINES.filter((d) => d.category === 'Internships');
    return {
      text: `Upcoming Internships:\n${formatDeadlineList(list)}`,
      actions: [{ label: 'Open Deadlines', to: '/deadlines' }],
    };
  }

  if (q.includes('12th') || q.includes('10th') || q.includes('matric')) {
    const list = DEADLINES.filter(
      (d) =>
        d.qualification.toLowerCase().includes('12th') ||
        d.qualification.toLowerCase().includes('10th')
    );
    return {
      text: `10th / 12th Pass Exams:\n${formatDeadlineList(list)}`,
      actions: [{ label: 'Open Deadlines', to: '/deadlines' }],
    };
  }

  if (q.includes('deadline') || q.includes('open') || q.includes('upcoming') || q.includes('form') || q.includes('vacancy')) {
    const list = DEADLINES.filter((d) => d.status !== 'Upcoming');
    return {
      text: `Abhi Open Forms:\n${formatDeadlineList(list)}`,
      actions: [{ label: 'See All Deadlines', to: '/deadlines' }],
    };
  }

  // Exam-specific spec lookup
  const preset = findMatchingPreset(q);
  if (preset) {
    const wantsSigOnly = q.includes('sig') || q.includes('sign') || q.includes('signature');
    const wantsPhotoOnly = q.includes('photo') || q.includes('pic') || q.includes('image');

    const photoLine = `Photo: ${preset.photo.widthPx}×${preset.photo.heightPx} px, ${preset.photo.minKB}–${preset.photo.maxKB} KB (${preset.photo.format === 'image/png' ? 'PNG' : 'JPG'})`;
    const sigLine = `Signature: ${preset.signature.widthPx}×${preset.signature.heightPx} px, ${preset.signature.minKB}–${preset.signature.maxKB} KB (${preset.signature.format === 'image/png' ? 'PNG' : 'JPG'})`;
    const pdfLine = `Supporting PDF: Max ${preset.pdfMaxKB} KB`;

    let body = `${preset.name} specs:\n• ${photoLine}\n• ${sigLine}\n• ${pdfLine}`;
    if (wantsSigOnly && !wantsPhotoOnly) {
      body = `${preset.shortName} Signature Spec:\n• ${sigLine}${preset.signature.note ? `\nNote: ${preset.signature.note}` : ''}`;
    } else if (wantsPhotoOnly && !wantsSigOnly) {
      body = `${preset.shortName} Photo Spec:\n• ${photoLine}${preset.photo.note ? `\nNote: ${preset.photo.note}` : ''}`;
    }

    return {
      text: body,
      actions: [
        { label: `Resize ${preset.shortName}`, to: `/resizer?exam=${preset.id}` },
        { label: 'PDF Tools', to: '/pdf-tools' },
      ],
    };
  }

  // Fallback
  return {
    text: 'Mujhe exact match nahi mila. Aise pooch sakte ho:\n• "SSC CGL photo size?"\n• "IBPS signature specs"\n• "Closing soon forms?"\n• "DOP stamp kaise lagaye?"\n• "PDF compress kaise kare?"',
    actions: [
      { label: 'Open Resizer', to: '/resizer' },
      { label: 'Deadlines', to: '/deadlines' },
    ],
  };
}
