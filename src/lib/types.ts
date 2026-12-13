export type CategoryKey = "feelings" | "coping" | "words" | "experiences" | "accomplishments";

export interface Letter {
  id: string;
  title: string;
  body: string;
  sender: string;
  /** 作成日 YYYY-MM-DD */
  date: string;
  /** サンプルの手紙（編集すると外れる） */
  sample?: boolean;
}

export interface DictEntry {
  id: string;
  favorite: boolean;
  /** 登録日・体験した日付 YYYY-MM-DD */
  date: string;
  values: Record<string, string>;
  createdAt: number;
  updatedAt: number;
  sample?: boolean;
}

export interface Person {
  id: string;
  name: string;
  phone: string;
  method: string;
  note: string;
}

export interface MedicalInstitution {
  id: string;
  name: string;
  phone: string;
  note: string;
}

export interface Contacts {
  people: Person[];
  medical: MedicalInstitution[];
  safePlaces: string;
  safetyActions: string;
}

export type FontScale = "sm" | "md" | "lg" | "xl";

export interface Settings {
  fontScale: FontScale;
  startLetterId: string | null;
}

export interface AppData {
  version: 1;
  letters: Letter[];
  dictionary: Record<CategoryKey, DictEntry[]>;
  contacts: Contacts;
  settings: Settings;
}
