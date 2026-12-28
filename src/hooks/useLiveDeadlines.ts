import { useEffect, useState } from 'react';
import {
  DEADLINES,
  computeDeadlineStatus,
  type DeadlineItem,
  type RawDeadlineItem,
} from '../data/deadlines';
import { isSupabaseConfigured, mapRowToDeadline, supabase, type DeadlineRow } from '../lib/supabase';

interface DeadlinesFeed {
  lastUpdated: string;
  source?: string;
  items: RawDeadlineItem[];
}

function hydrateItems(raw: RawDeadlineItem[]): DeadlineItem[] {
  return raw
    .map((item) => ({
      ...item,
      status: computeDeadlineStatus(item.startDate, item.lastDate),
    }))
    .filter((item) => item.status !== 'Closed')
    .sort((a, b) => a.lastDate.localeCompare(b.lastDate));
}

async function fetchLiveSource(): Promise<{ items: RawDeadlineItem[]; lastUpdated: string | null } | null> {
  // 1. Try live Supabase database first
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('deadlines')
        .select('*')
        .order('last_date', { ascending: true });
      if (!error && data && data.length > 0) {
        const rows = data as DeadlineRow[];
        const latest = rows.reduce<string | null>((max, r) => {
          if (!r.updated_at) return max;
          return !max || r.updated_at > max ? r.updated_at : max;
        }, null);
        return {
          items: rows.map(mapRowToDeadline),
          lastUpdated: latest ?? new Date().toISOString(),
        };
      }
    } catch {
      // Fall back to static JSON feed
    }
  }

  // 2. Fallback to auto-updated JSON feed
  try {
    const res = await fetch(`/data/deadlines.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const feed = (await res.json()) as DeadlinesFeed;
    if (Array.isArray(feed.items) && feed.items.length > 0) {
      return { items: feed.items, lastUpdated: feed.lastUpdated || null };
    }
  } catch {
    // Keep bundled fallback when offline
  }

  return null;
}

export function useLiveDeadlines() {
  const [items, setItems] = useState<DeadlineItem[]>(() => hydrateItems(DEADLINES));
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const live = await fetchLiveSource();
      if (live) {
        setItems(hydrateItems(live.items));
        setLastUpdated(live.lastUpdated);
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchLiveSource()
      .then((live) => {
        if (active && live) {
          setItems(hydrateItems(live.items));
          setLastUpdated(live.lastUpdated);
        }
      })
      .catch(() => {
        // Keep bundled fallback
      });
    return () => {
      active = false;
    };
  }, []);

  return { items, lastUpdated, refreshing, refresh };
}
