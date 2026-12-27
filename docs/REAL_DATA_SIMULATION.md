# 真實資料情境原型：NOAA CRW、OBIS、RLS 與探索性壓力—反應校準

> 這是 `/simulation` 的「第一級資料驅動情境」：使用**三個公開、可重現的區域資料來源**——NOAA Coral Reef Watch 5 km 熱壓力快照、OBIS 物種出現紀錄，以及 Reef Life Survey（RLS）標準化魚類樣帶——把來源、時間、空間範圍、努力量、不確定性與限制攤開來；並在 07 用 NOAA 年度最高 DHW 與 RLS 魚類基線做一次**探索性壓力—反應校準與驗證**（結果不支持預測，詳見第 8 節）。它不是完整生態模擬，也不是預報，更沒有接入「一切真實資料」。

## 1. 使用資料

| 項目 | 內容 |
| --- | --- |
| 產品 | NOAA Coral Reef Watch Operational Daily Near-Real-Time Global 5-km Satellite Coral Bleaching Monitoring Products（v3.1） |
| 供應者 | NOAA Coral Reef Watch（NOAA/NESDIS） |
| 取得管道 | PacIOOS ERDDAP dataset `NOAA_DHW` |
| 產品說明 | <https://coralreefwatch.noaa.gov/product/5km/index.php> |
| 資料集 | <https://coastwatch.pfeg.noaa.gov/erddap/griddap/NOAA_DHW.html> |
| 中繼資料 | <https://coastwatch.pfeg.noaa.gov/erddap/info/NOAA_DHW/index.html> |
| 解析度／頻率 | 0.05°（約 5 km）；每日 |
| 快照截止 | 2026-12-25 12:00 UTC（NOAA 當時最新） |
| 擷取日期 | 2026-12-27 |
| 嵌入變數 | `CRW_DHW`、`CRW_SSTANOMALY`、`CRW_BAA` |

本原型只把**聚合統計**嵌入前端（`src/data/simulationRealData.js`、`src/data/simulationObisData.js`、`src/data/simulationRlsData.js`），不重散佈原始網格或逐筆紀錄。資料引用、使用條款與更新方式請依 NOAA CRW／PacIOOS 與 OBIS 原始公告；本文件不是法律意見。

### 變數

- **DHW（Degree Heating Week）**：過去 12 週累積的珊瑚熱壓力，單位 °C-weeks。數值越高，熱壓力越久、越強。
- **SST anomaly**：海表溫度距平（°C），相對於長期氣候平均。正值代表比平均溫暖。
- **BAA（Bleaching Alert Area）**：CRW 的珊瑚白化熱壓力分級（0–4）：
  - 0 No Stress／無壓力
  - 1 Bleaching Watch／白化觀察
  - 2 Bleaching Warning／白化警告
  - 3 Bleaching Alert Level 1／白化警戒第一級
  - 4 Bleaching Alert Level 2／白化警戒第二級
  - BAA 是**熱壓力分級**，不是實地白化觀測，也不等於白化發生率。

### 兩個區域

| 區域 | 經緯框（WGS84） | 最新有效海域格點 | 說明 |
| --- | --- | ---: | --- |
| 大堡礁 · 凱恩斯外海 (`gbr-cairns`) | 17.2–15.5°S，145.5–147.0°E | 1,049／1,116（94.0%） | 印度-太平洋珊瑚礁 |
| 貝里斯堡礁 · 加勒比海 (`belize-barrier-reef`) | 16.2–17.8°N，88.4–87.4°W | 622／672（92.6%） | 西大西洋珊瑚礁 |

- 這是**矩形海域內所有有效 5 km 海洋格點**的平均，**沒有依珊瑚礁面積或水深加權**，因此包含部分非礁海域。
- 有效格點數以最新日 BAA 網格計算；陸地、冰或產品遮罩格點不納入平均，但計入總格數，用於表示覆蓋率。
- 格點中心會落在整數邊界附近的 0.025° 偏移（故總格數為 1,116／672，而不是邊界相除的整數）。

