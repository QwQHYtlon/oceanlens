# 356 種生物資料、學名與科普文案校對紀錄（2026-12-27）

本次是 **AI 輔助的編輯級校對**：逐筆重讀 356 筆物種資料，將學名與分類、英文名、中文名、棲地、體型、食性、保育等級與科普文案交叉檢查，再修正可直接確認的錯誤。這不是具名海洋生物學家或台灣科普編輯簽署的正式審查；需要專家判斷的項目仍列在最後。

## 一、範圍與方法

- 資料：`src/data/speciesData.js`（221 筆）＋`src/data/speciesExtra.js`（135 筆），合計 356 筆；`src/data/speciesScientificNames.js` 的 349 個學名。
- **逐筆閱讀**：356 筆分成 5 份（72／72／72／72／68 筆）獨立審閱；每筆檢查 `name`、`englishName`、`description`、`detailedDescription`、`facts`、`size`、`depth`、`habitat`、`diet`、`conservation` 與學名是否互相吻合。
- **學名核對**：
  - GBIF Backbone：349/349 個原有學名查詢
  - WoRMS：342/349 有回傳、7 個空回覆以 GBIF／iNaturalist 交叉確認
  - iNaturalist：200 個 species-rank 分類群（中文俗名＋保育狀態）
  - Wikipedia taxobox：303 個學名對應頁面（IUCN 狀態），另以 Wikidata 338 個分類群的 P141 做交叉比對
- **文字檢查**：簡體字混入、重複字、數字／單位、體型與內文矛盾、棲地與分布大洋不一致、IUCN 狀態與內文「瀕危物種」用語不一致，以及過強的最高級宣稱。
- 只套用可定位、可核對的修正；來源互相衝突或無法確認的項目不硬改，留在原始報告的 `uncertain` 或下方「待專家確認」。

> 生成式／AI 與公開資料庫只能用來抓出可驗證的不一致，不能替代分類學者對 *taxon inquirendum*、同物異名與分布邊界的裁量。

## 二、數字摘要

| 項目 | 校對前 | 校對後 |
| --- | ---: | ---: |
| 物種紀錄 | 356 | **356** |
| 有學名 | 349 | **355** |
| 待考證學名 | 7 | **1**（`ice-algae`，見下） |
| species-rank 學名重複 | 2 組 | **0** |
| 3D 專屬模型（dedicated） | 150 | **149** |
| 3D 代表模型（representative） | 202 | **203** |
| 掃描標本（scan） | 4 | 4 |

- **共變更 124 筆紀錄**（含 2 筆改為新物種的重複紀錄），佔 356 筆的 34.8%。
- 欄位級變更：`detailedDescription` 63、`description` 28、`conservation` **50**、`habitat` 29、`facts[0–3]` 共 48、`size` 9、`diet` 9、`name` 10、`englishName` 3、`depth` 3、`category` 2、`image` 1。
- 五份逐筆審查共提出 **202 條**欄位建議，另有 taxonomy 報告 10 條；經去重、衝突裁決與人工覆核，套用其中 174 條（98 筆紀錄），其餘以學名裁決、重複紀錄處理或保留待確認。原始報告另含約 96 條 `uncertain` 備註，未自動套用。
- 簡體字／錯字掃描：校對後 `s2t` 檢查已無簡體字差異（排除臺灣慣用字形），`鯨鯨`、`虎鯨可以長達5公尺`、`正鰭`、`格陵蘭鯨` 等都已在檢查中擋下。

完整的 before/after 欄位內容見 [`docs/content-audit/changes.json`](content-audit/changes.json)；五位審閱者與 taxonomy 的原始 JSON（含每條證據 URL 與不確定項目）在 [`docs/content-audit/`](content-audit/)。

## 三、學名與重複紀錄

### 學名更新（13 個新增／更新、2 個重複移除）

新增／更新後的最終覆蓋為 **355／356**；唯一未填的是 `ice-algae`（冰藻是一種生態群集，包含多類微藻，不是單一分類群，未硬塞一個學名）。

