# br-correios-size 接手紀錄

## 專案定位與地區標記
- **產品名稱**：Correios Box & Vol Weight（中文：巴西 Correios 體積重與超規）
- **Slug / 預期 Repo**：`br-correios-size` / `peterkuo/br-correios-size`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BR`**（Brazil，公開清單 `webApps` 標記 `data-region="BR"`）。
- **語系政策**：產品內文 UI 支援 `pt` + `en`（首選語系不支援時回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附巴西地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License；`#share` 依 R053 置於「？」說明彈窗頂端。

## 本機預覽、測試與共用門檻指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-correios-size --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-correios-size
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **狀態**：已完成本機獨立 Git 提交（`main` 分支，工作區乾淨）並已登記 Local `catalog.local`；**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（標記 `data-region="BR"` 與 `Beta` 標籤）。
- **預期公開 Repo / Pages**：`https://github.com/peterkuo/br-correios-size`（Public，`main` `/` 根目錄部署）→ `https://peterkuo.github.io/br-correios-size/`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：PASS（含 `calc.js` 邊界單元測試、`[pt, en]` 語系回退、18 語 `directory-names.json`、雙導流與離線白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-correios-size --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-correios-size`：PASS（5/5 gates）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026 巴西 Correios PAC/SEDEX 公開規範）：最小尺寸 15 × 10 × 1 cm、單邊上限 100 cm、三邊總和 L+W+H 上限 200 cm、重量上限 30 kg、單邊 > 70 cm 觸發特殊格式手續費（參考 ~R$ 22,60）、體積重 `(L × W × H) / 6000`（電商／整合平台標準 ≤ 5 kg 免計，臨櫃 ≤ 10 kg 免計，或直接取大者）。

## 已知限制與下一步
- 待 GH 發布員依排程單線建倉、推送、啟用 Pages 並投遞 `directory-queue`（附 `data-region="BR"`、`Beta`）。
- 日後轉正（移除 `Beta`）前須補齊完整 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T00:43:11.109Z
- **GitHub 儲存庫**：https://github.com/peterkuo/br-correios-size（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/br-correios-size/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs br-correios-size --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
