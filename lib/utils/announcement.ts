/**
 * 手書きのお知らせ（設定画面から相手に送る通知）の決まりごと。
 *
 * 画面側（クライアント）でも文字数を出したいので、
 * web-push を読み込む lib/notify/push.ts ではなくここに置く。
 */

/** 通知の表示に収まる長さの目安 */
export const ANNOUNCEMENT_TITLE_MAX = 40;
export const ANNOUNCEMENT_BODY_MAX = 160;

/**
 * 通知をタップしたときの行き先。
 * 自由入力にすると外部サイトへ飛ばせてしまうので、アプリ内の決まった行き先から選ぶ。
 */
export const ANNOUNCEMENT_LINKS = [
  { value: '/add-to-home', label: '入れ直し方' },
  { value: '/', label: 'ホーム' },
  { value: '/places', label: 'スポット一覧' },
  { value: '/map', label: '地図' },
  { value: '/settings', label: '設定' },
] as const;

export type AnnouncementLink = (typeof ANNOUNCEMENT_LINKS)[number]['value'];

export const DEFAULT_ANNOUNCEMENT_LINK: AnnouncementLink = '/settings';

export function isAnnouncementLink(value: string): value is AnnouncementLink {
  return ANNOUNCEMENT_LINKS.some((link) => link.value === value);
}

export type AnnouncementInput =
  | { ok: true; title: string; body: string; url: AnnouncementLink }
  | { ok: false; error: string };

export function normalizeAnnouncement(
  title: string,
  body: string,
  url: string = DEFAULT_ANNOUNCEMENT_LINK,
): AnnouncementInput {
  const t = title.trim().replace(/\s+/g, ' ');
  const b = body.trim();

  if (!t) return { ok: false, error: 'お知らせのタイトルを入れてください。' };
  if (!b) return { ok: false, error: 'お知らせの本文を入れてください。' };
  if ([...t].length > ANNOUNCEMENT_TITLE_MAX) {
    return { ok: false, error: `タイトルは${ANNOUNCEMENT_TITLE_MAX}文字までにしてください。` };
  }
  if ([...b].length > ANNOUNCEMENT_BODY_MAX) {
    return { ok: false, error: `本文は${ANNOUNCEMENT_BODY_MAX}文字までにしてください。` };
  }
  if (!isAnnouncementLink(url)) {
    return { ok: false, error: '通知をタップしたときの行き先が正しくありません。' };
  }

  return { ok: true, title: t, body: b, url };
}
