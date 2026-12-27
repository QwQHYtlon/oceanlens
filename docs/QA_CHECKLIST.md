# 測試矩陣與 AR 實機 QA 清單

這份文件區分「已自動化驗證」與「仍需要真機／人工」的項目，避免把 headless 模擬當成實機通過。

## 1. 已自動化

### Node 資料與單元測試（`npm test`，105 個）
- 356 種物種資料結構、導覽、分類與模型資料
- 收藏／對話本機持久化與合併邏輯
- 最近瀏覽排序、去重、重新瀏覽置頂與清除
- 內容品質：356 筆欄位完整性、無簡體混字／已知錯字、學名覆蓋 355/356、species-rank 學名唯一、重複記錄改寫與模型準確度統計
- 真實資料情境：NOAA CRW 84 日 × 2 海域快照、日期／缺日／有效格點、DHW／SST 範圍、BAA 分布與 UI 接線
- OBIS 物種出現紀錄：兩海域統計／主要類群／紀錄方式／物種／資料集、presence-only 限制與 UI 接線
- RLS 魚類基線：每 250 m² block 努力量校準、IQR／年度 effort、壓力情境界線與 UI 接線
- 探索性校準：156 站點年度 × 年度最高 DHW 的站點固定效應模型、bootstrap CI、留一站點 R²、分區敏感度與 UI 接線
- Supabase 同步合併與 RLS 相關規則
- 模型精度分級、真實尺寸解析與對照佈局
- 首頁行動版海報、圖片大小、字體與 backdrop-filter 預算
- 物種詳情 3D teaser、按需載入、heading 層級
- 模擬情境 URL／localStorage／JSON 報告
- SSE 解析、AI 串流 API 處理器、前端 service 與串流 UI 接線
- AI 停止生成控制（保留 partial text、無 token 時的終止訊息、縮短串流、還原 Send）
- AI 供應商選擇：DeepSeek／智譜 GLM 端點、模型、金鑰環境變數、別名與未設定錯誤
- AR 平面控制器與 WebXR／fallback 相關原始碼規則

### Playwright 瀏覽器 E2E（`npm run test:e2e`，17 個）
| 測試 | 覆蓋 |
| --- | --- |
| 首頁 → 物種搜尋 → 收藏 → 重新整理 → 我的收藏 | 搜尋、收藏持久化、物種卡片 |
| 物種詳情 | 精度徽章、代表模型說明、真實尺寸對照開關、HUD、珊瑚群落尺度停用 |
| 3D 模型圖鑑 | 精度篩選：掃描 4／專屬 149／代表 203、卡片數量 |
| 模擬實驗室情境 | 分享 URL 載入、儲存、重新整理保留、滑桿 URL 同步、分享按鈕、重播、JSON 下載與欄位、刪除 |
| AI 頁（Vite preview 無 Serverless API） | 示範模式、示範回覆、海洋限定拒答、對話持久化 |
| 手機 viewport（390×844、iPhone UA） | 物種詳情權限閘門、AR Hub 精度顯示、無水平溢出 |
| 桌面 AR 入口 | QR Code fallback 與「AR 體驗請使用手機開啟」 |
| 無障礙（2 個） | axe WCAG 2.1 A/AA + best-practice：10 條路由、AI 對話、已儲存情境、真實尺寸對照、AR fallback |
| 首頁效能（2 個） | 手機先顯示輕量海報、按鈕才載入 3D；桌面自動載入 3D |
| 物種詳情效能（1 個） | 手機先顯示靜態 3D 預覽、按鈕才 lazy load viewer；之後可開真實尺寸對照 |
| AR Hub 行動版 | 先顯示輕量預覽、按鈕才 lazy load 3D；accuracy 揭露與 AR 啟動仍可用 |
| Explore 行動版 | 先顯示輕量深度預覽、按鈕才 lazy load OceanScene；深度控制仍可用 |
| 最近瀏覽與學習進度 | 詳情頁記錄順序、`?recent=1` 篩選與排序、N 種已探索、帳號頁進度條/連結/清除與空狀態 |
| 內容校對回歸（Node） | 已知錯字／簡體字不再出現、學名格式與重複、2 個改寫物種、3D accuracy 149／203 |
| 真實資料情境 | NOAA CRW、OBIS 與 RLS 數字、大堡礁↔貝里斯切換、來源連結、每週／每年表、手機無溢出 |
| 探索性校準 | 不支持預測的 verdict、CI 跨 0、LOSO R²、3 張散布圖、分區敏感度、限制與手機無溢出 |

