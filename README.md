# TAG

**TAG** is a collection of game data, bringing useful information and assets from different games together in one place.

This repository serves as the public database for TAG. Data is organized by game and made available in simple, reusable formats for applications and other projects.

## Documentation

Visit the [TAG documentation](https://soraichcore.github.io/tag/) for API usage, data structure references, and live character discovery.


## Using the data

Wuthering Waves data is available through jsDelivr. Start with the character index to discover available records:

```text
https://cdn.jsdelivr.net/gh/SoraichCore/tag@main/wuthering-waves/index.json
```

Each character record and image field contains a ready-to-use absolute CDN URL. For example:

```js
const index = await fetch("https://cdn.jsdelivr.net/gh/SoraichCore/tag@main/wuthering-waves/index.json").then(response => response.json());
const phoebe = await fetch(index.characters.find(character => character.slug === "phoebe").dataUrl).then(response => response.json());
const bannerUrl = phoebe.AltBanner;
```

The `@main` URLs follow the latest published data. A GitHub Raw URL can be used as a fallback if the CDN is temporarily unavailable.

<!-- WUWA_DATA_SUMMARY_START -->
## Wuthering Waves data summary

<<<<<<< HEAD
<sub>Automatically generated · Last updated: 2026-12-23 10:08 UTC</sub>
=======
<sub>Automatically generated · Last updated: 2026-12-23 09:56 UTC</sub>
>>>>>>> 4d8253e (feat: add signature weapon data)

| Metric | Count |
| --- | ---: |
| Characters successfully collected | 65 / 65 |
| Characters with complete stats (14 level rows) | 52 |
| Characters with lore data | 58 |
| Characters with combat roles | 58 |
| Characters with signature weapons | 1 |
| 5★ characters | 48 |
| 4★ characters | 12 |

<!-- WUWA_DATA_SUMMARY_END -->
