import {
  Database,
  ExternalLink,
  Info,
} from 'lucide-react';
import { OBIS_SNAPSHOT, getObisRegion } from '../../data/simulationObisData';
import './ObservedBiodiversity.css';

const formatCoords = (region) => {
  const { north, south, west, east } = region.bounds;
  const lat = `${Math.abs(south).toFixed(1)}°${south < 0 ? 'S' : 'N'}–${Math.abs(north).toFixed(1)}°${north < 0 ? 'S' : 'N'}`;
  const lon = `${Math.abs(west).toFixed(1)}°${west < 0 ? 'W' : 'E'}–${Math.abs(east).toFixed(1)}°${east < 0 ? 'W' : 'E'}`;
  return `${lat}，${lon}`;
};

const formatPercent = (value) => `${Number(value).toFixed(1)}%`;

const ObservedBiodiversity = ({ region }) => {
  const data = getObisRegion(region.id);
  const source = OBIS_SNAPSHOT.source;
  if (!data) return null;

  const { stats, topSpecies, topDatasets, phyla, basisOfRecord } = data;

  return (
    <div
      className="realdata__panel obis"
      role="region"
      data-obis-section
      data-obis-region={region.id}
      aria-label={`${region.name} 的 OBIS 物種出現紀錄`}
    >
      <div className="realdata__panel-head">
        <div>
          <span className="realdata__eyebrow">Species occurrence snapshot · OBIS</span>
          <h3>物種出現紀錄：OBIS</h3>
          <p>
            同一個海域框的<strong>長期累積</strong>物種出現紀錄；它不是 2026-12-25 單日資料，
            與上方 NOAA CRW 的熱壓力快照是兩種不同來源、不同時間尺度。
          </p>
        </div>
        <div className="realdata__snapshot-date">
          <span>OBIS 資料庫快照</span>
          <time dateTime={source.accessDate}>{source.accessDate}</time>
          <small>累積紀錄 · 非單日</small>
        </div>
      </div>

      <div className="realdata__metrics obis__metrics" aria-label={`${region.name} OBIS 紀錄摘要`}>
        <div className="realdata__metric" data-obis-metric="records">
          <span className="realdata__metric-label">出現紀錄</span>
          <strong>{stats.records.toLocaleString('en-US')}<small>筆</small></strong>
          <span className="realdata__metric-note">presence-only；非族群量、非生物量</span>
        </div>
        <div className="realdata__metric" data-obis-metric="species">
          <span className="realdata__metric-label">有紀錄物種</span>
          <strong>{stats.species.toLocaleString('en-US')}<small>種</small></strong>
          <span className="realdata__metric-note">種級名稱；受調查努力量影響</span>
        </div>
        <div className="realdata__metric" data-obis-metric="datasets">
          <span className="realdata__metric-label">資料集</span>
          <strong>{stats.datasets.toLocaleString('en-US')}<small>個</small></strong>
          <span className="realdata__metric-note">{stats.taxa.toLocaleString('en-US')} 個分類群</span>
        </div>
        <div className="realdata__metric" data-obis-metric="years">
          <span className="realdata__metric-label">年份範圍</span>
          <strong>{stats.yearRange[0]}–{stats.yearRange[1]}</strong>
          <span className="realdata__metric-note">歷史累積，非標準化調查</span>
        </div>
      </div>

      <p className="obis__note">
        <Info size={14} aria-hidden="true" />
        其中 {stats.speciesLevel.toLocaleString('en-US')} 筆（{formatPercent(stats.speciesLevelSharePct)}）鑑定到種；
        OBIS 彙整全球海洋生物出現紀錄，包含微生物、eDNA、鳥類、魚類與珊瑚等，並不限於珊瑚礁魚類。
      </p>

      <div className="obis__grid">
        <section className="obis__card" aria-labelledby="obis-phyla-title">
          <h4 id="obis-phyla-title">主要類群（依紀錄數）</h4>
          <ul className="obis__bars">
            {phyla.map((row) => (
              <li key={row.name}>
                <span className="obis__bar-label">
                  <em lang="la">{row.name}</em>
                </span>
                <span className="obis__bar-track" aria-hidden="true">
                  <i style={{ width: `${Math.max(row.sharePct, 1)}%` }} />
                </span>
                <span className="obis__bar-value">
                  {formatPercent(row.sharePct)}
                </span>
              </li>
            ))}
          </ul>
          <p className="obis__card-note">百分比為該類群紀錄數 ÷ 區域總紀錄數。</p>
        </section>

        <section className="obis__card" aria-labelledby="obis-basis-title">
          <h4 id="obis-basis-title">主要紀錄方式</h4>
          <ul className="obis__bars obis__bars--basis">
            {basisOfRecord.map((row) => (
              <li key={row.key}>
                <span className="obis__bar-label">{row.label}</span>
                <span className="obis__bar-track" aria-hidden="true">
                  <i style={{ width: `${Math.max(row.sharePct, 1)}%` }} />
                </span>
                <span className="obis__bar-value">
                  {formatPercent(row.sharePct)}
                </span>
              </li>
            ))}
          </ul>
          <p className="obis__card-note">
            材料樣本多來自 eDNA／微生物採樣；人類與機器觀察來自調查、公民科學與相機。
          </p>
        </section>

        <section className="obis__card" aria-labelledby="obis-species-title">
          <h4 id="obis-species-title">出現紀錄最多的物種（前 5）</h4>
          <ol className="obis__species">
            {topSpecies.slice(0, 5).map((row) => (
              <li key={row.name}>
                <em lang="la">{row.name}</em>
                <span>{row.records.toLocaleString('en-US')} 筆</span>
              </li>
            ))}
          </ol>
          <p className="obis__card-note">只是被記錄最多的名稱，不代表牠們在生態系中最多或最重要。</p>
        </section>

        <section className="obis__card" aria-labelledby="obis-datasets-title">
          <h4 id="obis-datasets-title">主要資料集（前 3）</h4>
          <ol className="obis__datasets">
            {topDatasets.slice(0, 3).map((row) => (
              <li key={row.id}>
                <a href={row.url} target="_blank" rel="noreferrer">
                  {row.title || '未命名資料集'}
                  <ExternalLink size={11} aria-hidden="true" />
                </a>
                <span>
                  {row.records.toLocaleString('en-US')} 筆 · {formatPercent(row.sharePct)}
                </span>
              </li>
            ))}
          </ol>
          <p className="obis__card-note">紀錄數受資料集規模與取樣方法影響極大，請先看資料來源再解讀。</p>
        </section>
      </div>

      <div className="obis__caveat">
        <Info size={15} aria-hidden="true" />
        <div>
          <strong>怎麼讀這份 OBIS 快照</strong>
          <p>
            OBIS 是 <strong>presence-only（只記錄出現）</strong> 的累積資料庫：沒有「未發現」、沒有標準化取樣努力量、
            可能包含重複紀錄，也不能當成豐度或生物量。{region.shortName} 的紀錄總數由少數大型資料集主導
            （見上方「主要資料集」）；不同海域的紀錄數不能直接當成生物多樣性高低。
          </p>
          <p>
            這份 OBIS 快照與上方 NOAA CRW 的 2026-12-25 熱壓力快照<strong>時間尺度不同</strong>：
            兩者並排是為了提供海洋背景，不是把「今日 DHW」與「歷史物種紀錄數」配對成因果。
            若要談族群變化，需要標準化監測、努力量校正與長期時間序列。
          </p>
        </div>
      </div>

      <div className="realdata__provenance obis__provenance">
        <div className="realdata__provenance-head">
          <span>
            <Database size={15} aria-hidden="true" /> 資料來源與可重現性
          </span>
          <span className="realdata__coverage">
            {stats.records.toLocaleString('en-US')} 筆紀錄 · {stats.datasets} 個資料集
          </span>
        </div>
        <p>
          {source.name}（{source.provider}，{source.version}）；透過 OBIS API v3 取得
          <code> /statistics</code>、<code>/facet</code> 與 <code>/dataset</code>，擷取日期 {source.accessDate}。
        </p>
        <p>
          區域：{formatCoords(region)}（與 NOAA CRW 相同的矩形海域）。聚合方式：直接採用 OBIS 回傳的
          區域紀錄數、種數、分類群數、資料集數、年份範圍、主要類群／紀錄方式與物種／資料集排序。
          重跑 <code>scripts/fetch-obis-snapshot.mjs</code> 可更新；OBIS 為持續更新資料庫，之後數字可能改變。
        </p>
        <div className="realdata__links">
          <a href={source.portalUrl} target="_blank" rel="noreferrer">
            OBIS 入口網站
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <a href={source.apiDocsUrl} target="_blank" rel="noreferrer">
            OBIS API v3 文件
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        已顯示 {region.name} 的 OBIS 物種出現紀錄：{stats.records.toLocaleString('en-US')} 筆紀錄、
        {stats.species.toLocaleString('en-US')} 種、{stats.datasets} 個資料集。
      </p>
    </div>
  );
};

export default ObservedBiodiversity;