## 2. 時間與聚合

- 時間範圍：**2026-09-28 至 2026-12-25**。
- NOAA 時序在期間 89 個日曆日內有 **84 個資料日**；缺 5 日：
  `2026-10-16`、`2026-10-17`、`2026-10-19`、`2026-10-30`、`2026-10-31`。
- **不補值、不內插**；趨勢圖連接相鄰有效資料日，並在畫面與來源說明標出缺日數。
- 每日聚合（先逐日、再跨日）：
  1. 對所有有效 5 km 格點計算 `DHW` 平均／最高、`SST anomaly` 平均／最高。
  2. 計算 BAA 各級格點數與覆蓋比例。
  3. 使用 84 日序列計算期間最高區域平均、BAA 達 Warning／Alert 的日數。
- 全部以 NOAA ERDDAP 的原始 5 km 網格（每日約 1,049／622 個有效格點）聚合，沒有抽樣少數格點。

## 3. 2026-12-25 快照（實際數字）

| 指標 | 大堡礁 · 凱恩斯外海 | 貝里斯堡礁 |
| --- | ---: | ---: |
| 區域平均 DHW（°C-weeks） | 0.17 | 1.68 |
| 最高格點 DHW（°C-weeks） | 0.88 | 2.87 |
| 平均 SST 距平（°C） | +1.39 | +1.64 |
| 最高格點 SST 距平（°C） | +1.96 | +1.97 |
| 最新 BAA 分布（0/1/2/3/4） | 0／786／263／0／0 | 622／0／0／0／0 |
| 最高 BAA | **Bleaching Warning（白化警告）** | **No Stress（無壓力）** |
| 有效海域格點 | 1,049／1,116 | 622／672 |
| 期間最高區域平均 DHW | 0.17（2026-12-25） | 8.09（2026-10-15） |
| 期間最高平均 SST 距平 | +1.40（2026-12-17） | +2.02（2026-12-11） |
| 84 個資料日中 BAA Warning 以上 | 7 日 | 20 日 |
| 84 個資料日中 BAA Alert 以上 | 0 日 | 20 日 |

### 讀法

- 大堡礁的 DHW 在 12 月 16 日前大致為 0，之後逐步上升到 12-25 的 0.17（最高格點 0.88）；最新日已有 786 格（約 75%）處於 Bleaching Watch、263 格（約 25%）達 Bleaching Warning。這是**熱壓力升高**的訊號，但 DHW 仍在低值，不代表已發生大規模白化。
- 貝里斯堡礁在 10 月中曾達區域平均 DHW 8.09（20 日達 Alert 級），隨後下降；12-25 最新平均 1.68、最高格點 2.87，當日 BAA 回到 No Stress。單一快照不能代表整段期間，也不能據此判斷復原。
- 兩個海域的 SST 距平均為正（+1.4 至 +1.6°C），但 DHW／BAA 不同；顯示「海水比平均暖」與「累積熱壓力跨越白化門檻」不是同一件事。

## 4. 如何重現

```bash
node scripts/fetch-crw-snapshot.mjs
# 若已有下載的 CSV 快取（檔名 crw-<key>-<VARIABLE>-84.csv）：
node scripts/fetch-crw-snapshot.mjs --cache-dir /tmp
```

- 腳本會向 ERDDAP 取得 `CRW_DHW`、`CRW_SSTANOMALY`、`CRW_BAA`，日期索引為 `15149:1:15232`（84 個 NOAA 時間步，對應 2026-09-28 至 2026-12-25），寫出 `src/data/simulationRealData.js`。
- 查詢範例（緯度與經度以括號表示負數）：
  `https://coastwatch.pfeg.noaa.gov/erddap/griddap/NOAA_DHW.csv?CRW_DHW%5B15149:1:15232%5D%5B(-17.2):1:(-15.5)%5D%5B(145.5):1:(147.0)%5D`
