# dsh-canteen-retention-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

食堂の検食（食品サンプル保存）台帳について、必須 4 要素、125g 以上の保存量、48 時間以上の冷蔵保持期間、テンプレート仮文字の残留、および提供メニューとのクロス照合（CF-001…CF-010）を点検します。

![dsh-canteen-retention-check ツールカード](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## 概要

`dsh-canteen-retention-check` は、食堂管理者および食品安全担当者向けの DeepSeek Harness（DSH）ローカル読み取り専用チェッカープラグインです。JSON/YAML 形式の検食台帳を同梱の `rules/canteen-retention.yaml`（単票ルール 9 件 + メニュー照合ルール 1 件）で検証し、品名・保存量・採取時刻・担当者、125g 下限、48 時間冷蔵ウィンドウ、仮文字残留、未保存メニューを特定します。

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. 同梱サンプルで試す

DeepSeek Harness のチャットで次のように入力します：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

または同梱スクリプトを実行します：

```bash
node samples/quickstart/run.mjs
```

`samples/quickstart/input/CF-001-unsafe.yaml` を評価し、検出結果（`error` 1 件、`skipped: 1`）と完全な Markdown レポートを返します。

![dsh-canteen-retention-check クイックスタート例](docs/assets/quickstart.png)

## 主な機能

- **9 つの単票チェック（CF-001…CF-009）**：品名、保存量 ≥ 125g、採取時刻（時分まで記載・未来日でないこと）、担当者名、廃棄まで 48 時間以上の冷蔵保持、食事区分、`XXX`/`待填` 仮文字の有無を行単位で検証します。
- **メニューとのクロス照合（CF-010）**：`menuFile` または `menuMaterial` を渡すと、日付＋食事区分＋料理名で全提供品目の検食有無を照合します。未指定時は `CF-010` を明示的に `skipped` として報告します。
- **根拠に基づく重大度分類**：法令直結基準（125g・48 時間）は `error`、原則由来ルールは `warn` 上限とします。
- **完全オフライン・非破壊**：純粋な ESM として動作し、通信やテレメトリを行わず `markdown` と構造化 `reportJson` を出力します。

## 仕組み

検食台帳（および任意の提供メニュー台帳）を読み込み、ローカルで 4 要素・重量閾値・48 時間間隔を計算し、メニュー提供時にはクロス結合チェックを実行して `issues`・`skipped`・免責事項を出力します。

![dsh-canteen-retention-check ワークフロー図](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## コマンド・ツール・UI

| ツール名 | リスクレベル | 役割 |
|---|---|---|
| `canteen_retention_check` | R0（読み取り専用） | 検食台帳（および任意メニュー台帳）に CF-001…CF-010 を実行し、Markdown と JSON レポートを返却 |

6 つのパラメータ（`file`、`material`、`menuFile`、`menuMaterial`、`rulesFile`、`only`）および全 10 ルールの詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

同梱の `rules/canteen-retention.yaml` でそのまま動作します。`cordis.patch.yml` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定値 `120000`）を上書き可能です。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **ローカル読み取り専用**：元の台帳を変更せず、書き込み・ネットワーク通信・外部モデル呼び出しを行いません。
- **台帳照合のみ（現場検査ではない）**：空欄は「未記録」を示し、現場での未保存を直接証明するものではありません。最終判断は担当者が行います。
- **入力形式**：JSON/YAML をネイティブに読み込みます。Excel 台帳はチャットで変換してから実行してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（オフライン読み取り専用）

## 拡張と応用

- `menuFile` または `menuMaterial` を指定すると、`CF-010` によるメニューと検食台帳の突き合わせが有効になります。
- 呼び出し時に `only` を渡すと特定ルールのみ再点検できます（例：`["CF-002", "CF-006"]`）。

## FAQ

**Q：検食台帳のみを渡したときに `skippedCount: 1` となるのはなぜですか？**
A：`CF-010` は提供メニュー台帳（`menuFile` または `menuMaterial`）が必要なため、単票実行時は明示的に `skipped` として報告されます。

**Q：採取時刻に日付のみで時分が記載されていない場合はどうなりますか？**
A：48 時間保持の正確な算定ができないため、`CF-005` が `warn` を報告します。

**Q：食堂台帳が外部にアップロードされることはありますか？**
A：ありません。すべてローカルでオフライン実行されます。

## エコシステムと相互運用性

- Excel 台帳から表を抽出する `dsh-table-ingest` などの PerryLink プラグインと組み合わせて利用できます。
- PerryLink プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

`pnpm run check` は `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` を順次実行します。

本リポジトリは [Apache-2.0](LICENSE) ライセンスで公開されています。