| 紀錄 | 校對後學名 | 備註 |
| --- | --- | --- |
| `fireworks-jellyfish` | *Halitrephes maasi*（species） | 原缺；「煙火水母」的既定學名；文案也改為「反射潛航器燈光、不是自身發光」 |
| `sea-fan-coral` | Gorgoniidae（family） | 原缺；海扇珊瑚的科級分類 |
| `spotted-eel` | Muraenidae（family） | 原缺；Spotted eel 俗名跨多種海鱔，保守用工科級 |
| `indian-ocean-octopus` | Octopoda（order） | 原缺；泛稱使用目級 |
| `indian-ocean-tuna` | *Thunnus*（genus） | 原缺；泛稱使用鮪屬 |
| `indian-ocean-mollusk` | Mollusca（phylum） | 原缺；紀錄明確涵蓋貝類、章魚、烏賊 |
| `goatfish` | Mullidae（family） | 原 *Upeneichthys porosus*；WoRMS 認為是 *U. lineatus* 的同物異名，且本筆是泛稱，改用山羊魚科 |
| `jellyfish` | Medusozoa（subphylum） | 原 Scyphozoa 太窄；文案提到箱水母（Cubozoa）與燈塔水母（Hydrozoa） |
| `black-sea-bream` | *Acanthopagrus schlegelii*（species）＋英文名 Blackhead Seabream | 原 *Spondyliosoma cantharus* 是歐洲黑椎鯛，與黑鯛／黑格／蚵棚／磯釣的臺灣內容不符 |
| `yellow-croaker` | *Larimichthys crocea*（species） | 由屬級補到種；與大黃魚紀錄一致 |
| `giant-clam` | *Tridacna gigas*（species） | 原 Tridacninae 亞科；內容是巨硨磲蛤；同時依 2024 評估改為極危 |
| `blackcap-basslet` | *Gramma melacara*（species） | 由重複紀錄改寫，見下 |
| `north-pacific-right-whale` | *Eubalaena japonica*（species） | 由重複紀錄改寫，見下 |

### 兩組 species-rank 重複紀錄

校對前有兩組完全相同的 species-rank 學名，分占兩筆紀錄：

1. `royal-gamma`（皇家伽馬魚／Royal Gamma）與 `royal-gramma`（皇家絲鱸）都是 *Gramma loreto*。
   - 保留資料較完整的 `royal-gramma`；把拼錯的重複列改為 **`blackcap-basslet` 黑頂藍紋鱸（*Gramma melacara*）**，並把 ID 改為 `blackcap-basslet`。
   - 3D／AR 使用 `royal-gramma.glb`，標示為 **代表模型（Royal Gramma）**。
2. `arctic-right-whale`（北極露脊鯨）與 `bowhead-whale`（弓頭鯨）都是 *Balaena mysticetus*。
   - 保留 `bowhead-whale`；把重複列改為 **`north-pacific-right-whale` 北太平洋露脊鯨（*Eubalaena japonica*）**，並把 ID 改為 `north-pacific-right-whale`。
   - 3D／AR 使用 `bowhead-whale.glb`，標示為 **代表模型（Bowhead Whale）**；IUCN 狀態是瀕危（EN）。

**為什麼不是直接刪除？** 直接刪除會把目錄從 356 種改成 354 種，牽動 3D／AR／UI／文件與模型統計。把重複列改成兩個真實但原本漏列的西大西洋／北太平洋物種，可以同時修正重複與補足生物多樣性；原本的 356 筆與 150 個 GLB 都不變。代價是模型準確度統計由 **150 專屬／202 代表** 變為 **149／203**，已同步更新 `3D_MODEL_ACCURACY.md`、`tests/model-accuracy.test.js`、`e2e/app.spec.js` 與所有相關說明。

另外**未更動**的分類爭議：布氏鯨 *Balaenoptera brydei* 在 WoRMS 是 *taxon inquirendum*、GBIF 視為 *B. edeni brydei* 複合群，學界仍有不同處理，保留原名；小飛象章魚的 Grimpoteuthidae 在 WoRMS 是接受名、GBIF 標同物異名，採 WoRMS；Copepoda、Cirripedia 等目／綱階級差異屬權威資料庫分歧，未改。

