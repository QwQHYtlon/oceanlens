# 首頁效能基線（Lighthouse 及實作取捨）

> 這份文件記錄 2026-12-26 的首頁行動效能優化，以及仍然未解的 TBT 問題，避免把單次 Lighthouse 分數當成實機保證。

## 量測條件

- 工具：Lighthouse 13.9.1（`npx lighthouse`）
- 瀏覽器：macOS Google Chrome headless（`--use-angle=swiftshader --enable-unsafe-swiftshader`）
- 對象：`npm run build` 後的 `npm run preview -- --port 4173` 首頁 `/`
- Mobile 使用 Lighthouse 預設行動視圖與節流；Desktop 使用 `--preset=desktop`
- 每次執行都是新的 browser context；沒有快取或 Supabase env
- 同機重跑會有 5–10 分波動；下表列出 baseline 與優化後兩次 mobile 的區間

## 結果

| 指標 | 優化前 | 優化後 | Desktop 參考 |
| --- | ---: | ---: | ---: |
| Performance | **38** | **58–61** | **63** |
| Accessibility | 100 | 100 | 100 |
| Best Practices | 100 | 100 | 100 |
| SEO | 92 | 92 | 92 |
| First Contentful Paint | 1.8s | 1.4s | 0.4s |
| Largest Contentful Paint | 8.5s | **2.7–2.9s** | 1.2s |
| Total Blocking Time | 8.8s | 8.7–9.1s（未解） | 4.0s |
| Cumulative Layout Shift | 0 | 0 | 0 |
| Speed Index | 6.9s | 5.1–8.2s | 2.1s |
| Total bytes | 2,476 KiB | **398 KiB** | 1,043 KiB |
| 請求數 | 44 | 21 | — |

LCP 從「海水背景圖（JS import 的 `<img>`）」變成「座頭鯨靜態預覽圖」。

## 做了什麼

1. **手機／減少動態／省流量會先顯示 2D 海報**
   - 首頁 hero 的 Three.js 座頭鯨（three、R3F、humpback-whale GLB）在 `max-width: 768px`、`prefers-reduced-motion` 或 `navigator.connection.saveData` 時**不自動下載**。
   - 先顯示 43KB 的座頭鯨靜態預覽＋「載入互動 3D 模型」按鈕；按下才 lazy import viewer。
   - Desktop（無 reduced-motion、無 save-data）仍自動載入 3D。
   - 3D viewer 只在最多 640px 首頁舞台使用；海報與關於區塊共用原圖快取，不重複下載。
2. **移除遠端 Noto Sans TC（最大單筆節省）**
   - 原本 Google Fonts 會為首頁下載 **24 個** Noto Sans TC 子集，共約 **1.55MB**。
   - 保留 Inter（Latin，48KB），繁中改用系統字體優先：`PingFang TC` → 系統 Noto Sans TC → `Microsoft JhengHei`。
   - 文字外觀仍維持無襯線風格；不同 OS 的繁中字形會略有差異，這是刻意的效能取捨。
3. **行動版 hero 圖片改為 mobile variant**
   - 背景：`ocean-reef.jpg`（286KB）→ `ocean-reef-mobile.jpg`（80KB，900×506）。
   - 海報：`humpback-whale.jpg`（195KB）→ `humpback-whale-mobile.jpg`（43KB，1000×666）。
   - Desktop 仍使用原始高解析圖片。
4. **把 hero 背景改成 CSS background**
   - 避免 JS import 的 `<img>` 被 Lighthouse 當成 LCP；背景現在從 stylesheet 較早被發現，是裝飾層。
   - 海報圖成為實際 LCP 元素。
5. **手機停用 backdrop-filter 與 hero 大型 blur**
   - `max-width: 768px` 時全域關閉 `backdrop-filter`（玻璃效果改用半透明底色），hero 的 ray blur、aura blur、mix-blend-mode 與 8 個粒子動畫也關閉。
   - Desktop 保留完整玻璃與光影效果；reduced-motion 亦不播放粒子動畫。
6. **未採用**：`content-visibility: auto` 對首屏以下區塊的實驗在本次量測讓分數由 61 降至 59（Speed Index 變差），因此回退，未加入最終版本。

## 仍然存在的問題（TBT）

