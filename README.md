# OceanLens 海洋透視鏡

[![CI](https://github.com/QwQHYtlon/oceanlens/actions/workflows/ci.yml/badge.svg)](https://github.com/QwQHYtlon/oceanlens/actions/workflows/ci.yml)

> 一個結合海洋科普、互動學習、生態環境模擬及資料視覺化的海洋教育 Web Application。

**核心概念：** 讓不能潛水的人，也能探索海洋。

## 專案特色

- **全新沉浸式首頁** - 全螢幕海洋影像、右側 3D 座頭鯨、海洋統計、四大核心功能、精選物種與平台理念介紹
- **Premium Deep Ocean 設計系統** - Inter / Noto Sans TC、深海藍黑背景、青藍強調色、玻璃表面與一致的互動層級
- **互動式海洋深度探索** - 探索不同深度的海洋環境與生物（含 3D 場景）
- **海洋生物資料庫** - 356 種海洋生物；`/species` 提供大型中英文搜尋、主要分類與進階篩選、4／2／1 欄卡片，以及由既有 GLB 渲染的物種縮圖與詳細介紹；可用愛心收藏物種，並以「我的收藏」篩選；登入後可同步到其他裝置（未登入時儲存在本機瀏覽器）
- **最近瀏覽與學習進度** - 打開物種詳情時自動記錄本機瀏覽順序；`/species` 提供「最近瀏覽」篩選（依觀看順序）與「N 種已探索」進度；`/account` 顯示探索進度條、最近瀏覽摘要、查看最近瀏覽與清除紀錄。目前只存此裝置 localStorage，跨裝置同步尚未實作
- **內容校對（2026-12-27）** - 逐筆校對 356 筆物種資料、355 個學名與科普文案：2 組重複 species-rank 記錄改為黑頂藍紋鱸與北太平洋露脊鯨、13 個學名新增或更新、50 個保育標籤與多項事實／分布／體型修正；詳見 [`docs/CONTENT_AUDIT.md`](docs/CONTENT_AUDIT.md)
- **海洋生物詳情** - `/species/:id` 採 60／40 雙欄：大型 3D 模型檢視器（拖曳旋轉、縮放、Auto Rotate、Reset Camera、**真實尺寸對照**），右側完整呈現中英文名稱、學名、生物分類、棲息深度、棲息環境、食性與科普介紹；檢視器會標示掃描標本／專屬模型／代表模型，頁面下方提供相關物種
- **海洋生態模擬實驗室** - `/simulation` 以三項環境控制（水溫、污染、塑膠）與簡化公式呈現 01–05 的模型回應、Live Metrics、Before／After 比較與四張 Recharts 參數曲線；可儲存情境（本機，最多 10 個）、載入重播、以 URL 分享及匯出 JSON 報告；01–05 皆明確標示為模型推演，不是真實監測
- **真實資料情境（NOAA CRW + OBIS + RLS）** - `/simulation` 的 06 區塊並列三個公開資料來源：NOAA Coral Reef Watch 5 km v3.1 的 **2026-12-25** 熱壓力快照（DHW、海溫距平、Bleaching Alert Area、84 日趨勢、有效格點／缺日）；OBIS 的長期物種出現紀錄（兩個海域的紀錄數、7,079／2,533 個有紀錄物種、主要類群／紀錄方式／資料集／物種排序）；以及 Reef Life Survey 的標準化魚類樣帶（每 250 m² block 的魚隻數、物種數、生物量與努力量，中位數＋IQR）。三者共享海域選擇但時間尺度與方法不同，不是預報或整全模型，也與 01–05 滑桿模型分開。方法與重現見 [`docs/REAL_DATA_SIMULATION.md`](docs/REAL_DATA_SIMULATION.md)
- **探索性壓力—反應校準（07）** - `/simulation` 的 07 區塊把 RLS 站點年度魚類指標與 NOAA CRW 年度最高 DHW 配對（156 站點年度、72 站點、26 個 5 km 格點）：站點固定效應模型、站點 cluster bootstrap 95% CI、留一站點驗證。**結果是否定的**：三個 pooled CI 全部跨 0、LOSO R² 皆 ≤0，不支持可用預測模型；畫面完整顯示「不能說」的限制、分區敏感度與資料限制
- **AI 科普助手** - `/ai` 左側對話、右側知識推薦；包含 Welcome Screen、Suggested Questions、訊息時間戳、Loading Indicator 與探索入口。DeepSeek API 已接上，回覆以 **SSE 逐字串流**顯示，串流中可「停止」並保留已收到的部分內容；未設定金鑰時會明確顯示示範模式，使用策劃好的海洋 Mock 問答。對話紀錄先儲存在本機，登入後可透過 Supabase 跨裝置同步，並可用「清除對話」刪除
- **3D 沉浸式體驗** - Three.js 3D 海洋場景；4 個珊瑚掃描模型 + 352 個 CC0 / CC-BY 低多邊形物種
- **3D 模型篩選** - 海洋生物頁可只看有專用 GLB 的物種，卡片會標示「3D 模型」與模型渲染縮圖；縮圖載入失敗時自動退回原本的 emoji
- **3D 模型圖鑑** - `/3d-models` 集結所有可旋轉的物種模型，支援搜尋、分類與模型精確度篩選（掃描標本／專屬模型／代表模型）與載入更多
- **模型導覽** - 物種詳情頁可跳到上一個／下一個 3D 模型，或返回 3D 圖鑑
- **模型精確度與尺度標示** - 356 種全部有 GLB，但僅 4 種為掃描標本、149 種為專屬模型、203 種為代表模型；詳情頁、3D 圖鑑、AR Hub 與 AR 資訊卡都會清楚標示。預設展示比例已正規化，另提供 3D 真實尺寸對照與 8th Wall 的 AR Real Size 1:1。詳見 [`docs/3D_MODEL_ACCURACY.md`](docs/3D_MODEL_ACCURACY.md)
- **Supabase 帳號與雲端同步** - `/account` 提供 Email／密碼註冊、登入與登出；收藏與 AI 對話跨裝置同步，並以 Row Level Security 保護每位使用者自己的資料。未登入時仍使用本機模式。
- **WebAR 探索體驗** - `/ar` AR 入口可選擇 6 種展示生物、預覽 3D 模型並開啟 AR；物種詳情頁提供「進入 AR 體驗」入口與明確的開發狀態。4 個珊瑚 + 352 個低多邊形物種已接入專用 GLB；8th Wall 模式提供 **Real Size 1:1** 與自動觀察距離
- **行動首頁效能** - 手機／reduced-motion／省流量先顯示 2D 座頭鯨海報，按「載入互動 3D 模型」才下載 Three.js；桌面自動載入。移除遠端 CJK 字體、改用行動版圖片並在手機停用 backdrop-filter。2026-12-26 Lighthouse mobile：Performance 38→58–61、LCP 8.5→2.7–2.9s、bytes 2.48MB→398KB（見 [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md)）

## 技術堆疊

### 前端框架
- **React** - UI 框架
- **Vite** - 建置工具
- **React Router** - 路由管理

### UI 組件與樣式
- **Lucide React** - Icon 圖庫
- **Framer Motion** - 動畫效果
- **CSS Variables** - Design System

### 資料視覺化
- **Recharts** - 圖表庫

### 3D 圖形
- **Three.js** - 3D 引擎
- **React Three Fiber** - React Three.js 整合
- **React Three Drei** - Three.js 輔助工具

### WebAR
- **8th Wall Distributed Engine Binary** - 跨平台 SLAM 世界追蹤（iOS Safari / Android Chrome），以 CDN 載入，無需 App Key；需 HTTPS 與相機權限
- **WebXR Hit Test / AR Quick Look / getUserMedia** - 8th Wall 無法使用時的備援平面投影

### 帳號與資料
- **Supabase Auth + PostgreSQL** - Email／密碼登入與 `user_state` 資料表，儲存每位使用者的收藏與 AI 對話快照


### 8th Wall 引擎

- 來源：[8th Wall Distributed Engine Binary](https://8thwall.org/docs/engine/overview)（`@8thwall/engine-binary`，Niantic Spatial，binary-only license）
- 動態從 `https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1/dist/xr.js` 載入，無需 App Key
- 用途：iOS Safari 與 Android Chrome 的 6DoF 世界追蹤（SLAM）

## 3D / AR 模型精確度

- **現況**：356 種物種、150 個 GLB；4 個掃描標本、149 個專屬模型、203 個代表模型，67 組模型為多物種共用。預設展示比例已正規化，另提供真實尺寸對照模式。
- **UI 揭露**：物種詳情 3D 檢視器、`/3d-models` 精確度篩選、AR Hub 與 AR 資訊卡都會顯示精度等級與「代表模型」說明。
- **真實尺寸對照**：3D 檢視器可切換以成人 1.7m 或 30cm／3cm／3mm 尺標對照的等比例模式；8th Wall AR 可切換 Real Size 1:1（依相機 FOV 自動調整觀察距離）。比較時使用 `species.size` 區間上限；7 種群落尺度物種停用。
- **完整審計、代表模型分布與升級順序**：[docs/3D_MODEL_ACCURACY.md](docs/3D_MODEL_ACCURACY.md)

## 首頁圖片來源

- 首頁珊瑚礁背景與座頭鯨照片的授權與出處記錄於 [`src/assets/home/ATTRIBUTION.md`](src/assets/home/ATTRIBUTION.md)。

## 專案結構

```
src/
├── components/          # 可重用元件
│   ├── Button/         # 按鈕元件
│   ├── Card/           # 卡片元件
│   ├── Navbar/         # 導航列
│   ├── Footer/         # 頁尾
│   ├── SectionTitle/  # 區塊標題
│   ├── PageIntro/     # 內頁標題區
│   ├── BrandMark/     # 品牌識別
│   ├── MetricCard/     # 數據卡片
│   ├── SpeciesCard/    # 生物卡片
│   ├── DepthSelector/  # 深度選擇器
│   ├── SliderControl/  # 滑桿控制器
│   ├── ChartCard/      # 圖表卡片
│   ├── ChatMessage/    # 聊天訊息
│   ├── OceanAiMark/    # OceanLens AI 自訂圖案
│   └── 3d/             # 3D 元件
│       ├── OceanScene.jsx        # 海洋場景
│       ├── DepthEnvironment.jsx   # 深度環境
│       ├── OceanParticles.jsx     # 海洋粒子
│       ├── MarineCreature.jsx     # 海洋生物（Placeholder）
│       ├── MarineCreatureViewer.jsx # 3D 檢視器（GLB + placeholder fallback）
│       ├── CameraController.jsx   # 相機控制
│       ├── Loading3D.jsx          # 載入狀態
│       └── Fallback3D.jsx          # 錯誤回退
│   └── ar/              # AR 元件
│       ├── ARScene.jsx           # AR 場景
│       ├── ARLoading.jsx          # AR 載入狀態
│       ├── ARError.jsx            # AR 錯誤回退
│       ├── ARPermission.jsx       # AR 權限請求
│       ├── ARFallback.jsx         # AR 桌面回退
│       ├── ARControls.jsx         # AR 控制器
│       └── ARInfoCard.jsx         # AR 資訊卡
├── pages/              # 頁面元件
│   ├── Home.jsx        # 首頁
│   ├── Explore.jsx     # 海洋探索
│   ├── Species.jsx     # 海洋生物列表
│   ├── SpeciesDetail.jsx # 生物詳情
│   ├── ModelGallery.jsx  # 3D 模型圖鑑
│   ├── ARHub.jsx       # AR 體驗入口（/ar、/ar/:id）
│   ├── Simulation.jsx  # 生態模擬
│   └── AI.jsx          # AI 助手
├── layouts/            # 佈局元件
│   └── MainLayout.jsx  # 主佈局
├── data/               # Mock 資料
│   ├── oceanData.js    # 海洋數據
│   ├── speciesData.js  # 生物資料
│   ├── simulationData.js # 模擬數據
│   ├── chatData.js     # 聊天數據
│   ├── species3D.js    # 3D 模型資料（含四個珊瑚 GLB）
│   └── arModels.js     # AR 模型資料
├── services/           # 服務層
│   ├── cloudState.js   # Supabase 雲端狀態讀寫
│   ├── syncLogic.js    # 同步合併與衝突策略
│   └── aiService.js    # AI 服務（DeepSeek／智譜 GLM + 示範模式）
├── styles/             # 樣式檔案
│   ├── variables.css   # CSS 變數
│   └── global.css      # 全域樣式
└── App.jsx             # 應用程式入口

api/
└── chat.js              # Vercel Serverless：DeepSeek 代理、SSE 串流與海洋限定

e2e/
├── app.spec.js          # Playwright：搜尋收藏、真實尺寸、圖鑑、模擬情境、AI
└── ar-mobile.spec.js    # Playwright：手機 AR 閘門、桌面 QR fallback

playwright.config.js     # Playwright 設定（webServer、Chromium、trace）
.github/workflows/ci.yml # GitHub Actions：check + E2E + 失敗報告

scripts/
└── validate-data.mjs    # 生物／模擬／導覽資料驗證

tests/
├── data.test.js         # 資料與深度分層測試
└── oceanTopic.test.js   # 海洋主題限制測試
```

## 安裝與執行

### 安裝依賴
```bash
npm install
```

### 開發模式
```bash
npm run dev
```

### 建置生產版本
```bash
npm run build
```

### 預覽生產版本
```bash
npm run preview
```

### 程式碼檢查與測試
```bash
npm run lint      # ESLint
npm run validate  # 生物／模擬／導覽資料驗證
npm test          # Node 內建 test runner（105 個）
npm run check     # lint + validate + unit tests + build
npm run test:e2e  # build + Playwright E2E（17 個，含 axe 無障礙與效能回歸）
```

第一次跑 E2E 前先安裝 Chromium：`npx playwright install chromium`。

### CI（GitHub Actions）
`.github/workflows/ci.yml` 會在 push／PR 執行：

1. `npm ci`
2. `npx playwright install --with-deps chromium`
3. `npm run check`（lint、資料驗證、105 個 Node 測試、build）
4. `npx playwright test`（17 個 Playwright E2E，含 axe 無障礙與效能回歸）
5. 失敗時上傳 `playwright-report/` 與 `test-results/`

E2E 覆蓋首頁、搜尋收藏、物種詳情真實尺寸對照、3D 圖鑑精度篩選、模擬情境儲存／分享／匯出、AI 示範模式、手機 AR 權限閘門／桌面 QR fallback，以及手機首頁輕量 3D 預覽。另以 `@axe-core/playwright` 對 10 條路由與動態狀態（AI 對話、已儲存情境、真實尺寸對照、AR fallback）執行 WCAG 2.1 A/AA 自動化檢查，目前 0 violations。實機 AR 與 Supabase 登入仍需人工 QA，清單見 [`docs/QA_CHECKLIST.md`](docs/QA_CHECKLIST.md)。

### 無障礙（Accessibility）
- 自動化：`e2e/a11y.spec.js` 以 axe 檢查 10 條路由與 4 種動態狀態，WCAG 2.1 A/AA 違規為 0。
- 已修正：導覽列／頁尾品牌連結、AR Hub 與物種詳情的按鈕、AI 精選物種連結的 accessible-name 不一致，以及桌面 AR QR Code SVG 缺少替代文字。
- 尚未完成：完整鍵盤焦點巡覽、螢幕閱讀器實測、200% 縮放與 Lighthouse 無障礙分數；自動化 axe 不等於完整人工無障礙驗收。

## AI 助手 API 設定（DeepSeek / 智譜 GLM）

`/ai` 頁面在沒有金鑰時使用「示範模式」；設定金鑰後會自動切換為即時 AI 回覆。預設供應商是 DeepSeek；也支援智譜 BigModel 的 OpenAI 相容 Chat Completions API（`AI_PROVIDER=zhipu`），共用同一套 SSE 串流、海洋主題限制、停止生成與錯誤處理。

### 1. 環境變數

請在 Vercel 專案 → Settings → Environment Variables 新增（二選一，或都設定後用 `AI_PROVIDER` 指定）：

```bash
# 方案 A：DeepSeek（目前線上預設）
DEEPSEEK_API_KEY=你的金鑰
DEEPSEEK_MODEL=deepseek-chat        # 選填

# 方案 B：智譜 GLM；設定 AI_PROVIDER=zhipu 後啟用
AI_PROVIDER=zhipu
ZHIPU_API_KEY=你的金鑰
ZHIPU_MODEL=glm-4-flash             # 選填；可改用其他 GLM 模型
# ZHIPU_API_URL=https://api.z.ai/api/paas/v4/chat/completions  # 選填：Z.AI 國際金鑰
```

供應商選擇順序：`AI_PROVIDER` 明確指定（`deepseek` / `zhipu`，也接受 `glm`、`bigmodel`、`zai` 等別名）→ 未指定時優先使用 `DEEPSEEK_API_KEY`；沒有 DeepSeek 金鑰但有 `ZHIPU_API_KEY` 時自動選智譜；兩者皆無則維持 DeepSeek 並進入示範模式。智譜預設端點為 `https://open.bigmodel.cn/api/paas/v4/chat/completions`，可使用 `ZHIPU_API_URL` 覆寫。

這些金鑰只供 `api/chat.js` 在伺服器端使用，**不要**加上 `VITE_` 前綴，也不要提交到 Git。

### 2. Vercel 部署

將變更 push 到 `main` 後由 Vercel 自動部署。部署完成後：

- `GET /api/chat` → 回傳 `{ configured: true/false, provider, providerLabel, model, streaming: true }`；`provider` 為 `deepseek` 或 `zhipu`
- `POST /api/chat` → 送出 `{ message, history }`（預設 JSON）或 `{ message, history, stream: true }`（SSE），由伺服器呼叫目前選定的供應商
- 串流事件：`{ type: 'delta', text }` → `{ type: 'done', model, usage }`；錯誤時 `{ type: 'error', code, message }`。上游出錯不會把原始供應商訊息或金鑰傳到前端
- 串流期間每 15 秒送出 SSE comment 心跳，最長 55 秒；客戶端中止連線時會同時 abort 上游請求

若尚未設定金鑰，`POST /api/chat` 會回傳 `503 AI_NOT_CONFIGURED`，前端會自動顯示示範模式。若供應商忽略 `stream: true` 改回 JSON，API 會把它包成單一 delta；舊的 JSON 客戶端仍可繼續使用。

`vite dev` 與 `npm run preview` 會由 `vite.config.js` 的 demo stub 回答 `/api/chat`（GET `configured:false`、POST `503 AI_NOT_CONFIGURED`），讓本機直接進入示範模式且不出現 console 404；要測真實 API 請使用 `vercel dev` 或 Vercel 部署。

### 3. 本機測試

`vite` 本身不會執行 `/api`，本機要測試真實 API 請使用 Vercel CLI：

```bash
cp .env.example .env.local
# 在 .env.local 填入 DEEPSEEK_API_KEY（或 AI_PROVIDER=zhipu + ZHIPU_API_KEY）
npx vercel dev
```

## Supabase 登入與雲端同步設定

`/account` 提供 Supabase Auth 註冊、登入、登出與同步狀態；登入後，收藏與 AI 對話會儲存在 Supabase 的 `user_state` 資料表，並由 Row Level Security 限制只有本人可讀寫。

### 1. 建立 Supabase 專案

1. 到 [supabase.com](https://supabase.com) 建立專案。
2. 到 **Project Settings → API** 取得 **Project URL** 與 **anon public key**（不要使用 `service_role` key）。
3. 到 **SQL Editor** 執行 [`supabase/schema.sql`](supabase/schema.sql)：會建立 `public.user_state` 並啟用 RLS。
4. 到 **Authentication → Providers → Email** 開啟 Email 登入；若保留 Confirm email，記得設定 **Redirect URL** 為 `/account`。

### 2. Vercel 環境變數

在 Vercel 專案 → Settings → Environment Variables 新增：

```bash
VITE_SUPABASE_URL=https://你的專案.supabase.co
VITE_SUPABASE_ANON_KEY=你的 anon public key
```

儲存後重新部署。沒有設定這兩個變數時，`/account` 會顯示設定提示，其他功能仍使用本機儲存繼續運作。

### 3. 本機設定

在 `.env.local` 加入相同的 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`，執行 `npm run dev`。完整說明見 [`supabase/README.md`](supabase/README.md)。

### 4. 同步行為

- 第一次在這個瀏覽器登入：合併本機收藏與對話到雲端，再上傳合併結果。
- 之後登入：以雲端為準；若本機在登出期間有變更，會偵測到本機時間戳較新並上傳本機版本。
- 登入期間的收藏或對話變更約在 0.5 秒 debounce 後自動儲存。
- 「立即同步」可重新比對／拉取雲端狀態。
- 目前為快照式同步（非即時 Realtime）；多裝置同時修改時以最後儲存版本為準。

### 4. 海洋限定規則

- 伺服器先以 `src/utils/oceanTopic.js` 檢查主題，非海洋／水域／相關地球科學問題直接拒答。
- 伺服器 system prompt 再次限制 DeepSeek 只能回答海洋與水域科學。
- 前端也會先做一次相同檢查，避免無關問題送出。
- 支援海洋生物、生態、深度、洋流、污染、酸化、暖化、保育與海洋地理等主題。

### 5. 安全與成本

- API Key 只存在 Vercel 環境變數，不會進入前端 bundle。
- 後端限制單次問題 300 字、最多 8 則歷史訊息、每分鐘最多 12 次請求（單一 Serverless instance 的盡力限制）。
- 請勿把金鑰貼在對話、Issue 或 commit 中。

## 珊瑚 3D 模型

`/species/coral`、`/species/red-coral`、`/species/cold-water-coral`、`/species/indian-ocean-coral` 使用專用 GLB 掃描模型，不再共用球體 placeholder。

- 模型檔案：`public/models/*.glb`
- 載入方式：`MarineCreatureViewer` 使用 `useGLTF`，依包圍盒置中、底部對齊地面
- 模型與授權明細：[`public/models/ATTRIBUTION.md`](public/models/ATTRIBUTION.md)
- Dina3D 模型：MIT，保留 `public/models/LICENSE-Dina3D.txt`
- Smithsonian 模型：CC0
- AR：4 個珊瑚 + 352 個低多邊形物種都由 `PlaneARController` 透過 GLTFLoader 載入；356 種全部都有模型

## 低多邊形明星物種模型

除了 4 個珊瑚掃描模型，以下 352 個物種已接入 3D Assets 與 Poly Pizza 的 CC0 / CC-BY 低多邊形 GLB：

第一批：藍鯨、抹香鯨、虎鯨、大白鯊、鯨鯊、蝠鱝、海龜、水母、深海鮟鱇魚、大王酸漿魷（以 giant squid 代表）、普通章魚、海馬。

第二批：座頭鯨、白鯨、獨角鯨、瓶鼻海豚、加州海獅、港海豹、海獺、儒艮、皇帝企鵝、灰礁鯊、黑尾礁鯊、赤蠵龜。

第三批：鹿角珊瑚、腦珊瑚、桌形珊瑚、海扇珊瑚、蘑菇珊瑚、氣泡珊瑚、巨硨磲蛤、海膽、海蛞蝓、海參、龍蝦、石斑魚。

第四批：大西洋黑鮪、劍魚、梭魚、飛魚、翻車魚、象鯊、虎鯊、雙髻鯊、鷹魟、魟魚、護士鯊、檸檬鯊。

第五批：領航鯨、馬林魚、鯕鰍、國王企鵝、企鵝（Gentoo 代表）、灰海豹、象海豹、玳瑁海龜、革龜、飛旋海豚、瑞氏海豚、綠海龜。

第六批：海星、海葵、脆海星、海鞘、寄居蟹、海綿、巨型管蟲、羽毛管蟲、海筆、石蓴、珊瑚藻、海帶。

第七批：吸血魷魚、僧帽水母、蝰魚、吞噬鰻、巨型等足蟲、長鬚鯨、灰鯨、葉海龍、獅鬃水母、海象、豹海豹、弓頭鯨。

第八批：巨藻、管海綿、海草、馬尾藻、北極熊、威德爾海豹、小鬚鯨、草海龍、豆丁海馬、平背海龜、欖蠵龜、肯氏龜（部分使用相近物種代表）。

第九批：小丑魚、獅子魚、蝶魚、關刀魚、黃三角倒吊、藍倒吊、河豚、箱魨、水滴魚、鸚哥魚、摩里神仙魚、蘇眉魚（Poly Pizza / Quaternius CC0）。

第十批：天竺鯛、紅笛鯛、笛鯛、鯖魚、大西洋馬鲛、大比目魚、龍膽石斑、綠鸚哥魚、大帆倒吊、粉藍倒吊、雙色草莓魚、神仙魚（部分使用相近魚類代表）。

第十一批（新物種與新模型）：哥布林鯊、曼陀羅魚、珊瑚石斑、皇家絲鱸、大菱鮃、尖吻鯖鯊、牛鼻魟、藍斑條尾魟、白鰭礁鯊、港灣鼠海豚、斑點潟湖水母、豎琴海豹。

第十二批：阿德利企鵝、巴布亞企鵝、線紋海馬、黑獅子魚、斑馬小丑魚、鹹水鱷、海鬣蜥、岩龍蝦、黃鰭金槍魚、黑皮旗魚（部分使用相近物種代表）。

第十三批：歐洲烏賊、藍蟹、蝦、海鰻、螢火蟲烏賊、歐洲鰻、康吉鰻、印度洋烏賊（Poly by Google，CC-BY 3.0；部分使用相近物種代表）。

第十四批：棘冠海星、鸚鵡螺、歐洲龍蝦、美洲龍蝦、挪威海螯蝦、帝王蟹（部分使用殼或相近物種模型代表）。

第十五批：鵜鶘、海鷗、大紅鸛、蒼鷺、大白鷺、魚鷹（海岸與河口鳥類）。

第十六批：麋角珊瑚、柱珊瑚、指珊瑚、萵苣珊瑚、火珊瑚、海鞭、真海豚、條紋海豚、中華白海豚、環斑海豹、塞鯨、布氏鯨（部分使用相近物種代表）。

第十七批：遠洋白鰭鯊、大青鯊、人字蝶、八帶蝶魚、北極燕鷗、燕鷗、北大西洋露脊鯨、北太平洋露脊鯨、夏威夷僧海豹、髯海豹（使用相近物種模型代表）。

第十八批：海月水母、巨型魷魚、海兔、聖誕樹管蟲、深海等足類、太平洋巨型章魚、華麗墨魚、海牛、北海獅、海狗、躄魚、旗魚（多數使用相近物種代表）。

第十九批：鮃魚、鰨魚、鰈魚、鰩魚、吉他魟、管口魚、䲗魚、單棘魨、沙丁魚、鯷魚、鯡魚、象牙鷗（使用相近物種代表）。

第二十批：鮪魚、正鰹、扳機魚、刺尾魚、皇帝神仙魚、黑頂藍紋鱸、斑點鰻、園鰻、海蕁麻、螳螂蝦、羽海星、招潮蟹（使用相近物種代表）。

第二十一批：長鰭鮪、大目鮪、印度洋金槍魚、鰹魚、竹筴魚、蛇鰻、電鰩、冠海豹、偽虎鯨、江豚、北極海星、北極海葵（使用相近物種代表）。

第二十二批：太平洋海刺水母、燈塔水母、蛋黃水母、箱水母、雀尾螳螂蝦、手槍蝦、沙錢、北極海參、盲鰻、藍龍、美洲鱟、椰子蟹（使用相近物種代表）。

第二十三批：公牛鯊、豹鯊、長尾鯊、斑竹鯊、天使鯊、海鱺、青甘、皇后神仙魚、裂唇魚、小抹香鯨、瓜頭鯨、小藍企鵝（使用相近物種代表）。

第二十四批：蛤蜊、扇貝、牡蠣、海螺、鮑魚、船蛸、磷蝦、極地磷蝦、櫛水母、倒立水母、海百合、海蘋果（使用相近物種代表）。

第二十五批：皇帶魚、燈籠魚、玻璃海綿、小飛象章魚、電鰻、帶魚、紅甘、秋刀魚、六條紋隆頭魚、藍環神仙魚、小虎鯨、格陵蘭鯊（使用相近物種代表）。

第二十六批：藍斑章魚、印度洋章魚、擬態章魚、椰子章魚、毯子章魚、洪堡魷魚、日本蜘蛛蟹、雪人蟹、煙火水母、冥河水母、白斑角鯊、亞馬遜河豚（使用相近物種代表）。

第二十七批：隆頭魚、法國神仙魚、火焰神仙魚、海豬、笠螺、鱗角腹足海螺、跳岩企鵝、信天翁、鸕鶿、鋸鰩、石狗公、海蛇（使用相近物種代表）。

第二十八批：帝王鮭、大西洋鮭、漂泊信天翁、黃腹海蛇、青環海蛇、水螅、管水母、樽海鞘、火體蟲、印度洋軟體動物、紫菜、冰藻（使用相近物種代表）。

第二十九批：大西洋鱈魚、北極鱈、鮣魚、虱目魚、雀鯛、黃尾藍雀鯛、三點白、海雀、厚嘴海鴉、藍腳鰹鳥、紅腳鰹鳥、軍艦鳥（使用相近物種代表）。

第三十批：大黃魚、小黃魚、鼠尾魚、黑鯛、銀鯧、山羊魚、火鳥魚、鰕虎魚、蝦虎魚、霓虹蝦虎魚、鷹魚、長嘴鷹魚（使用相近物種代表）。

第三十一批：腔棘魚、鱘魚、牙齒魚、管眼魚、斧頭魚、深海龍魚、橈足類、端足類、藤壺、鵝頸藤壺、苔蘚蟲、有孔蟲（使用相近物種代表）。

> 至此 356 種海洋生物全部都有 3D 模型。

- 全部使用 `/models/*.glb`
- 模型採公尺單位、+Y 向上；檢視器會自動置中、對齊地面並正規化為 2 個展示單位；另可切換依 `species.size` 區間上限的真實尺寸對照
- 來源與授權：[`public/models/ATTRIBUTION.md`](public/models/ATTRIBUTION.md)
- 352 個模型以 CC0 為主；Poly by Google 的第十三至三十一批部分模型為 CC-BY 3.0，需保留署名。來源與授權詳見 `public/models/ATTRIBUTION.md`。
- 這批模型同時接入 3D 檢視器與 AR；AR 預設以最長邊 0.7m 展示，Real Size 1:1 會改用實際體長上限

## HTTPS 部署注意事項

### WebAR 相機功能要求

WebAR 的相機功能通常需要以下環境之一才能正常運作：

- **HTTPS** - 生產環境必須使用 HTTPS 協議
- **localhost** - 開發環境可使用 localhost

**重要：** HTTP 網址通常無法啟動相機功能，這是瀏覽器的安全限制。

### 部署建議

#### 開發環境
```bash
npm run dev
# 使用 localhost:5173 自動支援相機
```

#### 生產環境
- 使用支援 HTTPS 的託管服務（如 Vercel、Netlify、GitHub Pages）
- 確保 SSL/TLS 憑證正確配置
- 測試相機功能是否正常運作

#### 常見部署平台
- **Vercel**: 自動 HTTPS，推薦使用
- **Netlify**: 自動 HTTPS，推薦使用
- **GitHub Pages**: 自動 HTTPS，推薦使用
- **自託管**: 需手動配置 SSL 憑證（Let's Encrypt）

### 瀏覽器相容性

#### 支援 WebAR 的瀏覽器
- iOS Safari (iOS 11+)
- iOS Chrome
- Android Chrome
- Android Edge

#### 不支援的瀏覽器
- 桌面版瀏覽器（無相機）
- 部分舊版瀏覽器

### 測試清單
- [ ] HTTPS 部署成功
- [ ] 手機 iOS Safari 可開啟相機
- [ ] 手機 Android Chrome 可開啟相機
- [ ] AR 模型正常載入
- [ ] QR Code 可正常掃描

## 頁面說明

### 帳號與同步 (`/account`)
- Supabase Auth：Email／密碼註冊、登入、登出、重寄確認信
- 顯示收藏數、AI 對話數、同步狀態與上次同步時間
- 「立即同步」重新比對雲端與本機資料
- 未設定 Supabase 時顯示環境變數與 SQL 設定指引

### 首頁 (`/`)
- Hero Section 展示品牌標語
- 海洋數據統計（71% 海洋覆蓋率、80%+ 未探索）
- 核心功能介紹（4 個功能卡片）
- 傳統教育 vs OceanLens 比較
- CTA 行動呼籲

### 海洋探索 (`/explore`)
- 互動式深度選擇器（0m - 6000m）
- **3D 海洋場景** - 深度環境即時變化
- 即時顯示各深度環境資訊
- 光線、溫度、水壓數據
- 主要生物介紹
- 3D 粒子效果與氣泡動畫

### 海洋生物 (`/species`)
- 搜尋功能
- 分類篩選（深海、珊瑚礁、大型生物、無脊椎動物）
- 生物卡片展示（6 種生物）
- 點擊進入詳情頁

### 生物詳情 (`/species/:id`)
- **3D 模型檢視器** - 可旋轉、縮放、自動旋轉；珊瑚條目載入真實掃描 GLB
- **AR 探索按鈕** - 手機 AR 體驗
- 詳細生物介紹
- 基本資訊（體型、食性、保育狀況）
- 棲息環境資訊
- 有趣事實

### 生態模擬 (`/simulation`)
- 環境控制器（溫度、污染、塑膠）
- 即時生態指標（珊瑚健康度、生物多樣性、魚群數量、生態健康度）
- 互動式圖表（溫度 vs 珊瑚、污染 vs 多樣性、環境 vs 生態）
- 情境工具：儲存情境、載入重播、分享 URL、匯出 JSON 報告

#### 生態模擬情境工具
- **儲存情境**：最多 10 個，存於瀏覽器 `localStorage`（key：`oceanlens.simulation.scenarios.v1`）。可填寫情境名稱，未填時自動以參數命名。
- **載入重播**：從「已儲存情境」套用當時的三項參數，並捲回實驗室；Before／After 仍以固定初始基準（28°C／20%／15%）比較。刪除只影響本機清單。
- **分享連結**：目前網址會以 `history.replaceState` 同步為 `/simulation?temperature=31&pollution=55&plastic=40&name=...`；按「分享連結」優先使用 Web Share，桌機則複製網址。開啟連結直接套用情境；超出範圍或非數字的參數會被夾到有效範圍或回到預設。
- **匯出 JSON**：下載 `oceanlens-simulation-31C-pollution55-plastic40.json`，包含 `schemaVersion`、情境輸入、`baseline`、`metrics`、`delta`、四條曲線的資料點、參數範圍、來源 URL 與「非真實監測」聲明。
- **限制**：情境只存在此裝置，未同步 Supabase；目前只匯出 JSON，未輸出圖片／影片或跨裝置即時協作。

### AI 科普助手 (`/ai`)
- 現代化聊天介面
- 建議問題提示
- Mock 回應系統
- DeepSeek API 整合（Vercel Serverless `/api/chat`）
- SSE 逐字串流回覆：顯示「正在回覆…」與閃爍游標；完成後才寫入對話紀錄
- 串流中可按「停止」：立即 abort、把已收到的部分回覆存成正式訊息（尚未收到 token 時顯示「已停止生成。」），並恢復輸入
- 串流中斷時保留已收到的部分內容並顯示錯誤；「清除對話」會中止串流
- 無金鑰時自動使用示範模式
- 海洋主題限制與拒答

## Design System

### 色彩系統
- `--color-ocean` - 海洋藍
- `--color-deep` - 深海藍
- `--color-accent` - 強調色（青綠色）
- `--color-surface` - 表面色
- `--color-text` - 文字色

### 響應式設計
- Mobile First 設計
- 支援 Desktop、Tablet、Mobile
- 斷點：768px、1024px

## 未來擴充計畫

### Phase 2: 3D 整合 ✅ 已完成
- ✅ Three.js 3D 海洋場景
- ✅ 深度環境動態變化（0m-6000m）
- ✅ 3D 粒子效果與氣泡動畫
- ✅ 3D 生物模型檢視器（4 個珊瑚掃描 + 352 個低多邊形 GLB，356 種全部完成）
- ✅ Placeholder 海洋生物（使用幾何體）
- ◐ 待改善：352 個物種使用低多邊形代表模型，可再替換為物種專屬掃描 GLB

### Phase 3: WebAR ✅ 已完成
- ✅ 跨平台世界鎖定 AR（8th Wall SLAM；WebXR / AR Quick Look / 相機平面備援）
- ✅ 相機權限說明與請求處理（ARPermission）
- ✅ AR 場景與模型載入
- ✅ AR 控制器 UI 元件（Rotate / Scale / Auto Rotate / Reset 已接入 AR 場景）
- ✅ AR 資訊卡（生物資訊）
- ✅ 桌面 Fallback（QR Code）
- ✅ 載入/錯誤狀態處理
- ✅ 響應式 AR UI
- ◐ 待改善：以物種專屬掃描模型取代部分代表模型

### Phase 3.5: WebAR 優化 ✅ 已完成
- ✅ AR 使用說明流程（三步驟教學）
- ✅ 步驟式載入訊息（初始化/相機/平面/模型）
- ✅ 增強錯誤處理（7 種錯誤類型）
- ✅ 真實 QR Code 生成（qrcode.react）
- ✅ AR 模型資料結構（4 個珊瑚 + 352 個低多邊形 GLB，356 種全部完成）
- ✅ 完整 AR 模型資料結構
- ✅ Lazy loading 3D/AR 元件
- ✅ HTTPS 部署說明文件
- ✅ Accessibility 改善
- ◐ 待改善：以物種專屬掃描模型取代部分代表模型
- ◐ 實機測試：iPhone Safari 的 8th Wall 相機啟動與 AR 手勢已實測；Android 實機、WebXR 與 Quick Look 備援待多機型驗證
- ✅ HTTPS 生產環境部署（Vercel）

### Phase 4: AI API
- ✅ DeepSeek API 整合（線上預設）
- ✅ 智譜 GLM API 整合（`AI_PROVIDER=zhipu`；handler 以 mock 測試通過，待有金鑰時實測）
- ✅ 真實 AI 問答系統（SSE 串流、停止生成；需設定供應商金鑰）
- ✅ 未設定金鑰時自動進入示範模式

### Phase 5: 後端
- Node.js 後端服務
- RESTful API
- 用戶系統

### Phase 6: 資料庫
- MongoDB / PostgreSQL
- 用戶資料管理
- 學習進度追蹤

## 程式架構優勢

- **模組化設計** - 每個頁面和元件獨立
- **可維護性** - 清晰的檔案結構
- **可擴充性** - 預留未來功能整合空間
- **服務層抽象** - AI 服務已抽象化，方便替換 API
- **Mock 資料分離** - 資料與 UI 分離，易於替換為真實 API
- **3D 架構分離** - 3D 元件獨立於 UI，易於替換模型
- **AR 架構分離** - AR 元件獨立於 3D，易於擴充
- **效能優化** - 限制 pixel ratio、粒子數量，確保流暢體驗

## Phase 2 完成項目

### 新增檔案
- `src/components/3d/OceanScene.jsx` - 海洋場景主元件
- `src/components/3d/DepthEnvironment.jsx` - 深度環境控制
- `src/components/3d/OceanParticles.jsx` - 粒子效果
- `src/components/3d/MarineCreature.jsx` - 非珊瑚物種的 placeholder 生物模型
- `src/components/3d/MarineCreatureViewer.jsx` - 3D 檢視器
- `src/components/3d/CameraController.jsx` - 相機控制
- `src/components/3d/Loading3D.jsx` - 載入狀態
- `src/components/3d/Fallback3D.jsx` - 錯誤回退
- `src/data/species3D.js` - 3D 模型資料結構

### 修改檔案
- `src/pages/Explore.jsx` - 整合 3D 海洋場景
- `src/pages/SpeciesDetail.jsx` - 整合 3D 檢視器
- `package.json` - 新增 Three.js 相關套件

### 新增套件
- `three` - 3D 引擎
- `@react-three/fiber` - React Three.js 整合
- `@react-three/drei` - Three.js 輔助工具
- `react-is` - React 類型檢查（Recharts 依賴）

### 3D 功能特性
- **深度環境系統**: 0m-6000m 深度動態變化光線、霧化、背景色
- **粒子系統**: 氣泡動畫，密度隨深度增加
- **Placeholder 生物**: 使用幾何體組合臨時海洋生物
- **3D 檢視器**: 支援旋轉、縮放、自動旋轉
- **載入狀態**: 優雅的載入動畫
- **錯誤處理**: 友善的錯誤回退介面
- **響應式設計**: 支援 Desktop、Tablet、Mobile

## Phase 3 完成項目

### 新增檔案
- `src/components/ar/ARScene.jsx` - AR 場景主元件
- `src/components/ar/ARScene.css` - AR 場景樣式
- `src/components/ar/ARLoading.jsx` - AR 載入狀態
- `src/components/ar/ARLoading.css` - AR 載入樣式
- `src/components/ar/ARError.jsx` - AR 錯誤回退
- `src/components/ar/ARError.css` - AR 錯誤樣式
- `src/components/ar/ARPermission.jsx` - AR 權限請求
- `src/components/ar/ARPermission.css` - AR 權限樣式
- `src/components/ar/ARFallback.jsx` - AR 桌面回退
- `src/components/ar/ARFallback.css` - AR 回退樣式
- `src/components/ar/ARControls.jsx` - AR 控制器
- `src/components/ar/ARControls.css` - AR 控制樣式
- `src/components/ar/ARInfoCard.jsx` - AR 資訊卡
- `src/components/ar/ARInfoCard.css` - AR 資訊樣式
- `src/data/arModels.js` - AR 模型資料結構

### 修改檔案
- `src/pages/SpeciesDetail.jsx` - 整合 AR 按鈕與場景
- `src/pages/SpeciesDetail.css` - 新增 AR 按鈕樣式
- `package.json` - 8th Wall 引擎由 CDN 動態載入；無影像追蹤套件依賴

### 新增套件
- `qrcode.react` - QR Code 生成
- `@react-three/fiber` / `@react-three/drei` / `three` - 3D 場景

### AR 功能特性
- **相機權限**: 自動請求相機權限，友善處理拒絕
- **裝置檢測**: 自動檢測 Mobile/Desktop，Desktop 顯示 Fallback
- **AR 控制器 UI**: `ARControls` 的 Rotate / Scale / Auto Rotate / Reset 已接入目前 anchor，並與拖曳／雙指手勢共用狀態
- **AR 資訊卡**: `ARInfoCard` 顯示當前生物名稱、英文名稱、深度與簡介
- **載入狀態**: 優雅的載入動畫
- **錯誤處理**: 友善的錯誤回退與重試機制
- **桌面 Fallback**: QR Code placeholder，提示使用手機
- **Design System**: 維持 OceanLens 深海藍、Glassmorphism 風格
- **響應式設計**: 支援 Mobile、Tablet、Desktop

### AR 使用流程
1. 使用者在 SpeciesDetail 頁面點擊「AR 探索」
2. 檢測裝置類型（Mobile/Desktop）
3. Desktop: 顯示 Fallback 與 QR Code
4. Mobile: 顯示 Camera Permission 說明畫面
5. 使用者點擊「允許相機」
6. 載入 AR 引擎與 3D 模型（Initializing）
7. Scanning 掃描地面；8th Wall 需要「開啟相機並開始 AR」手勢時會顯示對應按鈕
8. Tracking 平面鎖定後顯示 Target Found、AR 資訊卡與底部控制
9. 追蹤品質下降時顯示 Target Lost；可旋轉、縮放或重置模型

### 平面投影 AR 流程

- **WebAR 體驗介面**：`ARScene` 以全螢幕相機畫面為主體，頂部 OceanLens AR 列顯示實際的 Camera Status／Tracking Status 與關閉按鈕；中間依狀態顯示 Camera Permission、Initializing、Target Scanning、Target Found、Target Lost、Camera Preview 提示；底部提供 Rotate、Scale、Auto Rotate、Reset 大型觸控按鈕與 `ARInfoCard`。狀態文字完全由控制器回報（8th Wall `trackingStatus`、WebXR viewer pose、相機權限事件）驅動，不使用假追蹤畫面，也沒有第二個 `getUserMedia` stream。支援 safe-area insets、100dvh、iPhone Safari 手勢啟動與 Android Chrome。
- **主要路徑：8th Wall SLAM（Android Chrome 與 iPhone Safari 都可以用）**：動態載入 8th Wall Distributed Engine Binary，使用 6DoF 世界追蹤。畫面中央的準星對準地面平面，約 1.2 秒後模型自動放到該平面；模型、光環、陰影與海洋雪粒子都綁在同一個 anchor，之後手機前後左右移動，模型會留在世界空間中的原位置。在 AR 畫面：單指拖曳可旋轉模型、雙指捏合可縮放、輕點地面可重新定位。引擎第一次使用會從 CDN 下載，需等待數秒；iOS Safari 的相機 API 需要直接的使用者手勢，因此引擎與模型就緒後會出現「開啟相機並開始 AR」按鈕，點擊按鈕並允許相機（及動作與方向）權限後才會啟動世界追蹤。
- **備援 WebXR**（支援的 Android Chrome）：8th Wall 無法使用時，使用 `immersive-ar` + `hit-test` 偵測平面並建立世界 anchor。
- **備援 iPhone AR Quick Look**（Safari 且 8th Wall 無法使用時）：請使用一般（非私密瀏覽）分頁；以 `USDZExporter` 產生 USDZ，透過 `rel="ar"` 的 AR Quick Look 連結交給 ARKit。
- **最後備援：相機平面預覽**（沒有世界追蹤的瀏覽器）：使用後置相機作為背景，提供拖曳旋轉與雙指縮放；畫面會明確標示此模式不支援世界追蹤。
- 模型載入後會依包圍盒置中、底部對齊平面；AR 場景加入水面光環、模型陰影與海洋雪粒子來模擬水下環境。
- 目前架構使用 `PlaneARController`（不是 `MindARController`）；原本的 MindAR 圖片追蹤、`.mind` target 與 marker 檔案已移除。

### Phase 3.5 完成項目

### 新增檔案
- `src/components/ar/MarineARModel.jsx` - 非珊瑚 AR 物種的 placeholder 擴充元件
- `src/components/ar/ARInstructions.jsx` - AR 使用說明
- `src/components/ar/ARInstructions.css` - AR 說明樣式
- `src/components/ar/PlaneARController.jsx` - 8th Wall SLAM 世界追蹤控制器（含 WebXR / Quick Look / 相機備援）
- `src/lib/eightWall.js` - 8th Wall 引擎動態載入器
- `src/components/ar/PlaneARController.css` - 平面投影樣式
- `public/models/` - 珊瑚與 352 個低多邊形 GLB、授權與 `ATTRIBUTION.md`

### 修改檔案
- `src/components/ar/ARScene.jsx` - 整合新元件與資料結構
- `src/components/ar/ARLoading.jsx` - 新增步驟式載入訊息
- `src/components/ar/ARError.jsx` - 增強錯誤類型處理
- `src/components/ar/ARFallback.jsx` - 整合真實 QR Code
- `src/components/ar/ARFallback.css` - QR Code 樣式調整
- `src/data/arModels.js` - 完善資料結構
- `src/pages/SpeciesDetail.jsx` - Lazy loading 3D/AR 元件
- `src/pages/SpeciesDetail.css` - Loading placeholder 樣式
- `src/pages/Explore.jsx` - Lazy loading 3D 元件
- `src/pages/Explore.css` - Loading placeholder 樣式
- `package.json` - 新增 qrcode.react 套件
- `README.md` - 新增 HTTPS 部署說明

### 新增套件
- `qrcode.react` - QR Code 生成

### Phase 3.5 功能特性
- **AR 使用說明**: 三步驟教學流程
- **步驟式載入**: 初始化 → 相機 → 平面 → 模型
- **增強錯誤處理**: 7 種錯誤類型精確處理
- **真實 QR Code**: 使用 qrcode.react 動態生成
- **GLB/GLTF 載入**: 所有 356 種物種由 `PlaneARController` 透過 GLTFLoader 載入專屬模型，並依包圍盒置中、底部貼合平面
- **完整資料結構**: arModels.js 包含所有必要資訊
- **Lazy Loading**: 3D/AR 元件按需載入，優化效能
- **HTTPS 部署說明**: 完整部署指南
- **Accessibility**: aria-label 改善

## 目前限制

- **3D 模型**：4 個珊瑚使用掃描 GLB，149 種使用專屬低多邊形模型，203 種使用代表模型（以相近物種示意）；預設展示比例已正規化，3D 檢視器可切換真實尺寸對照（以體長區間上限與成人／尺標比較；7 種群落尺度物種停用）。詳見 [`docs/3D_MODEL_ACCURACY.md`](docs/3D_MODEL_ACCURACY.md)。
- **AR 模型**：356 種全部都有 AR 模型資料與 GLB；採代表模型者已在詳情頁標示。8th Wall 追蹤模式提供 Real Size 1:1 與依相機 FOV 計算的觀察距離；其他 AR 備援模式維持展示比例。AR Hub 在手機／reduced-motion／saveData 先顯示靜態預覽，按鈕才載入 3D 預覽（AR 啟動不受影響）。
- **WebAR**：主要使用 8th Wall 6DoF SLAM 世界追蹤，Android Chrome 與 iPhone Safari 都可用；若引擎載入失敗才退回 WebXR / AR Quick Look / 相機平面預覽。8th Wall 引擎由 CDN 載入，首次啟動需下載；地面追蹤以水平面為主，anchor 不會跨重新載入保存。Real Size 1:1 的自動取景以 8th Wall 為準，尚待 Android／iPhone 實機驗證。
- **AI 助手**：DeepSeek API 已於 Vercel 設定並啟用（`/api/chat` 回報 `configured: true`、`provider: "deepseek"`），`stream: true` 使用 SSE 逐字回覆；另支援智譜 GLM（`AI_PROVIDER=zhipu` 或只設定 `ZHIPU_API_KEY`），共用相同 SSE 協議與海洋主題限制。智譜路徑已以 mock 上游測試，尚未以真實金鑰線上驗證。未設定金鑰或 API 不可用時退回策劃好的示範模式；串流中斷會保留已收到的部分內容並顯示錯誤。`vite dev`／`npm run preview` 內建 `/api/chat` demo stub（configured:false）；要測真實 API 請用 `vercel dev`。
- **後端 / 資料庫**：Supabase Auth 與 `user_state` 收藏／對話同步已設定並使用中；模擬情境、最近瀏覽與探索進度目前只存在瀏覽器本機（localStorage），尚未同步到 Supabase。
- **無障礙**：axe 自動化檢查涵蓋 10 條路由與主要動態狀態（WCAG 2.1 A/AA + best-practice，含 heading-order）；2026-12-26 修掉 3D 圖鑑／物種列表缺 h2 的標題層級問題。尚未完成鍵盤、螢幕閱讀器與 200% 縮放的完整人工審查。
- **內容校對**：2026-12-27 完成 AI 輔助編輯校對（GBIF／WoRMS／iNaturalist／Wikipedia 交叉核對），詳見 [`docs/CONTENT_AUDIT.md`](docs/CONTENT_AUDIT.md)。這不是具名海洋生物學家審定：`ice-algae` 尚無學名、類群層級保育標籤為概略、`red-coral` 的掃描模型與物種不一致、約 96 條 uncertain 仍待專家複審。

### 首頁效能（Lighthouse）
- 2026-12-26 以 Lighthouse 13.9.1 行動版量測首頁：**Performance 38 → 58–61**、LCP **8.5s → 2.7–2.9s**、總下載量 **2.48MB → 398KB**（同一台機器、同一 preview 設定；desktop Performance 63）。
- 主要改動：手機／reduced-motion／save-data 首頁先顯示 2D 座頭鯨海報，按鈕才載入 Three.js 3D；移除 1.55MB 遠端 Noto Sans TC 改用系統繁中字體；行動版 hero 使用 80KB／43KB 圖片並停用 backdrop-filter 與大型 blur；hero 背景改成 CSS background。
- **TBT 仍高（約 8.7–9.1s）**且主要來自 SwiftShader 長任務，尚未解決；不要把分數當作實機 FPS 保證。完整方法、數據與重現指令見 [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md)。
- 物種詳情行動版：先顯示靜態模型預覽與精度揭露，按「載入互動 3D 模型」才 lazy load viewer；Lighthouse mobile Performance 47→78、LCP 5.5→1.4s、TBT 7.7→0.94s、bytes 676→316KB。
- 3D 圖鑑 Lighthouse mobile a11y 98→100（補上 sr-only h2 修正 heading-order）。
- **AR Hub 行動版**：先顯示靜態預覽與「載入互動 3D 預覽」按鈕，之後才 lazy load 3D；Lighthouse mobile Performance 68→73、TBT 5.2→1.58s、bytes 634→299KB、Speed Index 4.0→2.2s。
- **Explore 行動版**：先顯示輕量深度預覽（依深度選水母／鮟鱇魚／燈籠魚縮圖），按「載入 3D 海洋場景」才下載 Three.js；Lighthouse mobile Performance 67→74、TBT 9.25→1.40s、bytes 442→281KB。
- **AI 頁本機 404 修正**：Vite dev/preview 新增 `/api/chat` demo stub；Best Practices 96→100；正式環境仍用 Vercel API。
- 目前所有受測頁面 accessibility 100；各頁 Performance 約 58–78（首頁 TBT 仍未解）。實機效能仍待量測。
- **模擬實驗室**：01–05 是前端簡化公式推演，不是真實監測或預測；06 是 NOAA Coral Reef Watch 2026-12-25 的 5 km 衛星熱壓力**歷史快照**（不是即時、不是預報，資料可能隨後續評估更新）。情境儲存於本機（最多 10 個，換裝置／清除瀏覽器資料後消失），分享依賴 URL 參數，匯出格式為 JSON。
- **真實資料情境的限制**：只有兩個矩形海域；NOAA CRW 是 84 個資料日（期間缺 5 日）的熱壓力快照；OBIS 是 presence-only、受取樣努力量影響的長期累積紀錄；RLS 是 368／246 blocks、年份不均且非隨機站點的魚類樣帶，已做每 250 m² block 的努力量校準。07 的探索性校準**已嘗試**把 RLS 與 NOAA 年度最高 DHW 配對，但 pooled CI 全跨 0、留一站點 R² ≤0，**不支持預測模型，也不是因果證明**；2026 年 2 站點年度因 NCEI 年度檔未發布而排除。沒有污染、漁業、酸化、物種族群模型或抽樣信賴區間；區域平均未依礁區加權。它不接入「一切真實資料」，也不能回答完整生態預測。

## 尚未完成 / 建議下一步

1. **帳號與資料持久化**：Supabase 登入與收藏／對話雲端同步已完成並於線上驗證；最近瀏覽與探索進度已可本機持久化；模擬情境、最近瀏覽與探索進度的跨裝置同步尚未實作。
2. **3D / AR 模型精確度**：已加入精度分級、3D 圖鑑篩選、AR 資訊揭露、3D 真實尺寸對照與 AR Real Size 1:1；實際替換 203 個代表模型仍需取得物種專屬 CC0／CC-BY 模型或進行掃描，優先順序見 [`docs/3D_MODEL_ACCURACY.md`](docs/3D_MODEL_ACCURACY.md)。
3. **AR 多機型 QA**：Playwright 已覆蓋手機 AR 權限閘門、AR Hub 與桌面 QR fallback；Android／iPhone 實機、WebXR／AR Quick Look 備援、低階手機效能與不同光線仍待實測（清單：[`docs/QA_CHECKLIST.md`](docs/QA_CHECKLIST.md)）。Real Size 1:1 的自動取景、大尺度模型（如藍鯨約 65m）與相機 FOV 差異也需實機校正。
4. **測試與 CI**：已加入 17 個 Playwright E2E（含 axe、NOAA／OBIS／RLS 真實資料、探索性校準與效能）與 GitHub Actions CI；Lighthouse mobile：首頁 Performance 38→58–61、物種詳情 47→78、AR Hub 68→73、Explore 67→74；首頁 TBT 仍待解。所有受測頁面 accessibility 100；AI 本機 demo stub 讓 Best Practices 96→100。尚無 AR 實機自動化、Lighthouse CI 門檻、人工螢幕閱讀器審查與 Supabase 登入 E2E。
5. **模擬實驗室**：已提供本機情境庫（最多 10 個）、URL 分享、JSON 匯出與載入重播；06 加入 NOAA CRW 熱壓力、OBIS 物種紀錄與 RLS 魚類樣帶；07 已完成 RLS 努力量校準與 NOAA 年度最高 DHW 的探索性壓力—反應檢定（結果不支持預測；見 [`docs/REAL_DATA_SIMULATION.md`](docs/REAL_DATA_SIMULATION.md)）。下一步：改成調查前 12 個月／滯後熱壓力、加入當地珊瑚覆蓋與環境共變數、以新站點／新年度做外部驗證，再談預測；仍未接入當地珊瑚調查、GBIF、漁業／污染／酸化資料，也沒有聯合模型、預報或跨裝置同步；01–05 仍是前端簡化公式。
6. **內容校對**：已於 2026-12-27 做一輪 AI 輔助編輯校對（124 筆紀錄、50 個保育標籤、13 個學名新增／更新；2 組重複記錄改為新物種），詳見 [`docs/CONTENT_AUDIT.md`](docs/CONTENT_AUDIT.md)。仍建議海洋生物學家、分類學者與台灣科普編輯複審：`ice-algae` 學名、類群層級保育標籤、`red-coral` 掃描模型、約 96 條 uncertain 備註。
7. **AI 進階功能**：DeepSeek 已線上接通並支援 SSE 逐字串流、停止生成與保留部分回覆；智譜 GLM 已實作可切換供應商並通過 mock 測試，待有金鑰時線上實測。

## 授權

© 2026 OceanLens. All rights reserved.

## 貢獻

此專案為科技創新比賽作品，目前由開發團隊維護。
