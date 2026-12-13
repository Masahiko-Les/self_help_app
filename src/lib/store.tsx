"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  clearData,
  createDefaultData,
  loadData,
  newId,
  saveData,
} from "./storage";
import type {
  AppData,
  CategoryKey,
  Contacts,
  DictEntry,
  Letter,
  Settings,
} from "./types";

interface Store {
  data: AppData;
  /** localStorage からの読み込みが終わったか */
  ready: boolean;
  /** 直近の保存に失敗したか */
  saveFailed: boolean;
  saveLetter: (letter: Omit<Letter, "id"> & { id?: string }) => string;
  deleteLetter: (id: string) => void;
  moveLetter: (id: string, delta: -1 | 1) => void;
  saveEntry: (
    cat: CategoryKey,
    entry: { id?: string; date: string; values: Record<string, string> },
  ) => string;
  deleteEntry: (cat: CategoryKey, id: string) => void;
  toggleFavorite: (cat: CategoryKey, id: string) => void;
  saveContacts: (contacts: Contacts) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  replaceAll: (data: AppData) => void;
  resetAll: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  // 静的HTMLでは初期データで描画し、マウント後に端末内のデータへ置き換える
  const [data, setData] = useState<AppData>(() => createDefaultData());
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const skipNextSave = useRef(true);

  useEffect(() => {
    // localStorage はブラウザでしか読めないため、マウント後に一度だけ同期する
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(loadData());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
     
    setSaveFailed(!saveData(data));
  }, [data, ready]);

  const saveLetter = useCallback<Store["saveLetter"]>((letter) => {
    const id = letter.id ?? newId();
    setData((d) => {
      const next: Letter = {
        id,
        title: letter.title,
        body: letter.body,
        sender: letter.sender,
        date: letter.date,
      };
      const exists = d.letters.some((l) => l.id === id);
      return {
        ...d,
        letters: exists
          ? d.letters.map((l) => (l.id === id ? next : l))
          : [...d.letters, next],
      };
    });
    return id;
  }, []);

  const deleteLetter = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      letters: d.letters.filter((l) => l.id !== id),
      settings:
        d.settings.startLetterId === id
          ? { ...d.settings, startLetterId: null }
          : d.settings,
    }));
  }, []);

  const moveLetter = useCallback((id: string, delta: -1 | 1) => {
    setData((d) => {
      const i = d.letters.findIndex((l) => l.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= d.letters.length) return d;
      const letters = [...d.letters];
      [letters[i], letters[j]] = [letters[j], letters[i]];
      return { ...d, letters };
    });
  }, []);

  const saveEntry = useCallback<Store["saveEntry"]>((cat, entry) => {
    const id = entry.id ?? newId();
    const now = Date.now();
    setData((d) => {
      const list = d.dictionary[cat];
      const existing = list.find((e) => e.id === id);
      const next: DictEntry = existing
        ? { ...existing, date: entry.date, values: entry.values, updatedAt: now, sample: undefined }
        : { id, favorite: false, date: entry.date, values: entry.values, createdAt: now, updatedAt: now };
      if (!next.sample) delete next.sample;
      return {
        ...d,
        dictionary: {
          ...d.dictionary,
          [cat]: existing
            ? list.map((e) => (e.id === id ? next : e))
            : [next, ...list],
        },
      };
    });
    return id;
  }, []);

  const deleteEntry = useCallback((cat: CategoryKey, id: string) => {
    setData((d) => ({
      ...d,
      dictionary: {
        ...d.dictionary,
        [cat]: d.dictionary[cat].filter((e) => e.id !== id),
      },
    }));
  }, []);

  const toggleFavorite = useCallback((cat: CategoryKey, id: string) => {
    setData((d) => ({
      ...d,
      dictionary: {
        ...d.dictionary,
        [cat]: d.dictionary[cat].map((e) =>
          e.id === id ? { ...e, favorite: !e.favorite } : e,
        ),
      },
    }));
  }, []);

  const saveContacts = useCallback((contacts: Contacts) => {
    setData((d) => ({ ...d, contacts }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const replaceAll = useCallback((next: AppData) => setData(next), []);

  const resetAll = useCallback(() => {
    clearData();
    setData({
      version: 1,
      letters: [],
      dictionary: { feelings: [], coping: [], words: [], experiences: [], accomplishments: [] },
      contacts: { people: [], medical: [], safePlaces: "", safetyActions: "" },
      settings: { fontScale: "md", startLetterId: null },
    });
  }, []);

  const value = useMemo<Store>(
    () => ({
      data,
      ready,
      saveFailed,
      saveLetter,
      deleteLetter,
      moveLetter,
      saveEntry,
      deleteEntry,
      toggleFavorite,
      saveContacts,
      updateSettings,
      replaceAll,
      resetAll,
    }),
    [data, ready, saveFailed, saveLetter, deleteLetter, moveLetter, saveEntry, deleteEntry, toggleFavorite, saveContacts, updateSettings, replaceAll, resetAll],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

/** お気に入りを先に、その中では日付の新しい順 */
export function sortEntries(list: DictEntry[]): DictEntry[] {
  return [...list].sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.updatedAt - a.updatedAt;
  });
}
