"use client";

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LifeBuoy,
  Mail,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { href } from "@/lib/router";

/* ---------- 夜空の背景 ---------- */

const STARS = [
  [12, 9], [28, 4], [44, 13], [63, 6], [71, 18], [8, 26], [90, 30], [55, 24],
  [20, 40], [83, 46], [36, 58], [6, 68], [94, 64], [60, 76], [16, 86], [78, 90],
];

export function NightSky() {
  return (
    <div className="night-sky" aria-hidden="true">
      <div className="cloud" style={{ width: 340, height: 90, top: "6%", left: "-18%", opacity: 0.9 }} />
      <div className="cloud" style={{ width: 300, height: 80, top: "13%", right: "-22%", opacity: 0.75 }} />
      <div className="cloud" style={{ width: 420, height: 120, top: "46%", left: "-30%", opacity: 0.55 }} />
      <div className="cloud" style={{ width: 360, height: 110, top: "64%", right: "-28%", opacity: 0.5 }} />
      <div className="cloud" style={{ width: 460, height: 130, bottom: "4%", left: "-10%", opacity: 0.45 }} />
      {STARS.map(([x, y], i) => (
        <span
          key={i}
          className="star"
          style={{ left: `${x}%`, top: `${y}%`, opacity: 0.25 + ((i * 37) % 50) / 100 }}
        />
      ))}
    </div>
  );
}

/* ---------- 三日月 ---------- */

export function Moon({ size = 30, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      style={{ filter: "drop-shadow(0 0 6px rgba(234,215,175,0.55))" }}
    >
      <defs>
        <mask id={`m${id}`}>
          <rect width="32" height="32" fill="white" />
          <circle cx="21" cy="11" r="11" fill="black" />
        </mask>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8ecd0" />
          <stop offset="1" stopColor="#e3cc9d" />
        </linearGradient>
      </defs>
      <circle cx="15" cy="17" r="12" fill={`url(#g${id})`} mask={`url(#m${id})`} />
    </svg>
  );
}

/* ---------- 大きなボタン（トップ画面の3つ） ---------- */

export function BigLinkButton({
  to,
  icon: Icon,
  children,
  tone = "night",
}: {
  to: string;
  icon: LucideIcon;
  children: ReactNode;
  tone?: "night" | "rose";
}) {
  return (
    <a
      href={href(to)}
      className={`${tone === "rose" ? "rose-button" : "night-button"} flex h-[54px] w-full items-center rounded-[13px] px-4 text-ivory`}
    >
      <Icon size={22} strokeWidth={1.6} className={tone === "rose" ? "text-ivory" : "text-gold"} aria-hidden />
      <span className="flex-1 text-center text-[17px] tracking-[0.04em]">{children}</span>
      <ChevronRight size={20} strokeWidth={1.6} className="opacity-75" aria-hidden />
    </a>
  );
}

/* ---------- 下部ナビゲーション ---------- */

const NAV_ITEMS: { key: string; to: string; label: string; icon: LucideIcon }[] = [
  { key: "letters", to: "/", label: "手紙", icon: Mail },
  { key: "dictionary", to: "/dictionary", label: "自助辞典", icon: BookOpen },
  { key: "settings", to: "/settings", label: "設定", icon: Settings },
];