E2E 使用 Chromium headless（SwiftShader WebGL）與 Vite preview；每個測試使用獨立 browser context。CI 失敗時上傳 `playwright-report/` 與 `test-results/`。

## 2. 仍需實機 / 人工 QA

自動化測試**沒有**覆蓋以下 AR 實機行為；不要在沒有實測的情況下標記為完成：

- 8th Wall 在真實 Android Chrome 與 iPhone Safari 的相機授權與世界追蹤
- 平面掃描速度、遮擋、不同光線、低階手機效能
- 8th Wall 無法使用時的 WebXR Hit Test、AR Quick Look 與相機平面備援
- Real Size 1:1 的實際視覺大小、自動觀察距離（FOV 估計）與大尺度模型（藍鯨約 65m）
- AR 工作階段結束後 anchor 不保留（現有已知限制）
- Supabase 真實帳號登入／雙裝置同步（需用自己的測試帳號；E2E 未帶入 Supabase env）
- 真實 DeepSeek 串流已於 2026-12-26 手動線上驗證（首 delta 約 1 秒），但 CI E2E 只用示範模式
- 智譜 GLM：provider 選擇與 handler 已用 mock 上游測試；尚未以真實 `ZHIPU_API_KEY` 線上驗證，CI 也沒有金鑰
- 首頁 Lighthouse 基線：mobile Performance 58–61、LCP 2.7–2.9s、bytes 398KB；TBT 仍高（8.7–9.1s，SwiftShader 限制），詳見 `docs/PERFORMANCE.md`
- 物種詳情 Lighthouse mobile：Performance 47→78、LCP 5.5→1.4s、TBT 7.7→0.94s、bytes 676→316KB；3D 圖鑑 a11y 98→100（heading-order 修正）
- AR Hub Lighthouse mobile：Performance 68→73、TBT 5.2→1.58s、bytes 634→299KB、Speed Index 4.0→2.2s；3D 預覽改為按需載入
- Explore Lighthouse mobile：Performance 67→74、TBT 9.25→1.40s、bytes 442→281KB；3D 場景改為按需載入
- AI Best Practices：96→100（本機 preview 的 /api/chat demo stub 移除 console 404）
- 內容校對（2026-12-27）：356 筆逐筆審閱、355/356 學名、124 筆紀錄變更、50 個保育標籤與 13 個學名新增／更新；詳見 `docs/CONTENT_AUDIT.md`。**尚未由具名海洋生物學家複審**
- 真實資料情境（NOAA CRW）：本次以 2026-12-27 擷取的 2026-12-25 快照做驗證；NOAA 後續可能更新資料，需重跑 `scripts/fetch-crw-snapshot.mjs` 並人工確認最新日期與欄位。無持續自動更新、無實體資料授權審查
- OBIS 快照（2026-12-27 擷取）：presence-only、受資料集與取樣努力量影響；重跑 `scripts/fetch-obis-snapshot.mjs` 會得到可能不同的數字。不能當豐度／趨勢解讀，也不能與 NOAA CRW 的單日 DHW 作因果配對
- RLS 快照（2026-12-27 擷取）：以 method 1、每 block 250 m² 做努力量校準；站點非隨機、年份 effort 不均。重跑 `scripts/fetch-rls-snapshot.mjs` 會更新數字與最新調查日
- 探索性校準（2026-12-27 擷取）：配對 NCEI 年度最高 DHW 與 RLS siteYears；結果不支持預測（CI 跨 0、LOSO R²≤0）。2026 年因 NCEI 年度檔未發布排除；下次更新需重跑 `scripts/fetch-rls-snapshot.mjs` 與 `scripts/fetch-rls-calibration.mjs` 並檢查排除年份與結果是否改變
- 串流中按「停止」的實機行為（以本地 mock SSE 已手動驗證：保留 partial、停止後 1.6 秒無新訊息、Send 恢復；正式部署可再抽測）
- 內容校對：`ice-algae` 學名、類群層級保育標籤（如 Anthozoa 綱）、`red-coral` 掃描模型與物種不一致、約 96 條不確定項目；需海洋生物學／分類學者與台灣科普編輯簽署
- 完整鍵盤焦點巡覽、螢幕閱讀器（VoiceOver／TalkBack）、200% 縮放與對比度人工審查
- Lighthouse 效能／無障礙分數（尚未跑正式 baseline）

