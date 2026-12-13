"use client";

import { ChevronLeft, ChevronRight, Heart, LifeBuoy, Maximize2, PenLine, Sprout, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BigLinkButton, Moon } from "@/components/ui";
import { href, navigate } from "@/lib/router";
import { formatDate } from "@/lib/storage";
import { useStore } from "@/lib/store";
import type { Letter } from "@/lib/types";

const GAP = 10;

// アプリ内で全画面を開いた時だけ「戻る」で閉じる（URLから直接開いた時はトップへ）
let openedInApp = false;

function openLetter(id: string) {
  openedInApp = true;
  navigate(`/letter/${encodeURIComponent(id)}`);
}

function closeLetter() {
  if (openedInApp) {
    openedInApp = false;
    window.history.back();
  } else {
    navigate("/", { replace: true });
  }
}

export function LetterScreen({ openId }: { openId?: string }) {
  const { data, ready } = useStore();
  const letters = data.letters;
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const positioned = useRef(false);

  const slideStep = useCallback(() => {
    const track = trackRef.current;
    const first = track?.querySelector<HTMLElement>("[data-slide]");
    return first ? first.offsetWidth + GAP : 1;
  }, []);

  const scrollToIndex = useCallback(
    (i: number, smooth = true) => {
      const track = trackRef.current;
      if (!track) return;
      track.scrollTo({ left: i * slideStep(), behavior: smooth ? "smooth" : "auto" });
    },
    [slideStep],
  );

  // 起動時に最初に表示する手紙へ移動（演出なしで即座に）
  useLayoutEffect(() => {
    if (!ready || positioned.current || letters.length === 0) return;
    positioned.current = true;
    const startId = openId ?? data.settings.startLetterId;
    const start = Math.max(0, letters.findIndex((l) => l.id === startId));
     
    setIndex(start);
    scrollToIndex(start, false);
  }, [ready, letters, data.settings.startLetterId, openId, scrollToIndex]);

  // 手紙が削除されて範囲外になった場合
  useEffect(() => {
    if (index > 0 && index >= letters.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIndex(Math.max(0, letters.length - 1));
    }
  }, [index, letters.length]);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / slideStep());
    const clamped = Math.min(Math.max(i, 0), letters.length - 1);
    if (clamped !== index) setIndex(clamped);
  };

  const go = (delta: number) => {
    const next = Math.min(Math.max(index + delta, 0), letters.length - 1);
    setIndex(next);
    scrollToIndex(next);
  };

  const total = letters.length;
  const openLetterData = openId ? letters.find((l) => l.id === openId) : undefined;

  return (
    <>
    {openLetterData && <FullscreenLetter letter={openLetterData} />}
    <div
      className="mx-auto flex h-[100dvh] max-w-[520px] flex-col overflow-y-auto"
      style={{ paddingBottom: "calc(var(--nav-h) + var(--safe-bottom))" }}
    >
      {/* 1. タイトルと三日月 */}
      <header className="relative shrink-0 px-6 pt-[calc(var(--safe-top)+26px)] text-center [@media(max-height:700px)]:pt-[calc(var(--safe-top)+14px)]">
        <h1 className="text-[24px] font-medium tracking-[0.06em] text-ivory">死にたい時の自助アプリ</h1>
        <span className="absolute right-[14px]" style={{ top: "calc(var(--safe-top) + 6px)" }}>
          <Moon size={28} />
        </span>
      </header>

      {/* 2. 切り替え矢印と表示番号 */}
      <div className="mt-3 flex shrink-0 items-center justify-center gap-5 text-gold [@media(max-height:700px)]:mt-1">
        <button
          type="button"
          aria-label="前の手紙"
          onClick={() => go(-1)}
          disabled={index <= 0}
          className="flex h-11 w-11 items-center justify-center rounded-full transition-opacity disabled:opacity-25"
        >
          <ChevronLeft size={24} strokeWidth={1.5} />
        </button>
        <p className="min-w-[96px] text-[15px] tracking-[0.12em]" aria-live="polite">
          {total > 0 ? `手紙 ${index + 1} / ${total}` : "手紙"}
        </p>
        <button
          type="button"
          aria-label="次の手紙"
          onClick={() => go(1)}
          disabled={index >= total - 1}
          className="flex h-11 w-11 items-center justify-center rounded-full transition-opacity disabled:opacity-25"
        >
          <ChevronRight size={24} strokeWidth={1.5} />
        </button>
      </div>

      {/* 3. 羊皮紙の手紙 */}
      <div className="relative mt-1 flex min-h-[200px] flex-1 flex-col">
        {total === 0 ? (
          <div className="flex flex-1 px-[7%] pb-1">
            <EmptyLetter />
          </div>
        ) : (
          <div
            ref={trackRef}
            onScroll={onScroll}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") go(-1);
              if (e.key === "ArrowRight") go(1);
            }}
            role="region"
            aria-roledescription="カルーセル"
            aria-label="過去の自分からの手紙"
            className="letter-track -mb-4 flex flex-1 overflow-x-auto pt-2 pb-8"
            style={{ gap: GAP, visibility: ready ? "visible" : "hidden" }}
          >
            <div aria-hidden className="shrink-0" style={{ width: `calc(7% - ${GAP}px)` }} />
            {letters.map((letter, i) => (
              <div
                key={letter.id}
                data-slide
                role="group"
                aria-roledescription="手紙"
                aria-label={`${i + 1} / ${total}`}
                aria-hidden={i !== index}
                className="flex w-[86%] shrink-0 snap-center transition-[opacity,transform] duration-500 ease-out"
                style={{
                  opacity: i === index ? 1 : 0.55,
                  transform: i === index ? "none" : "scale(0.965)",
                }}
              >
                <LetterCard
                  letter={letter}
                  active={i === index}
                  onOpen={() => {
                    // 隣の手紙を押した時は、その手紙へ移動するだけ
                    if (i !== index) {
                      setIndex(i);
                      scrollToIndex(i);
                    } else {
                      openLetter(letter.id);
                    }
                  }}
                />
              </div>
            ))}
            <div aria-hidden className="shrink-0" style={{ width: `calc(7% - ${GAP}px)` }} />
          </div>
        )}
      </div>

      {/* 4. ドットインジケーター */}
      <div className="flex h-7 shrink-0 items-center justify-center gap-2.5" aria-hidden>
        {letters.map((l, i) => (
          <button
            key={l.id}
            type="button"
            tabIndex={-1}
            onClick={() => {
              setIndex(i);
              scrollToIndex(i);
            }}
            className={`h-[9px] w-[9px] rounded-full border transition-colors ${
              i === index ? "border-parchment bg-parchment" : "border-parchment/70 bg-transparent"
            }`}
          />
        ))}
      </div>

      {/* 5〜7. ボタン */}
      <div className="mt-3 flex shrink-0 flex-col gap-[11px] px-[7%] pb-4">
        <BigLinkButton to="/dictionary/words" icon={Heart}>
          私を支えてくれた言葉
        </BigLinkButton>
        <BigLinkButton to="/dictionary/coping" icon={Sprout}>
          私を助けてくれた対処法
        </BigLinkButton>
        <BigLinkButton to="/help" icon={LifeBuoy} tone="rose">
          今すぐ人の助けを借りる
        </BigLinkButton>
      </div>
    </div>
    </>
  );
}

