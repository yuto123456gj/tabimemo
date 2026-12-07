import Link from 'next/link';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { CopyUrl } from '@/components/layout/CopyUrl';
import { Notice } from '@/components/ui/Feedback';
import { IconShare } from '@/components/ui/Icons';
import { APP_NAME_JA } from '@/lib/constants';
import { env } from '@/lib/env';

export const metadata: Metadata = { title: 'ホーム画面に入れ直す' };

/**
 * いま開かれているURLを組み立てる。
 * 環境変数より実際のホスト名を優先する（設定し忘れていても正しいURLを出すため）。
 */
async function currentOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get('host');
  if (!host) return env.siteUrl;
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export default async function AddToHomePage() {
  const url = await currentOrigin();

  return (
    <div className="min-h-dvh bg-sky-gradient px-5 py-8 dark:bg-ink-950">
      <div className="mx-auto w-full max-w-md space-y-5">
        <header className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/icon-192.png"
            alt=""
            width={72}
            height={72}
            className="mx-auto rounded-2xl shadow-lift"
          />
          <h1 className="mt-3 text-xl font-extrabold tracking-tight text-ink-900 dark:text-white">
            {APP_NAME_JA}を入れ直してね
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
            アイコンが新しくなりました。ホーム画面のアイコンは入れ直さないと変わらないので、
            よかったら下の手順でやり直してください。
          </p>
        </header>

        {/* iPhone */}
        <section className="card animate-fade-up p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white">iPhone・iPad の場合</h2>

          <div className="mt-3 rounded-xl bg-sky-gradient p-3 dark:bg-ink-800">
            <p className="mb-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300">
              まず、このURLをコピーしてください。あとで Safari に貼り付けます。
            </p>
            <CopyUrl url={url} />
          </div>

          <ol className="mt-4 space-y-3">
            <Step n={1} title="古いアイコンを消す">
              ホーム画面のタビメモのアイコンを長押しして、「Appを削除」を選びます。
            </Step>
            <Step n={2} title="Safari で開く">
              Safari を開いて、アドレス欄に上のURLを貼り付けて移動します。
            </Step>
            <Step n={3} title="ホーム画面に追加">
              下の共有ボタン（
              <IconShare width={14} height={14} className="inline align-text-bottom" />
              ）を押して、メニューの中の「ホーム画面に追加」を選びます。
            </Step>
            <Step n={4} title="ログインと通知をやり直す">
              新しいアイコンから開いて、もう一度ログインしてください。そのあと
              <strong className="font-bold">設定 → 通知をON</strong>
              にすると、今までどおりお知らせが届きます。
            </Step>
          </ol>

          <Notice tone="warn" className="mt-4">
            アイコンを消すとログイン状態と通知の設定も消えます（保存したスポットやメモは消えません。サーバーに残っているので、ログインし直せば全部そのままです）。
          </Notice>
        </section>

        {/* Android */}
        <section className="card animate-fade-up p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white">Android の場合</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
            とくに何もしなくて大丈夫です。しばらくすると新しいアイコンに入れ替わります。
            すぐ変えたい場合は、iPhone と同じ手順でホーム画面から消して、Chrome
            でこのURLを開き直し、メニューの「アプリをインストール」を選んでください。
          </p>
        </section>

        <p className="pb-4 text-center text-sm">
          <Link href="/" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
            {APP_NAME_JA}に戻る
          </Link>
        </p>
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500 text-sm font-bold text-white">
        {n}
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="font-bold text-ink-900 dark:text-ink-50">{title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{children}</p>
      </div>
    </li>
  );
}