export function BottomNav({ active }: { active: string }) {
  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/15 bg-[#0e1628]"
      style={{ paddingBottom: "var(--safe-bottom)" }}
    >
      <ul className="mx-auto flex h-[var(--nav-h)] max-w-[520px]">
        {NAV_ITEMS.map(({ key, to, label, icon: Icon }) => {
          const on = key === active;
          return (
            <li key={key} className="flex-1">
              <a
                href={href(to)}
                aria-current={on ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 transition-colors ${on ? "text-gold" : "text-muted"}`}
              >
                <Icon size={23} strokeWidth={1.6} aria-hidden />
                <span className="text-[12.5px] tracking-[0.06em]">{label}</span>
                <span
                  aria-hidden
                  className={`h-[2px] w-5 rounded-full transition-opacity ${on ? "bg-gold opacity-100" : "opacity-0"}`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------- 下層画面の見出し ---------- */

export function PageHeader({
  title,
  back,
  backLabel = "戻る",
  showHelp = true,
}: {
  title: string;
  back?: string;
  backLabel?: string;
  showHelp?: boolean;
}) {
  return (
    <header className="relative px-5 pb-4" style={{ paddingTop: "calc(var(--safe-top) + 14px)" }}>
      <div className="flex min-h-11 items-center justify-between gap-2">
        {back ? (
          <a href={href(back)} className="-ml-2 flex h-11 items-center gap-0.5 pr-3 pl-1 text-[15px] text-mist">
            <ChevronLeft size={22} strokeWidth={1.6} aria-hidden />
            {backLabel}
          </a>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-3">
          {showHelp && (
            <a
              href={href("/help")}
              className="rose-button flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] text-ivory"
            >
              <LifeBuoy size={16} strokeWidth={1.7} aria-hidden />
              相談先
            </a>
          )}
          <Moon size={26} />
        </div>
      </div>
      <h1 className="mt-2 text-[23px] font-medium tracking-[0.06em] text-ivory">{title}</h1>
    </header>
  );
}

/* ---------- 汎用 ---------- */

export function Section({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="text-[17px] font-medium tracking-[0.05em] text-gold">{title}</h2>
        {action}
      </div>
      {description && <div className="mb-3 text-[14px] leading-7 text-mist">{description}</div>}
      {children}
    </section>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
  icon: Icon,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`press flex h-[52px] items-center justify-center gap-2 rounded-[13px] bg-gold px-5 text-[16px] font-medium text-[#2a2117] disabled:opacity-40 ${className}`}
    >
      {Icon && <Icon size={19} strokeWidth={1.8} aria-hidden />}
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  icon: Icon,
  className = "",
  danger,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  icon?: LucideIcon;
  className?: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`night-button flex h-[50px] items-center justify-center gap-2 rounded-[13px] px-4 text-[15px] disabled:opacity-40 ${danger ? "text-[#e7b8b0]" : "text-ivory"} ${className}`}
    >
      {Icon && <Icon size={18} strokeWidth={1.7} aria-hidden />}
      {children}
    </button>
  );
}

export function LinkButton({
  to,
  children,
  icon: Icon,
  className = "",
}: {
  to: string;
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <a
      href={href(to)}
      className={`night-button flex h-[52px] items-center gap-3 rounded-[13px] px-4 text-[16px] text-ivory ${className}`}
    >
      {Icon && <Icon size={20} strokeWidth={1.6} className="text-gold" aria-hidden />}
      <span className="flex-1">{children}</span>
      <ChevronRight size={19} strokeWidth={1.6} className="opacity-70" aria-hidden />
    </a>
  );
}

export function TextField({
  label,
  value,
  onChange,
  multiline,
  placeholder,
  type = "text",
  rows,
  inputMode,
  autoComplete = "off",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  placeholder?: string;
  type?: "text" | "date" | "tel";
  rows?: number;
  inputMode?: "text" | "tel";
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <div className="mb-5">
      <label htmlFor={id} className="mb-2 block text-[14.5px] tracking-[0.04em] text-gold/90">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className="field"
          value={value}
          rows={rows ?? 4}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          id={id}
          className="field"
          type={type}
          value={value}
          placeholder={placeholder}
          inputMode={inputMode}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

/* ---------- 確認ダイアログ ---------- */

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "やめる",
  danger,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onCancel();
      }}
      className="m-auto w-[min(88vw,380px)] rounded-[18px] border border-gold/20 bg-[#1d2840] p-0 text-ivory shadow-2xl backdrop:bg-[#060a14]/70"
    >
      <div className="p-6">
        <h2 className="mb-3 text-[18px] font-medium tracking-[0.04em] text-gold">{title}</h2>
        <div className="text-[15px] leading-7 text-ivory/90">{message}</div>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className={`press h-[50px] rounded-[13px] text-[16px] ${danger ? "bg-[#a2625f] text-ivory" : "bg-gold font-medium text-[#2a2117]"}`}
          >
            {confirmLabel}
          </button>
          <button type="button" onClick={onCancel} className="night-button h-[50px] rounded-[13px] text-[16px] text-ivory">
            {cancelLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <div className="night-panel rounded-[14px] px-5 py-6 text-center text-[15px] leading-8 text-mist">
      {children}
    </div>
  );
}
