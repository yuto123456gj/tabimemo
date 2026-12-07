/**
 * 手書きのお知らせ（設定画面から相手に送る通知）の決まりごと。
 *
 * 画面側（クライアント）でも文字数を出したいので、
 * web-push を読み込む lib/notify/push.ts ではなくここに置く。
 */

/** 通知の表示に収まる長さの目安 */
export const ANNOUNCEMENT_TITLE_MAX = 40;
export const ANNOUNCEMENT_BODY_MAX = 160;

export type AnnouncementInput =
  | { ok: true; title: string; body: string }
  | { ok: false; error: string };

export function normalizeAnnouncement(title: string, body: string): AnnouncementInput {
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

  return { ok: true, title: t, body: b };
}
