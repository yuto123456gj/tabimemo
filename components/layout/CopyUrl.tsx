'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { IconCheck, IconLink } from '@/components/ui/Icons';

/**
 * アプリのURLを見せて、タップでコピーできるようにする。
 *
 * ホーム画面に入れたアプリの中にはアドレスバーも共有ボタンも無いため、
 * 「Safariで開き直す」にはURLを手に入れる方法がこれしかない。
 */
export function CopyUrl({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  const copy = () => {
    setError(false);
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 3000);
      })
      .catch(() => setError(true));
  };

  return (
    <div className="space-y-2">
      <code className="block select-all break-all rounded-xl bg-white px-3.5 py-3 text-center font-mono text-base font-bold text-brand-600 dark:bg-ink-900 dark:text-brand-300">
        {url}
      </code>
      <Button className="w-full" onClick={copy}>
        {copied ? <IconCheck width={18} height={18} /> : <IconLink width={18} height={18} />}
        {copied ? 'コピーしました！' : 'URLをコピーする'}
      </Button>
      {error && (
        <p className="text-center text-xs text-ink-500 dark:text-ink-400">
          コピーできませんでした。上のURLを長押しして選択してください。
        </p>
      )}
    </div>
  );
}