- 快照日期、時間索引是**刻意固定**的，讓 NOAA 後續新增日期後仍能重建同一天的快照。若要更新成最新資料，需改時間索引／日期並重跑；屆時也應重新檢查缺日、座標框與文字快照日期。
- 篩選與聚合邏輯在腳本中：`parseCsv` → `aggregateRegion`；`tests/real-data-simulation.test.js` 以 2026-12-25 的已知數字、日期、BAA 分布與 model 統計做回歸。
- 前端在 `src/components/RealDataScenario/RealDataScenario.jsx`（CRW）與 `ObservedBiodiversity.jsx`（OBIS）；聚合資料與來源欄位在 `src/data/simulationRealData.js` 與 `src/data/simulationObisData.js`。
- OBIS 另外有 `scripts/fetch-obis-snapshot.mjs`（方法與數字見下一節）。

## 5. 這個原型能／不能回答什麼

**可以：**

- 「2026-12-25 這一天，大堡礁與貝里斯堡礁的 5 km 衛星熱壓力大概如何？」
- 「兩個海域的 DHW、BAA、海溫距平差在哪？過去 12 週何時最高？」
- 「區域內不同格點的空間差異有多大？有效格點覆蓋率多少？」
- 作為討論「水溫上升與珊瑚白化風險」的**有來源起點**。

**不可以：**

- 預測未來白化或生態崩解；這只是歷史快照。
- 代表整體生態系統健康（沒有物種、族群、食物網、漁業、污染、酸化、疾病）。
- 代表實地白化觀測（BAA／DHW 是衛星遙測熱壓力分級）。
- 直接把 NOAA 數字塞進 01–05 的三滑桿公式模型；兩者資料與假設不同，畫面與文案分開呈現。
- 提供確定的統計誤差區間：NOAA ERDDAP 的 5 km 網格沒有附帶 confidence interval；我們顯示的是**平均 vs 空間最高值、有效格點比例、缺日與解析度**等可查的差異，不是信賴區間。

## 6. 第二個資料集：OBIS 物種出現紀錄

同一組海域框另外查詢 **Ocean Biodiversity Information System (OBIS)** 的出現紀錄：

| 項目 | 內容 |
| --- | --- |
| 資料庫 | Ocean Biodiversity Information System（OBIS），IOC-UNESCO |
| API | OBIS API v3：<https://api.obis.org/v3/>；文件 <https://api.obis.org/v3/obis_v3.yml> |
| 入口 | <https://obis.org/> |
| 擷取日期 | 2026-12-27 |
| 地理範圍 | 與 NOAA CRW 完全相同的兩個矩形海域框 |
| 指標 | `/statistics`、`/facet?facets=species,dataset_id`、`/facet?facets=phylum,basisOfRecord`、前 4 個資料集標題（`/dataset/{id}`） |

### 2026-12-27 OBIS 快照

| 指標 | 大堡礁 · 凱恩斯外海 | 貝里斯堡礁 |
| --- | ---: | ---: |
| 出現紀錄 | 1,016,291 | 66,788 |
| 有紀錄物種 | 7,079 | 2,533 |
| 分類群 | 10,208 | 3,119 |
| 資料集 | 161 | 77 |
| 鑑定到種的紀錄 | 245,396（24.15%） | 36,170（54.16%） |
| 年份範圍 | 1871–2026 | 1935–2026 |
| 主要類群（前 3） | Proteobacteria 31.42%、Chordata 15.67%、Myzozoa 13.70% | Chordata 45.79%、Cnidaria 9.70%、Mollusca 6.22% |
| 主要紀錄方式（前 3） | 材料樣本 77.41%、人類觀察 18.49%、保存標本 4.01% | 機器觀察 47.02%、人類觀察 38.37%、保存標本 13.41% |
| 前 5 出現物種 | *Larus novaehollandiae*（7,286）、*Limosa lapponica*（5,290）、*Numenius phaeopus*（4,715）、*Numenius madagascariensis*（3,990）、*Calidris tenuirostris*（3,706） | *Acanthurus coeruleus*（647）、*Sparisoma viride*（625）、*Fregata magnificens*（588）、*Pelecanus occidentalis*（587）、*Porites astreoides*（572） |
| 最大資料集 | Australian Microbiome 16S (Bacteria)（484,472，47.7%）；Australian Microbiome 18S (Eukaryote)（292,087，28.7%） | UNESCO eDNA expedition in Belize Barrier Reef Reserve System (Belize): April 2023（31,378，47.0%）；iNaturalist Research-grade Observations Marine Subset（14,118，21.1%） |

