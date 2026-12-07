import { describe, expect, it } from 'vitest';
import { normalizeAnnouncement } from '@/lib/utils/announcement';

describe('normalizeAnnouncement', () => {
  it('前後の空白を落として受け取る', () => {
    expect(normalizeAnnouncement('  お知らせ  ', '  本文だよ  ')).toEqual({
      ok: true,
      title: 'お知らせ',
      body: '本文だよ',
    });
  });

  it('タイトルが空なら断る', () => {
    expect(normalizeAnnouncement('   ', '本文')).toMatchObject({ ok: false });
  });

  it('本文が空なら断る', () => {
    expect(normalizeAnnouncement('お知らせ', '  ')).toMatchObject({ ok: false });
  });

  it('タイトルが長すぎたら断る', () => {
    expect(normalizeAnnouncement('あ'.repeat(41), '本文')).toMatchObject({ ok: false });
  });

  it('本文が長すぎたら断る', () => {
    expect(normalizeAnnouncement('お知らせ', 'あ'.repeat(161))).toMatchObject({ ok: false });
  });

  it('本文の改行はそのまま残す（通知の中で行を分けたいため）', () => {
    const result = normalizeAnnouncement('お知らせ', '1行目\n2行目');
    expect(result).toMatchObject({ ok: true, body: '1行目\n2行目' });
  });
});
