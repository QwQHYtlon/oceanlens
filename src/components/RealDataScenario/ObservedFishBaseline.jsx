import { Database, ExternalLink, Info } from 'lucide-react';
import { CRW_BAA_LEVELS } from '../../data/simulationRealData';
import { RLS_SNAPSHOT, getRlsRegion } from '../../data/simulationRlsData';
import './ObservedFishBaseline.css';

const formatNumber = (value, maximumFractionDigits = 1) =>
  Number(value).toLocaleString('en-US', { maximumFractionDigits });

const formatInt = (value) => Number(value).toLocaleString('en-US');

const getCurrentBaaLevel = (region) =>
  CRW_BAA_LEVELS.find((level) => level.code === region.latest.baaMax) ?? CRW_BAA_LEVELS[0];

const ObservedFishBaseline = ({ region }) => {
  const data = getRlsRegion(region.id);
  const source = RLS_SNAPSHOT.source;
  if (!data) return null;

  const { effort, perBlock, topSpecies, topFamilies, yearly, totalAbundance, totalBiomassG, inputRows } =
    data;
  const currentLevel = getCurrentBaaLevel(region);
  const nextLevel = CRW_BAA_LEVELS.find((level) => level.code === currentLevel.code + 1) ?? null;
  const latestSurveyLabel = effort.lastSurvey ?? '—';
  const dateRange = `${effort.firstSurvey ?? '—'} – ${latestSurveyLabel}`;

  return (
    <div
      className="realdata__panel rls"
      role="region"
      data-rls-section
      data-rls-region={region.id}
      aria-label={`${region.name} 的 Reef Life Survey 魚類基線`}
    >
      <div className="realdata__panel-head">
        <div>
          <span className="realdata__eyebrow">Local fish baseline · Reef Life Survey</span>
          <h3>當地魚類基線：RLS 樣帶調查</h3>
          <p>
            同一個海域框的標準化魚類樣帶：每場調查 2 條 50 m × 5 m block（250 m²），
            以<strong>每 block 個體數、物種數與生物量</strong>呈現當地魚類基線。
          </p>
        </div>
        <div className="realdata__snapshot-date">
          <span>最新調查</span>
          <time dateTime={latestSurveyLabel}>{latestSurveyLabel}</time>
          <small>調查 {dateRange} · AODN 擷取 {source.accessDate}</small>
        </div>
      </div>

      <div className="realdata__metrics rls__metrics" aria-label={`${region.name} RLS 魚類基線摘要`}>
        <div className="realdata__metric" data-rls-metric="effort">
          <span className="realdata__metric-label">調查努力量</span>
          <strong className="rls__effort-value">
            {formatInt(effort.surveys)} 場<small>{formatInt(effort.blocks)} blocks</small>
          </strong>
          <span className="realdata__metric-note">
            {formatInt(effort.areaM2)} m² 樣帶 · {formatInt(effort.sites)} 站點 · {formatInt(effort.species)} 種
          </span>
        </div>
        <div className="realdata__metric" data-rls-metric="abundance">
          <span className="realdata__metric-label">每 block 魚隻數</span>
          <strong>
            {formatNumber(perBlock.abundance.median)}<small>尾 / block</small>
          </strong>
          <span className="realdata__metric-note">
            中位數 · IQR {formatNumber(perBlock.abundance.q1)}–{formatNumber(perBlock.abundance.q3)} · 平均{' '}
            {formatNumber(perBlock.abundance.mean)}
          </span>
        </div>
        <div className="realdata__metric" data-rls-metric="richness">
          <span className="realdata__metric-label">每 block 物種數</span>
          <strong>
            {formatNumber(perBlock.speciesRichness.median)}<small>種 / block</small>
          </strong>
          <span className="realdata__metric-note">
            中位數 · IQR {formatNumber(perBlock.speciesRichness.q1)}–{formatNumber(perBlock.speciesRichness.q3)}
          </span>
        </div>
        <div className="realdata__metric" data-rls-metric="biomass">
          <span className="realdata__metric-label">每 block 魚類生物量</span>
          <strong>
            {formatNumber(perBlock.biomassKg.median)}<small>kg / block</small>
          </strong>
          <span className="realdata__metric-note">
            中位數 · IQR {formatNumber(perBlock.biomassKg.q1)}–{formatNumber(perBlock.biomassKg.q3)} · 體長推估
          </span>
        </div>
      </div>

      <div className="rls__method">
        <Info size={14} aria-hidden="true" />
        <span>
          努力量校準：每 block = 50 m × 5 m = 250 m²；每場 2 blocks（約 500 m²）。此處使用
          <strong> method 1 魚類樣帶</strong>、program RLS、海域框內的調查；{formatInt(effort.surveys)} 場調查全部各有
          2 blocks，合計 {formatInt(effort.areaM2)} m²。所有「每 block」數字皆以 250 m² 為共同基準。
        </span>
      </div>

      <div className="rls__grid">
        <section className="rls__card" aria-labelledby="rls-species-title">
          <h4 id="rls-species-title">個體數最多的物種（前 5）</h4>
          <ol className="rls__species-list">
            {topSpecies.slice(0, 5).map((row, index) => (
              <li key={row.name}>
                <span className="rls__rank" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="rls__name">
                  <em lang="la">{row.name}</em>
                  <small>{row.blocks}／{effort.blocks} blocks 出現</small>
                </span>
                <span className="rls__value">
                  {formatInt(row.abundance)} 尾<small>{formatNumber(row.sharePct)}%</small>
                </span>
              </li>
            ))}
          </ol>
          <p className="rls__card-note">
            數量受群游性小型魚（例如雀鯛）影響；「數量多」與「生物量高／物種多」是不同觀點。
          </p>
        </section>

        <section className="rls__card" aria-labelledby="rls-families-title">
          <h4 id="rls-families-title">主要科別（依個體數）</h4>
          <ul className="rls__family-list">
            {topFamilies.slice(0, 4).map((row) => (
              <li key={row.name}>
                <span className="rls__name">
                  <em lang="la">{row.name}</em>
                  <small>{row.blocks}／{effort.blocks} blocks 出現</small>
                </span>
                <span className="rls__value">
                  {formatInt(row.abundance)} 尾<small>{formatNumber(row.sharePct)}%</small>
                </span>
              </li>
            ))}
          </ul>
          <p className="rls__card-note">
            {topFamilies[0].name} 佔全部個體數的 {formatNumber(topFamilies[0].sharePct)}%；
            百分比為科別個體數 ÷ 區域樣帶總個體數。
          </p>
        </section>
      </div>

      <div className="rls__scenario" data-rls-scenario>
        <div className="rls__scenario-head">
          <span className="realdata__eyebrow">Interpretable scenario · 不是預測</span>
          <h4>壓力情境對照：熱壓力 × 當地魚類基線</h4>
          <p>
            把已觀測的 NOAA 熱壓力與 RLS 當地魚類基線放在一起看。這是<strong>可解釋的情境對照</strong>；
            不是把 BAA 乘以魚類數字，也不是魚類族群預測。
          </p>
        </div>

        <div className="rls__scenario-grid">
          <div className="rls__scenario-card">
            <span>目前熱壓力（NOAA CRW · 2026-12-25）</span>
            <strong>{currentLevel.labelZh}</strong>
            <small>
              {currentLevel.labelEn} · BAA {currentLevel.code}；區域平均 DHW{' '}
              {region.latest.meanDhw.toFixed(2)} °C-weeks
            </small>
          </div>
          <div className="rls__scenario-card">
            <span>當地魚類基線（RLS · 調查至 {latestSurveyLabel}）</span>
            <strong>
              {formatNumber(perBlock.abundance.median)} 尾／{formatNumber(perBlock.speciesRichness.median)} 種
            </strong>
            <small>
              每 250 m² block 中位數；{formatInt(effort.surveys)} 場 / {formatInt(effort.blocks)} blocks，
              生物量中位數 {formatNumber(perBlock.biomassKg.median)} kg
            </small>
          </div>
          <div className="rls__scenario-card">
            <span>下一個熱壓力級別</span>
            <strong>{nextLevel ? nextLevel.labelZh : '已達最高 BAA 級別'}</strong>
            <small>
              {nextLevel ? `${nextLevel.labelEn}（BAA ${nextLevel.code}）` : 'No higher BAA level'}；
              魚類反應：<strong>未校準，不提供預測</strong>
            </small>
          </div>
        </div>

        <ol className="rls__ladder" aria-label="NOAA BAA 熱壓力級別與目前位置">
          {CRW_BAA_LEVELS.map((level) => (
            <li
              key={level.code}
              className={level.code === currentLevel.code ? 'rls__ladder-step is-current' : 'rls__ladder-step'}
              aria-current={level.code === currentLevel.code ? 'true' : undefined}
            >
              <span>{level.code}</span>
              {level.labelZh}
            </li>
          ))}
        </ol>

        <div className="rls__scenario-note">
          <Info size={15} aria-hidden="true" />
          <p>
            <strong>可以說什麼：</strong>這個海域目前位於哪個 NOAA 熱壓力級別，以及 RLS 在
            {dateRange} 的取樣站點看到什麼樣的魚類基線。
            <strong>不能說什麼：</strong>「BAA 升一級，魚類會少多少」——RLS 是多年、不同站點的累積調查，
            NOAA 是 2026-12-25 的單日快照，兩者沒有同期同站配對，也還沒有壓力—反應校準。
            因此本頁只提供<strong>熱壓力暴露 + 當地魚類基線</strong>，不做相乘、預測或因果宣稱。
          </p>
        </div>
      </div>

      <details className="realdata__table rls__table">
        <summary>查看每年調查 effort 與每 block 中位數</summary>
        <div className="realdata__table-scroll">
          <table>
            <caption>
              {region.name} · RLS 各年魚類樣帶 effort 與每 250 m² block 中位數；年份與站點並不一致，不能視為趨勢。
            </caption>
            <thead>
              <tr>
                <th scope="col">年份</th>
                <th scope="col">場次</th>
                <th scope="col">blocks</th>
                <th scope="col">魚隻數中位數</th>
                <th scope="col">物種數中位數</th>
              </tr>
            </thead>
            <tbody>
              {yearly.map((row) => (
                <tr key={row.year}>
                  <th scope="row">{row.year}</th>
                  <td>{formatInt(row.surveys)}</td>
                  <td>{formatInt(row.blocks)}</td>
                  <td>{formatNumber(row.medianAbundance)}</td>
                  <td>{formatNumber(row.medianRichness)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <div className="rls__caveat">
        <Info size={15} aria-hidden="true" />
        <div>
          <strong>怎麼讀這份 RLS 魚類基線</strong>
          <p>
            RLS 是標準化樣帶調查（method 1；每場 2 blocks；每 block 250 m²），比單純的 OBIS 出現紀錄更能控制努力量；
            但站點是志願潛水員／合作計畫所選，<strong>不是全礁區的隨機樣本</strong>，也不包含隱蔽魚種。
            每 block 的生物量由體長分類推估（g → kg），不是直接秤重；物種數只是每 block 的觀察數，不是完整多樣性指數。
          </p>
          <p>
            調查年份與努力量不均：{region.shortName} 有 {effort.years.length} 個調查年（{dateRange}），
            例如 2022 年僅 {yearly.find((row) => row.year === 2022)?.surveys ?? 0} 場 /
            {yearly.find((row) => row.year === 2022)?.blocks ?? 0} blocks。各年站點、深度與棲地不同，
            <strong>不能把每年中位數直接當作時間趨勢</strong>；也不能把大堡礁與貝里斯堡礁的差異直接歸因於熱壓力。
          </p>
          <p>
            本頁顯示的是「有取樣的站點」的每 block 基線，不是區域魚類族群估計、漁業資源量或生態健康分數。
            與 NOAA CRW 的配對只到海域框層級，<strong>尚未進行壓力—反應校準</strong>。
          </p>
        </div>
      </div>

      <div className="realdata__provenance rls__provenance">
        <div className="realdata__provenance-head">
          <span>
            <Database size={15} aria-hidden="true" /> 資料來源與可重現性
          </span>
          <span className="realdata__coverage">
            {formatInt(effort.blocks)} blocks · {formatInt(effort.areaM2)} m² · {formatInt(effort.surveys)} 場
          </span>
        </div>
        <p>
          {source.name}。{source.provider}；AODN cloud-optimised dataset{' '}
          <code>{source.datasetName}</code>，擷取 {source.accessDate}。以 RLS method 1（魚類樣帶）、
          program RLS 及相同海域框篩選；海域框內保留 {formatInt(inputRows)} 列魚類紀錄
          （species × size class × block），聚合為 {formatInt(effort.surveys)} 場 / {formatInt(effort.blocks)} blocks。
        </p>
        <p>
          聚合方式：每 block 個體數 = 各物種與體長級別 <code>total</code> 加總；物種數 = 不重複 species 數；
          生物量 = 各列 <code>biomass</code>（g）加總 ÷ 1000；全部以 block 為單位取中位數、IQR、平均與範圍。
          總個體數 {formatInt(totalAbundance)}、總生物量約 {formatNumber(totalBiomassG / 1_000_000)} 噸
          （僅供核對，不用於跨區比較）。重跑 <code>scripts/fetch-rls-snapshot.mjs</code> 可重建。
        </p>
        <div className="realdata__links">
          <a href={source.portalUrl} target="_blank" rel="noreferrer">
            AODN 魚類資料集
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <a href={source.methodsUrl} target="_blank" rel="noreferrer">
            RLS 調查方法手冊
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <a href={source.notebookUrl} target="_blank" rel="noreferrer">
            AODN cloud-optimised 存取範例
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        已顯示 {region.name} 的 RLS 魚類基線：{formatInt(effort.surveys)} 場調查、{formatInt(effort.blocks)} blocks；
        每 block 魚隻數中位數 {formatNumber(perBlock.abundance.median)} 尾，物種數中位數{' '}
        {formatNumber(perBlock.speciesRichness.median)} 種。
      </p>
    </div>
  );
};

export default ObservedFishBaseline;