### 怎麼讀 OBIS

- OBIS 是 **presence-only** 資料庫：只記錄「出現」，沒有標準化的「未發現」與取樣努力量，也**不是豐度或生物量**。同一筆觀察可能被多個資料集重複收錄。
- 大堡礁的紀錄數主要由 Australian Microbiome 的 16S／18S eDNA／微生物資料集主導（合計約 76%）；貝里斯堡礁則有近半數來自 UNESCO eDNA 考察。**紀錄數反映的是取樣與資料登錄努力，不是生物多樣性高低**。
- 大堡礁前 5 名是岸鳥（*Larus*、*Limosa*、*Numenius* 等），貝里斯前 5 名則以礁魚、海鳥與星珊瑚為主；務必先看「主要資料集」再看排序。
- 年份範圍是歷史累積（大堡礁 1871–2026；貝里斯 1935–2026），不是同一時期的標準化調查；不能直接推論族群趨勢或與單日 DHW 的因果。
- 重跑 `node scripts/fetch-obis-snapshot.mjs` 可更新；OBIS 持續更新，數字會隨資料集發布改變。本快照的 `accessDate` 固定在 2026-12-27。
- 資料僅供區背景參考；若要做「生態模型」，下一步仍需物種豐度、努力量、當地監測與模式校準。

## 7. 第三個資料集：RLS 魚類基線（努力量校準）

前兩個資料集是「海水熱壓力」與「長期物種出現紀錄」；這一層加入**當地魚類豐度與努力量**，並且先做**努力量校準**，而不是直接比較原始紀錄總數。

| 項目 | 內容 |
| --- | --- |
| 資料集 | IMOS National Reef Monitoring Network — Reef Life Survey (RLS) global reef fish abundance and biomass（AODN cloud-optimised `diver_reef_fish_abundance_biomass_qc`） |
| 提供者 | IMOS / Australian Ocean Data Network（AODN）；Reef Life Survey（RLS） |
| 入口 | <https://portal.aodn.org.au/search?uuid=b273fafa-03d6-4fc2-9acf-39d8c06581e5> |
| 雲端資料 | `https://aodn-cloud-optimised.s3.ap-southeast-2.amazonaws.com/?prefix=diver_reef_fish_abundance_biomass_qc.parquet/` |
| 方法手冊 | <https://reeflifesurvey.com/wp-content/uploads/2023/03/NEW-Methods-Manual_010223.pdf> |
| 擷取日期 | 2026-12-27（讀取 445 個 Parquet 分區，合計 1,923,846 列） |
| 篩選 | `method = 1`（魚類樣帶）、`program = RLS`、與 NOAA／OBIS 相同的兩個海域框 |
| 努力量單位 | 每場 survey 2 個 blocks；每 block = 50 m × 5 m = **250 m²**；每場約 500 m² |

### 2026-12-27 RLS 快照

