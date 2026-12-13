"use client";

import { ExternalLink, Hospital, MapPin, MessageCircle, Phone, ShieldCheck, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader, Section } from "@/components/ui";
import {
  CHAT_SERVICES,
  CHILD_HOTLINES,
  HOTLINES_CHECKED_AT,
  MHLW_TEL_URL,
  MHLW_URL,
  PHONE_HOTLINES,
  telHref,
  type Hotline,
} from "@/lib/hotlines";
import { href } from "@/lib/router";
import { useStore } from "@/lib/store";

export function HelpScreen() {
  const { data } = useStore();
  const { people, medical, safePlaces, safetyActions } = data.contacts;
  const hasOwn =
    people.some((p) => p.name.trim() || p.phone.trim()) ||
    medical.some((m) => m.name.trim() || m.phone.trim()) ||
    safePlaces.trim() !== "" ||
    safetyActions.trim() !== "";

  return (
    <>
      <PageHeader title="人の助けを借りる" back="/" backLabel="手紙" showHelp={false} />
      <div className="px-5">
        <p className="mb-4 text-[15px] leading-7 text-ivory/90">
          一人で抱えなくて大丈夫です。誰かに話すことは、弱さではありません。
        </p>

        {/* 緊急 */}
        <section className="mb-8 rounded-[16px] border border-rose-line/70 bg-rose/25 p-4">
          <h2 className="text-[16.5px] font-medium tracking-[0.04em] text-ivory">命の危険が迫っている時</h2>
          <p className="mt-1 text-[14px] leading-7 text-ivory/85">
            自分を傷つけてしまいそうな時、すでに傷つけてしまった時は、ためらわずに救急車を呼んでください。
          </p>
          <a
            href="tel:119"
            className="rose-button mt-3 flex h-[60px] items-center justify-center gap-3 rounded-[14px] text-[20px] tracking-[0.08em] text-ivory"
          >
            <Phone size={22} strokeWidth={1.8} aria-hidden />
            119 に電話する
          </a>
        </section>

        {/* 自分で登録した相手（登録がある時だけ先頭に） */}
        {hasOwn && <OwnContacts />}

        {/* 公的な相談窓口 */}
        <Section
          title="電話で相談する"
          description="話を聴いてくれる公的な相談窓口です。つながりにくい時は、時間をおいてかけ直すか、別の窓口も試してみてください。"
        >
          <div className="flex flex-col gap-3">
            {PHONE_HOTLINES.map((h) => (
              <HotlineCard key={h.name} hotline={h} />
            ))}
          </div>
        </Section>

        <Section title="文字で相談する（SNS・チャット）" description="声に出すのがつらい時は、文字で相談できる窓口もあります。">
          <div className="flex flex-col gap-3">
            {CHAT_SERVICES.map((c) => (
              <a
                key={c.name}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="night-panel press flex items-start gap-3 rounded-[15px] px-4 py-4"
              >
                <MessageCircle size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] text-ivory">{c.name}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-6 text-mist">{c.org}</span>
                  <span className="mt-1 block text-[13.5px] leading-6 text-ivory/85">{c.hours}</span>
                </span>
                <ExternalLink size={17} strokeWidth={1.6} className="mt-1 shrink-0 text-mist" aria-label="外部サイト" />
              </a>
            ))}
          </div>
        </Section>

        <Section title="子ども・若い人の相談窓口">
          <div className="flex flex-col gap-3">
            {CHILD_HOTLINES.map((h) => (
              <HotlineCard key={h.name} hotline={h} />
            ))}
          </div>
        </Section>

        {!hasOwn && <OwnContacts />}

        <div className="mb-8 rounded-[14px] border border-gold/20 px-4 py-4 text-[13px] leading-7 text-mist">
          <p>
            相談窓口の情報は、厚生労働省「まもろうよ こころ」の掲載内容をもとにしています（{HOTLINES_CHECKED_AT}確認）。番号や受付時間は変わることがあるため、最新の情報は
            <a href={MHLW_TEL_URL} target="_blank" rel="noopener noreferrer" className="mx-1 text-gold underline underline-offset-4">
              公式サイト
            </a>
            でご確認ください。
          </p>
          <a
            href={MHLW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="night-button mt-3 flex h-12 items-center justify-center gap-2 rounded-[12px] text-[14.5px] text-ivory"
          >
            厚生労働省「まもろうよ こころ」
            <ExternalLink size={16} strokeWidth={1.6} aria-hidden />
          </a>
          <p className="mt-4">
            このアプリには、利用する人を見守ったり、自動で救助を呼んだりする機能はありません。また、医療や専門的な支援の代わりになるものではありません。
          </p>
        </div>
      </div>
    </>
  );
}

