# br-inss-irrf 專案交接

## 專案定位與地區標記
- **產品名稱**：INSS e IRRF Líquido（BR INSS & IRRF Net Salary / 巴西 INSS 與 IRRF 實領試算）
- **Slug / Repo**：`br-inss-irrf` / `peterkuo/br-inss-irrf`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BR`**（`data-region="BR"`，Brazil）。
- **語系政策**：依 `webapp-kit/languages.md` 豁免條款，產品內文 UI 僅提供目標國母語 `pt` 與 `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標註巴西（Brazil / BR）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確外部白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-inss-irrf --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-inss-irrf
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成獨立 Git 初始化（`main` 分支）與乾淨本機 commit，並已登記 Local 測試清單（`catalog.mjs --add br-inss-irrf "BR INSS & IRRF Net Salary"`）。
- **待辦狀態**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依產線單線解耦規範，開發對話不自行執行 `gh repo create` 或 `git push`）。
- **預計公開規格**：
  - GitHub Repo：`https://github.com/peterkuo/br-inss-irrf`（Public，`main` 分支）
  - Pages 正式網址：`https://peterkuo.github.io/br-inss-irrf/`（`main` `/` 根目錄）
  - `webApps` 清單標記：`data-region="BR"`、`Beta` 標籤、18 語系名稱取自 `tools/directory-names.json`

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180/192/512 PNG）
- `node tools/prepare-preview.mjs`：PASS（`v001`，產出零 CDN `offline.html`）
- `node --test tools/verify.mjs`：PASS（全數通過，含 2025/2026 INSS 與 IRRF 級距／減免／比較數學驗證、`pt`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-inss-irrf --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-inss-irrf`：PASS（5/5 gates，含桌面／手機直橫向零溢位、損毀 `localStorage` 自癒、離線操作、連點防呆）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：
  - **INSS 2026**（Portaria Interministerial MPS/MF nº 13/2026）：最低薪資 R$ 1.621,00、級距 7,5% / 9% / 12% / 14%、天花板（Teto）R$ 8.475,55（最高扣繳 R$ 988,09）。
  - **INSS 2025**（Portaria Interministerial MPS/MF nº 6/2025）：最低薪資 R$ 1.518,00、級距 7,5% / 9% / 12% / 14%、天花板（Teto）R$ 8.157,41（最高扣繳 R$ 951,64）。
  - **IRRF（2025 年 5 月起及 2026 年）**：Receita Federal 累進級距（免稅至 R$ 2.428,80，最高 27,5%）、Desconto Simplificado R$ 607,20、扶養親屬每位扣除 R$ 189,59。
  - **2026 年 Lei nº 15.270/2025**：月應稅所得至 R$ 5.000,00 全額免徵 IRRF（最高減免 R$ 312,89），R$ 5.000,01 至 R$ 7.350,00 線性遞減減免（`978,62 - 0,133145 × bruto`）。

## 已知限制與下一步
- 本試算聚焦 CLT 月薪 INSS 與 IRRF（含扶養親屬與其他法定扣除），不含 FGTS（由雇主提撥）、交通券（VT）、餐券（VR）、第 13 個月薪資或工會會費。
- 待 GH 發布員統一建倉與上線；日後轉正（移除 `Beta`）前須通過 5 角色黑盒假人驗貨（Persona QA）並補充 18 語系 UI 與實機安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T01:18:53.561Z
- **GitHub 儲存庫**：https://github.com/peterkuo/br-inss-irrf（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/br-inss-irrf/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs br-inss-irrf --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 (`calculator-kit v1.2` / `v1.1.0-shell` + T3-LOW 法規修復)
- **版本**：`v003`（[test-profile.json](../tools/test-profile.json) 已確認並綁定 `v003`）。
- **核心升級**：升級至鎖定殼層 `v1.1.0-shell`（`shell.lock.json` 驗簽）與單一真相引擎 `tools/calculator-kit/descriptor.json` → `calc-descriptor.js` + `calc.js`（純整數分 BigInt `HALF_UP` 運算，徹底消除浮點數 `Number.EPSILON` 誤差）。
- **法規修復（T3-LOW #8）**：修復 2026 最低薪資 `R$ 1,621.00` INSS 進位誤差（`R$ 121.57` → 正確 `R$ 121.58`，實領 `R$ 1,499.42`）；擴增至 34 筆獨立手算 Oracle（`tools/oracles/compact.json` → `index.json` + `r230-probes.json`），涵蓋 Portaria MPS/MF nº 13/2026、Lei nº 15.270/2025 及 2025 基線全數邊界；`docs/LAW-SPEC.md` 晉升為 `R0-VERIFIED`。
- **介面與語系**：葡／英／繁三語（預設 `pt-BR`，支援 `en`、`zh-TW`），保留 18 語 `tools/directory-names.json`，含 360px 手機首屏三指標摘要列、CSV 匯出、A4 列印與 opt-in 本機儲存。
