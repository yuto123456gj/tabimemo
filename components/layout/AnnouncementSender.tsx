'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { Notice, Spinner } from '@/components/ui/Feedback';
import { IconSparkles } from '@/components/ui/Icons';
import { sendGroupAnnouncement } from '@/lib/actions/notifications';
import {
  ANNOUNCEMENT_BODY_MAX,
  ANNOUNCEMENT_LINKS,
  ANNOUNCEMENT_TITLE_MAX,
  DEFAULT_ANNOUNCEMENT_LINK,
  type AnnouncementLink,
} from '@/lib/utils/announcement';
import { cn } from '@/lib/utils/cn';

/**
 * よく使う文面のひな形。
 * アプリ側を変えたときに「相手に何をしてもらうか」を伝えるのが主な用途。
 */
const TEMPLATES: { name: string; title: string; body: string; url: AnnouncementLink }[] = [
  {
    name: 'アイコンを変えた',
    title: 'タビメモのアイコンが変わりました',
    body: 'ホーム画面のアイコンは入れ直さないと変わりません。この通知をタップすると、やり方が出てきます！',
    url: '/add-to-home',
  },
  {
    name: 'アプリを更新した',
    title: 'タビメモを新しくしました',
    body: 'アプリを一度閉じて開き直すと、新しい画面になります！',
    url: '/',
  },
];

/** グループの相手に、手書きのお知らせを通知で送る */
export function AnnouncementSender({ groupId }: { groupId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [url, setUrl] = useState<AnnouncementLink>(DEFAULT_ANNOUNCEMENT_LINK);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const titleLength = [...title].length;
  const bodyLength = [...body].length;
  const tooLong = titleLength > ANNOUNCEMENT_TITLE_MAX || bodyLength > ANNOUNCEMENT_BODY_MAX;
  const ready = title.trim().length > 0 && body.trim().length > 0 && !tooLong;

  const send = () => {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await sendGroupAnnouncement(groupId, title, body, url);
      if (!result.ok) {
        setError(result.error ?? 'お知らせを送れませんでした。');
        setConfirming(false);
        return;
      }
      setMessage(`${result.data}件の端末にお知らせを送りました`);
      setConfirming(false);
      setTitle('');
      setBody('');
      setUrl(DEFAULT_ANNOUNCEMENT_LINK);
    });
  };

  if (!open) {
    return (
      <div className="space-y-2">
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <IconSparkles width={16} height={16} />
          みんなにお知らせを送る
        </Button>
        {message && <Notice tone="success">{message}</Notice>}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && <Notice tone="error">{error}</Notice>}
      {message && <Notice tone="success">{message}</Notice>}

      <div>
        <p className="label">ひな形</p>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.name}
              type="button"
              className="chip"
              onClick={() => {
                setTitle(t.title);
                setBody(t.body);
                setUrl(t.url);
                setConfirming(false);
              }}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="announce-title">
          タイトル
          <span className="ml-1 font-normal text-ink-400">
            {titleLength}/{ANNOUNCEMENT_TITLE_MAX}
          </span>
        </label>
        <input
          id="announce-title"
          className="input"
          value={title}
          placeholder="タビメモのアイコンが変わりました"
          onChange={(e) => {
            setTitle(e.target.value);
            setConfirming(false);
          }}
        />
      </div>

      <div>
        <label className="label" htmlFor="announce-body">
          本文
          <span className="ml-1 font-normal text-ink-400">
            {bodyLength}/{ANNOUNCEMENT_BODY_MAX}
          </span>
        </label>
        <textarea
          id="announce-body"
          className="input min-h-[96px] resize-y"
          value={body}
          placeholder="相手にしてほしいことを書いてください"
          onChange={(e) => {
            setBody(e.target.value);
            setConfirming(false);
          }}
        />
      </div>

      <div>
        <p className="label">タップしたときに開く画面</p>
        <div className="flex flex-wrap gap-2">
          {ANNOUNCEMENT_LINKS.map((link) => (
            <button
              key={link.value}
              type="button"
              className={cn('chip', url === link.value && 'chip-active')}
              onClick={() => {
                setUrl(link.value);
                setConfirming(false);
              }}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>

      {tooLong && <Notice tone="warn">長すぎる文は通知で途中までしか表示されません。</Notice>}

      {confirming ? (
        <div className="space-y-2">
          <Notice tone="warn">この内容で、自分以外のメンバー全員に通知が届きます。送っていい？</Notice>
          <div className="flex gap-2">
            <Button onClick={send} disabled={pending}>
              {pending ? <Spinner /> : '送る'}
            </Button>
            <Button variant="ghost" onClick={() => setConfirming(false)} disabled={pending}>
              やめる
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button onClick={() => setConfirming(true)} disabled={!ready || pending}>
            確認する
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setOpen(false);
              setError(null);
            }}
            disabled={pending}
          >
            閉じる
          </Button>
        </div>
      )}
    </div>
  );
}
