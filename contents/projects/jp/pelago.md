# Pelago：AI 開発向けのライブアーキテクチャ可視化と動的テスト義務エンジン

Pelago v2 は、AI 開発時代に向けたコード主導（Code-First）のライブアーキテクチャ可視化コックピット、動的テスト義務エンジン、およびオフラインレポート出力ツールであり、[GitHub](https://github.com/cyberyimein/Pelago) で公開している（`v2.0.0-alpha.0`）。仕様先行の Issue アーカイブ型だった旧版（v1）は `archive/v1` ブランチへ退避し、v2 では Phase 1–4 を実装済みである。146 件の自動テストと自身への `agcs check --tier all`（違反 0 件）を通過している。

## 背景と目標

TeaForge は自動テストの実行結果を監査可能な PCL とカバレッジ証跡へ整理し、Pelago v1 はその考え方を実装前の仕様書・Issue 管理へ前倒しする試みだった。しかし高頻度に変化する AI 協働開発では、事前に重い静的仕様書を維持し続けること自体がコードに追いつかない。実務上本当に重要なのは、**「Agent が今どの構造と呼び出し経路を変えたのか」** と **「重要な分岐や副作用のうち、どの部分に実際の検証証跡が欠けているのか」** を即座に把握することである。

Pelago v2 はこの課題に対し **Code-First** へ舵を切った。事前の手書き仕様を前提とせず、明示的な静的解析で実コードからドリルダウン可能なライブアーキテクチャスナップショットを生成し、構造 Diff、意味要約の陳腐化検知、テスト義務の自動導出と消込を一貫して扱う。個人開発プロセスの Side B として独立して進化させており、AnomaloHaris の Runtime ブランチには属さない。

## 設計と実装

Pelago v2 は言語非依存の `GraphSnapshot` IR を中核とし、明示的な CLI（`pelago sync`）またはローカル HTTP API（`POST /api/sync`）で更新する。スナップショットはコンパクトな `.json.gz` として対象リポジトリの `.pelago/snapshots/` へ原子的に保存する。

- **多言語混在の静的解析**：Node.js / TypeScript / Vue SFC は TypeScript Compiler API を用いて解析し、二重 `<script>` ブロックの行番号精度とコンポーネント入口を保持する。Python は外部依存なしの標準 `ast` 解析器を用い、FastAPI/Flask/CLI 入口、`if/match/except/raise` 分岐、IO、マルチルート import 解決、構文エラーファイルの局所フォールバックに対応する。1 回の同期でフルスタック混在リポジトリを統合し、`.gitignore` やネストされた `**/tests/**`、ビルド・出力成果物を除外する。
- **指紋アンカー付き要約と動的テスト義務**：モジュールと関数から JSDoc / docstring の先頭文、可視性、役割ラベル（`http-entry`、`ui-component`、`db-io`、`http-io`、`file-io`、`state-store` 等）を自動抽出する。人や外部 Agent が書いた要約は `astFingerprint` に紐づき、コード変更後に未更新なら `stale` と表示する。テスト義務は入口・分岐・IO・変更影響面から自動導出し、実測カバレッジ・テスト結果・Agics（`agcs`）ゲート JSON と突き合わせて更新する。
- **Three.js による 2D / 3D ライブキャンバス**：Vue 3 + Three.js 画面では汎用グラフレイアウトを廃止し、サブシステム島とアーキテクチャ層スイムレーンによる決定論的レイアウトエンジンを実装した。`2D 平面 ↔ 3D レイヤー` の滑らかなカメラ切替、枠ロック型セマンティックズーム HUD（`minimal / compact / full`）、`Domain / Diff / Health` 配色レンズ、展開時の `220×72` 関数カード、呼び出し連鎖の通電ハイライト、横型シーケンス図、`Prev / Next` スナップショット再生を備える。

## 現在の機能

- **フルスタック混在解析と圧縮保存**：`pelago init | sync | serve | export | annotations todo` と `language: auto | node | python | mixed` を提供。実際のフルスタック混在リポジトリで `.json.gz` 圧縮とノイズ除去によりスナップショット容量を 16 MB から約 928 KB へ削減した。
- **動的テスト義務と Agics 連携**：Istanbul/V8 JSON、LCOV、Python `coverage.py` JSON、および Vitest・Jest・Playwright・pytest JSON と XXE 対策済み JUnit XML を解析する。`agcs check --format json` の指摘を取り込み、`G05/G10/G11` 警告や古いカバレッジがあるノードを `suspicious` へ降格する。画面からの `Waive`（人の理由入力必須・コード変更で自動 `stale`）、`Restore`、手動義務追加にも対応する。
- **モデル API 非内蔵の外部要約ワークフロー**：`pelago annotations todo` と `GET /api/annotations/todo` で未記入・陳腐化項目の一覧を出力し、外部のコーディング Agent が作成した `annotations.json` を `pelago sync --annotations` で取り込める。
- **オフラインレポート出力**：XSS 対策済みの自己完結 **PCL HTML** および **Markdown** レビュー報告書をワンクリックで出力する。

## 境界とトレードオフ

Pelago v2 はモデル API を内蔵せず、隠れた常駐ファイル監視デーモンも持たない。解析・要約反映・証跡消込はすべて明示的なコマンドまたは画面操作で行う。ローカルサーバーは既定で `127.0.0.1` のみにバインドされ認証機能を持たないため、公開ネットワーク向けではない。

コード事実・テスト期待値・実行証跡の分離を徹底しており、テスト合格件数でコードカバレッジを代替しない。免除（`waived`）も対象指紋に紐づく人の明示記録のみ許可する。リアルタイム共同編集や内蔵 PDF レンダリングは対象外であり、現時点の対応言語は TypeScript/Vue と Python である。

## 状態と次のステップ

Pelago v2 は `v2.0.0-alpha.0` として公開済みで、Phase 1–4 の実装、17 ファイル・146 件の自動テスト、自身への `agcs check --tier all`（違反 0 件）、および実在フルスタック混在リポジトリでの画面検証を完了している。

次のステップでは日常利用の複数リポジトリで使い込みながら、狭幅レイアウトや操作の細部改善、言語横断エッジ精度の向上、さらなる対応言語の拡張を検討する。

## 技術スタック

Node.js / TypeScript / Vue 3 / Three.js / Python AST / Vitest / npm Workspaces / Git / gzip JSON / AGCS Bridge
