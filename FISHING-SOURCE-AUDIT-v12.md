# 収集元の見直し v12

確認日: 2026-12-06 JST。既存24マリーナの過去監査191 URLを全件照合しました。全URLの本文を再取得したという意味ではありません。URLごとの今回の確認範囲は `data/fishing-source-audit-v12.json` の `currentCheck` に残しています。新規の定期収集元を含めると192 URLです。

## 修正と追加

- D-marinaの2ページ目をWordPress形式からNaturum形式 `index_2.html` に修正。実ページから88魚種報告行を解析しました。
- [雅裕丸の公式釣果](https://masahiromaru.com/catch/)を真鶴周辺の遊漁船参考釣果に追加。12月4日まで62魚種報告行。見出し年と投稿日が矛盾する行は除外しました。
- [サンノリー2の中城カテゴリ](https://sannory2.com/category/%e4%b8%ad%e5%9f%8e/)を沖縄マリーナ・エックスパワー周辺の一般参考釣果に追加。釣行日明記の4行、最新7月7日。岸・船・艇区分は不明です。
- 同カテゴリの10月5日記事は、本文の釣行日が10月4日でも釣場が瀬長島でした。カテゴリだけで中城の実績に結合せず、本文の釣場が中城と一致する記録だけを採用します。
- 定期取得の成功記録に最も新しい採用釣行日 `newestCatch` を追加。HTTP成功と新しい釣果の発見を区別します。

## 公開記事とSNSの制約

- [大洗公式釣果](https://oarai-marina.com/fishing)は最新記事まで取得できますが、詳細は `post date` 表記で釣行年月日が不明です。釣果日として自動転用しません。
- [三崎マリンセンター](https://misaki-marinecenter.subaru-kougyou.jp/archives/category/fishing)と[北谷フィッシング](https://chatan-fishing.com/)も本文を再取得しました。投稿日や体験案内だけを新規釣行として扱いません。
- 沖縄マリーナ旧fishing.htmはJinaでHTTP422でした。これは閉業・釣果0件の証拠ではありません。
- agent-reach doctor: Instagram/Facebook backend未導入、X CLI未導入。OpenCLI導入・認証・新規課金は実施せず、投稿本文は未確認です。
- YouTubeはyt-dlpで[釣りぽ公式channel](https://www.youtube.com/@tsuripo/videos)の先頭1動画metadataを取得。最新サンプル `kbSax0uN8Ps` は宇和島の磯釣りで、今回対象海域の釣果には追加しません。動画投稿日を釣行日にはしません。

## 検証範囲

既存11ソースの最初のarchive pageすべてで、現在の公開HTML取得・構造検証・解析が成功しました。新規2ソースも実HTMLで解析しました。全ソースの2ページ目・全履歴・全SNSの取得成功はこのチェックでは主張しません。

新規parser・ページングの反例、日付矛盾、零釣果、maintenance pageを回帰テストしています。generated marinaデータは担当を分け、全体収集で生成します。公開反映後はscheduled run、owner配信、画面の取得日時を再確認します。

追加の独立見直しで、英字モデル名中の魚名誤抽出と `0匹〜0匹` の扱いも補修しました。前年末の釣行を翌年初めに掲載するケースは元の釣行年を保持します。投稿日だけの見出しは採用せず、中城の共通配布先でも `nearby-report` を維持します。Python全48テストが通過しました。

全体収集後の独立レビューで、中城の4釣行が旧reviewed IDと新しい自動IDで二重化していることを発見しました。4つの実記事URLと既存IDの明示対応を追加し、数量・個体サイズ・既存ID・一般投稿の種別を保持して記事URLと投稿日を補完しました。日付だけの曖昧な照合は行いません。沖縄マリーナとエックスパワーの両データは8行から4行へ収束し、再収集しても4行・変更なしとなる回帰テストを追加しました。

追加のparser反例レビューで、別魚種の「釣れず」や翌日の募集が同じ本文の正しい釣果まで消す問題を補修しました。文・改行・魚種の位置で否定と予定の範囲を分け、キス→シロギス等の原文名も否定判定に使います。実HTML62行は変更前と同じ集合で、Python全52テストが通過しました。

## 基点ごとの全体差分

定期収集元の数や報告行は、釣行数・釣れた数・成功率を意味しません。専用adapterがなくても過去の公開記事・参考情報は保持します。

| Base | Scheduled source IDs | Inventory URLs | Remaining coverage |
|---|---|---:|---|
| 大洗マリーナ (J08-0040) | no dedicated adapter | 32 | no verified dated source connected; references retained |
| 浦安マリーナ(富士ボーティング) (J12-0045) | iwataya | 4 | SNS posts unverified; rental access separate |
| セントラル (J12-0060) | central | 3 | SNS posts unverified; rental access separate |
| ニューポート江戸川 (J13-0010) | newport, iwataya | 11 | SNS posts unverified; rental access separate |
| 勝どきマリーナ (J13-0020) | iwataya | 5 | SNS posts unverified; rental access separate |
| 東京夢の島マリーナ (J13-0030) | iwataya | 6 | SNS posts unverified; rental access separate |
| MARINA BLEU 横浜 (J14-0010) | dmarina | 10 | SNS posts unverified; rental access separate |
| D-marina (J14-0020) | dmarina | 6 | SNS posts unverified; rental access separate |
| 横浜ベイサイドマリーナ (J14-0040) | dmarina | 11 | SNS posts unverified; rental access separate |
| 湘南サニーサイドマリーナ浦賀 (J14-0130) | uraga, minosuke | 16 | SNS posts unverified; rental access separate |
| 湘南サニーサイドマリーナ (J14-0140) | sunnyside | 18 | SNS posts unverified; rental access separate |
| リビエラシーボニアマリーナ (J14-0170) | legacy 5 ship sources | 3 | SNS posts unverified; rental access separate |
| 三崎港「うらり」 (J14-0200) | no dedicated adapter | 8 | no verified dated source connected; references retained |
| 小坪マリーナ (J14-0100) | taromaru | 14 | SNS posts unverified; rental access separate |
| 葉山港 (J14-0110) | hidekichi | 5 | SNS posts unverified; rental access separate |
| 葉山マリーナ (J14-0120) | hidekichi | 15 | SNS posts unverified; rental access separate |
| 湘南ライセンス　江の島会場 (J14-0080) | koutarou | 13 | SNS posts unverified; rental access separate |
| 湘南マリーナ (J14-0050) | katakura | 15 | SNS posts unverified; rental access separate |
| コグレマリンサービス (J14-0045) | katakura | 14 | SNS posts unverified; rental access separate |
| 片倉ボートマリーナ (J14-0060) | katakura | 3 | SNS posts unverified; rental access separate |
| 真鶴ベイマリーナ (J14-0190) | masahiro | 5 | SNS posts unverified; rental access separate |
| マリンランド「北谷フィッシャリーナ店」 (J47-0010) | no dedicated adapter | 9 | no verified dated source connected; references retained |
| 沖縄マリーナ (J47-0020) | sannory-nakagusuku | 8 | SNS posts unverified; rental access separate |
| エックスパワー (J47-0030) | sannory-nakagusuku | 2 | SNS posts unverified; rental access separate |

## 実取得の確認

| Source | Parsed rows | Newest catch |
|---|---:|---|
| [central](https://central-boat.co.jp/archives/category/tyouka) | 20 | 2026-09-25 |
| [newport](https://www.newportmarine.co.jp/marineclub/fishing/) | 33 | 2026-12-05 |
| [dmarina](https://darumamarine.naturum.ne.jp/) | 71 | 2026-12-05 |
| [iwataya](https://iwataya-funayado.jp/tsuribune_blog/) | 9 | 2026-12-03 |
| [uraga](https://www.ssm-uraga.jp/fishing) | 31 | 2026-12-05 |
| [sunnyside](https://www.sunnyside.co.jp/fishing/) | 29 | 2026-11-29 |
| [katakura](https://katakuraboat.net/index1.htm) | 274 | 2026-11-22 |
| [hidekichi](https://www.hidekichimaru.com/category/Choka/) | 15 | 2026-12-05 |
| [taromaru](https://www.kotsubo-taromaru.net/category/Choka/) | 13 | 2026-12-05 |
| [koutarou](https://www.koutaroumaru.com/category/Choka/) | 10 | 2026-12-05 |
| [minosuke](https://www.minosukemaru.com/) | 10 | 2026-12-05 |
| [masahiro](https://masahiromaru.com/catch/) | 62 | 2026-12-04 |
| [sannory-nakagusuku](https://sannory2.com/category/%e4%b8%ad%e5%9f%8e/) | 4 | 2026-07-07 |
| [dmarina-native-page2](https://darumamarine.naturum.ne.jp/index_2.html) | 88 | 2026-11-13 |


## Additional browser verification

2026-12-06T09:29:21+09:00 JST. The dedicated social CLIs were unavailable, but the existing owner Chrome session could read these public sources without a new login, purchase or configuration. No cookies, credentials, account details or private content were saved. These are selected samples, not a full-history or scheduled-SNS ingestion claim.

- [J08-0040](https://www.instagram.com/p/DgRLxo8EheV/): Posted Nov 27. Rental mixed fishing mentions Yagara and octopus. Exact fishing date and octopus species absent; no dated catch row imported.
- [J13-0010](https://www.facebook.com/newportmarineclub): Kisarazu hairtail and sagoshi report; caption says yesterday, absolute fishing date unverified. No date inferred from viewing day.
- [J14-0020](https://x.com/Dmarina2): Latest visible post Feb 3 2019 links to the already collected Naturum blog. Outside current 24-month window; no new catch imported.

The earlier dedicated-backend limitation does not mean browser reading is unavailable. Successful browser checks are recorded separately from scheduled collection and from exact dated catches.

## Cloud transport recovery

The first post-release GitHub collection returned16/19 pages: both Naturum pages hadHTTPError and one Masahiro page hadURLError. Local direct collection had19/19. The collector now permits one25-second anonymous Reader HTML fallback after direct403/429 or connection errors, and records the route plus safe error types/status numbers. Original publisher citations and parser/date validation remain unchanged. Authentication and explicit robots denial do not use this fallback.

The [Reader primary documentation](https://github.com/jina-ai/reader#using-request-headers) specifies x-respond-with:html, x-respond-timing:html and x-cache-tolerance:0. No key, cookies, purchase or subscription was added. Real Reader samples parsed D-marina88 rows and Masahiro62 rows after deliberately injected direct failures. Cloud verification is recorded separately in QA-v12.md.