## 四、科普事實與文案：重點修正

| 紀錄 | 原本 | 校對後 | 依據 |
| --- | --- | --- | --- |
| 座頭鯨 | 胸鰭「長達15公尺」 | **長達5公尺**（體長才 12–16m） | 多來源生物資料與 Wikipedia |
| 玳瑁海龜 | 「主要食珊瑚」 | **主要食海綿**；並把 IUCN 等級由瀕危改為**極危** | NOAA、IUCN |
| 藍斑章魚 | 「毒液是河豚毒素的1000倍強」 | **含河豚毒素，毒性約為氰化物的1000倍** | 毒素文獻；原句把比較對象寫錯 |
| 巨型管蟲 | 「可以活達250年」 | **生長迅速、壽命約數年至十餘年**；250 年是冷泉管蟲的數字 | 深海熱泉生態文獻 |
| 海象 | 獠牙「用於在冰上爬行和挖掘食物」 | 用於上冰、**維持冰洞**、防禦與爭奪地位；挖掘由吻部進行 | 動物學來源 |
| 海牛 | 「沒有真正的牙齒」 | **沒有門牙與犬齒，只有會替換的頰齒** | 海牛解剖資料 |
| 鸚鵡螺 | 「沒有眼睛」 | **有針孔眼，沒有晶狀體** | 頭足類資料 |
| 手槍蝦 | 「與清潔魚合作」 | **與蝦虎魚共生**；氣泡瞬間高溫接近太陽表面 | 蝦虎魚共生文獻 |
| 雀尾螳螂蝦 | 「力量相當於子彈」、「最好的視力」 | **出拳速度可達每秒23公尺**、視覺系統複雜；移除無根據的最高級 | 蝦蛄文獻 |
| 華麗墨魚 | 「唯一會行走的頭足類」 | **少數會行走的頭足類之一**（章魚也會） | 頭足類行為資料 |
| 鱗角腹足海螺 | 「唯一擁有鐵質外殼的動物」 | **外殼與足部鱗片含硫化鐵；目前已知唯一把鐵礦物用於身體構造的動物** | 深海熱泉生物研究 |
| 海馬 | 「唯一雄性懷孕的動物」；簡體 `育儿袋` | **由雄性懷孕、育兒，是動物界中少見的繁殖方式**；**育兒袋** | 海馬／海龍繁殖生物學；繁體校對 |
| 海綿 | 「最簡單的多細胞動物」 | **構造最簡單的多細胞動物之一** | 海綿分類與演化文獻 |
| 白鯨 | 「唯一可以轉動頭部的鯨魚」 | **頸椎未癒合，頭部可靈活轉動** | 白鯨解剖資料 |
| 煙火水母 | 「受刺激時會發出藍光／生物發光」 | **被潛航器燈光照射時反射彩色放射管；本身不會發光** | 深海 ROV 觀察與報導 |
| 海蕁麻 | 「可以致人死亡」 | **螫傷會引起劇痛，但罕見致命** | Smithsonian 等 |
| 水滴魚 | 「以浮游生物為食」 | **以小甲殼類、海螺等底棲小動物為食** | FishBase／深海魚資料 |
| 藍倒吊 | 草食性、以藻類為主食 | **雜食性，以浮游動物為主、偶爾吃藻類** | FishBase |
| 八帶蝶魚 | 最大 18cm、雜食性 | **最大 12cm、只吃珊瑚蟲（肉食性）** | FishBase |
| 藍環神仙魚 | 「小型神仙魚」10–15cm、熱帶太平洋 | **30–45cm 大型神仙魚**、印度-太平洋 | FishBase |
| 粉藍倒吊／黃尾藍雀鯛／霓虹蝦虎魚 | 分布大洋各寫錯 | 粉藍倒吊→**印度洋**；黃尾藍雀鯛、霓虹蝦虎魚→**西大西洋** | FishBase／IUCN |
| 鹿角、指、萵苣、海鞭珊瑚 | 印度-太平洋 | 這四個學名都是**西大西洋／加勒比海**種 | IUCN／GBIF／WoRMS |
| 紅珊瑚 | 太平洋、共生藻光合作用 | **地中海與東大西洋、濾食性**（無共生藻） | EOL／CITES 資料 |
| 日本語名／中文俗名 | 鮪魚（Bonito）、鰹魚（Wahoo）、鰕虎魚（Blenny） | **狐鰹**、**棘鰆**、**䲁魚**；另 龍魚→䲗魚、關刀魚→三間火箭、海鰻→海鱔 | FishBase／TaiCOL／FishDB |
| 鯨鯊 | `鯨鯨` | **鯨鯊** | 上下文 |
| 虎鯊 | `虎鯨可以長達5公尺` | **虎鯊** | 上下文與學名 |
| 格陵蘭鯊 | `格陵蘭鯨` | **格陵蘭鯊** | 上下文與學名 |
| 正鰹 | `正鰭` ×2 | **正鰹** | 上下文 |
| 大西洋鯖 | `大西洋馬鲛`（簡體字＋誤名） | **大西洋鯖**（*Scomber scombrus*） | FishBase／iNaturalist |
| 大黃魚／小黃魚 | `鳔` | **鰾** | 繁體校對 |

