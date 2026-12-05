import { createContext, useCallback, useContext, useEffect, useState } from "react";

const DEFAULTS = {
  clientLang: "es",
  caregiverLang: "en",
  outputMode: "both", // read | listen | both
  textScale: 1.15,
  contrast: "normal", // normal | high
  speechRate: 0.9,
  autoSpeak: true,
};

const STORAGE_KEY = "tandem.preferences.v1";

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [prefs, setPrefs] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setPrefs({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {
      /* ignore unreadable storage */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const root = document.documentElement;
    root.style.fontSize = `${16 * prefs.textScale}px`;
    root.dataset.contrast = prefs.contrast;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* storage full or blocked */
    }
  }, [prefs, loaded]);

  const setPref = useCallback((patch) => {
    setPrefs((current) => ({ ...current, ...patch }));
  }, []);

  return (
    <PreferencesContext.Provider value={{ prefs, setPref, loaded }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used inside PreferencesProvider");
  return ctx;
}