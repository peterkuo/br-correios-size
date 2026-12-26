# br-correios-size 專案知識庫

## 🎯 願景、憲法與真人原話
- 地區分類為 **(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2：`BR`（Brazil）。
- 核心痛點：巴西 Correios PAC / SEDEX 包裹尺寸與體積重試算——單邊 ≤ 100 cm、L+W+H ≤ 200 cm、任一邊 > 70 cm 觸發特殊格式附加費、體積重 `L×W×H / 6000`，免去寄件前反覆換算與臨櫃加價的意外。
- 遵守品味憲法（`TASTE.md`）：極簡明快、零廉價 emoji（純線條 SVG 盒體比例圖）、數字等寬不抖動、首屏 1 秒可用、手機單手按鈕 ≥ 44×44px、雙導流按鈕（`#moreApps` 在「？」底部、`#share` 依 R053 在「？」頂端）。

## 💡 給人看的技術真相與決策依據
- **尺寸方向無關排序**：使用者輸入長／寬／高可能與定義順序對調，檢查最小尺寸（15 × 10 × 1 cm）與最大邊（70 / 100 cm）時自動由大到小排序比對，避免誤判。
- **體積重免計門檻切分三段**：巴西電商整合平台（Melhor Envio / SuperFrete 等）與 Correios 現行合約多採 `≤ 5 kg` 免計體積重（`> 5 kg` 才取實重與體積重較大者），部分臨櫃規則為 `≤ 10 kg`，另有直接取大者模式；預設為 `≤ 5 kg` 免計並保留三段切換，兼顧直覺與彈性。

## ⭐ 核心決策與踩坑解法
- `#toast` 搭配 `<dialog>` 時須設 `popover="manual"` 才不會被 dialog top-layer 遮住（R098）。
- 「？」彈窗內 `#moreApps` 固定無參數 `https://peterkuo.github.io/webApps/`，與 `#feedback` 並列列入 `offline.html` 精確白名單（`tools/verify.mjs` 與 `tools/history.mjs`）。

## 📥 近期收件區
- 2026-12-27：Phase 2 `v001 · Beta` 初版建置與本地驗收完成，待 GH 發布員統一建倉與上架。
