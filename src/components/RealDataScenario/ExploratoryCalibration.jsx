import {
  AlertTriangle,
  Database,
  ExternalLink,
  Info,
  ShieldAlert,
  TrendingDown,
} from 'lucide-react';
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CALIBRATION_SNAPSHOT } from '../../data/simulationCalibrationData';
import './ExploratoryCalibration.css';

const REGION_SHORT = {
  'gbr-cairns': '大堡礁',
  'belize-barrier-reef': '貝里斯',
};
const COLORS = {
  'gbr-cairns': '#7be7e0',
  'belize-barrier-reef': '#efb087',
};

const signedPct = (value, digits = 1) => {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(digits)}%`;
};
const signed = (value, digits = 3) => {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(digits)}`;
};
const ratioLabel = (value) => `${Number(value.toFixed(2))}×`;
const compactList = (list) => list.join('、');

const CalibrationTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="calibration__tooltip">
      <strong>{point.site} · {point.year}</strong>
      <span>年度最高 DHW：{point.annualMaxDhw.toFixed(2)} °C-weeks</span>
      <span>相對站點平均：{signedPct(point.ratioPct)}</span>
      <span className="calibration__tooltip-muted">站點內 DHW 差：{signed(point.x, 1)}</span>
    </div>
  );
};

const ScatterPanel = ({ metricKey, result, points, title, unitNote }) => {
  const pooled = result.pooled;
  const gbr = points.filter((point) => point.region === 'gbr-cairns');
  const belize = points.filter((point) => point.region === 'belize-barrier-reef');
  const ariaLabel =
    `${title}的站點內散布圖：${pooled.nSiteYears} 個站點年度、${pooled.nSites} 個站點。` +
    `每增加 1 °C-week 年度最高 DHW，平均變化 ${signedPct(pooled.pctPerDhw)}，` +
    `95% CI ${signedPct(pooled.pctCiLow)} 至 ${signedPct(pooled.pctCiHigh)}；` +
    `站點內 R² ${pooled.withinR2.toFixed(3)}；留一站點 R² ${signed(pooled.losoR2)}。`;
  return (
    <figure className="calibration__chart-card" data-calibration-chart={metricKey}>
      <figcaption>
        <span className="calibration__chart-kicker">Within-site scatter</span>
        <strong>{title}</strong>
        <small>{unitNote}</small>
      </figcaption>
      <div className="calibration__chart" role="img" aria-label={ariaLabel}>
        <ResponsiveContainer width="100%" height={210}>
          <ScatterChart margin={{ top: 10, right: 10, left: -6, bottom: 2 }}>
            <CartesianGrid
              stroke="rgba(234, 247, 250, 0.075)"
              strokeDasharray="2 5"
            />
            <XAxis
              dataKey="x"
              type="number"
              domain={['auto', 'auto']}
              tickCount={5}
              tick={{ fontSize: 10, fill: '#83a5b3' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(234, 247, 250, 0.12)' }}
              tickFormatter={(value) => {
                const rounded = Math.round(Number(value));
                return rounded === 0 ? '0' : `${rounded > 0 ? '+' : '−'}${Math.abs(rounded)}`;
              }}
            />
            <YAxis
              dataKey="y"
              type="number"
              domain={[-3, 3]}
              ticks={[-2, -1, 0, 1, 2]}
              width={48}
              tick={{ fontSize: 10, fill: '#83a5b3' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(234, 247, 250, 0.12)' }}
              tickFormatter={(value) => ratioLabel(2 ** value)}
            />
            <ReferenceLine y={0} stroke="rgba(234, 247, 250, 0.3)" strokeDasharray="3 4" />
            <ReferenceLine x={0} stroke="rgba(234, 247, 250, 0.14)" strokeDasharray="3 4" />
            <Tooltip content={<CalibrationTooltip />} />
            <Scatter
              name="大堡礁"
              data={gbr}
              fill={COLORS['gbr-cairns']}
              fillOpacity={0.8}
              shape="circle"
              isAnimationActive={false}
            />
            <Scatter
              name="貝里斯堡礁"
              data={belize}
              fill={COLORS['belize-barrier-reef']}
              fillOpacity={0.8}
              shape="circle"
              isAnimationActive={false}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="calibration__chart-legend" aria-hidden="true">
        <span><i style={{ background: COLORS['gbr-cairns'] }} />大堡礁</span>
        <span><i style={{ background: COLORS['belize-barrier-reef'] }} />貝里斯堡礁</span>
      </div>
    </figure>
  );
};

const ExploratoryCalibration = () => {
  const snapshot = CALIBRATION_SNAPSHOT;
  const { model, counts, results, source } = snapshot;
  const resultRows = [
    { key: 'abundance', label: '魚隻數', unit: '尾／block' },
    { key: 'richness', label: '物種數', unit: '種／block' },
    { key: 'biomass', label: '生物量', unit: 'kg／block' },
  ];
  const metricSpecs = {
    abundance: {
      title: '魚隻數：站點內相對差異',
      unitNote: '縱軸：相對站點平均（倍數，log₂ 刻度）；每點 = 一個站點年度。',
    },
    richness: {
      title: '物種數：站點內相對差異',
      unitNote: '縱軸：相對站點平均（倍數，log₂ 刻度）；每點 = 一個站點年度。',
    },
    biomass: {
      title: '生物量：站點內相對差異',
      unitNote: '縱軸：相對站點平均（倍數，log₂ 刻度）；每點 = 一個站點年度。',
    },
  };

  // Convert raw site-years to within-site centered values for the scatter
  // panels. y is log2(ratio to the site mean), so 0 = site average.
  const bySite = new Map();
  for (const row of snapshot.rows) {
    if (!bySite.has(row.site)) {
      bySite.set(row.site, { n: 0, dhw: 0, logs: { logAbundance: 0, logRichness: 0, logBiomassKg: 0 } });
    }
    const site = bySite.get(row.site);
    site.n += 1;
    site.dhw += row.annualMaxDhw;
    site.logs.logAbundance += row.logAbundance;
    site.logs.logRichness += row.logRichness;
    site.logs.logBiomassKg += row.logBiomassKg;
  }
  for (const site of bySite.values()) {
    site.dhw /= site.n;
    site.logs.logAbundance /= site.n;
    site.logs.logRichness /= site.n;
    site.logs.logBiomassKg /= site.n;
  }
  const logKeyByMetric = {
    abundance: 'logAbundance',
    richness: 'logRichness',
    biomass: 'logBiomassKg',
  };
  const pointsByMetric = Object.fromEntries(
    resultRows.map(({ key }) => [
      key,
      snapshot.rows.map((row) => {
        const site = bySite.get(row.site);
        const y = (row[logKeyByMetric[key]] - site.logs[logKeyByMetric[key]]) / Math.LN2;
        return {
          region: row.region,
          site: row.site,
          year: row.year,
          x: Math.round((row.annualMaxDhw - site.dhw) * 100) / 100,
          y: Math.round(y * 1000) / 1000,
          ratioPct: (2 ** y - 1) * 100,
          annualMaxDhw: row.annualMaxDhw,
        };
      }),
    ]),
  );

  const allCisZero = resultRows.every(({ key }) => results[key].pooled.ciIncludesZero);
  const allLosoFail = resultRows.every(({ key }) => !results[key].pooled.losoImproves);

  return (
    <section
      className="simulation__charts-section calibration"
      aria-labelledby="calibration-title"
      data-calibration-section
    >
      <div className="simulation__charts-head">
        <div>
          <span className="simulation__panel-kicker">07 · Exploratory calibration &amp; validation</span>
          <h2 className="simulation__charts-title" id="calibration-title">
            探索性壓力—反應校準與驗證
          </h2>
          <p className="simulation__charts-copy">
            把 06 的 RLS 當地魚類基線與 NOAA CRW 年度最高 DHW 配對，檢驗能不能建立
            「熱壓力 → 魚類」的壓力—反應關係。<strong>結果是負面但重要的：關聯微弱且不穩定，尚不支持預測。</strong>
          </p>
        </div>
        <span className="simulation__charts-badge">
          {counts.gbrSiteYears + counts.belizeSiteYears} site-years · {snapshot.siteCount} sites · {snapshot.gridCellCount} 5-km cells
        </span>
      </div>

      <div className="calibration__verdict" data-calibration-verdict>
        <div className="calibration__verdict-icon" aria-hidden="true">
          <ShieldAlert size={22} />
        </div>
        <div>
          <span className="calibration__verdict-kicker">Verdict · 校準結果</span>
          <strong>不支持可用的預測校準</strong>
          <p>
            三個 pooled 結果的 95% CI 全部跨 0；留一站點驗證 R² 為{' '}
            {compactList(resultRows.map(({ key }) => signed(results[key].pooled.losoR2)))}，皆未優於
            「只用站點平均」的基準。因此<strong>不能說「DHW 升 1°C-week，魚隻數下降 X%」</strong>：
            例如魚隻數的點估計是 {signedPct(results.abundance.pooled.pctPerDhw)}／+1 DHW，但 95% CI 是{' '}
            {signedPct(results.abundance.pooled.pctCiLow)} 至 {signedPct(results.abundance.pooled.pctCiHigh)}，
            與 0 相容。
          </p>
        </div>
      </div>

      <div className="calibration__method">
        <Info size={15} aria-hidden="true" />
        <p>
          <strong>怎麼檢定：</strong>以 {counts.gbrSiteYears} 個大堡礁 ＋ {counts.belizeSiteYears} 個貝里斯
          站點年度（{snapshot.siteCount} 站點、{snapshot.gridCellCount} 個 5 km 格點）為單位；
          模型是 <code>log(站點年度平均) = 站點固定效應 + β × 年度最高 DHW</code>，
          三個結果分別為每 block 魚隻數、物種數、生物量。年度最高 DHW 是 RLS 調查同一日曆年、
          該站點 5 km 格點的最高每日 DHW。95% CI 用站點 cluster bootstrap（{model.bootstrapIterations.toLocaleString('en-US')} 次）；
          驗證用 leave-one-site-out（以其餘站點估斜率，預測被留出站點的年度偏差，與站點平均基準比較）。
        </p>
      </div>

      <div className="calibration__table-wrap">
        <table className="calibration__results" aria-label="探索性壓力—反應模型結果">
          <caption>
            年度最高 DHW 與 RLS 站點年度魚類指標的站點固定效應關聯；百分比由 log-linear β 換算為
            100 × (exp(β) − 1)。區間跨 0 代表與「無關聯」相容。
          </caption>
          <thead>
            <tr>
              <th scope="col">魚類指標</th>
              <th scope="col">每 +1°C-week 的變化</th>
              <th scope="col">95% CI</th>
              <th scope="col">站點內 R²</th>
              <th scope="col">留一站點 R²</th>
              <th scope="col">判讀</th>
            </tr>
          </thead>
          <tbody>
            {resultRows.map(({ key, label, unit }) => {
              const pooled = results[key].pooled;
              return (
                <tr key={key} data-calibration-result={key}>
                  <th scope="row">
                    {label}
                    <small>{unit}</small>
                  </th>
                  <td className="calibration__effect">{signedPct(pooled.pctPerDhw)}</td>
                  <td>{signedPct(pooled.pctCiLow)} 至 {signedPct(pooled.pctCiHigh)}</td>
                  <td>{pooled.withinR2.toFixed(3)}</td>
                  <td className={pooled.losoImproves ? '' : 'calibration__negative'}>
                    {signed(pooled.losoR2)}
                  </td>
                  <td>
                    <span className={`calibration__tag ${pooled.ciIncludesZero ? 'is-uncertain' : ''}`}>
                      {pooled.ciIncludesZero ? 'CI 跨 0' : 'CI 不含 0'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="calibration__charts" role="group" aria-label="站點內散布圖：三個魚類指標與年度最高 DHW">
        {resultRows.map(({ key }) => (
          <ScatterPanel
            key={key}
            metricKey={key}
            result={results[key]}
            points={pointsByMetric[key]}
            title={metricSpecs[key].title}
            unitNote={metricSpecs[key].unitNote}
          />
        ))}
      </div>
      <p className="calibration__chart-axis-note">
        橫軸：年度最高 DHW 減去該站點多年平均（°C-weeks，正值代表該年比這個站點平常更熱）；
        縱軸：該站點年度魚類指標相對其多年平均的倍數（log₂ 刻度，1× = 站點平均）。
        每個點是一個站點年度；顏色區分海域。散布圖僅供看分布，模型結果以表格及下方驗證為準。
      </p>

      <details className="calibration__region-details">
        <summary>查看分區敏感度（大堡礁／貝里斯分開估計）</summary>
        <div className="calibration__region-table-wrap">
          <table className="calibration__results" aria-label="分區敏感度結果">
            <thead>
              <tr>
                <th scope="col">魚類指標</th>
                <th scope="col">海域</th>
                <th scope="col">每 +1°C-week</th>
                <th scope="col">95% CI</th>
                <th scope="col">站點內 R²</th>
                <th scope="col">留一站點 R²</th>
              </tr>
            </thead>
            <tbody>
              {resultRows.map(({ key, label }) =>
                ['gbr-cairns', 'belize-barrier-reef'].map((regionId) => {
                  const region = results[key].byRegion[regionId];
                  return (
                    <tr key={`${key}-${regionId}`} data-calibration-region={`${key}-${regionId}`}>
                      <th scope="row">{label}</th>
                      <td>{REGION_SHORT[regionId]}</td>
                      <td>{signedPct(region.pctPerDhw)}</td>
                      <td>{signedPct(region.pctCiLow)} 至 {signedPct(region.pctCiHigh)}</td>
                      <td>{region.withinR2.toFixed(3)}</td>
                      <td>{signed(region.losoR2)}</td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
        <p className="calibration__region-note">
          分區後不確定性更大：所有分區 CI 也都跨 0。只有貝里斯魚隻數的留一站點 R² 為{' '}
          {signed(results.abundance.byRegion['belize-barrier-reef'].losoR2)}（極小正值），其餘皆為負；
          這不足以構成可用模型。分區估計僅供敏感度檢查，不應挑選「看起來有訊號」的一區來宣稱成功。
        </p>
      </details>

      <div className="calibration__reading">
        <h3>這個負面結果告訴我們什麼</h3>
        <div className="calibration__reading-grid">
          <div>
            <strong><TrendingDown size={14} aria-hidden="true" /> 可以說的</strong>
            <ul>
              <li>站點年度魚類指標的變異很大；年度最高 DHW 的站點內 R² 只有 {compactList(resultRows.map(({ key }) => results[key].pooled.withinR2.toFixed(3)))}（約 0.3–0.8%）。</li>
              <li>魚隻數與物種數的點估計方向偏負（每 +1 DHW：{signedPct(results.abundance.pooled.pctPerDhw)}／{signedPct(results.richness.pooled.pctPerDhw)}），但 CI 跨 0，不能排除無關聯。</li>
              <li>這是一份可重現的探索性分析：資料、程式、模型與驗證都公開，下一步可以改進設計再檢定。</li>
            </ul>
          </div>
          <div>
            <strong><AlertTriangle size={14} aria-hidden="true" /> 不能說的</strong>
            <ul>
              <li>不能說「DHW 升 1°C-week，魚隻數一定下降 {Math.abs(results.abundance.pooled.pctPerDhw).toFixed(1)}%」或給出白化→魚類預測。</li>
              <li>不能把相關當因果：年度最高 DHW 可能發生在調查之前或之後；深度、棲地、颱風、漁業與調查年份都可能同時影響魚類。</li>
              <li>不能用此模型做管理門檻、漁業配額、生態補償或任何環境決策。</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="calibration__caveat">
        <Info size={15} aria-hidden="true" />
        <div>
          <strong>限制與未完成</strong>
          <ul>
            <li>
              <strong>時間不對齊：</strong>年度最高 DHW 是同一日曆年的最高每日 DHW，可能早於或晚於 RLS 調查日；
              我們尚未做「調查前 12 個月最高 DHW」或滯後效應分析。
            </li>
            <li>
              <strong>觀測設計：</strong>RLS 站點非隨機；每年站點、深度、棲地與努力量不同；站點年度平均未依
              blocks 數加權。{snapshot.gridCellCount} 個 5 km 格點被 {snapshot.siteCount} 個站點共用，
              站點間有空間相關，site bootstrap 可能低估不確定性。
            </li>
            <li>
              <strong>只有一個年度熱壓力指標：</strong>模型未納入 BAA、HotSpot、前一年熱壓力、累積暴露或熱歷史；
              也未控制漁業、污染、酸化、疾病、颱風、珊瑚覆蓋或棲地複雜度。
            </li>
            <li>
              <strong>時間排除：</strong>2026 年 RLS 的 {snapshot.excludedYears[0]?.siteYears ?? 0} 個站點年度
              （{snapshot.excludedYears[0]?.blocks ?? 0} blocks）未納入校準，因 NCEI 尚未發布 2026 年度最高 DHW。
            </li>
            <li>
              <strong>不是預測模型：</strong>{model.validation} 是相對站點平均的內部檢定，不是跨站點或未來年度的預測；
              {allCisZero && allLosoFail ? '目前所有 pooled CI 跨 0、LOSO R² 不為正，' : ''}結果不支持可用校準。
            </li>
          </ul>
        </div>
      </div>

      <div className="realdata__provenance calibration__provenance">
        <div className="realdata__provenance-head">
          <span>
            <Database size={15} aria-hidden="true" /> 資料來源與可重現性
          </span>
          <span className="realdata__coverage">
            NCEI annual / year-end YTD DHW · {snapshot.years.length} 個年度 · {snapshot.siteCount} 個 RLS 站點
          </span>
        </div>
        <p>
          {source.name}。{source.methodNote} 擷取日期 {source.accessDate}。
          熱壓力來源：<a href={source.productUrl} target="_blank" rel="noreferrer">NOAA CRW Thermal History 產品說明<ExternalLink size={11} aria-hidden="true" /></a>；
          年度檔與 YTD 檔分別來自 NCEI annual／year-to-date 目錄。RLS 魚類指標來自 {source.rlsSource}。
        </p>
        <p>
          站點匹配：每個 RLS 站點的經緯度取最近的 0.05° CRW 格點（{snapshot.siteCount} 站點 →{' '}
          {snapshot.gridCellCount} 個格點）；同一日曆年取該格點年度最高 DHW。校準資料：
          {snapshot.rows.length} 列站點年度（{counts.gbrSiteYears}／{counts.belizeSiteYears}），
          共 {counts.surveys} 場調查、{counts.blocks} blocks。重跑 <code>scripts/fetch-rls-calibration.mjs</code>{' '}
          可重建；模型、bootstrap 種子與完整結果在 <code>src/data/simulationCalibrationData.js</code>。
        </p>
        <div className="realdata__links">
          <a href={source.productUrl} target="_blank" rel="noreferrer">
            CRW Annual Maximum DHW 說明
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <a href={source.annualUrl} target="_blank" rel="noreferrer">
            NCEI annual 檔案目錄
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <a href={source.ytdUrl} target="_blank" rel="noreferrer">
            NCEI year-to-date 檔案目錄
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default ExploratoryCalibration;
