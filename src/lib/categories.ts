import type { CategoryKey } from "./types";

export interface FieldDef {
  key: string;
  label: string;
  multiline?: boolean;
  placeholder?: string;
}

export interface CategoryDef {
  key: CategoryKey;
  name: string;
  short: string;
  description: string;
  /** 一覧で見出しとして使う項目 */
  titleField: string;
  /** 一覧で抜粋として使う項目 */
  previewField: string;
  fields: FieldDef[];
  dateLabel: string;
  /** 入力画面の最初に添える一言 */
  note?: string;
  /** 新規作成時に選べる例 */
  examples?: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    key: "feelings",
    name: "死にたい気持ち",
    short: "気持ち",
    description: "自分の感情や傾向を、穏やかな時に整理しておく場所",
    titleField: "title",
    previewField: "feeling",
    dateLabel: "登録日",
    note: "書けるときに、書けることだけで大丈夫です。空欄のままでも構いません。",
    fields: [
      { key: "title", label: "タイトル", placeholder: "例：夜になると重くなる気持ち" },
      { key: "feeling", label: "どのような気持ちになるか", multiline: true },
      { key: "when", label: "どのような時に生じやすいか", multiline: true },
      { key: "insight", label: "自分自身について気づいたこと", multiline: true },
    ],
  },
  {
    key: "coping",
    name: "気持ちを落ち着かせる対処法",
    short: "対処法",
    description: "自分にとって効果のあった対処法",
    titleField: "name",
    previewField: "detail",
    dateLabel: "登録日",
    examples: [
      "ランニング",
      "散歩",
      "読書",
      "祈り",
      "信頼できる人と話す",
      "温かい飲み物を飲む",
      "静かな場所で休む",
    ],
    fields: [
      { key: "name", label: "対処法の名称", placeholder: "例：散歩" },
      { key: "detail", label: "具体的な内容", multiline: true },
      { key: "helpfulWhen", label: "どのような時に役立ったか", multiline: true },
      { key: "change", label: "実践して感じた変化", multiline: true },
    ],
  },
  {
    key: "words",
    name: "心に響いた言葉",
    short: "言葉",
    description: "本の一節や、自分を支えてくれた言葉・考え方",
    titleField: "text",
    previewField: "author",
    dateLabel: "登録日",
    fields: [
      { key: "text", label: "言葉・文章", multiline: true },
      { key: "author", label: "著者・発言者（任意）" },
      { key: "source", label: "出典（任意）" },
      { key: "why", label: "なぜ心に響いたか", multiline: true },
    ],
  },
  {
    key: "experiences",
    name: "過去に救われた体験",
    short: "体験",
    description: "苦しい状態から、少しでも心が楽になった体験",
    titleField: "title",
    previewField: "situation",
    dateLabel: "体験した日付",
    fields: [
      { key: "title", label: "タイトル", placeholder: "例：ランニングで心が穏やかになった日" },
      { key: "situation", label: "当時の状況", multiline: true },
      { key: "whatHelped", label: "何が自分を助けてくれたか", multiline: true },
      { key: "change", label: "気持ちがどのように変化したか", multiline: true },
    ],
  },
  {
    key: "accomplishments",
    name: "できたことメモ",
    short: "できたこと",
    description: "小さなできたことを書き溜めて、自分を認める場所",
    titleField: "what",
    previewField: "feeling",
    dateLabel: "日付",
    note: "どんなに小さなことでも大丈夫です。「起きられた」「ご飯を食べた」も立派なできたことです。",
    examples: [
      "朝、起きられた",
      "ご飯を食べた",
      "お風呂に入った",
      "外に出られた",
      "人にあいさつできた",
      "休むことを選べた",
    ],
    fields: [
      { key: "what", label: "できたこと", placeholder: "例：朝、起きられた" },
      { key: "situation", label: "その時の状況", multiline: true },
      { key: "feeling", label: "自分にかけたい言葉・感じたこと", multiline: true },
    ],
  },
];

export function getCategory(key: string): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.key === key);
}

export function isCategoryKey(key: string): key is CategoryKey {
  return CATEGORIES.some((c) => c.key === key);
}
