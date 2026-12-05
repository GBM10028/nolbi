import { base44 } from "@/api/base44Client";

const CACHE_KEY = "tandem.cache.v1";
const QUEUE_KEY = "tandem.writes.v1";

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked or full */
  }
}

/** What this device last saw, so a screen still fills in with a poor signal. */
export function readCache(name) {
  return readJson(CACHE_KEY, {})[name] ?? null;
}

export function writeCache(name, value) {
  const all = readJson(CACHE_KEY, {});
  all[name] = value;
  writeJson(CACHE_KEY, all);
}

export function readQueue() {
  return readJson(QUEUE_KEY, []);
}

/** One pending write per thing: the newest tap wins when the signal returns. */
export function queueWrite(entry) {
  const queue = readQueue().filter((item) => item.clientKey !== entry.clientKey);
  queue.push({ ...entry, queued_at: new Date().toISOString() });
  writeJson(QUEUE_KEY, queue);
  return queue.length;
}

export function pendingWrites() {
  return readQueue().length;
}

export async function flushWrites() {
  const queue = readQueue();
  const remaining = [];

  for (const item of queue) {
    try {
      const entity = base44.entities[item.entity];
      if (item.method === "create") await entity.create(item.data);
      else if (item.method === "update") await entity.update(item.recordId, item.data);
      else if (item.method === "delete") await entity.delete(item.recordId);
    } catch {
      remaining.push(item);
    }
  }

  writeJson(QUEUE_KEY, remaining);
  return { synced: queue.length - remaining.length, pending: remaining.length };
}