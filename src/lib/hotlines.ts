/**
 * 公的な相談窓口。
 * 出典：厚生労働省「まもろうよ こころ」
 *   電話相談 https://www.mhlw.go.jp/mamorouyokokoro/soudan/tel/
 *   SNS相談 https://www.mhlw.go.jp/mamorouyokokoro/soudan/sns/
 * 確認日：2026-12-13（番号や受付時間は変更されることがあります）
 */

export const HOTLINES_CHECKED_AT = "2026年12月13日";
export const MHLW_URL = "https://www.mhlw.go.jp/mamorouyokokoro/";
export const MHLW_TEL_URL = "https://www.mhlw.go.jp/mamorouyokokoro/soudan/tel/";
export const MHLW_SNS_URL = "https://www.mhlw.go.jp/mamorouyokokoro/soudan/sns/";

export interface PhoneLine {
  label?: string;
  number: string;
  hours: string;
  note?: string;
}

export interface Hotline {
  name: string;
  org: string;
  lines: PhoneLine[];
  url: string;
  note?: string;
}

export const PHONE_HOTLINES: Hotline[] = [
  {
    name: "#いのちSOS",
    org: "NPO法人 自殺対策支援センターライフリンク",
    lines: [{ number: "0120-061-338", hours: "24時間・365日", note: "無料" }],
    url: "https://www.lifelink.or.jp/inochisos/",
  },
  {
    name: "よりそいホットライン",
    org: "一般社団法人 社会的包摂サポートセンター",
    lines: [
      { number: "0120-279-338", hours: "24時間", note: "無料" },
      { label: "福島県から", number: "0120-279-226", hours: "24時間", note: "無料" },
      { label: "050で始まるIP電話から", number: "050-3655-0279", hours: "24時間" },
    ],
    url: "https://www.since2011.net/yorisoi/",
    note: "外国語での相談など、専門的な対応もあります。",
  },
  {
    name: "いのちの電話",
    org: "一般社団法人 日本いのちの電話連盟",
    lines: [
      {
        label: "フリーダイヤル",
        number: "0120-783-556",
        hours: "毎日16時〜21時／毎月10日 8時〜翌日8時",
        note: "無料",
      },
      {
        label: "ナビダイヤル",
        number: "0570-783-556",
        hours: "10時〜22時",
        note: "通話料がかかります",
      },
    ],
    url: "https://inochinodenwa.org/",
  },
  {
    name: "こころの健康相談統一ダイヤル",
    org: "お住まいの都道府県・政令指定都市の公的相談機関につながります",
    lines: [
      {
        number: "0570-064-556",
        hours: "受付日時は都道府県によって異なります",
        note: "通話料がかかります。050で始まるIP電話からはつながりません",
      },
    ],
    url: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/hukushi_kaigo/seikatsuhogo/jisatsu/kokoro_dial.html",
  },
];

export const CHILD_HOTLINES: Hotline[] = [
  {
    name: "24時間子供SOSダイヤル",
    org: "文部科学省",
    lines: [{ number: "0120-0-78310", hours: "24時間（夜間・休日も）", note: "無料" }],
    url: "https://www.mext.go.jp/a_menu/shotou/seitoshidou/06112210.htm",
  },
  {
    name: "チャイルドライン（18歳まで）",
    org: "NPO法人 チャイルドライン支援センター",
    lines: [
      {
        number: "0120-99-7777",
        hours: "毎日16時〜21時（12月29日〜1月3日は休み）",
        note: "無料",
      },
    ],
    url: "https://childline.or.jp/index.html",
  },
];

export interface ChatService {
  name: string;
  org: string;
  hours: string;
  url: string;
}

export const CHAT_SERVICES: ChatService[] = [
  {
    name: "あなたのいばしょ",
    org: "NPO法人 あなたのいばしょ",
    hours: "24時間・365日（無料・匿名のチャット相談）",
    url: "https://talkme.jp/",
  },
  {
    name: "生きづらびっと",
    org: "NPO法人 自殺対策支援センターライフリンク",
    hours: "LINE・チャット（受付時間は公式サイトで確認）",
    url: "https://yorisoi-chat.jp/",
  },
  {
    name: "こころのほっとチャット",
    org: "NPO法人 東京メンタルヘルス・スクエア",
    hours: "毎日 7時〜23時50分（受付は23時まで）",
    url: "https://www.npo-tms.or.jp/service/sns.html",
  },
];

export function telHref(number: string): string {
  return `tel:${number.replace(/[^\d+]/g, "")}`;
}
