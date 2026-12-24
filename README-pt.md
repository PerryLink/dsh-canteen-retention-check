# dsh-canteen-retention-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

Verifique os registros de retenção de amostras de alimentos de refeitório para os 4 campos essenciais, peso mínimo de 125 g, janela de refrigeração de 48 horas, marcadores de modelo e cobertura cruzada do cardápio (CF-001…CF-010).

![dsh-canteen-retention-check tool card](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## Visão geral

`dsh-canteen-retention-check` é um plugin verificador local somente leitura do DeepSeek Harness (DSH) para gestores de refeitórios e responsáveis pela segurança alimentar. Ele avalia registros JSON/YAML contra `rules/canteen-retention.yaml` (9 regras de tabela única + 1 regra cruzada com o cardápio), sinalizando campos obrigatórios ausentes, amostras abaixo do peso (< 125 g), descarte prematuro (< 48 h), carimbos de data/hora sem formato, marcadores pendentes e pratos do cardápio não retidos.

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. Executar com o exemplo incluído

Pergunte no chat do DeepSeek Harness:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Ou execute o script incluído:

```bash
node samples/quickstart/run.mjs
```

O plugin avalia `samples/quickstart/input/CF-001-unsafe.yaml` e retorna os achados (1 `error`, `skipped: 1`) junto com um relatório Markdown completo.

![dsh-canteen-retention-check quickstart example](docs/assets/quickstart.png)

## Principais recursos

- **9 verificações de tabela única (CF-001…CF-009)**: Verifica nome do prato, peso da amostra ≥ 125 g, horário de retenção (com precisão hora:minuto e não futuro), assinatura/nome do responsável, ≥ 48 h de refrigeração antes do descarte, período da refeição e ausência de marcadores `XXX`/`待填`.
- **Cobertura cruzada do cardápio (CF-010)**: Passe `menuFile` ou `menuMaterial` para cruzar o cardápio servido com os registros de retenção por data + refeição + prato; quando omitido, `CF-010` reporta `skipped` explicitamente.
- **Severidades baseadas em evidências**: Mandatos legais diretos (como 125 g e 48 h) emitem `error`, enquanto regras derivadas de princípios são limitadas a `warn`.
- **Offline e sem modificações**: ESM puro sem chamadas de rede ou telemetria; retorna `markdown` legível e `reportJson` estruturado.

## Como funciona

A ferramenta lê o registro de retenção (e o cardápio opcional), valida localmente presença de campos, limiares de peso e intervalos de 48 horas, realiza o cruzamento com o cardápio quando fornecido e emite `issues`, `skipped` e um aviso obrigatório.

![dsh-canteen-retention-check workflow](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

| Ferramenta | Nível de risco | Finalidade |
|---|---|---|
| `canteen_retention_check` | R0 (Somente leitura) | Avalia registros de retenção (e cardápios opcionais) contra CF-001…CF-010 e retorna relatórios Markdown + JSON |

Consulte [docs/configuration.md](docs/configuration.md) para todos os 6 parâmetros (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) e todas as 10 regras.

## Configuração

Funciona imediatamente com `rules/canteen-retention.yaml`. Substitua `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000`) em `cordis.patch.yml`. Detalhes completos estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Nunca modifica registros de origem, não grava arquivos, não faz solicitações de rede e não invoca modelos externos.
- **Verificação de registro, não inspeção física**: Uma célula em branco indica uma entrada não registrada, não prova que a amostra não foi retida; as conclusões cabem aos revisores humanos.
- **Formato de entrada**: Lê JSON/YAML nativamente; converta registros Excel no chat antes de executar.

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node.js `>=24.9.0 <25` · Verificador de regras offline somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **4,917** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-canteen-retention-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- Forneça `menuFile` ou `menuMaterial` para ativar a verificação cruzada `CF-010` entre cardápio e amostras.
- Passe `only` em tempo de chamada para executar um subconjunto focado de regras (por exemplo, `["CF-002", "CF-006"]`).

## Perguntas frequentes

**P: Por que uma execução de tabela única mostra `skippedCount: 1`?**
R: `CF-010` exige um cardápio de serviço (`menuFile` ou `menuMaterial`) para cruzamento e reporta `skipped` quando nenhum é fornecido.

**P: O que acontece se os carimbos de data/hora de retenção omitirem horas e minutos?**
R: `CF-005` emite um `warn` porque a duração exata de 48 horas não pode ser verificada sem precisão hora:minuto.

**P: Meus registros são enviados externamente?**
R: Não. Tudo é executado localmente sem atividade de rede.

## Ecossistema e interoperabilidade

- Combina com [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) ao extrair tabelas de retenção de pastas Excel antes da verificação.
- Navegue por todos os 99 plugins DSH da PerryLink em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

`pnpm run check` executa `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
