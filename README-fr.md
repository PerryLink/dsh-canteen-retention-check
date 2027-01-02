# dsh-canteen-retention-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Vérifie les registres de plats témoins de cantine selon les 4 champs obligatoires, le seuil minimal de 125 g, la conservation réfrigérée de 48 heures, l'absence de textes factices et la couverture croisée avec le menu servi (CF-001…CF-010).

![Carte d'outil dsh-canteen-retention-check](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## Présentation

`dsh-canteen-retention-check` est un plugin DeepSeek Harness (DSH) local en lecture seule pour les gestionnaires de cantine et responsables sécurité alimentaire. Il évalue les journaux JSON/YAML selon `rules/canteen-retention.yaml` (9 règles mono-table + 1 règle croisée de menu) afin de signaler les champs manquants, les échantillons sous 125 g, les retraits avant 48 h, les horodatages incomplets, les modèles non remplis et les plats non prélevés.

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. Tester avec l'échantillon inclus

Dans le chat DeepSeek Harness, saisissez :

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Ou lancez le script fourni :

```bash
node samples/quickstart/run.mjs
```

Le plugin analyse `samples/quickstart/input/CF-001-unsafe.yaml` et renvoie les écarts (1 `error`, `skipped: 1`) ainsi que le rapport Markdown complet.

![Exemple de démarrage rapide dsh-canteen-retention-check](docs/assets/quickstart.png)

## Fonctionnalités clés

- **9 contrôles mono-table (CF-001…CF-009)** : Vérifie le nom du plat, le poids ≥ 125 g, l'horodatage précis à la minute (non futur), le nom de l'agent, la réfrigération ≥ 48 h avant élimination, le service et l'absence de balises `XXX`/`待填`.
- **Couverture croisée du menu (CF-010)** : Passez `menuFile` ou `menuMaterial` pour croiser le menu servi et les plats témoins par date + service + plat ; sans menu, `CF-010` s'affiche explicitement dans `skipped`.
- **Sévérités fondées sur les preuves** : Les exigences légales directes (125 g et 48 h) génèrent `error` ; les règles dérivées de principes sont plafonnées à `warn`.
- **Hors ligne et non destructif** : ESM pur sans réseau ni télémétrie ; renvoie à la fois `markdown` et `reportJson` structuré.

## Fonctionnement

L'outil lit le registre de plats témoins (et le menu facultatif), vérifie localement les 4 éléments, le poids et la fenêtre de 48 heures, effectue le rapprochement croisé si un menu est fourni, puis émet `issues`, `skipped` et une clause de non-responsabilité.

![Flux de travail dsh-canteen-retention-check](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## Commandes, outils et interface

| Outil | Niveau de risque | Rôle |
|---|---|---|
| `canteen_retention_check` | R0 (Lecture seule) | Évalue les registres de plats témoins (et menus facultatifs) selon CF-001…CF-010 et renvoie les rapports Markdown + JSON |

Voir [docs/configuration.md](docs/configuration.md) pour les 6 paramètres (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) et les 10 règles.

## Configuration

Prêt à l'emploi avec `rules/canteen-retention.yaml`. Surchargez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (par défaut `120000`) dans `cordis.patch.yml`. Détails complets dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Ne modifie jamais les fichiers source, n'écrit pas sur disque, n'accède pas au réseau et n'appelle aucun modèle externe.
- **Contrôle du registre, pas inspection physique** : Une cellule vide indique une absence de saisie et non une absence physique d'échantillon ; le jugement final appartient au réviseur.
- **Format d'entrée** : Lit nativement JSON/YAML ; convertissez vos classeurs Excel dans le chat avant exécution.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (vérificateur local en lecture seule)

## Extensions et utilisation avancée

- Fournissez `menuFile` ou `menuMaterial` pour activer le rapprochement croisé `CF-010` entre menu et plats témoins.
- Passez `only` lors de l'appel pour cibler certaines règles (ex. `["CF-002", "CF-006"]`).

## FAQ

**Q : Pourquoi une exécution sur une seule table affiche-t-elle `skippedCount: 1` ?**
R : `CF-010` requiert un menu servi (`menuFile` ou `menuMaterial`) pour la comparaison croisée et se déclare en `skipped` lorsqu'aucun menu n'est fourni.

**Q : Que se passe-t-il si l'horodatage ne contient que la date sans heure ni minutes ?**
R : `CF-005` émet un `warn`, car la durée exacte de 48 heures ne peut être vérifiée sans précision heure:minute.

**Q : Mes registres sont-ils envoyés en ligne ?**
R : Non. Tout s'exécute localement sans aucune activité réseau.

## Écosystème et interopérabilité

- S'associe à `dsh-table-ingest` pour extraire les tableaux depuis Excel avant la vérification.
- Parcourez l'ensemble des plugins DSH PerryLink dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run check
```

`pnpm run check` exécute `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Publié sous licence [Apache-2.0](LICENSE).
