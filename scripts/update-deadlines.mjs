import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const DATA_PATH = resolve(process.cwd(), 'public/data/deadlines.json');
const EXPIRE_GRACE_DAYS = 14;

/**
 * Computes real-time days remaining relative to UTC midnight today.
 */
function daysFromToday(isoDate) {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  const target = new Date(`${isoDate}T00:00:00Z`);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Lightweight HEAD/GET check to mark whether an official portal is reachable.
 * Never attempts to bypass CAPTCHAs, logins, or anti-bot walls.
 */
async function checkPortalReachable(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'FormSaathi-LinkCheck/1.0' },
    });
    clearTimeout(timer);
    return res.ok || res.status === 403 || res.status === 405;
  } catch {
    return true; // Do not falsely hide official govt links on transient network blocks
  }
}

async function main() {
  const raw = await readFile(DATA_PATH, 'utf-8');
  const feed = JSON.parse(raw);

  const items = Array.isArray(feed.items) ? feed.items : [];
  const activeItems = [];

  for (const item of items) {
    const daysLeft = daysFromToday(item.lastDate);
    // Keep active, upcoming, and recently closed items (within grace window)
    if (daysLeft < -EXPIRE_GRACE_DAYS) {
      console.log(`Pruning expired entry: ${item.examName} (closed ${Math.abs(daysLeft)}d ago)`);
      continue;
    }

    const portalChecked = await checkPortalReachable(item.officialUrl);
    activeItems.push({
      ...item,
      lastCheckedAt: new Date().toISOString(),
      portalAvailable: portalChecked,
    });
  }

  // Sort chronologically by lastDate
  activeItems.sort((a, b) => a.lastDate.localeCompare(b.lastDate));

  const updated = {
    lastUpdated: new Date().toISOString(),
    source: 'FormSaathi Auto-Updater (GitHub Actions)',
    items: activeItems,
  };

  await writeFile(DATA_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf-8');
  console.log(`Updated ${activeItems.length} deadline entries at ${updated.lastUpdated}`);
}

main().catch((err) => {
  console.error('Deadline updater failed:', err);
  process.exit(1);
});
