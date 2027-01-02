# dsh-canteen-retention-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

구내식당 보존식 대장의 필수 4요소, 125g 최소 보존량, 48시간 냉장 보관 간격, 템플릿 자리표시자 잔류 여부 및 급식 메뉴 교차 대조(CF-001…CF-010)를 점검합니다.

![dsh-canteen-retention-check 도구 카드](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## 개요

`dsh-canteen-retention-check`는 구내식당 관리자와 식품안전 담당자를 위한 DeepSeek Harness(DSH) 로컬 읽기 전용 대장 점검 플러그인입니다. JSON/YAML 보존식 대장을 기본 포함된 `rules/canteen-retention.yaml`(단일 표 규칙 9개 + 메뉴 교차 대조 규칙 1개)로 검사하여 품명, 보존량, 채취 시각, 담당자, 125g 하한, 48시간 냉장 보관, 자리표시자 잔류 및 누락된 메뉴를 정확히 찾아냅니다.

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. 기본 샘플로 실행

DeepSeek Harness 대화창에 다음을 입력합니다:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

또는 기본 제공 스크립트를 실행합니다:

```bash
node samples/quickstart/run.mjs
```

`samples/quickstart/input/CF-001-unsafe.yaml`을 평가해 탐지 결과(`error` 1건, `skipped: 1`)와 전체 Markdown 보고서를 반환합니다.

![dsh-canteen-retention-check 빠른 시작 예시](docs/assets/quickstart.png)

## 핵심 기능

- **9개 단일 표 점검(CF-001…CF-009)**: 음식명, 보존량 ≥ 125g, 채취 시각(시·분 포함 및 미래 시각 여부), 담당자, 폐기 전 48시간 이상 냉장 보관, 식사 구분, `XXX`/`待填` 자리표시자 잔류를 행 단위로 검사합니다.
- **교차 표 메뉴 누락 대조(CF-010)**: `menuFile` 또는 `menuMaterial`을 전달하면 날짜+식사 구분+메뉴명 기준으로 모든 제공 음식의 보존식 기록 여부를 대조하며, 미전달 시 `CF-010`을 명시적으로 `skipped` 처리합니다.
- **근거 기반 심각도 분류**: 직접 법정 기준(125g, 48시간)은 `error`, 원칙 파생 규칙은 `warn` 상한을 적용합니다.
- **오프라인·비파괴 실행**: 순수 ESM으로 네트워크나 텔레메트리 없이 동작하며 `markdown`과 구조화 `reportJson`을 함께 반환합니다.

## 작동 방식

보존식 대장(및 선택적 급식 메뉴 대장)을 읽어 로컬에서 4요소·중량 기준·48시간 간격을 계산하고, 메뉴 제공 시 교차 조인 검증을 수행한 뒤 `issues`, `skipped` 및 면책 조항을 출력합니다.

![dsh-canteen-retention-check 워크플로 다이어그램](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## 명령, 도구 및 UI

| 도구 이름 | 위험 등급 | 역할 |
|---|---|---|
| `canteen_retention_check` | R0(읽기 전용) | 보존식 대장(및 선택 메뉴 대장)에 대해 CF-001…CF-010을 실행하고 Markdown + JSON 보고서 반환 |

6개 도구 파라미터(`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) 및 전체 10개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

기본 포함된 `rules/canteen-retention.yaml`로 즉시 실행됩니다. 필요 시 `cordis.patch.yml`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본값 `120000`)를 재정의할 수 있습니다. 전체 설정은 [docs/configuration.md](docs/configuration.md)에서 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **로컬 읽기 전용**: 원본 대장을 수정하지 않으며 디스크 쓰기, 네트워크 요청, 텔레메트리, 외부 모델 호출을 수행하지 않습니다.
- **현장 검사가 아닌 대장 점검**: 빈 칸은 대장 미기록을 뜻하며 현장 미보존을 직접 단정하지 않습니다. 최종 판단은 검토자에게 있습니다.
- **입력 형식**: JSON/YAML을 기본 지원하며, Excel 대장은 대화에서 먼저 변환한 뒤 실행할 수 있습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1` (오프라인 읽기 전용)

## 확장 및 고급 사용법

- `menuFile` 또는 `menuMaterial`을 제공하면 `CF-010` 메뉴-보존식 교차 검증이 활성화됩니다.
- 호출 시 `only` 파라미터로 특정 규칙만 집중 재검토할 수 있습니다(예: `["CF-002", "CF-006"]`).

## FAQ

**Q: 보존식 대장만 전달했는데 `skippedCount: 1`이 표시되는 이유는 무엇인가요?**
A: `CF-010`은 급식 메뉴 대장(`menuFile` 또는 `menuMaterial`)이 있어야 교차 대조를 수행할 수 있으므로, 단일 표 실행 시 명시적으로 `skipped`로 기록됩니다.

**Q: 채취 시각에 날짜만 적고 시·분을 빼먹으면 어떻게 되나요?**
A: 48시간 보관 경과를 정확히 계산할 수 없어 `CF-005`가 `warn` 수준으로 알립니다.

**Q: 구내식당 대장이 외부로 업로드되나요?**
A: 아니요. 모든 검증은 오프라인 로컬 환경에서만 수행됩니다.

## 생태계 및 상호운용성

- Excel 대장에서 표를 추출하는 `dsh-table-ingest` 등 PerryLink 플러그인과 연계하여 사용할 수 있습니다.
- 전체 PerryLink 플러그인 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

`pnpm run check`는 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`을 순서대로 실행합니다.

본 저장소는 [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