其他修正還包括：海膽、海參、貝類等食性與棲地、多筆體型上限（歐洲龍蝦、小藍企鵝、珊瑚石斑、藍斑條尾魟、鵝頸藤壺）、企鵝分布、北極燕鷗與海豹分布、大紅鸛棲地（淡水／潟湖濕地而非「熱帶海洋」）、巨型等足蟲（西大西洋而非全球深海）、海蛇（印度洋＋太平洋）、灰海豹與港海豹潛深、象牙鷗全球近危等。

## 五、保育標籤：50 個等級更新

以最新 IUCN 全球評估為優先，並用 iNaturalist、Wikipedia taxobox 與 Wikidata 交叉核對。由於 IUCN 2025／2026 年有多筆更新，本次特別依新評估修正；之後仍應再查最新版本。

- **改為極危（CR，7 筆）**：巨硨磲蛤（易危→極危）、歐洲鰻（瀕危→極危）、大黃魚（易危→極危）、北大西洋露脊鯨（瀕危→極危）、玳瑁海龜（瀕危→極危）、麋角珊瑚（瀕危→極危）、柱珊瑚（易危→極危）。
- **改為瀕危（EN，7 筆）**：姥鯊（易危→瀕危）、鱗角腹足海螺（資料不足→瀕危）、鬼蝠魟（易危→瀕危）、冠海豹（普遍→瀕危，2025 評估）、灰礁鯊（近危→瀕危）、皇帝企鵝（近危→瀕危，2026 評估）、尖吻鯖鯊（易危→瀕危）。
- **改為易危（VU，9 筆）**：長鬚鯨（瀕危→易危）、海狗（資料不足→易危）、塞鯨（瀕危→易危，2026-12 評估）、草海龍（瀕危→易危）、赤蠵龜（瀕危→易危）、海鬣蜥（瀕危→易危）、銀鯧（無危→易危）、夏威夷僧海豹（極危→易危，2024 評估）、萵苣珊瑚（無危→易危）。
- **改為近危（NT，6 筆）**：虎鯊（瀕危→近危）、環斑海豹（普遍→近危）、髯海豹（普遍→近危）、劍魚（易危→近危）、象牙鷗（易危→近危）、豎琴海豹（無危→近危，2025 評估）。
- **改為無危（LC，18 筆）**：大西洋黑鮪（瀕危→無危，2021 評估）、領航鯨（資料不足→無危）、白鯨、獨角鯨、弓頭鯨（易危→無危）、黃鰭金槍魚（易危→無危）、小黃魚（易危→無危）、歐洲龍蝦（易危→無危）、印度洋珊瑚（易危→無危）、葉海龍（易危→無危）、大菱鮃（易危→無危）、長鰭鮪（易危→無危）、擬態章魚（資料不足→無危）、綠海龜（瀕危→無危，2025 評估）、豆丁海馬（資料不足→無危）、大王酸漿魷（資料不足→無危）、氣泡珊瑚（易危→無危）、珊瑚石斑（易危→無危）。
- **改為資料不足（DD，3 筆）**：黑頂藍紋鱸（新紀錄，原重複列為普遍→資料不足）、龍膽石斑（易危→資料不足）、黑皮旗魚（易危→資料不足）。