| 指標 | 大堡礁 · 凱恩斯外海 | 貝里斯堡礁 |
| --- | ---: | ---: |
| 調查場次（surveys） | 184 | 123 |
| 樣帶 blocks（每場 2 個） | 368 | 246 |
| 調查面積 | 92,000 m² | 61,500 m² |
| 站點（sites） | 44 | 28 |
| 有記錄物種／科 | 593／54 | 179／49 |
| 調查年份 | 2010、2015–2017、2020–2023、2025–2026 | 2015–2019、2022、2024 |
| 首次／最新調查日 | 2010-07-01／2026-08-07 | 2015-09-17／2024-12-11 |
| 每 block 魚隻數中位數（IQR） | **631.5**（372.5–1,335）；平均 1,145.2 | **379.5**（244–608.5）；平均 554.9 |
| 每 block 物種數中位數（IQR） | **45**（36–55）；平均 44.6 | **25**（20–28）；平均 23.0 |
| 每 block 生物量中位數（IQR） | **17.9 kg**（10.1–38.1）；平均 31.3 | **6.0 kg**（2.8–10.8）；平均 9.5 |
| 數量最多物種 | *Neopomacentrus azysron*（69,059 尾；156/368 blocks） | *Stegastes partitus*（23,367 尾；190/246 blocks） |
| 數量最多科 | Pomacentridae（331,227 尾；78.59%） | Pomacentridae（43,868 尾；32.13%） |
| 海域框內魚類資料列 | 26,746 列（species × size class × block） | 11,083 列 |

- **每 block 才是主要比較單位**：所有個體數、物種數、生物量都以 250 m² block 為共同基準；不要拿整區總數（421,446／136,512 尾）直接比較，因為調查 effort 不同（368 vs 246 blocks）。
- **物種數**是每 block 觀察到的 species 數；**生物量**由體長級別推估（原始 `biomass` 單位 g，換算為 kg），不是直接秤重。原始 1 列 = species × size class × block，所以 block 的個體數是 `total` 加總。
- 數量由群游性小型魚主導：大堡礁 Pomacentridae 佔 78.6%，貝里斯前三科為 Pomacentridae 32.1%、Labridae 23.8%、Scaridae 15.7%。數量和生物量不是同一件事。
- 年份 effort 極不均：例如大堡礁 2022 年只有 1 場／2 blocks、2026 年 4 場／8 blocks；貝里斯 2022 年有 44 場／88 blocks。各年站點也不同。**不能把年度中位數當作趨勢**；完整年度表在 `/simulation` 的「查看每年調查 effort 與每 block 中位數」。

### 努力量校準與「壓力情境對照」

- **已做的是努力量校準**：把調查限制在 method 1、以 250 m² block 標準化，使用中位數＋IQR 描述 block 間差異。這是比原始 OBIS 記錄數更可比較的當地魚類基線，但不是區域魚類族群估計。
- **壓力情境對照**（不是預測）：把 2026-12-25 的 NOAA 熱壓力級別（大堡礁 Bleaching Warning；貝里斯 No Stress）與 RLS 當地魚類基線並列，並顯示 BAA 級別階梯。這回答了「這個海域目前在哪個熱壓力級別、RLS 在取樣站點看到什麼」。
- **尚未做的是壓力—反應校準**：RLS 是多年度、不同站點；NOAA 是單日快照，兩者沒有同期同站配對。不能用這份資料回答「BAA 升一級，魚類會少多少」，也不把 BAA × 魚隻數相乘。下一步需要同站點重複調查＋歷史 DHW／BAA 序列，才談得上校準。
- **不確定性**：顯示的是 block 間中位數／IQR／範圍（空間與站點差異），不是設計導向的抽樣信賴區間；RLS 站點不是隨機抽取，也沒有依礁區面積加權。生物量由體長推估、只含 method 1 魚類（無隱蔽魚種）。

### 如何重現 RLS 快照

```bash
node scripts/fetch-rls-snapshot.mjs
# 若已有 445 個 Parquet 分區（例如先前下載）：
node scripts/fetch-rls-snapshot.mjs --cache-dir /tmp/rls-parquet
```