function HotlineCard({ hotline }: { hotline: Hotline }) {
  return (
    <div className="night-panel rounded-[15px] px-4 py-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[16.5px] tracking-[0.03em] text-ivory">{hotline.name}</h3>
          <p className="mt-0.5 text-[12.5px] leading-6 text-mist">{hotline.org}</p>
        </div>
        <a
          href={hotline.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${hotline.name}の公式サイト`}
          className="-mt-1 -mr-1 flex h-10 w-10 shrink-0 items-center justify-center text-mist"
        >
          <ExternalLink size={17} strokeWidth={1.6} />
        </a>
      </div>
      <div className="mt-3 flex flex-col gap-2.5">
        {hotline.lines.map((line) => (
          <a
            key={line.number}
            href={telHref(line.number)}
            className="press flex items-center gap-3 rounded-[12px] border border-gold/20 bg-night/45 px-3.5 py-2.5"
          >
            <Phone size={19} strokeWidth={1.7} className="shrink-0 text-gold" aria-hidden />
            <span className="min-w-0 flex-1">
              {line.label && <span className="block text-[12px] text-mist">{line.label}</span>}
              <span className="block text-[19px] tracking-[0.05em] text-gold">{line.number}</span>
              <span className="block text-[13px] leading-6 text-ivory/85">{line.hours}</span>
              {line.note && <span className="block text-[12px] leading-5 text-mist">{line.note}</span>}
            </span>
          </a>
        ))}
      </div>
      {hotline.note && <p className="mt-2 text-[12.5px] leading-6 text-mist">{hotline.note}</p>}
    </div>
  );
}

function ContactCard({
  icon: Icon,
  name,
  phone,
  sub,
}: {
  icon: typeof UserRound;
  name: string;
  phone: string;
  sub?: string;
}) {
  return (
    <div className="night-panel rounded-[15px] px-4 py-4">
      <p className="flex items-center gap-2 text-[16.5px] text-ivory">
        <Icon size={19} strokeWidth={1.6} className="text-gold" aria-hidden />
        {name}
      </p>
      {sub?.trim() && <p className="mt-1 text-[13.5px] leading-6 whitespace-pre-wrap text-mist">{sub}</p>}
      {phone.trim() && (
        <a
          href={telHref(phone)}
          className="rose-button mt-3 flex h-12 items-center justify-center gap-2 rounded-[12px] text-[17px] tracking-[0.05em] text-ivory"
        >
          <Phone size={18} strokeWidth={1.8} aria-hidden />
          {phone} に電話する
        </a>
      )}
    </div>
  );
}

function TextCard({ icon: Icon, title, children }: { icon: typeof MapPin; title: string; children: ReactNode }) {
  return (
    <div className="night-panel rounded-[15px] px-4 py-4">
      <p className="flex items-center gap-2 text-[15px] text-gold">
        <Icon size={18} strokeWidth={1.6} aria-hidden />
        {title}
      </p>
      <p className="text-reading-sm mt-2 whitespace-pre-wrap text-ivory/90">{children}</p>
    </div>
  );
}

function OwnContacts() {
  const { data } = useStore();
  const { people, medical, safePlaces, safetyActions } = data.contacts;
  const myPeople = people.filter((p) => p.name.trim() || p.phone.trim());
  const myMedical = medical.filter((m) => m.name.trim() || m.phone.trim());
  const hasOwn = myPeople.length + myMedical.length > 0 || safePlaces.trim() || safetyActions.trim();
  return (
        <Section title="私が頼れる人・場所">
          {hasOwn ? (
            <div className="flex flex-col gap-3">
              {myPeople.map((p) => (
                <ContactCard key={p.id} icon={UserRound} name={p.name || "（名前未登録）"} phone={p.phone} sub={p.method} />
              ))}
              {myMedical.map((m) => (
                <ContactCard key={m.id} icon={Hospital} name={m.name || "（名前未登録）"} phone={m.phone} sub={m.note} />
              ))}
              {safePlaces.trim() && (
                <TextCard icon={MapPin} title="安全に過ごせる場所">{safePlaces}</TextCard>
              )}
              {safetyActions.trim() && (
                <TextCard icon={ShieldCheck} title="自分の安全を確保するための行動">{safetyActions}</TextCard>
              )}
            </div>
          ) : (
            <div className="night-panel rounded-[14px] px-4 py-4 text-[14px] leading-7 text-mist">
              信頼できる人や通っている医療機関を登録しておくと、ここからすぐに連絡できます。
              <a href={href("/settings/contacts")} className="mt-1 block text-gold underline underline-offset-4">
                頼れる人・相談先を登録する
              </a>
            </div>
          )}
        </Section>
  );
}
