# dsh-canteen-retention-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

4 मुख्य फ़ील्ड, 125g न्यूनतम वजन, 48-घंटे की प्रशीतन अवधि, टेम्पलेट प्लेसहोल्डर और क्रॉस-टेबल मेनू कवरेज के लिए कैंटीन भोजन-नमूना प्रतिधारण लॉग की जांच करें (CF-001…CF-010).

![dsh-canteen-retention-check tool card](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## अवलोकन

`dsh-canteen-retention-check` कैंटीन प्रबंधकों और खाद्य सुरक्षा अधिकारियों के लिए एक स्थानीय, केवल-पढ़ने वाला DeepSeek Harness (DSH) चेकर प्लगइन है। यह `rules/canteen-retention.yaml` (9 एकल-तालिका नियम + 1 क्रॉस-टेबल मेनू नियम) के विरुद्ध JSON/YAML प्रतिधारण लॉग का मूल्यांकन करता है।

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. बंडल किए गए नमूने के साथ चलाएं

DeepSeek Harness चैट में पूछें:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

या बंडल की गई स्क्रिप्ट चलाएं:

```bash
node samples/quickstart/run.mjs
```

प्लगइन `samples/quickstart/input/CF-001-unsafe.yaml` का मूल्यांकन करता है और पूर्ण Markdown रिपोर्ट के साथ निष्कर्ष (1 `error`, `skipped: 1`) लौटाता है।

![dsh-canteen-retention-check quickstart example](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **9 एकल-तालिका जांच (CF-001…CF-009)**: व्यंजन का नाम, नमूना वजन ≥ 125g, प्रतिधारण टाइमस्टैम्प (घंटा:मिनट तक और भविष्य में नहीं), कर्मचारी हस्ताक्षर/नाम, निपटान से पहले ≥ 48h प्रशीतन, भोजन अवधि और `XXX`/`待填` प्लेसहोल्डर की अनुपस्थिति सत्यापित करता है।
- **क्रॉस-टेबल मेनू कवरेज (CF-010)**: दिनांक + भोजन + व्यंजन द्वारा प्रतिधारण लॉग के साथ मेनू को जोड़ने के लिए `menuFile` या `menuMaterial` पास करें; छोड़ने पर `CF-010` स्पष्ट रूप से `skipped` रिपोर्ट करता है।
- **साक्ष्य-संचालित गंभीरता**: प्रत्यक्ष वैधानिक आदेश (जैसे 125g और 48h) `error` उत्सर्जित करते हैं, जबकि सिद्धांत-आधारित नियम `warn` पर सीमित रहते हैं।
- **ऑफ़लाइन और शून्य संशोधन**: बिना किसी नेटवर्क कॉल या टेलीमेट्री के शुद्ध ESM; पठनीय `markdown` और संरचित `reportJson` दोनों लौटाता है।

## यह कैसे काम करता है

टूल प्रतिधारण लॉग (और वैकल्पिक मेनू) को पढ़ता है, फ़ील्ड उपस्थिति, वजन सीमा और 48-घंटे के अंतराल को स्थानीय रूप से मान्य करता है, मेनू प्रदान करने पर क्रॉस-टेबल मिलान करता है और `issues`, `skipped` व अनिवार्य अस्वीकरण आउटपुट करता है।

![dsh-canteen-retention-check workflow](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## कमांड, टूल और UI

| टूल | जोखिम स्तर | उद्देश्य |
|---|---|---|
| `canteen_retention_check` | R0 (केवल-पढ़ने के लिए) | CF-001…CF-010 के विरुद्ध प्रतिधारण लॉग (और वैकल्पिक मेनू) का मूल्यांकन करता है और Markdown + JSON रिपोर्ट लौटाता है |

सभी 6 पैरामीटर (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) और सभी 10 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

`rules/canteen-retention.yaml` के साथ तुरंत काम करता है। `cordis.patch.yml` में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, या `timeoutMs` (डिफ़ॉल्ट `120000`) को ओवरराइड करें। पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: स्रोत लॉग को कभी संशोधित नहीं करता, कोई फ़ाइल नहीं लिखता, शून्य नेटवर्क अनुरोध करता है और कोई बाहरी मॉडल कॉल नहीं करता।
- **खाता-बही जांच, रसोई निरीक्षण नहीं**: खाली सेल एक बिना दर्ज की गई प्रविष्टि दर्शाता है, यह साबित नहीं करता कि कोई नमूना नहीं रखा गया; निष्कर्ष मानव समीक्षकों के हैं।
- **इनपुट प्रारूप**: JSON/YAML को मूल रूप से पढ़ता है; चलाने से पहले चैट में Excel लॉग को परिवर्तित करें।

## संगतता

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node.js `>=24.9.0 <25` · ऑफ़लाइन केवल-पढ़ने वाला नियम चेकर
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **4,917** (2026-10-23 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-canteen-retention-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## विस्तार और उन्नत उपयोग

- क्रॉस-टेबल मेनू-बनाम-नमूना सत्यापन `CF-010` सक्रिय करने के लिए `menuFile` या `menuMaterial` प्रदान करें।
- नियमों के केंद्रित उपसमूह (जैसे `["CF-002", "CF-006"]`) को चलाने के लिए कॉल समय पर `only` पास करें।

## सामान्य प्रश्न

**प्र: एकल-तालिका रन में `skippedCount: 1` क्यों दिखता है?**
उ: `CF-010` को क्रॉस-टेबल मिलान के लिए सेवा मेनू (`menuFile` या `menuMaterial`) की आवश्यकता होती है और प्रदान न किए जाने पर `skipped` रिपोर्ट करता है।

**प्र: यदि प्रतिधारण टाइमस्टैम्प में घंटे और मिनट छूट जाएँ तो क्या होता है?**
उ: `CF-005` एक `warn` उत्सर्जित करता है क्योंकि घंटा:मिनट सटीकता के बिना सटीक 48-घंटे की अवधि सत्यापित नहीं की जा सकती।

**प्र: क्या मेरे लॉग कभी बाहरी रूप से अपलोड किए जाते हैं?**
उ: नहीं। सब कुछ शून्य नेटवर्क गतिविधि के साथ स्थानीय रूप से निष्पादित होता है।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

- सत्यापन से पहले Excel वर्कबुक से प्रतिधारण तालिकाएँ निकालने के लिए [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) के साथ जुड़ता है।
- [docs/family.md](docs/family.md) में सभी 99 PerryLink DSH प्लगइन देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

`pnpm run check` `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` चलाता है।

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
