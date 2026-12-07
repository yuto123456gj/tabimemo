# タビメモ（Tabimemo）

> 行きたい場所を貯めて、そのまま地図に。

気になったお店や景色を保存すると、**その場所に地図のピンが立つ**。ピンをタップすれば、それが何だったかをすぐ思い出せる。スマホ優先の、場所メモアプリです。カップル・友だち・家族で、ひとつのリストを一緒に育てられます。

アプリ名は `lib/constants.ts` の `APP_NAME` / `APP_NAME_JA` の2か所だけで管理しているので、あとから自由に変えられます。

---

## 目次

1. [できること](#できること)
2. [技術スタック](#技術スタック)
3. [セットアップ（最短手順）](#セットアップ最短手順)
4. [Supabaseプロジェクトの作り方](#supabaseプロジェクトの作り方)
5. [マイグレーションの流し方](#マイグレーションの流し方)
6. [Googleログインの設定手順](#googleログインの設定手順)
7. [通知（プッシュ）の設定](#通知プッシュの設定)
8. [アプリのアイコンを変える](#アプリのアイコンを変える)
9. [ローカル起動手順](#ローカル起動手順)
10. [シードデータの投入](#シードデータの投入)
11. [Vercelへのデプロイ手順](#vercelへのデプロイ手順)
12. [任意APIキーを入れると何が良くなるか](#任意apiキーを入れると何が良くなるか)
13. [ディレクトリ構成](#ディレクトリ構成)
14. [テスト](#テスト)
15. [設計メモ](#設計メモ)

---

## できること

### スポットを貯める
- 店名・地名で検索して保存（名前・住所・緯度経度・カテゴリ・写真）
- **地図で見つからないお店は、名前だけで先に登録できます。** 場所は詳細画面から
  あとで地図をタップして決められます（決めるまでは地図とルート計算の対象外）
- メモ、予定日、元の投稿URL、タグを付けられる
- 保存時に、元の投稿URL（Instagram / TikTok / 食べログ など何でも）を一緒に残せます。
  詳細画面の「元の投稿を見る」からいつでも開けます

> SNSの投稿ページを自動で取得して店名を抜き出すことはしません。各サービスの規約に反するうえ、
> 仕様変更で頻繁に壊れるためです。
- **カテゴリは自分で増やせます。** 追加画面の「＋ 追加」で名前とアイコンを決めるだけ。
  カテゴリを**長押しすると削除**できます（そのカテゴリだったスポットは「その他」に戻り、スポット自体は消えません）。
  最初から入っている9個（ごはん・カフェ…）も同じように消せます
- ステータスは「行きたい／行った！」。評価・感想・「また行きたい」は**メンバーごとに個別**に記録
- 1つのスポットを複数のリストに入れられます

### 一覧と地図
- リスト表示 ⇄ 地図表示をワンタップで切り替え
- 絞り込み: カテゴリ / ステータス / タグ / リスト / また行きたい
- 並び替え: 現在地から近い順 / 予定日順 / 追加日順 / 評価順
- 地図のピンをタップすると詳細カードが出ます

### グループで共有
- **合言葉で参加**: 各グループに8文字の合言葉があり、相手に伝えるだけで参加できます。
  ログイン後にアプリ内で入力する方式なので、メールやリンクのリダイレクトで失敗しません
- 誰かが追加・編集すると、Supabase Realtime で相手の画面にすぐ反映
- **スポットが追加されると、他のメンバーにプッシュ通知**（アプリを閉じていても届く。端末ごとにON/OFF）
- 営業期間を入れた期間限定スポットは、**開始・終了の1週間前に全員へリマインド**
- 「誰が追加したか」を表示

### 地図でまとめて見る
- 保存したスポットが、**その場所にピンとして立ちます**（「行った！」は色が変わります）
- ピンをタップすると、写真・カテゴリ・営業時間・メモ・評価が下のカードに出ます。そのまま詳細画面へ
- ステータスとカテゴリで絞り込み。現在地を出すと、選んだスポットまでの距離も表示されます
- 場所が未設定のスポットは地図に出ません（詳細画面から地図をタップすると設定できます）

---

## 技術スタック

| 領域 | 採用 |
| --- | --- |
| フレームワーク | Next.js 15（App Router）+ TypeScript（strict） |
| UI | Tailwind CSS（自前コンポーネント。デザイントークンは `tailwind.config.ts`） |
| 認証・DB・Realtime・Storage | Supabase |
| 地図 | MapLibre GL JS + OpenStreetMap ラスタータイル（APIキー不要） |
| 場所検索 | Nominatim（既定）/ Google Places API (New)（キーがあれば自動切替） |
| SNS抽出 | ルールベース（既定）/ Claude API（キーがあれば自動切替） |
| 通知 | Web Push（VAPID / web-push）+ Vercel Cron |
| テスト | Vitest（ロジックの単体テスト 52件） |
| PWA | manifest + Service Worker（ホーム画面に追加できます） |

**APIキーが未設定でもアプリは落ちません。** 外部サービスは `lib/providers/` 以下にインターフェースを切ってあり、実装を差し替えられます。

---

## セットアップ（最短手順）

```bash
# 1. 依存をインストール
npm install

# 2. 環境変数を用意
cp .env.example .env.local
#    → NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY を埋める

# 3. Supabase の SQL Editor で supabase/migrations/*.sql を順番に実行

# 4. 起動
npm run dev
```

http://localhost:3000 を開いてください。

> Supabase を設定しなくても `npm run dev` は動き、画面と案内は表示されます（保存機能は使えません）。

---

## Supabaseプロジェクトの作り方

1. https://supabase.com にサインアップし、**New project** を作成します
   - Region は `Northeast Asia (Tokyo)` が日本からは速いです
   - Database Password は控えておいてください
2. プロジェクトができたら、左メニューの **Project Settings → API**（新UIでは **Data API**）を開きます
3. 次の2つを `.env.local` に設定します
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - 公開用キー → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - **Project Settings → API Keys** の `Publishable key`（`sb_publishable_...`）を推奨
     - 同じ画面の **Legacy API Keys** タブにある `anon public`（`eyJhbGci...`）でも動きます
       （こちらは2026年末に廃止予定）
   - ダッシュボード上部の **Connect** ボタンから、URLとキーをまとめてコピーするのが最速です
4. シードを使う場合のみ、秘密キーを `SUPABASE_SERVICE_ROLE_KEY` に設定します
   - **Project Settings → API Keys → Secret keys** で発行する `sb_secret_...` を推奨
     （作成時に1度しか表示されません）
   - **Legacy anon, service_role API keys** タブの `service_role` でも動きます（2026年末に廃止予定）
   - **本番環境には置かないでください**。RLSを迂回できるキーです

### メールログイン（Magic Link）の設定

既定で有効です。**Authentication → URL Configuration** で次を設定してください。

- **Site URL**: `http://localhost:3000`（本番では `https://あなたのドメイン`）
- **Redirect URLs** に追加:
  - `http://localhost:3000/auth/callback`
  - `https://あなたのドメイン/auth/callback`

> 無料プランの組み込みメール送信には送信数の上限があります。本番運用では **Authentication → Emails → SMTP Settings** で独自のSMTP（Resend / SendGrid など）を設定してください。

---

## マイグレーションの流し方

`supabase/migrations/` の3ファイルを **番号順に** 実行します。

### 方法A: ダッシュボードから（手軽）

1. Supabase の **SQL Editor** を開く
2. 次の順にファイルの中身を貼り付けて **Run**
   1. `supabase/migrations/0001_init.sql` … テーブル・インデックス・トリガー・Realtime設定
   2. `supabase/migrations/0002_rls.sql` … Row Level Security と RPC
   3. `supabase/migrations/0003_storage.sql` … 写真用のStorageバケット
   4. `supabase/migrations/0004_optional_location.sql` … 座標を後から設定できるようにする
   5. `supabase/migrations/0005_fix_accept_invite.sql` … 招待受け入れの不具合修正
   6. `supabase/migrations/0006_join_code.sql` … 合言葉での参加
   7. `supabase/migrations/0007_drop_invites.sql` … 招待リンクの後片付け（任意）
   8. `supabase/migrations/0008_opening_hours.sql` … 営業時間・営業期間
3. エラーが出ないことを確認します（何度流しても安全なように書いてあります）

### 方法B: Supabase CLI から

```bash
npm install -g supabase       # まだの場合
supabase login
supabase link --project-ref <あなたのproject-ref>
supabase db push
```

### 何が作られるか

| テーブル | 役割 |
| --- | --- |
| `profiles` | 表示名・アバター（`auth.users` と1:1） |
| `groups` / `group_members` | グループ（`groups.join_code` が合言葉） |
| `places` | 保存したスポット |
| `place_reviews` | 「行った」記録（**メンバーごと**） |
| `lists` / `list_places` | リスト（多対多） |
| `tags` / `place_tags` | タグ（多対多） |
| `place_categories` | カテゴリ（**グループごと**。作成時に標準の9個が自動で入る） |
| `push_subscriptions` | プッシュ通知の送信先（**端末ごと**。行があれば通知ON） |
| `place_reminders` | 期間限定スポットのリマインダー送信記録（重複送信の防止） |

**全テーブルで RLS を有効化**し、「そのグループのメンバーだけが読み書きできる」ポリシーを設定しています。`group_members` を直接参照すると再帰するため、`is_group_member()` などの `security definer` 関数を経由しています。

サインアップ時のトリガー（`handle_new_user`）が、プロフィールと「わたしの行きたい場所」グループを自動作成します。

---

## Googleログインの設定手順

1. **Google Cloud Console** でOAuthクライアントを作る
   1. https://console.cloud.google.com でプロジェクトを作成
   2. **APIとサービス → OAuth同意画面** を設定（External / アプリ名 / サポートメール）
   3. **認証情報 → 認証情報を作成 → OAuth クライアント ID**
      - アプリケーションの種類: **ウェブ アプリケーション**
      - **承認済みの JavaScript 生成元**: `http://localhost:3000`、`https://あなたのドメイン`
      - **承認済みのリダイレクト URI**: `https://<project-ref>.supabase.co/auth/v1/callback`
        （↑ Supabaseの **Authentication → Providers → Google** に表示されるCallback URLをそのまま貼ります）
   4. 発行された **クライアントID** と **クライアントシークレット** を控える
2. **Supabase** 側を設定する
   1. **Authentication → Providers → Google** を開く
   2. **Enable Sign in with Google** をON
   3. クライアントID・クライアントシークレットを貼って保存
3. **Authentication → URL Configuration** のRedirect URLsに `/auth/callback` を含むURLが入っていることを確認

これで、ログイン画面の「Googleでログイン」が使えるようになります。

---

## 通知（プッシュ）の設定

メンバーが新しいスポットを登録すると、**同じグループの他のメンバーのスマホに通知**が届きます（自分の登録では自分に通知は来ません）。無料で、外部の通知サービスは使いません。

### 1. 鍵を作る

```bash
npm run vapid
```

表示された3行を `.env.local` に貼り、**Vercel の Environment Variables にも同じ値**を登録します。

| 変数 | 役割 |
| --- | --- |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | ブラウザが購読するときに使う公開鍵 |
| `VAPID_PRIVATE_KEY` | 送信時の署名に使う秘密鍵（**公開しない**） |
| `VAPID_SUBJECT` | `mailto:自分のメールアドレス`（プッシュサービスからの連絡先） |

> 一度作った鍵は変えないでください。変えると全員の「通知ON」が無効になり、再度ONにし直す必要があります。

### 2. マイグレーションを流す

`supabase/migrations/0009_push_subscriptions.sql` を Supabase の SQL Editor で実行します。

### 3. 各自がONにする

**設定 → 通知 → スポット追加のお知らせ** をONにします。端末ごとの設定なので、通知を受けたい端末それぞれでONにしてください。ONにしたあと「テスト通知を送る」で、その端末に実際に届くか確認できます。

### 4. 期間限定スポットのリマインダー（任意）

スポットに**営業期間**（`open_from` / `open_until`）を入れておくと、毎朝9時（日本時間）に次の通知が届きます。送り先はそのグループ**全員**（追加した本人を含む）です。

| タイミング | 通知 |
| --- | --- |
| 開始日の1週間前 | ⏳ あと1週間で始まります |
| 終了日の1週間前 | ⏳ あと1週間で終わります（行くなら今のうち！） |

すでに「✅ 行った！」にしたスポットには、終了のお知らせは送りません。

使うには、上記に加えて次の3つが必要です。

1. `supabase/migrations/0010_place_reminders.sql` を実行（送信済みの記録用。重複送信を防ぎます）
2. Vercel に `CRON_SECRET` を登録（作り方は `.env.example` 参照）
3. Vercel に `SUPABASE_SERVICE_ROLE_KEY` を登録（**秘密**タイプで）

> 3が必要なのは、cron が動く時刻には誰もログインしておらず、「ログイン中の本人の権限で読む」通常の方式が使えないためです。このキーはサーバー側（`/api/cron/reminders`）だけで使われ、ブラウザには出ません。エンドポイントは `CRON_SECRET` で保護しています。

Cron の設定は [`vercel.json`](vercel.json) にあります（`0 0 * * *` = 0:00 UTC = 日本時間9:00）。Vercel の無料プランでは cron は1日1回までなので、この頻度が上限です。手動で試す場合：

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://あなたのドメイン/api/cron/reminders
```

`{"ok":true,"date":"2026-11-16","found":1,"notified":1,"skipped":0}` のように返ります（`found` は対象スポット数、`notified` は通知できた数）。

### 5. みんなへのお知らせ（手書きの通知）

**設定 → 通知 → みんなにお知らせを送る** から、同じグループの**自分以外のメンバー**に好きな文面の通知を送れます。アプリの作りを変えて「相手にこうしてほしい」と伝えたいとき用です（アイコンを差し替えた、など）。「アイコンを変えた」「アプリを更新した」のひな形を用意してあります。

通知をタップしたときの行き先も選べます。行き先は [`lib/utils/announcement.ts`](lib/utils/announcement.ts) の `ANNOUNCEMENT_LINKS` にあるアプリ内のパスだけで、自由入力はできません（外部サイトへ誘導する通知を作れてしまわないように）。

送信前に確認が1回入ります。送り先の絞り込みはリマインダーと同じ `push_targets_for_group()` に任せているので、自分が属していないグループには送れません。

### 注意点

- **iPhone・iPad**: Safariのタブで開いているだけでは通知は届きません。共有ボタン（□↑）から**ホーム画面に追加**し、そのアイコンから開いた状態でONにしてください（iOS 16.4以降）。Android・PCのChromeは通常のタブでも届きます。
- **開発サーバー（`npm run dev`）では通知は動きません**。Service Worker を本番ビルドでのみ登録しているためです。動作確認はデプロイ先で行ってください。
- 一度ブラウザで通知を「許可しない」にすると、アプリ側からは出し直せません。端末の「設定 → 通知」やブラウザのサイト設定から許可し直す必要があります。
- サービスロールキーは不要です。他メンバーの通知先は `push_targets_for_group()`（`security definer`）経由で、自分が属するグループに限って取得します。

---

## アプリのアイコンを変える

元画像は [`assets/app-icon-source.jpg`](assets/app-icon-source.jpg)（正方形）です。差し替えたら、`public/icons/` の各サイズを作り直します。画像の変換には `sharp` を使います（Next.js に同梱されているのでたいていそのまま動きます。`Cannot find module 'sharp'` と出たら `npm i -D sharp`）。

```bash
node -e "
const sharp = require('sharp');
const SRC = 'assets/app-icon-source.jpg';
// maskable の余白に使う色（元画像の端の色に合わせる）
const BG = { r: 172, g: 238, b: 252, alpha: 1 };
const PNG = { compressionLevel: 9, palette: true, quality: 90, effort: 10 };
(async () => {
  const full = (size, out) => sharp(SRC).resize(size, size, { fit: 'cover' }).png(PNG).toFile('public/icons/' + out);
  await full(512, 'icon-512.png');
  await full(192, 'icon-192.png');
  await full(180, 'apple-touch-icon.png');
  await full(32, 'icon-32.png');
  // Android はアイコンの端を丸く切り落とすので、中央80%に収めたものを別に用意する
  const inner = await sharp(SRC).resize(410, 410, { fit: 'cover' }).png().toBuffer();
  await sharp({ create: { width: 512, height: 512, channels: 4, background: BG } })
    .composite([{ input: inner, left: 51, top: 51 }])
    .png(PNG)
    .toFile('public/icons/icon-maskable-512.png');
})();
"
```

さらに [`public/sw.js`](public/sw.js) の `VERSION` を1つ上げてください。Service Worker が `/icons/` をキャッシュ優先で返すため、上げないと古いアイコンが残ります。

> **ホーム画面に追加済みの端末について**
> iPhone・iPad のホーム画面アイコンは**追加した時点の絵が焼き付く**ため、デプロイしても自動では変わりません。古いアイコンを削除して「ホーム画面に追加」をやり直す必要があります（やり直すとログインと通知の設定も消えるので、入れ直したあと再ログイン＋通知をONにしてもらいます）。Android の Chrome は manifest を定期的に読み直すので、たいてい放っておいても入れ替わります。
>
> 相手に伝えるには **設定 → 通知 → みんなにお知らせを送る** の「アイコンを変えた」ひな形が使えます。**デプロイが終わってから**送ってください。通知をタップすると [`/add-to-home`](app/add-to-home/page.tsx) が開き、アプリのURLをコピーするボタンと入れ直しの手順が出ます。
>
> このページはログイン不要です（入れ直した直後はログアウト状態になるため）。URLは環境変数ではなく実際のホスト名から組み立てているので、`NEXT_PUBLIC_SITE_URL` を設定していなくても正しく出ます。

---

## ローカル起動手順

```bash
npm install          # 依存のインストール
npm run dev          # 開発サーバー（http://localhost:3000）

npm run build        # 本番ビルド
npm start            # ビルド結果を起動
npm run lint         # ESLint
npm test             # Vitest（ロジックの単体テスト）
npm run typecheck    # tsc --noEmit
```

- **PWAのService Workerは本番ビルド時のみ有効**です（開発中のキャッシュ事故を避けるため）。ホーム画面追加や共有メニューを試すときは `npm run build && npm start` してください。
- アイコンPNGを作り直したいときは `node scripts/generate-icons.mjs` を実行します（外部依存なしで生成されます）。

---

## シードデータの投入

東京・大阪のスポット22件と、サンプル旅行「大阪ぐるっと2泊3日」（3日分の日程・持ち物6件・予算5件）を投入します。

```bash
# 1. 先にアプリでログイン（サインアップ）しておく
# 2. .env.local に SUPABASE_SERVICE_ROLE_KEY を設定
# 3. 実行
npm run seed -- you@example.com
```

「サンプル: 行きたい場所」グループが作られます。再実行すると同じグループの中身を入れ替えます（他のデータには触れません）。

---

## Vercelへのデプロイ手順

1. このリポジトリをGitHubにpushします
2. https://vercel.com で **Add New → Project** からリポジトリをインポート
   - Framework Preset は **Next.js** が自動検出されます（ビルドコマンドの変更は不要）
3. **Environment Variables** に以下を設定します

   | 変数 | 必須 | 備考 |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase の Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | anon public キー |
   | `NEXT_PUBLIC_SITE_URL` | 推奨 | `https://あなたのドメイン`（招待・共有リンクの生成に使用） |
   | `GOOGLE_PLACES_API_KEY` | 任意 | 入れると場所検索が強化されます |
   | `ANTHROPIC_API_KEY` | 任意 | 入れるとSNS抽出が賢くなります |
   | `NOMINATIM_USER_AGENT` | 推奨 | 連絡先入りに書き換えてください |
   | `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | 任意 | 通知を使う場合。`npm run vapid` で作る |
   | `VAPID_PRIVATE_KEY` | 任意 | 同上（秘密鍵） |
   | `VAPID_SUBJECT` | 任意 | 同上（`mailto:自分のメール`） |
   | `CRON_SECRET` | 任意 | リマインダー通知を使う場合（後述） |
   | `SUPABASE_SERVICE_ROLE_KEY` | 任意 | **リマインダー通知を使う場合のみ**登録（後述）。それ以外では不要 |

4. **Deploy** を押します
5. デプロイ後、Supabase 側の設定を本番URLに合わせます
   - **Authentication → URL Configuration → Site URL**: `https://あなたのドメイン`
   - **Redirect URLs** に `https://あなたのドメイン/auth/callback` を追加
   - Googleログインを使う場合は、Google Cloud Console の「承認済みの JavaScript 生成元」にも本番ドメインを追加

---

## 任意APIキーを入れると何が良くなるか

| キー | 未設定のとき | 設定したとき |
| --- | --- | --- |
| `GOOGLE_PLACES_API_KEY` | OpenStreetMap（Nominatim）で検索。個人店や古い施設には強いが、チェーン店・新しい店・正式名称でない呼び方には弱い。写真は基本つかない | Google Places API (New) に自動切替。**日本の店舗検索の精度が大きく向上**し、**お店の写真が自動で付く**。Googleが失敗した場合はNominatimへ自動フォールバック |
| `ANTHROPIC_API_KEY` | ルールベース抽出。「📍店名」「「店名」」などの定型パターン＋地名辞書で店名とエリアを推定。短いキャプションには十分 | Claude（`claude-opus-5-5`）が抽出。**長い・崩れた・絵文字だらけのキャプションからでも店名／エリア／カテゴリを読み取れる**。失敗時はルールベースへ自動フォールバック |

どちらも**従量課金**です。未設定でもアプリの全機能が動くので、まずはキーなしで試して、精度が物足りなければ追加するのがおすすめです。

現在どちらで動いているかは **設定画面の「連携状況」** か `GET /api/health` で確認できます。

---

## ディレクトリ構成

```
app/
  (app)/                    ログイン必須の画面（上部バー＋下部タブ付き）
    places/                 一覧・地図 / 追加 / 詳細
    map/                    保存したスポットを地図にまとめて表示
    groups/  settings/
  api/                      外部API呼び出しはすべてここ（サーバー側）
    places/search           場所検索（Nominatim / Google）
    places/photo            Google写真の中継（キーを隠すため）
    extract                 テキストからの場所抽出（現在は画面から未使用）
    cron/reminders          期間限定スポットの1週間前リマインダー（毎日1回）
    health                  設定状況の確認
  auth/callback             OAuth / マジックリンクの着地点
  login/  layout.tsx  page.tsx（LP or ホーム）

components/
  ui/        Button, Card, EmptyState, Icons, StarRating, Feedback
  layout/    TopBar, BottomNav, AppShell, Landing, GroupSwitcher, RealtimeRefresh …
  places/    PlaceCard, PlacesExplorer, AddPlaceTabs, SearchTab, SnsTab, ImportTab …
  map/       SpotsMap（地図ページ本体）, MapView（MapLibre）, MapContainer（遅延読み込み）, mapStyle

lib/
  constants.ts              アプリ名・カテゴリ・ステータスの定義
  env.ts                    環境変数の読み取り（未設定でも落ちない）
  supabase/                 client / server / admin / middleware
  providers/
    places/                 nominatim.ts, google.ts, index.ts（自動切替）
    extract/                rule.ts, claude.ts, index.ts（自動切替）
  route/                    geo.ts（距離計算）, googleMaps.ts（地図で開くURL）
  notify/push.ts            Webプッシュの送信（web-push / VAPID）
  utils/                    date, cn, ratelimit, hours, place, category
  data/                     Server Component用のデータ取得
  actions/                  Server Actions（places / categories / groups / auth / notifications）

supabase/migrations/        0001_init.sql, 0002_rls.sql, 0003_storage.sql
scripts/                    seed.ts, vapid.ts, generate-icons.mjs
tests/                      utils / notify の単体テスト
public/                     manifest.webmanifest, sw.js, offline.html, icons/
```

---

## テスト

```bash
npm test
```

外部通信を伴わない純粋関数を対象にしています（52件）。

| ファイル | 内容 |
| --- | --- |
| `tests/utils/extract.test.ts` | SNSキャプションからの店名・エリア・カテゴリ・タグの抽出 |
| `tests/utils/date.test.ts` | 日本語の日付表記、タイムゾーンずれの防止 |
| `tests/utils/hours.test.ts` | 営業時間・営業期間の表示と判定（深夜営業の日またぎを含む） |
| `tests/utils/categories.test.ts` | OSM / Google の種別からカテゴリへの振り分け |
| `tests/utils/category.test.ts` | 自分で作るカテゴリの入力チェックと、表示名の解決 |
| `tests/notify/push.test.ts` | 「○○さんが追加しました」通知の文面 |
| `tests/notify/reminders.test.ts` | 1週間前リマインダーの文面、送る/送らないの判定、日本時間での日付計算 |

---

## 設計メモ

### セキュリティ
- **APIキーはクライアントに出しません。** 外部API（Nominatim / Google Places / Anthropic）の呼び出しはすべて Route Handler か Server Action で行います。Google の写真も `/api/places/photo` で中継し、キーを隠しています
- `NEXT_PUBLIC_` が付くのは Supabase の URL と anon キーのみです（どちらも公開前提で、保護はRLSが担います）
- APIルートには簡易レートリミット（トークンバケット）を入れています

### 外部サービスへの配慮
- Nominatim には連絡先入りのUser-Agentを付け、**1リクエスト/秒に直列化**（`lib/utils/ratelimit.ts` の `throttle`）、同じ検索語は1時間キャッシュします
- InstagramやTikTokのページは**スクレイピングしません**。ユーザーが貼り付けたテキストとURLだけを使います

---

地図データ © OpenStreetMap contributors
