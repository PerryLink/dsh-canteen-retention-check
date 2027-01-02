# dsh-canteen-retention-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Verifica registros de guarda de amostras de refeitório quanto aos 4 campos obrigatórios, peso mínimo de 125 g, janela refrigerada de 48 horas, marcadores de modelo residuais e cobertura cruzada com o cardápio servido (CF-001…CF-010).

![Cartão de ferramenta dsh-canteen-retention-check](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## Visão geral

`dsh-canteen-retention-check` é um plugin local e somente leitura do DeepSeek Harness (DSH) para gestores de refeitório e fiscais de segurança alimentar. Avalia registros JSON/YAML frente a `rules/canteen-retention.yaml` (9 regras de tabela única + 1 regra cruzada de cardápio), apontando campos ausentes, peso abaixo de 125 g, descarte antes de 48 h, horários incompletos, marcadores residuais e pratos sem amostra.

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. Executar com a amostra incluída

No chat do DeepSeek Harness, envie:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Ou execute o script incluído:

```bash
node samples/quickstart/run.mjs
```

O plugin avalia `samples/quickstart/input/CF-001-unsafe.yaml` e retorna os achados (1 `error`, `skipped: 1`) junto com o relatório completo em Markdown.

![Exemplo de início rápido dsh-canteen-retention-check](docs/assets/quickstart.png)

## Principais recursos

- **9 verificações de tabela única (CF-001…CF-009)**: Valida nome do prato, peso ≥ 125 g, data/hora com hora e minuto (não futura), responsável, refrigeração ≥ 48 h antes do descarte, refeição e ausência de marcadores `XXX`/`待填`.
- **Cobertura cruzada de cardápio (CF-010)**: Informe `menuFile` ou `menuMaterial` para cruzar cardápio e amostras por data + refeição + prato; quando omitido, `CF-010` reporta explicitamente `skipped`.
- **Severidades baseadas em evidência**: Exigências legais diretas (125 g e 48 h) emitem `error`; regras derivadas de princípios têm teto `warn`.
- **Offline e sem mutação**: ESM puro sem rede ou telemetria; retorna `markdown` legível e `reportJson` estruturado.

## Como funciona

Lê o registro de guarda de amostras (e cardápio opcional), valida localmente os 4 campos, peso e janela de 48 horas, executa o cruzamento quando há cardápio e retorna `issues`, `skipped` e aviso legal obrigatório.

![Fluxo de trabalho dsh-canteen-retention-check](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

| Ferramenta | Nível de risco | Finalidade |
|---|---|---|
| `canteen_retention_check` | R0 (Somente leitura) | Avalia registros de guarda de amostras (e cardápios opcionais) frente a CF-001…CF-010 e retorna relatórios Markdown + JSON |

Consulte [docs/configuration.md](docs/configuration.md) para os 6 parâmetros (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) e todas as 10 regras.

## Configuração

Pronto para uso com `rules/canteen-retention.yaml`. Sobrescreva `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000`) em `cordis.patch.yml`. Detalhes completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Nunca altera registros de origem, não grava em disco, não acessa a rede nem chama modelos externos.
- **Checagem documental, não inspeção física**: Célula em branco indica falta de registro, não prova ausência física da amostra; a decisão cabe ao revisor humano.
- **Formato de entrada**: Lê JSON/YAML nativamente; converta planilhas Excel no chat antes de executar.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão em `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (verificador local somente leitura)

## Extensões e uso avançado

- Informe `menuFile` ou `menuMaterial` para ativar a conferência cruzada `CF-010` entre cardápio e amostras.
- Passe `only` na chamada para verificar apenas um subconjunto de regras (ex.: `["CF-002", "CF-006"]`).

## FAQ

**P: Por que uma execução de tabela única mostra `skippedCount: 1`?**
R: `CF-010` exige um cardápio (`menuFile` ou `menuMaterial`) para cruzamento e informa `skipped` quando ele não é fornecido.

**P: E se o horário da amostra omitir horas e minutos?**
R: `CF-005` emite `warn`, pois sem hora e minuto não é possível confirmar com exatidão as 48 horas de guarda.

**P: Meus registros são enviados para fora?**
R: Não. Tudo é executado localmente sem tráfego de rede.

## Ecossistema e interoperabilidade

- Combina-se com `dsh-table-ingest` para extrair tabelas de arquivos Excel antes da verificação.
- Veja todos os plugins DSH da PerryLink em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

`pnpm run check` executa `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).