### 實機 AR 檢查步驟

每一台裝置依序確認：

1. **權限**：物種詳情 → 進入 AR 體驗 → 允許相機 → 開啟相機並開始 AR；拒絕權限時有清楚說明與重試。
2. **追蹤**：相機狀態＝已開啟、Tracking Status 進入 6DoF；移動手機時模型留在世界座標。
3. **放置**：自動放置於平面；點擊地面可重新定位；平面遺失顯示 Target Lost 並可恢復。
4. **互動**：單指旋轉、雙指縮放、Scale 按鈕、Auto Rotate、Reset 皆有效。
5. **資訊**：AR 資訊卡顯示物種、深度、代表模型／掃描標本說明。
6. **Real Size 1:1**：按 Real Size → Scale 顯示 1:1 並停用、資訊卡顯示實際體長與觀察距離；退出後回到原本 anchor 位置與展示比例。
7. **邊界**：珊瑚（群落尺度）等不可換算物種的 Real Size 停用；WebXR／Quick Look／相機平面備援路徑不顯示 1:1 啟動狀態。
8. **效能**：中低階 Android 至少記錄首次載入、追蹤穩定度、FPS 與發熱；結果回填下表。

### 裝置結果表（待填）

| 日期 | 裝置 / OS / 瀏覽器 | 8th Wall | Real Size 1:1 | WebXR / Quick Look fallback | 備註 |
| --- | --- | --- | --- | --- | --- |
| 待測 | Android Chrome | 待測 | 待測 | 待測 | |
| 待測 | iPhone Safari | 待測 | 待測 | 待測 | |
| 待測 | 低階 Android | 待測 | 待測 | 待測 | |
| 2026-12-26 | macOS Chrome headless（非實機） | 模擬通過 | 切換、狀態、還原通過 | 桌面 QR fallback 通過 | 不代表實機 AR 品質 |
| 2026-12-26 | Chromium iPhone UA（非實機） | 權限閘門通過 | 未測 | 未測 | 僅 Playwright E2E gate |

## 3. 本機重現

```bash
npm ci
npx playwright install chromium
npm run check        # lint + validate + 105 unit tests + build
npm run test:e2e     # build + 17 Playwright tests（含 axe、效能）
```

Linux CI 額外需要 `npx playwright install --with-deps chromium`（workflow 已處理）。

## 4. 無障礙自動化
- 測試檔：`e2e/a11y.spec.js`，使用 `@axe-core/playwright`，規則集為 WCAG 2.1 A/AA。
- 靜態路由：`/`、`/species`、`/species/manatee`、`/species/coral`、`/3d-models`、`/simulation`、`/ai`、`/ar`、`/explore`、`/account`。
- 動態狀態：AI 示範回覆與海洋拒答、已儲存模擬情境、3D 真實尺寸對照、AR 桌面 QR fallback。
- 現況：0 violations；但 axe 只能抓部分規則，鍵盤與螢幕閱讀器仍要人工測試。
