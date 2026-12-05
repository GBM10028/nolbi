import { base44 } from "@/api/base44Client";

const TTL = 60 * 1000;

let cached = null;

/**
 * The app's single client record, shared by every screen.
 * Read once a minute instead of once per card, so opening a few screens
 * cannot exhaust the entity read limit.
 */
export function loadCurrentClient() {
  if (cached && Date.now() - cached.at < TTL) return cached.promise;

  const promise = base44.entities.Client.list({ sort: "-created_date", limit: 1 })
    .then((page) => page.items?.[0] || null)
    .catch((error) => {
      cached = null;
      throw error;
    });

  cached = { at: Date.now(), promise };
  return promise;
}

export function invalidateCurrentClient() {
  cached = null;
}