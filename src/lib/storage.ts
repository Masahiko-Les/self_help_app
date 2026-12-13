import { CATEGORIES } from "./categories";
import type {
  AppData,
  CategoryKey,
  Contacts,
  DictEntry,
  FontScale,
  Letter,
  MedicalInstitution,
  Person,
} from "./types";

export const STORAGE_KEY = "self-help-app:data:v1";

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function formatDate(date: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return date;
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

export const SAMPLE_LETTER_ID = "sample-letter";

export function createDefaultData(): AppData {
  const now = Date.now();
  const date = today();
  const sampleEntry = (id: string, values: Record<string, string>): DictEntry => ({
    id,
    favorite: false,
    date,
    values,
    createdAt: now,
    updatedAt: now,
    sample: true,
  });
  return {
    version: 1,
    letters: [
      {
        id: SAMPLE_LETTER_ID,
        title: "過去の私からの手紙",
        body: "今はとても苦しいと思う。\n\nでも、前にも少し楽になれた日があった。\n\n今日は結論を出さなくていい。\n\nまずは少し休もう。",
        sender: "心が穏やかな私より",
        date,
        sample: true,
      },
    ],
    dictionary: {
      feelings: [],
      coping: [
        sampleEntry("sample-coping", {
          name: "温かい飲み物を飲む",
          detail: "お湯を沸かして、ゆっくり温かいお茶を飲む。",
          helpfulWhen: "夜、考えが止まらなくなった時。",
          change: "体が少し温まって、呼吸がゆっくりになった。",
        }),
      ],
      words: [
        sampleEntry("sample-words", {
          text: "今日は結論を出さなくていい。",
          author: "心が穏やかな私",
          source: "",
          why: "苦しい時ほど、急いで決めなくていいと思い出せるから。",
        }),
      ],
      accomplishments: [],
      experiences: [
        sampleEntry("sample-experience", {
          title: "ランニングで心が穏やかになった日",
          situation: "夜勤明けで、心が満たされなかった。",
          whatHelped: "30分間ランニングをしたら、生きていてよかったという感覚が得られた。",
          change:
            "世界中の人たちに幸せになってほしいと、心の底から祈った。\n心がすごく穏やかになった。",
        }),
      ],
    },
    contacts: { people: [], medical: [], safePlaces: "", safetyActions: "" },
    settings: { fontScale: "md", startLetterId: null },
  };
}

/* ---------- 読み込み時・インポート時の検証 ---------- */

const str = (v: unknown, max = 20000): string =>
  typeof v === "string" ? v.slice(0, max) : "";
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const dateStr = (v: unknown): string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : today();
const idStr = (v: unknown): string =>
  typeof v === "string" && v.length > 0 && v.length < 100 ? v : newId();

function sanitizeLetter(v: unknown): Letter | null {
  if (!isObj(v)) return null;
  return {
    id: idStr(v.id),
    title: str(v.title, 200),
    body: str(v.body),
    sender: str(v.sender, 200),
    date: dateStr(v.date),
    ...(v.sample === true ? { sample: true } : {}),
  };
}

function sanitizeEntry(v: unknown, fieldKeys: string[]): DictEntry | null {
  if (!isObj(v)) return null;
  const rawValues = isObj(v.values) ? v.values : {};
  const values: Record<string, string> = {};
  for (const k of fieldKeys) values[k] = str(rawValues[k]);
  const now = Date.now();
  return {
    id: idStr(v.id),
    favorite: v.favorite === true,
    date: dateStr(v.date),
    values,
    createdAt: typeof v.createdAt === "number" ? v.createdAt : now,
    updatedAt: typeof v.updatedAt === "number" ? v.updatedAt : now,
    ...(v.sample === true ? { sample: true } : {}),
  };
}

function sanitizeContacts(v: unknown): Contacts {
  const c = isObj(v) ? v : {};
  return {
    people: arr(c.people)
      .filter(isObj)
      .map(
        (p): Person => ({
          id: idStr(p.id),
          name: str(p.name, 200),
          phone: str(p.phone, 50),
          method: str(p.method, 500),
          note: str(p.note, 2000),
        }),
      ),
    medical: arr(c.medical)
      .filter(isObj)
      .map(
        (m): MedicalInstitution => ({
          id: idStr(m.id),
          name: str(m.name, 200),
          phone: str(m.phone, 50),
          note: str(m.note, 2000),
        }),
      ),
    safePlaces: str(c.safePlaces),
    safetyActions: str(c.safetyActions),
  };
}

const FONT_SCALES: FontScale[] = ["sm", "md", "lg", "xl"];

/** 不明な値を安全な AppData に整える。形式が明らかに違う場合は null。 */
export function sanitizeData(raw: unknown): AppData | null {
  if (!isObj(raw)) return null;
  if (!Array.isArray(raw.letters) || !isObj(raw.dictionary)) return null;
  const dictRaw = raw.dictionary;
  const dictionary = {} as Record<CategoryKey, DictEntry[]>;
  for (const cat of CATEGORIES) {
    const keys = cat.fields.map((f) => f.key);
    dictionary[cat.key] = arr(dictRaw[cat.key])
      .map((e) => sanitizeEntry(e, keys))
      .filter((e): e is DictEntry => e !== null);
  }
  const letters = raw.letters
    .map(sanitizeLetter)
    .filter((l): l is Letter => l !== null);
  const s = isObj(raw.settings) ? raw.settings : {};
  const fontScale = FONT_SCALES.includes(s.fontScale as FontScale)
    ? (s.fontScale as FontScale)
    : "md";
  const startLetterId =
    typeof s.startLetterId === "string" &&
    letters.some((l) => l.id === s.startLetterId)
      ? s.startLetterId
      : null;
  return {
    version: 1,
    letters,
    dictionary,
    contacts: sanitizeContacts(raw.contacts),
    settings: { fontScale, startLetterId },
  };
}

export function loadData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = sanitizeData(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch {
    // 読み込めない場合は初期データで開く
  }
  return createDefaultData();
}

/** 保存に成功したら true */
export function saveData(data: AppData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

/* ---------- バックアップ ---------- */

export interface BackupFile {
  app: "self-help-app";
  exportedAt: string;
  data: AppData;
}

export function buildBackup(data: AppData): string {
  const file: BackupFile = {
    app: "self-help-app",
    exportedAt: new Date().toISOString(),
    data,
  };
  return JSON.stringify(file, null, 2);
}

export function parseBackup(text: string): AppData | null {
  try {
    const json: unknown = JSON.parse(text);
    if (isObj(json) && json.app === "self-help-app") {
      return sanitizeData(json.data);
    }
    return sanitizeData(json);
  } catch {
    return null;
  }
}
