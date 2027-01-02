# dsh-canteen-retention-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Prüft Kantinen-Rückstellprobenprotokolle auf die 4 Pflichtangaben, 125-g-Mindestgewicht, 48-Stunden-Kühlfenster, verbliebene Vorlagen-Platzhalter sowie tabellenübergreifende Menüabdeckung (CF-001…CF-010).

![dsh-canteen-retention-check Werkzeugkarte](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## Überblick

`dsh-canteen-retention-check` ist ein lokales, schreibgeschütztes DeepSeek-Harness-(DSH)-Prüf-Plugin für Kantinenleitungen und Lebensmittelsicherheitsbeauftragte. Es wertet JSON/YAML-Protokolle anhand von `rules/canteen-retention.yaml` (9 Einzeltabellenregeln + 1 Menü-Abgleichsregel) aus und meldet fehlende Pflichtfelder, Proben unter 125 g, vorzeitige Entsorgung (< 48 h), ungenaue Zeitstempel, Platzhalter und nicht beprobte Gerichte.

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. Mit dem mitgelieferten Beispiel testen

Im DeepSeek-Harness-Chat eingeben:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Oder das mitgelieferte Skript ausführen:

```bash
node samples/quickstart/run.mjs
```

Das Plugin prüft `samples/quickstart/input/CF-001-unsafe.yaml` und liefert die Befunde (1 `error`, `skipped: 1`) samt vollständigem Markdown-Bericht.

![dsh-canteen-retention-check Schnellstart-Beispiel](docs/assets/quickstart.png)

## Kernfunktionen

- **9 Einzeltabellenprüfungen (CF-001…CF-009)**: Prüft Gerichtsnamen, Probengewicht ≥ 125 g, Zeitstempel mit Stunde:Minute (nicht in der Zukunft), verantwortliche Person, ≥ 48 h Kühlzeit vor Entsorgung, Mahlzeit und Freiheit von `XXX`/`待填`-Platzhaltern.
- **Tabellenübergreifende Menüabdeckung (CF-010)**: Übergeben Sie `menuFile` oder `menuMaterial`, um Speiseplan und Probenprotokoll nach Datum + Mahlzeit + Gericht abzugleichen; fehlt das Menü, meldet `CF-010` explizit `skipped`.
- **Nachweisbasierte Schweregrade**: Direkte gesetzliche Vorgaben (125 g und 48 h) erzeugen `error`, prinzipbasierte Regeln sind auf `warn` begrenzt.
- **Offline & unveränderlich**: Reines ESM ohne Netzwerk oder Telemetrie; liefert sowohl lesbares `markdown` als auch strukturiertes `reportJson`.

## Funktionsweise

Das Werkzeug liest das Rückstellprobenprotokoll (sowie optional den Speiseplan), prüft lokal Pflichtfelder, Gewichtsgrenzen und 48-Stunden-Intervalle, führt bei vorhandenem Menü den Abgleich aus und gibt `issues`, `skipped` und den Haftungsausschluss aus.

![dsh-canteen-retention-check Ablaufdiagramm](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## Befehle, Werkzeuge & UI

| Werkzeug | Risikostufe | Zweck |
|---|---|---|
| `canteen_retention_check` | R0 (Schreibgeschützt) | Prüft Rückstellprobenprotokolle (und optionale Speisepläne) gegen CF-001…CF-010 und liefert Markdown- + JSON-Berichte |

Alle 6 Parameter (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) und 10 Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Sofort einsatzbereit mit `rules/canteen-retention.yaml`. Überschreiben Sie `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000`) in `cordis.patch.yml`. Vollständige Details in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Lokal & schreibgeschützt**: Ändert niemals Quellprotokolle, schreibt keine Dateien, stellt keine Netzwerkanfragen und ruft keine externen Modelle auf.
- **Protokollprüfung, keine Kücheninspektion**: Eine leere Zelle zeigt eine fehlende Dokumentation, beweist jedoch nicht, dass physisch keine Probe aufbewahrt wurde. Die Bewertung bleibt beim Prüfer.
- **Eingabeformat**: Liest JSON/YAML nativ; Excel-Dateien vorab im Chat konvertieren.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem PTC-Standardmodus in `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (lokaler schreibgeschützter Regelprüfer)

## Erweiterungen & fortgeschrittene Nutzung

- Übergeben Sie `menuFile` oder `menuMaterial`, um die `CF-010`-Menü-vs.-Proben-Prüfung zu aktivieren.
- Nutzen Sie `only` beim Aufruf für eine gezielte Teilprüfung (z. B. `["CF-002", "CF-006"]`).

## FAQ

**F: Warum zeigt ein Einzeltabellenlauf `skippedCount: 1`?**
A: `CF-010` benötigt einen Speiseplan (`menuFile` oder `menuMaterial`) für den Abgleich und meldet ohne diesen explizit `skipped`.

**F: Was passiert, wenn Zeitstempel nur das Datum ohne Stunde und Minute enthalten?**
A: `CF-005` gibt ein `warn` aus, da die genaue 48-Stunden-Dauer ohne Stunden-/Minutenangabe nicht überprüfbar ist.

**F: Werden meine Protokolle extern hochgeladen?**
A: Nein. Alles läuft vollständig lokal ohne Netzwerkaktivität.

## Ökosystem & Interoperabilität

- Lässt sich mit `dsh-table-ingest` kombinieren, um vor der Prüfung Tabellen aus Excel-Arbeitsmappen zu extrahieren.
- Alle PerryLink-DSH-Plugins finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

`pnpm run check` führt `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` aus.

Lizenziert unter [Apache-2.0](LICENSE).
