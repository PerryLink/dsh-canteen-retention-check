# dsh-canteen-retention-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Verifica los registros de retención de muestras de comedor frente a los 4 campos obligatorios, peso mínimo de 125 g, ventana de refrigeración de 48 horas, marcadores de posición residuales y cobertura cruzada con el menú servido (CF-001…CF-010).

![Tarjeta de herramienta dsh-canteen-retention-check](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## Descripción general

`dsh-canteen-retention-check` es un complemento local y de solo lectura de DeepSeek Harness (DSH) para gestores de comedor y responsables de seguridad alimentaria. Evalúa registros JSON/YAML frente a `rules/canteen-retention.yaml` (9 reglas de tabla única + 1 regla cruzada de menú), señalando campos obligatorios faltantes, muestras menores a 125 g, retiros antes de 48 h, marcas de tiempo incompletas, marcadores residuales y platos sin muestra.

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. Probar con la muestra incluida

En el chat de DeepSeek Harness, escribe:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

O ejecuta el script incluido:

```bash
node samples/quickstart/run.mjs
```

El complemento evalúa `samples/quickstart/input/CF-001-unsafe.yaml` y devuelve los hallazgos (1 `error`, `skipped: 1`) junto con el informe Markdown completo.

![Ejemplo de inicio rápido dsh-canteen-retention-check](docs/assets/quickstart.png)

## Capacidades principales

- **9 verificaciones de tabla única (CF-001…CF-009)**: Comprueba nombre del plato, peso ≥ 125 g, marca de tiempo con hora y minuto (no futura), responsable, refrigeración ≥ 48 h antes del descarte, servicio de comida y ausencia de marcadores `XXX`/`待填`.
- **Cobertura cruzada de menú (CF-010)**: Pasa `menuFile` o `menuMaterial` para cruzar el menú servido con las muestras retenidas por fecha + comida + plato; si se omite, `CF-010` se informa explícitamente en `skipped`.
- **Severidades basadas en evidencia**: Los requisitos legales directos (125 g y 48 h) emiten `error`; las reglas derivadas de principios se limitan a `warn`.
- **Sin conexión y sin modificación**: ESM puro sin red ni telemetría; devuelve `markdown` legible y `reportJson` estructurado.

## Cómo funciona

Lee el registro de retención (y el menú opcional), valida localmente campos, umbrales de peso e intervalos de 48 horas, ejecuta el cruce cuando hay menú y genera `issues`, `skipped` y el descargo obligatorio.

![Flujo de trabajo dsh-canteen-retention-check](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

| Herramienta | Nivel de riesgo | Propósito |
|---|---|---|
| `canteen_retention_check` | R0 (Solo lectura) | Evalúa registros de retención (y menús opcionales) frente a CF-001…CF-010 y devuelve informes Markdown + JSON |

Consulta [docs/configuration.md](docs/configuration.md) para los 6 parámetros (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) y las 10 reglas.

## Configuración

Funciona de inmediato con `rules/canteen-retention.yaml`. Sobrescribe `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (predeterminado `120000`) en `cordis.patch.yml`. Detalles completos en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Nunca modifica archivos fuente, no escribe en disco, no realiza solicitudes de red ni llama a modelos externos.
- **Revisión documental, no inspección física**: Una celda vacía indica dato no registrado, no prueba ausencia física de muestra; el dictamen corresponde al revisor humano.
- **Formato de entrada**: Lee JSON/YAML de forma nativa; convierte hojas Excel en el chat antes de ejecutar.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado en `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (verificador local de solo lectura)

## Extensiones y uso avanzado

- Proporciona `menuFile` o `menuMaterial` para activar la verificación cruzada `CF-010` entre menú y muestras.
- Usa `only` en cada llamada para revisar un subconjunto de reglas (p. ej. `["CF-002", "CF-006"]`).

## Preguntas frecuentes

**P: ¿Por qué una ejecución con una sola tabla muestra `skippedCount: 1`?**
R: `CF-010` necesita el menú servido (`menuFile` o `menuMaterial`) para cruzar tablas y se reporta en `skipped` cuando no se suministra.

**P: ¿Qué ocurre si la marca de tiempo solo incluye la fecha sin hora ni minutos?**
R: `CF-005` emite un `warn` porque sin precisión de hora y minuto no puede verificarse el intervalo exacto de 48 horas.

**P: ¿Mis registros se suben a servidores externos?**
R: No. Todo se ejecuta localmente sin actividad de red.

## Ecosistema e interoperabilidad

- Se combina con `dsh-table-ingest` para extraer tablas de libros Excel antes de ejecutar la verificación.
- Explora todos los complementos DSH de PerryLink en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

`pnpm run check` ejecuta `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado bajo [Apache-2.0](LICENSE).
