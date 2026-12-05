const KEY = "tandem.phrase-cache.v1";
const LIMIT = 200;

function readAll() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

function entryKey(text, from, to) {
  return `${from}|${to}|${text.trim().toLowerCase()}`;
}

/** A translation this device has already seen, so it still works without a connection. */
export function readSavedTranslation(text, from, to) {
  return readAll()[entryKey(text, from, to)] || "";
}

export function saveTranslation(text, from, to, translation) {
  try {
    const all = readAll();
    all[entryKey(text, from, to)] = translation;
    const keys = Object.keys(all);
    if (keys.length > LIMIT) delete all[keys[0]];
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage blocked or full */
  }
}