# 真實資料情境原型：NOAA CRW 熱壓力 + OBIS 物種出現紀錄

> 這是 `/simulation` 的「第一級資料驅動情境」：使用**兩個公開、可重現的區域資料來源**——NOAA Coral Reef Watch 5 km 熱壓力快照，以及 OBIS 物種出現紀錄——把來源、時間、空間範圍、覆蓋率與限制攤開來。它不是完整生態模擬，也不是預報，更沒有接入「一切真實資料」；兩個來源只是並列呈現，沒有被合併成單一模型。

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

本原型只把**聚合統計**嵌入前端（`src/data/simulationRealData.js`、`src/data/simulationObisData.js`），不重散佈原始網格或逐筆紀錄。資料引用、使用條款與更新方式請依 NOAA CRW／PacIOOS 與 OBIS 原始公告；本文件不是法律意見。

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

## 7. 限制與下一步

1. **解析度與代表性**：5 km 是一個像素的區域平均；凱恩斯外海與貝里斯堡礁兩個矩形框不是完整礁區，也不等於保護區邊界。
2. **時間缺口**：NOAA 時序在 84 日中有 5 日缺值；我們不補值。較長期的趨勢需要更完整時間序列與缺值處理策略。
3. **未加權平均**：目前是矩形內有效格點簡單平均，未依珊瑚礁分佈、水深或面積加權。
4. **沒有資料同化或校準**：目前只是把 NOAA CRW 與 OBIS 兩個來源**並列**，沒有聯合模型、校準或因果分析；沒有接入當地水溫浮標、珊瑚調查、GBIF、漁業、污染與酸化資料。
5. **不應稱為「模擬真實一切」**：若要做到「區域生態預測」，需要定義問題與範圍、資料前處理與版本控制、模式校準、驗證與不確定性量化。下一階段可先加入**當地珊瑚調查／水溫浮標**與可解釋的壓力情境，再把「資料快照」、「假設情境」與「預測」明確分層。

> 本原型是一個透明度的開始：把資料來源、時間、空間範圍、缺值、聚合方式與不可回答的問題先說清楚，再由專家決定哪些推論可以更進一步。