- 腳本透過 AODN 公開 S3 列表取得 445 個 partition，使用 `hyparquet`（devDependency）讀取；篩選 method 1、program RLS 及海域框，聚合到 `src/data/simulationRlsData.js`。
- 前端元件：`src/components/RealDataScenario/ObservedFishBaseline.jsx`；回歸測試：`tests/rls-fish-baseline.test.js`。
- 來源 AODN 持續更新；本文件與前端為 2026-12-27 快照，重跑後需重新檢查最新調查日、努力量與數字。

## 8. 探索性壓力—反應校準與驗證（2026-12-27）

前一節的 RLS 魚類基線只做了努力量校準；這一節嘗試更進一步：把 **RLS 站點年度魚類指標** 與 **NOAA CRW 年度最高 DHW** 配對，看看能否建立可用的壓力—反應關係，並用留一站點方式驗證。

### 資料與配對

- **熱壓力**：NOAA CRW annual maximum DHW v3.1（NCEI）。年度最高 DHW = 該 5 km 格點在該日曆年的最高每日 DHW；年度檔用於 2010、2015–2021、2024；2022、2023、2025 用 12 月 31 日的 year-to-date maximum（年度檔當時未列於 NCEI 目錄）；**2026 年因年度檔尚未發布而排除**。
- **魚類**：06 的 RLS 站點年度平均（每 block 魚隻數、物種數、生物量）；RLS 站點取最近 0.05° CRW 格點（72 站點 → 26 個 5 km 格點）。
- **納入**：156 個站點年度（86 大堡礁 ＋ 70 貝里斯）、72 個站點、303 場調查、606 blocks；年度為 2010、2015–2025（依 RLS 實際調查年份）。
- **排除**：2026 年 2 個站點年度（8 blocks、4 場調查），因為 NCEI 尚未發布 2026 年度最高 DHW；這不代表 2026 年沒有熱壓力。
- 查詢／抽取：`scripts/fetch-rls-calibration.mjs` 讀取 `src/data/simulationRlsData.js` 的 siteYears，下載 NCEI NetCDF，使用 `h5wasm` 讀取 `degree_heating_week`（scale factor 0.01），再聚合模型與 bootstrap。

### 模型與驗證

- **模型**：`log(站點年度平均) = 站點固定效應 + β × 年度最高 DHW`；三個結果分別為每 block 魚隻數、物種數、生物量。站點固定效應吸收每個站點的長期基準差異，β 只由同一站點不同年度之間的變化估計。
- **區間**：站點 cluster bootstrap（2,000 次、固定種子 `20261227`）的 percentile 95% CI；百分比由 `100 × (exp(β) − 1)` 換算。
- **驗證**：leave-one-site-out（留一站點）：用其餘站點估 β，預測被留出站點的年度偏差；與「只用該站點平均」的基準比較，計算 pooled 的 out-of-sample R²。這不是未來預測，也不是跨站點泛化到新區域的完整驗證。
- **時間配對限制**：年度最高 DHW 與 RLS 調查在同一日曆年，但可能發生在調查之前或之後。我們尚未做「調查前 12 個月最高 DHW」或滯後效應分析；這是探索性關聯，不是因果估計。

### 2026-12-27 結果（實際數字）

| 指標 | 每 +1°C-week 變化 | 95% CI | 站點內 R² | 留一站點 R² | 判讀 |
| --- | ---: | --- | ---: | ---: | --- |
| 魚隻數（尾／block） | −1.0% | −2.7% 至 +0.7% | 0.007 | −0.003 | CI 跨 0 |
| 物種數（種／block） | −0.3% | −0.7% 至 +0.2% | 0.008 | −0.006 | CI 跨 0 |
| 生物量（kg／block） | +0.8% | −1.8% 至 +3.1% | 0.003 | −0.011 | CI 跨 0 |