- Lighthouse 的 TBT 幾乎沒變（約 8.7–9.1s），主要來自單一 `Unattributable` 長任務；trace 顯示大量時間在 SwiftShader 的 CrGpuMain，而非 JS 評估（`bootup-time` 約 0.1s）。
- 用 Playwright 在同機設定 4× CPU 節流時，`PerformanceObserver` 只錄得 140ms 級 long task，與 Lighthouse 的模擬方式不一致。
- 因此：**不要把 8.7s TBT 當成實機 FPS 或使用者體感**；但也**不能宣稱 TBT 已解決**。仍需要在 Android／iPhone 實機與 Lighthouse CI（必要時改用真實 GPU runner）量測。
- 其他未做：完整的 `content-visibility` 策略、圖片 AVIF/WebP、CDN cache headers、self-host Inter、Lighthouse CI 門檻。

## 重現

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  npx lighthouse http://127.0.0.1:4173/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=/tmp/lh-home.json \
  --chrome-flags="--headless=new --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader" --quiet
```

自動化回歸：`e2e/home-performance.spec.js` 驗證手機先顯示海報、按鈕可按入 3D、桌面自動載入 3D；`tests/home-performance.test.js` 鎖定 mobile 圖片大小與字體設定。

## 第二輪：物種詳情、3D 圖鑑與標題層級（2026-12-26）

首頁之外，Lighthouse mobile 量測顯示物種詳情 Performance 47（LCP 5.5s、TBT 7.7s、676KB），主因是初始就 lazy import Three.js + R3F + GLB；3D 圖鑑 a11y 98 則是 `<h3>` 物種卡缺少 h2 的 `heading-order`。

### 物種詳情行動版

- 在 `max-width: 768px` 或 `saveData` 時，先顯示新的 `MarineCreatureTeaser`：
  - 保留精度徽章（掃描／專屬／代表模型）、代表模型說明與模型 credit
  - 顯示對應物種的縮圖靜態預覽與「載入互動 3D 模型」按鈕
  - 按下後才 lazy import 原本的 `MarineCreatureViewer`；之後所有旋轉、縮放、真實尺寸對照功能照舊
- Desktop（及一般非手機）仍自動載入完整 3D viewer。
- 物種詳情的入口動畫改為尊重 `prefers-reduced-motion`，避免低階裝置在首次執行時卡在淡入中間。
- AR 入口不受影響；手機 AR 權限閘門測試仍通過。

| 物種詳情 Lighthouse mobile | 優化前 | 優化後 |
| --- | ---: | ---: |
| Performance | 47 | **78** |
| LCP | 5.5s | **1.4s** |
| TBT | 7.7s | **0.94s** |
| Total bytes | 676 KiB | **316 KiB** |
| Speed Index | 4.2s | **2.1s** |
| Interactive | 11.1s | **2.4s** |
| Accessibility | 100 | 100 |

### 3D 圖鑑與標題層級

- 3D 圖鑑加 `<h2 class="sr-only">3D 模型列表</h2>`，物種列表加 `<h2 class="sr-only">海洋生物列表</h2>`；讓卡片 `<h3>` 與 h1 之間有合法 h2。
- 3D 圖鑑 Lighthouse mobile 可存取性 **98 → 100**；Performance 約 71–73（兩次跑分波動）。
- axe 測試的 rules 加入 `best-practice`（包含 heading-order），防止回歸。

### AR Hub 行動版（第三輪）

AR Hub 的手機入口原本會直接 lazy load 3D 預覽；改成跟首頁、物種詳情一致：

- `max-width: 768px`、`prefers-reduced-motion` 或 `saveData` 時，先顯示所選物種的 WebP 縮圖與「載入互動 3D 預覽」按鈕。
- 按鈕才載入 `MarineCreatureViewer`；AR 啟動按鈕、精度揭露、選擇其他物種、物種資料連結都不受影響。
- 3D 載入後 HUD 由 `Preview / Lite` 切回 `3D preview / Live 3D`。

| AR Hub Lighthouse mobile | 優化前 | 優化後 |
| --- | ---: | ---: |
| Performance | 68 | **73** |
| TBT | 5.21s | **1.58s** |
| Total bytes | 634 KiB | **299 KiB** |
| Speed Index | 4.0s | **2.2s** |
| Interactive | 9.1s | **3.1s** |
| LCP | 1.4s | 1.4s |
| Accessibility | 100 | 100 |

- 首頁 TBT／LCP 與其餘頁面（AI、模擬、Explore）尚未做同級優化；實機效能仍未量測。