function LetterCard({ letter, active, onOpen }: { letter: Letter; active: boolean; onOpen: () => void }) {
  return (
    <article
      role="button"
      tabIndex={active ? 0 : -1}
      aria-label={`「${letter.title || "無題の手紙"}」を全画面で読む`}
      onClick={(e) => {
        // 手紙の中のリンク（サンプルの「設定」など）はそのまま動かす
        if ((e.target as HTMLElement).closest("a")) return;
        onOpen();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className="parchment relative flex w-full cursor-pointer flex-col overflow-hidden"
    >
      <Maximize2 size={15} strokeWidth={1.6} aria-hidden className="absolute top-3 right-3 z-10 text-ink/35" />
      <LetterContent letter={letter} scrollClass="parchment-fade px-[26px] pt-7 pb-8" />
    </article>
  );
}

function FullscreenLetter({ letter }: { letter: Letter }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLetter();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={letter.title || "手紙"}
      className="fade-in fixed inset-0 z-50 flex flex-col bg-night-deep"
      style={{
        paddingTop: "calc(var(--safe-top) + 10px)",
        paddingBottom: "calc(var(--safe-bottom) + 14px)",
      }}
    >
      <div className="mx-auto flex w-full max-w-[640px] shrink-0 items-center justify-between px-4 pb-3">
        <button
          ref={closeRef}
          type="button"
          onClick={closeLetter}
          className="flex h-11 items-center gap-1.5 rounded-full pr-3 pl-1 text-[15px] text-mist"
        >
          <X size={22} strokeWidth={1.6} aria-hidden />
          閉じる
        </button>
        <a
          href={href("/help")}
          className="rose-button flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] text-ivory"
        >
          <LifeBuoy size={16} strokeWidth={1.7} aria-hidden />
          相談先
        </a>
      </div>
      <article className="parchment mx-auto flex min-h-0 w-[calc(100%-32px)] max-w-[608px] flex-1 flex-col overflow-hidden">
        <LetterContent letter={letter} scrollClass="px-7 pt-9 pb-10" />
      </article>
    </div>
  );
}

function LetterContent({ letter, scrollClass }: { letter: Letter; scrollClass: string }) {
  return (
      <div className={`parchment-scroll h-full overflow-y-auto overscroll-contain ${scrollClass}`}>
        {letter.sample && (
          <p className="mb-2 text-center text-[12px] tracking-[0.2em] text-ink/55">― サンプル ―</p>
        )}
        <h2 className="text-letter-title text-center font-medium tracking-[0.08em]">{letter.title || "無題の手紙"}</h2>
        <div className="parchment-rule mx-auto mt-4 mb-5 w-[82%]" />
        <LetterBody body={letter.body} />
        {letter.sender && (
          <p className="text-letter-sender mt-6 text-right tracking-[0.06em]">{letter.sender}</p>
        )}
        <p className="mt-1 text-right text-[12.5px] text-ink/50">{formatDate(letter.date)}</p>
        {letter.sample && (
          <p className="mt-6 border-t border-ink/15 pt-3 text-[12.5px] leading-6 text-ink/60">
            これはサンプルの手紙です。
            <a href={href("/settings/letters")} className="underline underline-offset-4">
              設定
            </a>
            から自由に編集・削除できます。
          </p>
        )}
      </div>
  );
}

function EmptyLetter() {
  return (
    <div className="parchment flex w-full flex-col items-center justify-center px-7 py-8 text-center">
      <p className="text-reading-sm text-ink/85">
        まだ手紙がありません。
        <br />
        心が少し穏やかな時に、
        <br />
        未来の自分へ手紙を書いておけます。
      </p>
      <a
        href={href("/settings/letters/new")}
        className="press mt-5 flex h-11 items-center gap-2 rounded-full border border-ink/30 px-5 text-[15px] text-ink"
      >
        <PenLine size={17} strokeWidth={1.6} aria-hidden />
        手紙を書く
      </a>
    </div>
  );
}

/** 空行は控えめな段落の間隔として表示する */
function LetterBody({ body }: { body: string }) {
  return (
    <div className="text-reading tracking-[0.03em]">
      {body.split("\n").map((line, i) =>
        line.trim() === "" ? (
          <div key={i} aria-hidden className="h-[0.7em]" />
        ) : (
          <p key={i} className="whitespace-pre-wrap">
            {line}
          </p>
        ),
      )}
    </div>
  );
}
