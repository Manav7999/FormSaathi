import { useEffect, useState } from 'react';
import {
  DEADLINES,
  computeDeadlineStatus,
  type DeadlineItem,
  type RawDeadlineItem,
} from '../data/deadlines';

interface DeadlinesFeed {
  lastUpdated: string;
  source?: string;
  items: RawDeadlineItem[];
}

function hydrateItems(raw: RawDeadlineItem[]): DeadlineItem[] {
  return raw
    .map((item) => ({
      ...item,
      status: item.status ?? computeDeadlineStatus(item.startDate, item.lastDate),
    }))
    .filter((item) => {
      // Compute fresh status relative to today even if feed had a status field
      const fresh = computeDeadlineStatus(item.startDate, item.lastDate);
      return fresh !== 'Closed';
    })
    .map((item) => ({
      ...item,
      status: computeDeadlineStatus(item.startDate, item.lastDate),
    }))
    .sort((a, b) => a.lastDate.localeCompare(b.lastDate));
}

export function useLiveDeadlines() {
  const [items, setItems] = useState<DeadlineItem[]>(() => hydrateItems(DEADLINES));
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadFeed = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const res = await fetch(`/data/deadlines.json?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const feed = (await res.json()) as DeadlinesFeed;
      if (Array.isArray(feed.items) && feed.items.length > 0) {
        setItems(hydrateItems(feed.items));
        setLastUpdated(feed.lastUpdated || null);
      }
    } catch {
      // Keep bundled fallback when offline
    } finally {
      if (showSpinner) setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/data/deadlines.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((feed: DeadlinesFeed | null) => {
        if (active && feed && Array.isArray(feed.items) && feed.items.length > 0) {
          setItems(hydrateItems(feed.items));
          setLastUpdated(feed.lastUpdated || null);
        }
      })
      .catch(() => {
        // Keep bundled fallback when offline
      });
    return () => {
      active = false;
    };
  }, []);

  return { items, lastUpdated, refreshing, refresh: () => loadFeed(true) };
}
