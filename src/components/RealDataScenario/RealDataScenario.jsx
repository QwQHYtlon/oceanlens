import { useId, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Database,
  ExternalLink,
  Info,
  ShieldAlert,
  Thermometer,
  Waves,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CRW_BAA_LEVELS,
  CRW_REGIONS,
  CRW_SNAPSHOT,
  getCrwRegion,
} from '../../data/simulationRealData';
import ObservedBiodiversity from './ObservedBiodiversity';
import ObservedFishBaseline from './ObservedFishBaseline';
import './RealDataScenario.css';

const BAA_BY_CODE = Object.fromEntries(CRW_BAA_LEVELS.map((level) => [level.code, level]));

const TOOLTIP_STYLE = {
  backgroundColor: 'rgba(6, 24, 39, 0.97)',
  border: '1px solid rgba(234, 247, 250, 0.14)',
  borderRadius: '12px',
  color: '#eaf7fa',
  boxShadow: '0 18px 40px rgba(0, 7, 14, 0.38)',
  fontSize: '12px',
};

const shortDate = (isoDate) => isoDate.slice(5).replace('-', '/');
const round1 = (value) => Math.round(value * 10) / 10;
const signed = (value, digits = 2) => {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(digits)}`;
};
const formatCoords = (region) => {
  const { north, south, west, east } = region.bounds;
  const lat = `${Math.abs(south).toFixed(1)}°${south < 0 ? 'S' : 'N'}–${Math.abs(north).toFixed(1)}°${north < 0 ? 'S' : 'N'}`;
  const lon = `${Math.abs(west).toFixed(1)}°${west < 0 ? 'W' : 'E'}–${Math.abs(east).toFixed(1)}°${east < 0 ? 'W' : 'E'}`;
  return `${lat}，${lon}`;
};

const TrendChart = ({ title, caption, data, dataKey, maxKey, color, unit, gradientId }) => {
  const accessibleSummary = data.length
    ? `${title}。${shortDate(data[0].date)} 至 ${shortDate(data[data.length - 1].date)}；` +
      `區域平均由 ${data[0][dataKey].toFixed(2)} 到 ${data[data.length - 1][dataKey].toFixed(2)} ${unit}，` +
      `最高格點最新為 ${data[data.length - 1][maxKey].toFixed(2)} ${unit}。`
    : `${title}。目前沒有資料。`;

  return (
    <figure className="realdata__chart-card">
      <figcaption>
        <span className="realdata__chart-kicker">12-week trend</span>
        <strong>{title}</strong>
        <small>{caption}</small>
      </figcaption>
      <div className="realdata__chart" role="img" aria-label={accessibleSummary}>
        <ResponsiveContainer width="100%" height={190}>
          <AreaChart data={data} margin={{ top: 8, right: 10, left: -18, bottom: 2 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.24} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="rgba(234, 247, 250, 0.075)"
              strokeDasharray="2 5"
            />
            <XAxis
              dataKey="date"
              tickFormatter={shortDate}
              tickCount={5}
              minTickGap={30}
              tick={{ fontSize: 10, fill: '#83a5b3' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(234, 247, 250, 0.12)' }}
            />
            <YAxis
              width={42}
              domain={['auto', 'auto']}
              tickCount={4}
              tick={{ fontSize: 10, fill: '#83a5b3' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(234, 247, 250, 0.12)' }}
              tickFormatter={(value) => Number(value).toFixed(1)}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              itemStyle={{ color: '#eaf7fa', fontSize: '12px' }}
              labelStyle={{ color: '#9cbac5', fontSize: '11px' }}
              cursor={{ stroke: 'rgba(234, 247, 250, 0.28)', strokeDasharray: '3 4' }}
              labelFormatter={(label) => `日期：${label}`}
              formatter={(value, name) => [`${Number(value).toFixed(2)} ${unit}`, name]}
            />
            <Area
              type="monotone"
              dataKey={maxKey}
              name="最高格點"
              stroke={color}
              strokeOpacity={0.45}
              strokeWidth={1.3}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0, fill: color }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey={dataKey}
              name="區域平均"
              stroke={color}
              strokeWidth={2.2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: color }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="realdata__chart-legend" aria-hidden="true">
        <span>
          <i className="realdata__legend-line" style={{ background: color }} />
          區域平均
        </span>
        <span>
          <i className="realdata__legend-area" style={{ background: color }} />
          最高格點
        </span>
      </div>
    </figure>
  );
};

const RealDataScenario = () => {
  const [selectedRegionId, setSelectedRegionId] = useState(CRW_REGIONS[0].id);
  const region = getCrwRegion(selectedRegionId);
  const { source, timeRange } = CRW_SNAPSHOT;
  const latest = region.latest;
  const history = region.history;
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const highestBaa = BAA_BY_CODE[latest.baaMax] ?? BAA_BY_CODE[0];

  const baaRows = CRW_BAA_LEVELS.map((level) => {
    const count = latest.baaCounts[level.code] ?? 0;
    return {
      ...level,
      count,
      pct: latest.validCells > 0 ? (count / latest.validCells) * 100 : 0,
    };
  }).filter((row) => row.count > 0);

  const weeklyRows = history.filter(
    (point, index) => index % 7 === 0 || index === history.length - 1,
  );

  const baaSummary = baaRows
    .map((row) => `${row.labelZh} ${row.count} 格（${round1(row.pct)}%）`)
    .join('、');

  const chartData = history.map((point) => ({
    ...point,
    label: shortDate(point.date),
  }));

  return (
    <section
      className="simulation__charts-section realdata"
      aria-labelledby="realdata-title"
      data-realdata-section="noaa-crw"
    >
      <div className="simulation__charts-head">
        <div>
          <span className="simulation__panel-kicker">06 · Observed data snapshots</span>
          <h2 className="simulation__charts-title" id="realdata-title">
            真實資料情境：熱壓力、物種紀錄與魚類基線
          </h2>
          <p className="simulation__charts-copy">
            這裡並列三個公開資料來源：<strong>NOAA Coral Reef Watch 5 km</strong> 的 2026-12-25 熱壓力快照、
            <strong>OBIS</strong> 的長期物種出現紀錄，以及 <strong>Reef Life Survey</strong> 的標準化魚類樣帶。
            三者都與上方 01–05 的滑桿公式模型分開；時間尺度與取樣方法不同，不能直接當成因果或預報。
          </p>
        </div>
        <span className="simulation__charts-badge">
          NOAA CRW · OBIS · RLS · 擷取 2026-12-27
        </span>
      </div>

      <div className="realdata__layout">
        <div className="realdata__regions" role="group" aria-label="選擇觀測海域">
          {CRW_REGIONS.map((item) => {
            const active = item.id === selectedRegionId;
            return (
              <button
                key={item.id}
                type="button"
                className={`realdata__region-btn ${active ? 'realdata__region-btn--active' : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedRegionId(item.id)}
                data-realdata-region={item.id}
              >
                <span className="realdata__region-ocean">{item.ocean}</span>
                <strong>{item.name}</strong>
                <small>{item.englishName}</small>
              </button>
            );
          })}
        </div>

        <div className="realdata__panel" data-realdata-active={region.id}>
          <div className="realdata__panel-head">
            <div>
              <span className="realdata__eyebrow">Selected reef region</span>
              <h3>{region.name}</h3>
              <p>{region.englishName}</p>
            </div>
            <div className="realdata__snapshot-date">
              <span>資料快照</span>
              <time dateTime={latest.date}>{latest.date}</time>
              <small>12:00 UTC · 擷取 {source.accessDate}</small>
            </div>
          </div>

          <div className="realdata__metrics" aria-label={`${region.name} 最新熱壓力摘要`}>
            <div className="realdata__metric" data-realdata-metric="meanDhw">
              <span className="realdata__metric-label">
                <Waves size={14} aria-hidden="true" /> 區域平均 DHW
              </span>
              <strong>
                {latest.meanDhw.toFixed(2)}
                <small>°C-weeks</small>
              </strong>
              <span className="realdata__metric-note">12 週累積熱壓力 · 最新日平均</span>
            </div>
            <div className="realdata__metric" data-realdata-metric="maxDhw">
              <span className="realdata__metric-label">
                <AlertTriangle size={14} aria-hidden="true" /> 最高格點 DHW
              </span>
              <strong>
                {latest.maxDhw.toFixed(2)}
                <small>°C-weeks</small>
              </strong>
              <span className="realdata__metric-note">區域內單一 5 km 格點最高值</span>
            </div>
            <div className="realdata__metric" data-realdata-metric="meanSstAnomaly">
              <span className="realdata__metric-label">
                <Thermometer size={14} aria-hidden="true" /> 平均海溫距平
              </span>
              <strong>
                {signed(latest.meanSstAnomaly)}
                <small>°C</small>
              </strong>
              <span className="realdata__metric-note">SST anomaly · 最新日區域平均</span>
            </div>
            <div className="realdata__metric" data-realdata-metric="baaMax">
              <span className="realdata__metric-label">
                <ShieldAlert size={14} aria-hidden="true" /> 最高白化警戒
              </span>
              <strong className="realdata__metric-text">
                {highestBaa.labelZh}
                <small>{highestBaa.labelEn}</small>
              </strong>
              <span className="realdata__metric-note">CRW BAA 等級 {highestBaa.code} · 區域最高</span>
            </div>
          </div>

          <div className="realdata__alert">
            <div className="realdata__alert-copy">
              <span className="realdata__eyebrow">Bleaching Alert Area · {latest.validCells.toLocaleString('en-US')} 個有效海域格點</span>
              <p>
                最新一日 <strong>{highestBaa.labelZh}（{highestBaa.labelEn}）</strong>。
                BAA 是熱壓力分級，不等於實地已觀測到白化；分布如下。
              </p>
            </div>
            <div
              className="realdata__baa-bar"
              role="img"
              aria-label={`BAA 格點分布：${baaSummary}`}
            >
              {baaRows.map((row) => (
                <span
                  key={row.code}
                  className={`realdata__baa-segment realdata__baa-segment--${row.key}`}
                  style={{ width: `${row.pct}%` }}
                />
              ))}
            </div>
            <ul className="realdata__baa-legend">
              {baaRows.map((row) => (
                <li key={row.code}>
                  <i className={`realdata__baa-dot realdata__baa-dot--${row.key}`} aria-hidden="true" />
                  <span>{row.labelZh}</span>
                  <strong>
                    {row.count.toLocaleString('en-US')} · {round1(row.pct)}%
                  </strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="realdata__trends" aria-label="近 12 週熱壓力趨勢">
            <TrendChart
              title="近 12 週 DHW：區域平均與最高格點"
              caption="Degree Heating Week，單位 °C-weeks；累積 12 週熱壓力。"
              data={chartData}
              dataKey="meanDhw"
              maxKey="maxDhw"
              color="#7be7e0"
              unit="°C-weeks"
              gradientId={`realdata-dhw-fill-${rawId}`}
            />
            <TrendChart
              title="近 12 週海表溫度距平"
              caption="Sea Surface Temperature Anomaly，單位 °C；高於長期平均為正值。"
              data={chartData}
              dataKey="meanSstAnomaly"
              maxKey="maxSstAnomaly"
              color="#efb087"
              unit="°C"
              gradientId={`realdata-sst-fill-${rawId}`}
            />
          </div>

          <div className="realdata__history-notes">
            <Info size={14} aria-hidden="true" />
            <p>
              {timeRange.start} 至 {timeRange.end} 共 {region.summary.recordedDays} 個資料日
              （期間 {region.summary.spanDays} 日，NOAA 時序缺 {region.summary.missingDates.length} 日）。
              期間區域平均 DHW 最高為 {region.summary.peakMeanDhw.value.toFixed(2)} °C-weeks
              （{region.summary.peakMeanDhw.date}）；{region.summary.recordedDays} 個資料日中，
              有 {region.summary.warningDays} 日曾出現 Bleaching Warning 以上
              （{region.summary.alertDays} 日達 Alert Level 以上）。
            </p>
          </div>

          <details className="realdata__table">
            <summary>查看每週數據表（無障礙表格）</summary>
            <div className="realdata__table-scroll">
              <table>
                <caption>
                  {region.name} 近 12 週（每 7 日抽樣與最新日）NOAA CRW 5 km 區域摘要
                </caption>
                <thead>
                  <tr>
                    <th scope="col">日期</th>
                    <th scope="col">平均 DHW（°C-weeks）</th>
                    <th scope="col">最高 DHW（°C-weeks）</th>
                    <th scope="col">平均海溫距平（°C）</th>
                    <th scope="col">最高 BAA</th>
                  </tr>
                </thead>
                <tbody>
                  {weeklyRows.map((point) => (
                    <tr key={point.date}>
                      <th scope="row">
                        <time dateTime={point.date}>{point.date}</time>
                      </th>
                      <td>{point.meanDhw.toFixed(2)}</td>
                      <td>{point.maxDhw.toFixed(2)}</td>
                      <td>{signed(point.meanSstAnomaly)}</td>
                      <td>
                        {BAA_BY_CODE[point.baaMax]?.labelEn ?? '—'}（{point.baaMax}）
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <div className="realdata__provenance realdata__provenance--crw">
            <div className="realdata__provenance-head">
              <span>
                <Database size={15} aria-hidden="true" /> 資料來源與可重現性
              </span>
              <span className="realdata__coverage">
                {latest.validCells.toLocaleString('en-US')} / {latest.totalCells.toLocaleString('en-US')} 個有效海域格點
              </span>
            </div>
            <p>
              {source.name}（{source.version}）。{source.resolution}，
              {source.cadence}產品；經 PacIOOS ERDDAP <code>NOAA_DHW</code> 取得。
              快照時間 {latest.date} 12:00 UTC；擷取 {source.accessDate}。
            </p>
            <p>
              區域：{formatCoords(region)}（矩形海域，未依珊瑚礁面積加權）。
              聚合方式：先對每日有效 5 km 格點計算區域平均／最高值，再計算 BAA 各級格點數；
              趨勢圖與表格使用同一份 84 日網格摘要。完整網格可從來源重新下載，重建腳本為
              <code> scripts/fetch-crw-snapshot.mjs</code>。
            </p>
            <ul className="realdata__limits">
              <li>這是衛星表層水溫的區域摘要，不是整全生態模型：沒有污染、漁業、酸化、物種族群或食物網。</li>
              <li>DHW／BAA 是 CRW 的熱壓力指標與分級，不等於實地白化觀測，也不是白化發生率。</li>
              <li>5 km 衛星格點有雲遮、陸地遮罩與產品誤差；這裡沒有 NOAA 的誤差區間，最高格點只代表空間差異。</li>
              <li>只有 {region.summary.recordedDays} 個資料日的快照，不是即時或預報；不能作為環境預測或決策依據。</li>
            </ul>
            <div className="realdata__links">
              <a href={source.productUrl} target="_blank" rel="noreferrer">
                NOAA CRW 5 km 產品說明
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href={source.datasetUrl} target="_blank" rel="noreferrer">
                PacIOOS ERDDAP NOAA_DHW
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            已顯示 {region.name} 的 NOAA CRW 觀測快照：區域平均 DHW {latest.meanDhw.toFixed(2)} °C-weeks，
            最高白化警戒 {highestBaa.labelZh}。
          </p>
        </div>

        <ObservedBiodiversity region={region} />

        <ObservedFishBaseline region={region} />
      </div>
    </section>
  );
};

export default RealDataScenario;
