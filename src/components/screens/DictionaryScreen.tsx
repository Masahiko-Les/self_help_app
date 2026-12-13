"use client";

import {
  ChevronRight,
  CloudMoon,
  Heart,
  LifeBuoy,
  Pencil,
  Plus,
  Sparkles,
  Sprout,
  Star,
  Sunrise,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import {
  ConfirmDialog,
  EmptyNote,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  TextField,
} from "@/components/ui";
import { CATEGORIES, getCategory, type CategoryDef } from "@/lib/categories";
import { href, navigate } from "@/lib/router";
import { formatDate, today } from "@/lib/storage";
import { sortEntries, useStore } from "@/lib/store";
import type { CategoryKey, DictEntry } from "@/lib/types";

export const CATEGORY_ICONS: Record<CategoryKey, LucideIcon> = {
  feelings: CloudMoon,
  coping: Sprout,
  words: Heart,
  experiences: Sunrise,
  accomplishments: Sparkles,
};

export function DictionaryScreen({ route }: { route: string[] }) {
  const [, catKey, idOrNew, action] = route;
  const cat = catKey ? getCategory(catKey) : undefined;
  if (!cat) return <DictionaryHome />;
  if (idOrNew === "new") return <EntryForm key="new" cat={cat} />;
  if (idOrNew && action === "edit") return <EntryForm key={idOrNew} cat={cat} id={idOrNew} />;
  if (idOrNew) return <EntryDetail cat={cat} id={idOrNew} />;
  return <CategoryList cat={cat} />;
}

/* ---------- 自助メモのトップ ---------- */

function DictionaryHome() {
  const { data } = useStore();
  return (
    <>
      <PageHeader title="自助メモ" />
      <div className="px-5">
        <p className="mb-6 text-[14.5px] leading-7 text-mist">
          心が穏やかな時の自分が、未来の自分のために残しておく知恵の場所です。
        </p>
        <ul className="flex flex-col gap-3">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c.key];
            const count = data.dictionary[c.key].length;
            return (
              <li key={c.key}>
                <a
                  href={href(`/dictionary/${c.key}`)}
                  className="night-panel press flex items-center gap-4 rounded-[15px] px-4 py-4"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-night/40 text-gold">
                    <Icon size={23} strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16.5px] tracking-[0.04em] text-ivory">{c.name}</span>
                    <span className="mt-1 block text-[13px] leading-6 text-mist">{c.description}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-[14px] text-gold">
                    {count}
                    <span className="text-[12px] text-mist">件</span>
                    <ChevronRight size={18} strokeWidth={1.6} className="ml-1 text-mist" aria-hidden />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

/* ---------- 一覧 ---------- */

function entryTitle(cat: CategoryDef, e: DictEntry): string {
  const t = e.values[cat.titleField]?.trim();
  if (t) return t;
  const firstFilled = cat.fields.map((f) => e.values[f.key]?.trim()).find(Boolean);
  return firstFilled || "（無題）";
}

function CategoryList({ cat }: { cat: CategoryDef }) {
  const { data, toggleFavorite } = useStore();
  const list = sortEntries(data.dictionary[cat.key]);
  const Icon = CATEGORY_ICONS[cat.key];

  return (
    <>
      <PageHeader title={cat.name} back="/dictionary" backLabel="自助メモ" />
      <div className="px-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[14px] text-mist">
            <Icon size={18} strokeWidth={1.5} className="text-gold" aria-hidden />
            登録 {list.length} 件
          </p>
          <a
            href={href(`/dictionary/${cat.key}/new`)}
            className="press flex h-10 items-center gap-1.5 rounded-full border border-gold/40 px-4 text-[14.5px] text-gold"
          >
            <Plus size={17} strokeWidth={1.7} aria-hidden />
            新しく書く
          </a>
        </div>

        {cat.key === "feelings" && (
          <div className="mb-5 rounded-[14px] border border-rose-line/40 bg-rose/15 px-4 py-4 text-[14px] leading-7 text-ivory/90">
            ここは、心が少し落ち着いている時に、気持ちの傾向を整理しておく場所です。今つらい時は、書かなくて大丈夫です。
            <a href={href("/help")} className="mt-2 flex items-center gap-1.5 text-[#efc9c1] underline underline-offset-4">
              <LifeBuoy size={16} strokeWidth={1.7} aria-hidden />
              人の助けを借りる
            </a>
          </div>
        )}

        {list.length === 0 ? (
          <EmptyNote>
            まだ登録がありません。
            <br />
            思いついた時に、少しずつ書き足していけます。
          </EmptyNote>
        ) : (
          <ul className="flex flex-col gap-3">
            {list.map((e) => (
              <li key={e.id} className="night-panel flex items-stretch rounded-[15px]">
                <a href={href(`/dictionary/${cat.key}/${e.id}`)} className="min-w-0 flex-1 py-4 pl-4">
                  <span className="text-reading-sm line-clamp-2 block whitespace-pre-line text-ivory">
                    {cat.key === "words" ? `「${entryTitle(cat, e)}」` : entryTitle(cat, e)}
                  </span>
                  {e.values[cat.previewField]?.trim() && (
                    <span className="mt-1 line-clamp-2 block text-[13.5px] leading-6 text-mist">
                      {cat.key === "words" ? `― ${e.values[cat.previewField]}` : e.values[cat.previewField]}
                    </span>
                  )}
                  <span className="mt-2 flex items-center gap-2 text-[12px] text-muted">
                    {formatDate(e.date)}
                    {e.sample && <span className="rounded-full border border-muted/50 px-2 py-px">サンプル</span>}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => toggleFavorite(cat.key, e.id)}
                  aria-label={e.favorite ? "お気に入りから外す" : "お気に入りに登録"}
                  aria-pressed={e.favorite}
                  className="flex w-14 shrink-0 items-start justify-center pt-4"
                >
                  <Star
                    size={21}
                    strokeWidth={1.5}
                    className={e.favorite ? "fill-gold text-gold" : "text-muted"}
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

/* ---------- 詳細 ---------- */

function EntryDetail({ cat, id }: { cat: CategoryDef; id: string }) {
  const { data, ready, toggleFavorite, deleteEntry } = useStore();
  const [confirming, setConfirming] = useState(false);
  const entry = data.dictionary[cat.key].find((e) => e.id === id);

  if (!entry) {
    return (
      <>
        <PageHeader title={cat.name} back={`/dictionary/${cat.key}`} backLabel="一覧" />
        <div className="px-5">{ready && <EmptyNote>この記録は見つかりませんでした。</EmptyNote>}</div>
      </>
    );
  }

  const isWords = cat.key === "words";

  return (
    <>
      <PageHeader title={cat.name} back={`/dictionary/${cat.key}`} backLabel="一覧" />
      <div className="px-5">
        <article className="parchment fade-in px-[26px] py-7">
          {entry.sample && (
            <p className="mb-2 text-center text-[12px] tracking-[0.2em] text-ink/55">― サンプル ―</p>
          )}
          {isWords ? (
            <>
              <p className="text-letter-title text-center leading-loose tracking-[0.05em] whitespace-pre-wrap">
                {entry.values.text || "（言葉は未記入です）"}
              </p>
              {(entry.values.author || entry.values.source) && (
                <p className="text-letter-sender mt-4 text-right">
                  ― {[entry.values.author, entry.values.source && `『${entry.values.source}』`].filter(Boolean).join(" ")}
                </p>
              )}
              {entry.values.why && (
                <>
                  <div className="parchment-rule my-6" />
                  <h3 className="mb-1 text-[13.5px] tracking-[0.08em] text-ink/70">なぜ心に響いたか</h3>
                  <p className="text-reading whitespace-pre-wrap">{entry.values.why}</p>
                </>
              )}
            </>
          ) : (
            <>
              <h2 className="text-letter-title text-center font-medium tracking-[0.06em]">{entryTitle(cat, entry)}</h2>
              <div className="parchment-rule mx-auto mt-4 mb-5 w-[82%]" />
              {cat.fields
                .filter((f) => f.key !== cat.titleField && entry.values[f.key]?.trim())
                .map((f) => (
                  <section key={f.key} className="mb-5 last:mb-0">
                    <h3 className="mb-1 text-[13.5px] tracking-[0.08em] text-ink/70">{f.label}</h3>
                    <p className="text-reading whitespace-pre-wrap">{entry.values[f.key]}</p>
                  </section>
                ))}
            </>
          )}
          <p className="mt-6 text-right text-[12.5px] text-ink/55">
            {cat.dateLabel}：{formatDate(entry.date)}
          </p>
        </article>

        <div className="mt-5 grid grid-cols-[1.25fr_1fr_1fr] gap-2.5">
          <SecondaryButton
            icon={Star}
            onClick={() => toggleFavorite(cat.key, entry.id)}
            className={`!gap-1.5 !px-2 whitespace-nowrap ${entry.favorite ? "!text-gold [&_svg]:fill-gold" : ""}`}
          >
            <span className="text-[14px]">お気に入り</span>
          </SecondaryButton>
          <SecondaryButton icon={Pencil} onClick={() => navigate(`/dictionary/${cat.key}/${entry.id}/edit`)}>
            編集
          </SecondaryButton>
          <SecondaryButton icon={Trash2} danger onClick={() => setConfirming(true)}>
            削除
          </SecondaryButton>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        title="この記録を削除しますか？"
        message="削除すると元に戻せません。"
        confirmLabel="削除する"
        danger
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          deleteEntry(cat.key, entry.id);
          navigate(`/dictionary/${cat.key}`, { replace: true });
        }}
      />
    </>
  );
}

/* ---------- 登録・編集 ---------- */

function EntryForm({ cat, id }: { cat: CategoryDef; id?: string }) {
  const { data, ready, saveEntry } = useStore();
  const existing = id ? data.dictionary[cat.key].find((e) => e.id === id) : undefined;

  if (id && !existing) {
    return (
      <>
        <PageHeader title="編集" back={`/dictionary/${cat.key}`} backLabel="一覧" />
        <div className="px-5">{ready && <EmptyNote>この記録は見つかりませんでした。</EmptyNote>}</div>
      </>
    );
  }

  return (
    <EntryFormInner
      cat={cat}
      existing={existing}
      onSave={(date, values) => {
        const savedId = saveEntry(cat.key, { id, date, values });
        navigate(`/dictionary/${cat.key}/${savedId}`, { replace: true });
      }}
    />
  );
}

function EntryFormInner({
  cat,
  existing,
  onSave,
}: {
  cat: CategoryDef;
  existing?: DictEntry;
  onSave: (date: string, values: Record<string, string>) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(cat.fields.map((f) => [f.key, existing?.values[f.key] ?? ""])),
  );
  const [date, setDate] = useState(existing?.date ?? today());
  const hasContent = Object.values(values).some((v) => v.trim());
  const backTo = existing ? `/dictionary/${cat.key}/${existing.id}` : `/dictionary/${cat.key}`;

  return (
    <>
      <PageHeader title={existing ? "編集" : `${cat.short}を書く`} back={backTo} backLabel="やめる" showHelp={cat.key === "feelings"} />
      <form
        className="px-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (hasContent) onSave(date, values);
        }}
      >
        <p className="mb-6 text-[14px] leading-7 text-mist">
          {cat.note ?? "すべて任意です。書きたいところだけで大丈夫です。"}
        </p>

        {cat.examples && !existing && (
          <div className="mb-6">
            <p className="mb-2 text-[13.5px] text-mist">例から選ぶ</p>
            <div className="flex flex-wrap gap-2">
              {cat.examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setValues((v) => ({ ...v, [cat.titleField]: ex }))}
                  className={`press rounded-full border px-3.5 py-2 text-[14px] ${
                    values[cat.titleField] === ex ? "border-gold bg-gold/15 text-gold" : "border-gold/25 text-ivory/90"
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {cat.fields.map((f) => (
          <TextField
            key={f.key}
            label={f.label}
            value={values[f.key]}
            multiline={f.multiline}
            placeholder={f.placeholder}
            onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))}
          />
        ))}
        <TextField label={cat.dateLabel} type="date" value={date} onChange={(v) => setDate(v || today())} />

        <div className="mt-2 mb-4 flex flex-col gap-2.5">
          <PrimaryButton type="submit" disabled={!hasContent}>
            保存する
          </PrimaryButton>
          {!hasContent && <p className="text-center text-[13px] text-mist">どこか一つ書くと保存できます。</p>}
          <a href={href(backTo)} className="flex h-12 items-center justify-center text-[15px] text-mist">
            やめる
          </a>
        </div>
      </form>
    </>
  );
}