### 沒有硬改的保育爭議

- 部分 **類群層級** 紀錄（屬、科、綱、目等）填的是單一保守或概括標籤，不能直接對應 IUCN species assessment：例如 `coral` 的「極度瀕危」、`albatross` 的「瀕危」、`penguin` 的「易危」、`turtle` 的「瀕危」、`seahorse` 的「易危」。這些已在 uncertain 記錄，但不應被讀成「整個類群被 IUCN 評為同一等級」；建議下一版加上等級範圍或明示群組層級。
- 來源衝突：布氏鯨（見上）；雪人蟹 Wikipedia 是 NE、原資料是 DD；吞噬鰻科層級 Wikipedia 是 LC 但 iNat 無狀態；巨烏賊 iNat 無狀態。未據單一來源硬改。
- IUCN 會更新：本輪以 2026-12-27 可查得的評估為準，之後需再次校對；請不要把靜態快照當永久等級。

## 六、仍需專家確認／下一輪建議

1. **`ice-algae` 沒有單一學名**：冰藻是海冰微藻群集，不屬單一 taxon。保留「資料待考證」；若要填，只能填集合群（例如 Bacillariophyta）並加說明，需海洋微生物分類學者確認。
2. **紅珊瑚模型與物種不一致**：`docs/3D_MODEL_ACCURACY.md` 記載 `red-coral` 掃描 GLB 是 *Pleurocorallium niveum*（夏威夷標本），而本輪把 `red-coral` 文字紀錄的學名保留為 *Corallium rubrum*（地中海物種），並修正其棲地為地中海與東大西洋。兩者需要二擇一：替換掃描模型，或把模型降為代表模型並改寫該筆紀錄；本輪未動模型。
3. **類群層級紀錄的保育標籤與學名**：`coral` 是 Anthozoa 綱、`jellyfish` 是 Medusozoa 亞門等，涵蓋多種不同保育狀態的物種；本輪只把明顯太窄或錯誤者改正。建議加一個「此等級為類群概述」的 UI 註記。
4. **仍需分類／事實專家複審的項目**：約 96 條 `uncertain` 備註在原始報告中，例如鬼蝠魟的鏡子測試與腦體比、箱水母是否「最毒」、巨型等足蟲可數年不進食、海獺毛皮密度、部分最高級宣稱與科／屬級分布。這些沒有足夠把握，未改寫。
5. **正式專家簽署**：本輪是 AI＋公開資料庫的編輯校對，不是海洋生物學家、分類學者或台灣科普編輯的具名審查。若要宣稱「專業審定」，仍需邀請相關領域專家複核並記錄審閱者與日期。

## 七、重現

```bash
npm run validate            # 資料欄位、分類、棲地大洋 tag、深度格式
npm test                    # 98 個 Node tests（含 3 個 content-quality 回歸）
npx playwright test         # 16 個 E2E（含真實資料情境；3D 圖鑑 accuracy 數字已同步）
```

- 本輪 change log：[`docs/content-audit/changes.json`](content-audit/changes.json)
- 原始審閱報告：[`copy-1.json`](content-audit/copy-1.json)、[`copy-2.json`](content-audit/copy-2.json)、[`copy-3.json`](content-audit/copy-3.json)、[`copy-4.json`](content-audit/copy-4.json)、[`copy-5.json`](content-audit/copy-5.json)、[`taxonomy.json`](content-audit/taxonomy.json)
- 回歸測試：[`tests/content-quality.test.js`](../tests/content-quality.test.js)
