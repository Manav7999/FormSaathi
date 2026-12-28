import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import {
  DEADLINE_CATEGORIES,
  formatIndianDate,
  type DeadlineCategory,
  type RawDeadlineItem,
} from '../data/deadlines';
import { EXAM_PRESETS } from '../data/examPresets';
import {
  isSupabaseConfigured,
  mapDeadlineToRow,
  mapRowToDeadline,
  supabase,
  type DeadlineRow,
} from '../lib/supabase';

const EMPTY_FORM: RawDeadlineItem = {
  id: '',
  examName: '',
  conductingBody: '',
  category: 'Central Govt',
  startDate: '',
  lastDate: '',
  qualification: '',
  officialUrl: '',
  admitCardUrl: '',
  feeSummary: '',
  vacancies: '',
  presetId: '',
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // CRUD state
  const [items, setItems] = useState<RawDeadlineItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [form, setForm] = useState<RawDeadlineItem>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadItems = async () => {
    if (!supabase) return;
    setLoadingList(true);
    setNotice(null);
    const { data, error } = await supabase
      .from('deadlines')
      .select('*')
      .order('last_date', { ascending: true });
    if (error) {
      setNotice({ type: 'err', text: error.message });
    } else if (data) {
      setItems((data as DeadlineRow[]).map(mapRowToDeadline));
    }
    setLoadingList(false);
  };

  useEffect(() => {
    if (!supabase) {
      setCheckingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingAuth(false);
      if (data.session) void loadItems();
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) void loadItems();
      else setItems([]);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoggingIn(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
    }
    setLoggingIn(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setNotice(null);

    const recordId = editingId || form.id.trim() || `${slugify(form.examName)}-${Date.now().toString(36)}`;
    const payload = mapDeadlineToRow({
      ...form,
      id: recordId,
      examName: form.examName.trim(),
      conductingBody: form.conductingBody.trim(),
      qualification: form.qualification.trim(),
      officialUrl: form.officialUrl.trim(),
      admitCardUrl: form.admitCardUrl?.trim() || undefined,
      feeSummary: form.feeSummary.trim() || 'See official notification',
      vacancies: form.vacancies?.trim() || undefined,
      presetId: form.presetId || undefined,
    });

    const { error } = editingId
      ? await supabase.from('deadlines').update(payload).eq('id', editingId)
      : await supabase.from('deadlines').insert(payload);

    if (error) {
      setNotice({ type: 'err', text: error.message });
    } else {
      setNotice({
        type: 'ok',
        text: editingId ? 'Entry updated live!' : 'New entry published live!',
      });
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadItems();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!supabase) return;
    if (!window.confirm(`Delete "${name}"?`)) return;
    const { error } = await supabase.from('deadlines').delete().eq('id', id);
    if (error) {
      setNotice({ type: 'err', text: error.message });
    } else {
      setNotice({ type: 'ok', text: `Deleted "${name}".` });
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadItems();
    }
  };

  const startEdit = (item: RawDeadlineItem) => {
    setEditingId(item.id);
    setForm({
      ...item,
      admitCardUrl: item.admitCardUrl || '',
      vacancies: item.vacancies || '',
      presetId: item.presetId || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">Admin Panel</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Supabase environment variables are not configured. Set <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code>.
        </p>
      </div>
    );
  }

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-extrabold text-zinc-950 dark:text-zinc-50">
          Form<span className="text-emerald-600 dark:text-emerald-400">Saathi</span> Admin
        </h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Sign in with your Supabase Admin account to manage live exams &amp; admit cards.
        </p>

        <form onSubmit={handleLogin} className="mt-5 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Password
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>

          {authError && (
            <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
            Admin <span className="text-emerald-600 dark:text-emerald-400">Dashboard</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{session.user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadItems()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            notice.type === 'ok'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
            {editingId ? 'Edit Exam / Update' : 'Publish New Exam / Update'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="text-xs font-semibold text-zinc-500"
            >
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            required
            placeholder="Exam Name (e.g. SSC CGL 2027)"
            value={form.examName}
            onChange={(e) => setForm((f) => ({ ...f, examName: e.target.value }))}
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <input
            required
            placeholder="Conducting Body (e.g. SSC)"
            value={form.conductingBody}
            onChange={(e) => setForm((f) => ({ ...f, conductingBody: e.target.value }))}
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <select
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({ ...f, category: e.target.value as DeadlineCategory }))
            }
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          >
            {DEADLINE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-zinc-500">Start Date</span>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-zinc-500">Last Date</span>
            <input
              type="date"
              required
              value={form.lastDate}
              onChange={(e) => setForm((f) => ({ ...f, lastDate: e.target.value }))}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-zinc-500">
              Resizer Preset (optional)
            </span>
            <select
              value={form.presetId || ''}
              onChange={(e) => setForm((f) => ({ ...f, presetId: e.target.value }))}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="">None</option>
              {EXAM_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName}
                </option>
              ))}
            </select>
          </label>

          <input
            required
            placeholder="Qualification (e.g. 12th Pass / Any Graduate)"
            value={form.qualification}
            onChange={(e) => setForm((f) => ({ ...f, qualification: e.target.value }))}
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <input
            placeholder="Fee Summary (e.g. ₹100, SC/ST Free)"
            value={form.feeSummary}
            onChange={(e) => setForm((f) => ({ ...f, feeSummary: e.target.value }))}
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <input
            placeholder="Vacancies (optional, e.g. 5,000+ Posts)"
            value={form.vacancies || ''}
            onChange={(e) => setForm((f) => ({ ...f, vacancies: e.target.value }))}
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          />

          <input
            required
            type="url"
            placeholder="Official Portal URL (https://...)"
            value={form.officialUrl}
            onChange={(e) => setForm((f) => ({ ...f, officialUrl: e.target.value }))}
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 sm:col-span-2 lg:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <input
            type="url"
            placeholder="Admit Card URL (optional, https://...)"
            value={form.admitCardUrl || ''}
            onChange={(e) => setForm((f) => ({ ...f, admitCardUrl: e.target.value }))}
            className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white sm:w-auto disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {editingId ? 'Save Changes' : 'Publish Live'}
        </button>
      </form>

      {/* Live List */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="border-b border-zinc-200 px-4 py-3 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
          {items.length} Live Database Entr{items.length === 1 ? 'y' : 'ies'}
        </div>
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-zinc-500">
            No entries found. Run <code>supabase/schema.sql</code> in Supabase SQL Editor first or
            add your first entry above.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {item.examName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.category} • Last Date: {formatIndianDate(item.lastDate)}
                    {item.admitCardUrl ? ' • Admit Card Live' : ''}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id, item.examName)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
