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
  const [checkingAuth, setCheckingAuth] = useState(Boolean(supabase));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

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
    if (!supabase) return;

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
    if (error) setAuthError(error.message);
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

    const recordId =
      editingId || form.id.trim() || `${slugify(form.examName)}-${Date.now().toString(36)}`;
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
        text: editingId ? 'Entry updated live.' : 'New entry published live.',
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
      <div className="portal-panel mx-auto max-w-lg">
        <div className="portal-header-bar bg-zinc-900">Admin Portal</div>
        <p className="p-4 text-xs text-zinc-600 dark:text-zinc-400">
          Supabase environment variables are not configured.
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
      <div className="portal-panel mx-auto max-w-md">
        <div className="portal-header-bar">Authorized Admin Login</div>
        <form onSubmit={handleLogin} className="space-y-3 p-4">
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
              Email ID
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-zinc-400 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
              Password
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-zinc-400 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
            />
          </label>

          {authError && (
            <p className="flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="inline-flex w-full items-center justify-center gap-2 bg-emerald-700 px-4 py-2 text-xs font-bold uppercase text-white disabled:opacity-50"
          >
            {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="portal-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <h1 className="text-sm font-extrabold uppercase text-zinc-950 dark:text-zinc-50">
            Admin Control Panel
          </h1>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400">{session.user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadItems()}
            className="inline-flex items-center gap-1 border border-zinc-400 px-3 py-1.5 text-xs font-bold uppercase dark:border-zinc-600"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 bg-zinc-900 px-3 py-1.5 text-xs font-bold uppercase text-white dark:bg-zinc-100 dark:text-zinc-950"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 border px-3.5 py-2 text-xs font-bold ${
            notice.type === 'ok'
              ? 'border-emerald-700 bg-emerald-700 text-white'
              : 'border-red-700 bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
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
      <form onSubmit={handleSave} className="portal-panel">
        <div className="portal-header-bar flex items-center justify-between">
          <span>{editingId ? 'Edit Notification Entry' : 'Add New Notification Entry'}</span>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="text-[11px] underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-3 p-3.5 sm:grid-cols-2 sm:p-4 lg:grid-cols-3">
          <input
            required
            placeholder="Exam Name (e.g. SSC CGL 2027)"
            value={form.examName}
            onChange={(e) => setForm((f) => ({ ...f, examName: e.target.value }))}
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
          />
          <input
            required
            placeholder="Conducting Body (e.g. SSC)"
            value={form.conductingBody}
            onChange={(e) => setForm((f) => ({ ...f, conductingBody: e.target.value }))}
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
          />
          <select
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({ ...f, category: e.target.value as DeadlineCategory }))
            }
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
          >
            {DEADLINE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase text-zinc-600 dark:text-zinc-400">
              Start Date
            </span>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase text-zinc-600 dark:text-zinc-400">
              Last Date
            </span>
            <input
              type="date"
              required
              value={form.lastDate}
              onChange={(e) => setForm((f) => ({ ...f, lastDate: e.target.value }))}
              className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase text-zinc-600 dark:text-zinc-400">
              Resizer Preset (Optional)
            </span>
            <select
              value={form.presetId || ''}
              onChange={(e) => setForm((f) => ({ ...f, presetId: e.target.value }))}
              className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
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
            placeholder="Qualification"
            value={form.qualification}
            onChange={(e) => setForm((f) => ({ ...f, qualification: e.target.value }))}
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
          />
          <input
            placeholder="Fee Summary"
            value={form.feeSummary}
            onChange={(e) => setForm((f) => ({ ...f, feeSummary: e.target.value }))}
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
          />
          <input
            placeholder="Vacancies (optional)"
            value={form.vacancies || ''}
            onChange={(e) => setForm((f) => ({ ...f, vacancies: e.target.value }))}
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
          />

          <input
            required
            type="url"
            placeholder="Official Portal URL (https://...)"
            value={form.officialUrl}
            onChange={(e) => setForm((f) => ({ ...f, officialUrl: e.target.value }))}
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 sm:col-span-2 dark:border-zinc-600 dark:bg-zinc-950"
          />
          <input
            type="url"
            placeholder="Admit Card URL (optional)"
            value={form.admitCardUrl || ''}
            onChange={(e) => setForm((f) => ({ ...f, admitCardUrl: e.target.value }))}
            className="border border-zinc-400 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950"
          />

          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-1.5 bg-emerald-700 px-5 py-2 text-xs font-bold uppercase text-white sm:w-auto disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {editingId ? 'Save Changes' : 'Publish Entry'}
            </button>
          </div>
        </div>
      </form>

      {/* Live Entries Table */}
      <section className="portal-panel min-w-0 overflow-hidden">
        <div className="portal-header-bar bg-zinc-900">
          Live Database Records ({items.length})
        </div>
        {items.length === 0 ? (
          <p className="p-6 text-center text-xs text-zinc-500">No entries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-300 bg-zinc-100 uppercase text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                    Exam Name
                  </th>
                  <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                    Category
                  </th>
                  <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                    Last Date
                  </th>
                  <th className="px-3 py-2 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={`border-b border-zinc-200 last:border-b-0 dark:border-zinc-800 ${
                      idx % 2 === 1 ? 'bg-zinc-50 dark:bg-zinc-950/50' : ''
                    }`}
                  >
                    <td className="border-r border-zinc-200 px-3 py-2 font-bold dark:border-zinc-800">
                      {item.examName}
                      {item.admitCardUrl ? (
                        <span className="ml-2 bg-emerald-700 px-1.5 py-0.5 text-[9px] uppercase text-white">
                          Admit Card
                        </span>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap border-r border-zinc-200 px-3 py-2 dark:border-zinc-800">
                      {item.category}
                    </td>
                    <td className="whitespace-nowrap border-r border-zinc-200 px-3 py-2 font-mono dark:border-zinc-800">
                      {formatIndianDate(item.lastDate)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 border border-zinc-400 px-2 py-1 text-[10px] font-bold uppercase dark:border-zinc-600"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id, item.examName)}
                          className="inline-flex items-center gap-1 bg-red-700 px-2 py-1 text-[10px] font-bold uppercase text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
