# Correios Box & Vol Weight (`br-correios-size`)

Offline calculator for **Brazil Correios PAC & SEDEX** parcel size limits, `> 70 cm` special format handling fee triggers, and cubic weight (`L × W × H / 6000`).

- **Live URL (after GH Publisher deploys):** https://peterkuo.github.io/br-correios-size/
- **Directory:** https://peterkuo.github.io/webApps/
- **Applicable Region:** Brazil (`BR`) — **(A) Hard Region-Specific App**
- **Release:** `v001 · Beta`

## Features

- **Dimension & Limit Check:** Validates PAC/SEDEX minimum size (`15 × 10 × 1 cm`, orientation-independent), maximum single side (`≤ 100 cm`), maximum sum (`L + W + H ≤ 200 cm`), and maximum weight (`≤ 30 kg`).
- **> 70 cm Special Format Fee Alert:** Highlights when any side exceeds `70 cm` (triggers Correios *Taxa de Formato Especial / Manuseio Especial*, ref. ~R$ 22.60).
- **Cubic Weight (`L × W × H / 6000`):** Computes volumetric weight and compares against actual weight with selectable exemption thresholds (`≤ 5 kg` standard gateway/contract exemption, `≤ 10 kg` counter rule, or `0 kg` always-max).
- **Proportional Box SVG & Limit Gauges:** Live isometric SVG preview and progress gauges for longest side (`70 cm` / `100 cm`) and sum (`200 cm`).
- **100% Offline & Private:** Zero external CDN, zero uploads, single-file `offline.html` download (`Ctrl+S` / `⌘S`), Portuguese (`pt`) and English (`en`) UI.

## Disclaimer

Local offline estimation only (based on 2025–2026 Brazil Correios PAC/SEDEX parameters). Not official legal, tax, financial, or shipping tariff advice.

## Development & Verification

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## License

[MIT License](./LICENSE) © 2026 TaiOne