- **結果是否定的**：三個 pooled 結果的 95% CI 全部跨 0；pooled LOSO R² 全部 ≤ 0。也就是說，加入年度最高 DHW 之後，對被留出站點的年度偏差沒有比「站點平均」預測得更好。這不支持一個可用的壓力—反應模型。
- **不能說**：「DHW 升 1°C-week，魚隻數下降 1.0%」——點估計雖為 −1.0%，但 CI 是 −2.7% 至 +0.7%，與 0 相容；生物量的點估計甚至是 +0.8%，CI 更寬。不能用來做白化→魚類預測、門檻、配額或決策。
- **分區敏感度**：大堡礁與貝里斯分開估計時，所有分區 CI 仍全部跨 0；只有貝里斯魚隻數的 LOSO R² 為 +0.004（極小正值），其餘皆為負。不能挑選看起來有訊號的一區來宣稱成功。
- **可以說**：站點年度魚類指標的變異很大；年度最高 DHW 只解釋約 0.3–0.8% 的站點內變異；這是一個可重現的探索性檢定，提醒我們不要把「努力的魚類基線」與「熱壓力」硬說成已校準的預測關係。

### 為什麼可能是負面結果

- 年度最高 DHW 的時間可能早於或晚於 RLS 調查；魚類反應也可能有滯後、累積或閾值。
- 只納入一個年度熱壓力指標；沒有控制深度、棲地複雜度、珊瑚覆蓋、漁業、污染、酸化、疾病、颱風與調查季節。
- RLS 站點非隨機、每年努力量／站點不同；只有 26 個 5 km 格點承載 72 個站點，空間相關未被完整建模；站點 bootstrap 可能低估不確定性。
- RLS 的魚類計數在站點年度間本身變異很大；要偵測熱壓力訊號可能需要更長、更完整且時間對齊的序列。

### 下一步（不是繼續宣稱校準成功）

1. 把熱壓力改成 **調查前 12 個月最高 DHW／累積 HotSpot** 或分年滯後項，檢驗時間對齊。
2. 加入當地珊瑚覆蓋、水深、棲地、漁業壓力與保護區狀態等共變數；用站點隨機效應／時空模型處理重複與空間相關。
3. 以新年度、新站點做真正的 out-of-sample 驗證，並預先登記分析計畫；若 LOSO／外部 R² 仍不為正，就不應部署預測。
4. 目前 01–05 仍只是概念公式模型；06 的觀測快照與 07 的探索性校準都是獨立、可查閱的資料層，不會被別稱為「全知生態模擬」。

## 9. 限制與下一步

1. **解析度與代表性**：5 km 是一個像素的區域平均；凱恩斯外海與貝里斯堡礁兩個矩形框不是完整礁區，也不等於保護區邊界。
2. **時間缺口**：NOAA 時序在 84 日中有 5 日缺值；我們不補值。較長期的趨勢需要更完整時間序列與缺值處理策略。
3. **未加權平均**：目前是矩形內有效格點簡單平均，未依珊瑚礁分佈、水深或面積加權。
4. **沒有資料同化或壓力—反應校準**：目前是把 NOAA CRW、OBIS 與 RLS 三個來源**並列**；已做 RLS 的努力量校準（每 250 m² block），但沒有聯合模型、壓力—反應校準或因果分析；沒有接入當地水溫浮標、珊瑚調查、GBIF、漁業、污染與酸化資料。
5. **不應稱為「模擬真實一切」**：若要做到「區域生態預測」，需要定義問題與範圍、資料前處理與版本控制、壓力—反應模式校準、驗證與不確定性量化。本輪已配對同站點 RLS 與 NOAA CRW 年度最高 DHW 做探索性校準，但結果不支持預測；下一步應改進時間對齊、加入共變數與當地珊瑚調查／水溫浮標，並做外部驗證，再把「資料快照」、「假設情境」與「預測」明確分層。

> 本原型是一個透明度的開始：把資料來源、時間、空間範圍、缺值、聚合方式與不可回答的問題先說清楚，再由專家決定哪些推論可以更進一步。
