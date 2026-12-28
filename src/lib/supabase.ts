import { createClient } from '@supabase/supabase-js';
import type { DeadlineCategory, RawDeadlineItem } from '../data/deadlines';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export interface DeadlineRow {
  id: string;
  exam_name: string;
  conducting_body: string;
  category: DeadlineCategory;
  start_date: string;
  last_date: string;
  qualification: string;
  official_url: string;
  admit_card_url: string | null;
  fee_summary: string;
  vacancies: string | null;
  preset_id: string | null;
  updated_at?: string;
}

export function mapRowToDeadline(row: DeadlineRow): RawDeadlineItem {
  return {
    id: row.id,
    examName: row.exam_name,
    conductingBody: row.conducting_body,
    category: row.category,
    startDate: row.start_date,
    lastDate: row.last_date,
    qualification: row.qualification,
    officialUrl: row.official_url,
    admitCardUrl: row.admit_card_url || undefined,
    feeSummary: row.fee_summary,
    vacancies: row.vacancies || undefined,
    presetId: row.preset_id || undefined,
  };
}

export function mapDeadlineToRow(item: RawDeadlineItem): DeadlineRow {
  return {
    id: item.id,
    exam_name: item.examName,
    conducting_body: item.conductingBody,
    category: item.category,
    start_date: item.startDate,
    last_date: item.lastDate,
    qualification: item.qualification,
    official_url: item.officialUrl,
    admit_card_url: item.admitCardUrl || null,
    fee_summary: item.feeSummary,
    vacancies: item.vacancies || null,
    preset_id: item.presetId || null,
    updated_at: new Date().toISOString(),
  };
}
