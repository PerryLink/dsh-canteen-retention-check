# dsh-canteen-retention-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

Verifique los registros de retención de muestras de alimentos de comedor para los 4 campos básicos, peso mínimo de 125 g, ventana de refrigeración de 48 horas, marcadores de plantilla y cobertura cruzada del menú (CF-001…CF-010).

![dsh-canteen-retention-check tool card](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## Descripción general

`dsh-canteen-retention-check` es un complemento verificador local de solo lectura de DeepSeek Harness (DSH) para responsables de comedor y oficiales de seguridad alimentaria. Evalúa registros JSON/YAML frente a `rules/canteen-retention.yaml` (9 reglas de tabla única + 1 regla cruzada con el menú), señalando campos obligatorios faltantes, muestras con peso insuficiente (< 125 g), eliminación prematura (< 48 h), marcas de tiempo sin formato, marcadores pendientes y platos del menú sin retención.

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. Ejecutar con el ejemplo incluido

Pregunte en el chat de DeepSeek Harness:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

O ejecute el script incluido:

```bash
node samples/quickstart/run.mjs
```

El complemento evalúa `samples/quickstart/input/CF-001-unsafe.yaml` y devuelve los hallazgos (1 `error`, `skipped: 1`) junto con un informe Markdown completo.

![dsh-canteen-retention-check quickstart example](docs/assets/quickstart.png)

## Capacidades principales

- **9 verificaciones de tabla única (CF-001…CF-009)**: Verifica nombre del plato, peso de muestra ≥ 125 g, hora de retención (con precisión hora:minuto y no futura), firma/nombre del responsable, ≥ 48 h de refrigeración antes del descarte, período de comida y ausencia de marcadores `XXX`/`待填`.
- **Cobertura cruzada del menú (CF-010)**: Pase `menuFile` o `menuMaterial` para cruzar el menú servido con los registros de retención por fecha + comida + plato; si se omite, `CF-010` informa `skipped` explícitamente.
- **Severidades basadas en evidencia**: Los mandatos legales directos (como 125 g y 48 h) emiten `error`, mientras que las reglas derivadas de principios se limitan a `warn`.
- **Sin conexión y sin modificaciones**: ESM puro sin llamadas de red ni telemetría; devuelve `markdown` legible y `reportJson` estructurado.

## Cómo funciona

La herramienta lee el registro de retención (y el menú opcional), valida localmente presencia de campos, umbrales de peso e intervalos de 48 horas, realiza el cruce con el menú cuando se proporciona y emite `issues`, `skipped` y un descargo obligatorio.

![dsh-canteen-retention-check workflow](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

| Herramienta | Nivel de riesgo | Propósito |
|---|---|---|
| `canteen_retention_check` | R0 (Solo lectura) | Evalúa registros de retención (y menús opcionales) frente a CF-001…CF-010 y devuelve informes Markdown + JSON |

Consulte [docs/configuration.md](docs/configuration.md) para los 6 parámetros (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) y las 10 reglas.

## Configuración

Funciona de inmediato con `rules/canteen-retention.yaml`. Anule `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (valor predeterminado `120000`) en `cordis.patch.yml`. Los detalles completos están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Nunca modifica los registros de origen, no escribe archivos, no realiza solicitudes de red y no invoca modelos externos.
- **Verificación de registro, no inspección física**: Una celda vacía indica un registro omitido, no prueba la ausencia física de la muestra; las conclusiones corresponden a los revisores humanos.
- **Formato de entrada**: Lee JSON/YAML de forma nativa; convierta registros Excel en el chat antes de ejecutar.

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node.js `>=24.9.0 <25` · Verificador de reglas de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **4,917** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-canteen-retention-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- Proporcione `menuFile` o `menuMaterial` para activar la verificación cruzada `CF-010` entre menú y muestras.
- Pase `only` en tiempo de llamada para ejecutar un subconjunto específico de reglas (por ejemplo, `["CF-002", "CF-006"]`).

## Preguntas frecuentes

**P: ¿Por qué una ejecución de tabla única muestra `skippedCount: 1`?**
R: `CF-010` requiere un menú de servicio (`menuFile` o `menuMaterial`) para la conciliación cruzada e informa `skipped` cuando no se proporciona.

**P: ¿Qué ocurre si las marcas de tiempo de retención omiten horas y minutos?**
R: `CF-005` emite un `warn` porque no es posible verificar la duración exacta de 48 horas sin precisión hora:minuto.

**P: ¿Se suben mis registros a servicios externos?**
R: No. Todo se ejecuta localmente sin actividad de red.

## Ecosistema e interoperabilidad

- Se combina con [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) al extraer tablas de retención desde libros Excel antes de verificarlas.
- Explore los 99 complementos DSH de PerryLink en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

`pnpm run check` ejecuta `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
