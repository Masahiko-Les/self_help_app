"use client";

import {
  ArrowDown,
  ArrowUp,
  Download,
  LifeBuoy,
  Mail,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  ConfirmDialog,
  EmptyNote,
  LinkButton,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  Section,
  TextField,
} from "@/components/ui";
import { href, navigate } from "@/lib/router";
import { buildBackup, formatDate, newId, parseBackup, today } from "@/lib/storage";
import { useStore } from "@/lib/store";
import type { AppData, Contacts, FontScale, Letter } from "@/lib/types";

export function SettingsScreen({ route }: { route: string[] }) {
  const [, section, id] = route;
  if (section === "letters" && id === "new") return <LetterEditor key="new" />;
  if (section === "letters" && id) return <LetterEditor key={id} id={id} />;
  if (section === "letters") return <LetterManager />;
  if (section === "contacts") return <ContactsEditor />;
  return <SettingsHome />;
}

/* ---------- 設定トップ ---------- */

const FONT_OPTIONS: { value: FontScale; label: string }[] = [
  { value: "sm", label: "小" },
  { value: "md", label: "標準" },
  { value: "lg", label: "大" },
  { value: "xl", label: "特大" },
];

function SettingsHome() {
  const { data, updateSettings } = useStore();
  const contactCount = data.contacts.people.length + data.contacts.medical.length;

  return (
    <>
      <PageHeader title="設定" />
      <div className="px-5">
        <Section title="手紙の管理">
          <LinkButton to="/settings/letters" icon={Mail}>
            手紙の作成・編集・並べ替え
            <span className="ml-2 text-[13px] text-mist">{data.letters.length}通</span>
          </LinkButton>
        </Section>

        <Section
          title="頼れる人・相談先"
          description="苦しい時に連絡できる人や医療機関、安全に過ごせる場所を登録しておけます。登録した内容は「今すぐ人の助けを借りる」の画面に表示されます。"
        >
          <LinkButton to="/settings/contacts" icon={Users}>
            頼れる人・相談先の登録
            {contactCount > 0 && <span className="ml-2 text-[13px] text-mist">{contactCount}件</span>}
          </LinkButton>
        </Section>

        <Section title="文字の大きさ" description="手紙や辞典の文章の大きさを変えられます。">
          <div role="radiogroup" aria-label="文字の大きさ" className="night-panel grid grid-cols-4 gap-1 rounded-[14px] p-1">
            {FONT_OPTIONS.map((o) => {
              const on = data.settings.fontScale === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => updateSettings({ fontScale: o.value })}
                  className={`h-11 rounded-[10px] text-[15px] transition-colors ${on ? "bg-gold text-[#2a2117]" : "text-ivory"}`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
          <p className="parchment text-reading-sm mt-3 rounded-[12px] px-4 py-3">
            今日は結論を出さなくていい。
          </p>
        </Section>

        <DataManagement />

        <Section title="このアプリについて">
          <div className="night-panel space-y-3 rounded-[14px] px-4 py-4 text-[14px] leading-7 text-ivory/85">
            <p>このアプリは、医療や専門的な支援の代わりになるものではありません。</p>
            <p>
              このアプリには、利用する人を見守ったり、自動で救助を呼んだりする機能はありません。命の危険が迫っている時は、迷わず
              <a href="tel:119" className="mx-1 text-[#efc9c1] underline underline-offset-4">119</a>
              に電話してください。
            </p>
            <p>入力した内容は外部のサーバーには送信されず、この端末のブラウザ内にだけ保存されます。</p>
          </div>
        </Section>
      </div>
    </>
  );
}

/* ---------- データ管理 ---------- */

function DataManagement() {
  const { data, replaceAll, resetAll } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<AppData | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const exportJson = () => {
    const blob = new Blob([buildBackup(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `self-help-backup-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("バックアップファイルを書き出しました。");
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const parsed = parseBackup(text);
    if (fileRef.current) fileRef.current.value = "";
    if (!parsed) {
      setMessage("このファイルは読み込めませんでした。このアプリで書き出したJSONファイルを選んでください。");
      return;
    }
    setPending(parsed);
  };

  return (
    <Section title="データの管理">
      <div className="mb-4 rounded-[14px] border border-gold/25 bg-gold/5 px-4 py-4 text-[13.5px] leading-7 text-ivory/85">
        <p>
          データはこの端末のブラウザ（localStorage）に保存されています。ブラウザのデータ削除や機種変更で消えてしまうことがあるため、時々バックアップを取っておくと安心です。
        </p>
        <p className="mt-2">
          localStorageは暗号化された安全な保管庫ではありません。共有している端末では、他の人に見られる可能性があることにご注意ください。
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <SecondaryButton icon={Download} onClick={exportJson} className="justify-start">
          バックアップを書き出す（JSON）
        </SecondaryButton>
        <p className="px-1 pb-1 text-[13px] leading-6 text-[#e8c3bb]">
          ※ バックアップファイルには、手紙や気持ちの記録、連絡先などの個人的な情報が含まれます。保存場所や共有先に気をつけてください。
        </p>
        <SecondaryButton icon={Upload} onClick={() => fileRef.current?.click()} className="justify-start">
          バックアップから読み込む
        </SecondaryButton>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <SecondaryButton icon={Trash2} danger onClick={() => setConfirmReset(true)} className="mt-3 justify-start">
          すべてのデータを削除する
        </SecondaryButton>
      </div>

      {message && (
        <p role="status" className="mt-3 text-[14px] leading-7 text-gold">
          {message}
        </p>
      )}

      <ConfirmDialog
        open={pending !== null}
        title="バックアップを読み込みますか？"
        message={
          <>
            今この端末にあるデータは、読み込むバックアップの内容に置き換わります。
            {pending && (
              <span className="mt-2 block text-[14px] text-mist">
                手紙 {pending.letters.length}通・辞典{" "}
                {Object.values(pending.dictionary).reduce((n, l) => n + l.length, 0)}件
              </span>
            )}
          </>
        }
        confirmLabel="読み込む"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) replaceAll(pending);
          setPending(null);
          setMessage("バックアップを読み込みました。");
        }}
      />
      <ConfirmDialog
        open={confirmReset}
        title="すべてのデータを削除しますか？"
        message="手紙、自助辞典、頼れる人・相談先、表示設定がこの端末から削除されます。元に戻すことはできません。必要であれば、先にバックアップを書き出してください。"
        confirmLabel="すべて削除する"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAll();
          setConfirmReset(false);
          setMessage("すべてのデータを削除しました。");
        }}
      />
    </Section>
  );
}

/* ---------- 手紙の管理 ---------- */

function LetterManager() {
  const { data, moveLetter, updateSettings } = useStore();
  const letters = data.letters;
  const startId = data.settings.startLetterId ?? letters[0]?.id;

  return (
    <>
      <PageHeader title="手紙の管理" back="/settings" backLabel="設定" showHelp={false} />
      <div className="px-5">
        <PrimaryButton icon={Plus} onClick={() => navigate("/settings/letters/new")} className="mb-6 w-full">
          新しい手紙を書く
        </PrimaryButton>

        {letters.length === 0 ? (
          <EmptyNote>まだ手紙がありません。</EmptyNote>
        ) : (
          <ul className="flex flex-col gap-3">
            {letters.map((l, i) => (
              <li key={l.id} className="night-panel rounded-[15px] p-4">
                <a href={href(`/settings/letters/${l.id}`)} className="block">
                  <span className="flex items-center gap-2 text-[16px] text-ivory">
                    {l.title || "無題の手紙"}
                    {l.sample && <span className="rounded-full border border-muted/50 px-2 py-px text-[11.5px] text-mist">サンプル</span>}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[13.5px] leading-6 text-mist">{l.body}</span>
                  <span className="mt-1 block text-[12px] text-muted">{formatDate(l.date)}</span>
                </a>
                <div className="mt-3 flex items-center gap-2 border-t border-gold/10 pt-3">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={startId === l.id}
                    onClick={() => updateSettings({ startLetterId: l.id })}
                    className={`flex h-10 flex-1 items-center gap-2 rounded-[10px] px-2 text-left text-[13.5px] ${startId === l.id ? "text-gold" : "text-mist"}`}
                  >
                    <span
                      aria-hidden
                      className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border ${startId === l.id ? "border-gold" : "border-mist/60"}`}
                    >
                      {startId === l.id && <span className="h-2.5 w-2.5 rounded-full bg-gold" />}
                    </span>
                    起動時に最初に表示
                  </button>
                  <button
                    type="button"
                    aria-label="上へ移動"
                    disabled={i === 0}
                    onClick={() => moveLetter(l.id, -1)}
                    className="night-button flex h-10 w-10 items-center justify-center rounded-[10px] disabled:opacity-30"
                  >
                    <ArrowUp size={18} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    aria-label="下へ移動"
                    disabled={i === letters.length - 1}
                    onClick={() => moveLetter(l.id, 1)}
                    className="night-button flex h-10 w-10 items-center justify-center rounded-[10px] disabled:opacity-30"
                  >
                    <ArrowDown size={18} strokeWidth={1.6} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function LetterEditor({ id }: { id?: string }) {
  const { data, saveLetter, deleteLetter } = useStore();
  const existing = id ? data.letters.find((l) => l.id === id) : undefined;
  const [draft, setDraft] = useState<Omit<Letter, "id">>(() => ({
    title: existing?.title ?? "",
    body: existing?.body ?? "",
    sender: existing?.sender ?? "心が穏やかな私より",
    date: existing?.date ?? today(),
  }));
  const [confirming, setConfirming] = useState(false);

  if (id && !existing) {
    return (
      <>
        <PageHeader title="手紙" back="/settings/letters" backLabel="手紙の管理" showHelp={false} />
        <div className="px-5">
          <EmptyNote>この手紙は見つかりませんでした。</EmptyNote>
        </div>
      </>
    );
  }

  const canSave = draft.title.trim() !== "" || draft.body.trim() !== "";
  const set = (k: keyof typeof draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <>
      <PageHeader title={existing ? "手紙を編集" : "新しい手紙"} back="/settings/letters" backLabel="やめる" showHelp={false} />
      <form
        className="px-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!canSave) return;
          saveLetter({ ...draft, id: existing?.id });
          navigate("/settings/letters", { replace: true });
        }}
      >
        {!existing && (
          <p className="mb-6 text-[14px] leading-7 text-mist">
            苦しい時の自分が読むことを思い浮かべながら、責めない言葉で書いてみてください。
          </p>
        )}
        <TextField label="タイトル" value={draft.title} onChange={set("title")} placeholder="例：過去の私からの手紙" />
        <TextField label="本文" value={draft.body} onChange={set("body")} multiline rows={10} />
        <TextField label="差出人" value={draft.sender} onChange={set("sender")} />
        <TextField label="作成日" type="date" value={draft.date} onChange={(v) => set("date")(v || today())} />

        <div className="mt-2 mb-4 flex flex-col gap-2.5">
          <PrimaryButton type="submit" disabled={!canSave}>
            保存する
          </PrimaryButton>
          {existing && (
            <SecondaryButton icon={Trash2} danger onClick={() => setConfirming(true)}>
              この手紙を削除する
            </SecondaryButton>
          )}
          <a href={href("/settings/letters")} className="flex h-12 items-center justify-center text-[15px] text-mist">
            やめる
          </a>
        </div>
      </form>

      <ConfirmDialog
        open={confirming}
        title="この手紙を削除しますか？"
        message="削除すると元に戻せません。"
        confirmLabel="削除する"
        danger
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          if (existing) deleteLetter(existing.id);
          navigate("/settings/letters", { replace: true });
        }}
      />
    </>
  );
}

/* ---------- 頼れる人・相談先 ---------- */

function ContactsEditor() {
  const { data, saveContacts } = useStore();
  const draft = data.contacts;
  // 入力のたびに自動保存する（保存し忘れを防ぐ）
  const update = (fn: (c: Contacts) => Contacts) => saveContacts(fn(draft));

  return (
    <>
      <PageHeader title="頼れる人・相談先" back="/settings" backLabel="設定" />
      <div className="px-5">
        <p className="mb-6 text-[14px] leading-7 text-mist">
          ここに登録した内容は「今すぐ人の助けを借りる」の画面に表示され、電話番号はそのまま発信できます。入力した内容は自動で保存されます。
        </p>

        <Section
          title="頼れる人"
          action={
            <button
              type="button"
              onClick={() =>
                update((c) => ({ ...c, people: [...c.people, { id: newId(), name: "", phone: "", method: "", note: "" }] }))
              }
              className="flex h-9 items-center gap-1 rounded-full border border-gold/40 px-3 text-[13.5px] text-gold"
            >
              <Plus size={16} aria-hidden />
              追加
            </button>
          }
        >
          {draft.people.length === 0 && <EmptyNote>まだ登録がありません。</EmptyNote>}
          {draft.people.map((p, i) => (
            <div key={p.id} className="night-panel mb-3 rounded-[15px] px-4 pt-4 pb-1">
              <TextField
                label="名前"
                value={p.name}
                onChange={(v) => update((c) => ({ ...c, people: c.people.map((x, j) => (j === i ? { ...x, name: v } : x)) }))}
              />
              <TextField
                label="電話番号"
                type="tel"
                inputMode="tel"
                value={p.phone}
                onChange={(v) => update((c) => ({ ...c, people: c.people.map((x, j) => (j === i ? { ...x, phone: v } : x)) }))}
              />
              <TextField
                label="連絡方法"
                placeholder="例：LINEでメッセージ、夜は電話でも大丈夫"
                value={p.method}
                onChange={(v) => update((c) => ({ ...c, people: c.people.map((x, j) => (j === i ? { ...x, method: v } : x)) }))}
              />
              <RemoveRow onRemove={() => update((c) => ({ ...c, people: c.people.filter((_, j) => j !== i) }))} />
            </div>
          ))}
        </Section>

        <Section
          title="医療機関"
          action={
            <button
              type="button"
              onClick={() => update((c) => ({ ...c, medical: [...c.medical, { id: newId(), name: "", phone: "", note: "" }] }))}
              className="flex h-9 items-center gap-1 rounded-full border border-gold/40 px-3 text-[13.5px] text-gold"
            >
              <Plus size={16} aria-hidden />
              追加
            </button>
          }
        >
          {draft.medical.length === 0 && <EmptyNote>まだ登録がありません。</EmptyNote>}
          {draft.medical.map((m, i) => (
            <div key={m.id} className="night-panel mb-3 rounded-[15px] px-4 pt-4 pb-1">
              <TextField
                label="医療機関の名前"
                value={m.name}
                onChange={(v) => update((c) => ({ ...c, medical: c.medical.map((x, j) => (j === i ? { ...x, name: v } : x)) }))}
              />
              <TextField
                label="電話番号"
                type="tel"
                inputMode="tel"
                value={m.phone}
                onChange={(v) => update((c) => ({ ...c, medical: c.medical.map((x, j) => (j === i ? { ...x, phone: v } : x)) }))}
              />
              <TextField
                label="メモ（診察時間・担当の先生など）"
                value={m.note}
                onChange={(v) => update((c) => ({ ...c, medical: c.medical.map((x, j) => (j === i ? { ...x, note: v } : x)) }))}
              />
              <RemoveRow onRemove={() => update((c) => ({ ...c, medical: c.medical.filter((_, j) => j !== i) }))} />
            </div>
          ))}
        </Section>

        <Section title="安全に過ごせる場所">
          <TextField
            label="安全に過ごせる場所"
            multiline
            placeholder="例：近所の図書館、実家のリビング"
            value={draft.safePlaces}
            onChange={(v) => update((c) => ({ ...c, safePlaces: v }))}
          />
        </Section>

        <Section title="自分の安全を確保するための行動">
          <TextField
            label="自分の安全を確保するための行動"
            multiline
            placeholder="例：危ない物を手の届かない場所に置く、人のいる場所へ行く"
            value={draft.safetyActions}
            onChange={(v) => update((c) => ({ ...c, safetyActions: v }))}
          />
        </Section>

        <a href={href("/help")} className="mb-6 flex h-12 items-center justify-center gap-2 text-[15px] text-mist underline underline-offset-4">
          <LifeBuoy size={16} aria-hidden />
          相談先の画面で確認する
        </a>
      </div>
    </>
  );
}

function RemoveRow({ onRemove }: { onRemove: () => void }) {
  return (
    <div className="-mt-1 mb-2 flex justify-end">
      <button type="button" onClick={onRemove} className="flex h-10 items-center gap-1.5 px-2 text-[13.5px] text-[#e7b8b0]">
        <Trash2 size={16} aria-hidden />
        この項目を削除
      </button>
    </div>
  );
}
