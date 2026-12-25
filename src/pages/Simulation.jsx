import { useMemo, useState } from 'react';
import {
  Activity,
  Droplets,
  Fish,
  Gauge,
  RotateCcw,
  Waves,
} from 'lucide-react';
import Card from '../components/Card/Card';
import PageIntro from '../components/PageIntro/PageIntro';
import SliderControl from '../components/SliderControl/SliderControl';
import SimulationChart from '../components/SimulationChart/SimulationChart';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { simulationData } from '../data/simulationData';
import './Simulation.css';

const getStatus = (health) => {
  if (health >= 70) return { label: '健康', tone: 'good' };
  if (health >= 40) return { label: '警戒', tone: 'warning' };
  return { label: '危險', tone: 'danger' };
};

const Simulation = () => {
  useDocumentTitle('生態模擬');
  const [temperature, setTemperature] = useState(simulationData.initial.temperature);
  const [pollution, setPollution] = useState(simulationData.initial.pollution);
  const [plastic, setPlastic] = useState(simulationData.initial.plastic);

  const metrics = useMemo(
    () => simulationData.calculate(temperature, pollution, plastic),
    [temperature, pollution, plastic],
  );

  const series = useMemo(
    () => ({
      temperature: simulationData.getTemperatureSeries(pollution, plastic),
      pollution: simulationData.getPollutionSeries(temperature, plastic),
      plastic: simulationData.getPlasticSeries(temperature, pollution),
      ecosystem: simulationData.getPressureMultiplierSeries(temperature, pollution, plastic),
    }),
    [temperature, pollution, plastic],
  );

  const status = getStatus(metrics.ecosystemHealth);
  const chartConfig = simulationData.charts;

  const metricCards = [
    {
      label: '珊瑚健康度',
      value: metrics.coralHealth,
      tone: 'mint',
      icon: Waves,
    },
    {
      label: '生物多樣性',
      value: metrics.biodiversity,
      tone: 'sand',
      icon: Fish,
    },
    {
      label: '魚群數量',
      value: metrics.fishPopulation,
      tone: 'coral',
      icon: Droplets,
    },
    {
      label: '環境壓力指數',
      value: metrics.stressIndex,
      tone: 'ice',
      icon: Gauge,
    },
  ];

  const handleReset = () => {
    setTemperature(simulationData.initial.temperature);
    setPollution(simulationData.initial.pollution);
    setPlastic(simulationData.initial.plastic);
  };

  return (
    <div className="simulation">
      <div className="container">
        <PageIntro
          eyebrow="Ecosystem lab"
          title="海洋生態模擬"
          description="調整海水溫度、海洋污染與塑膠污染，觀察生態指標如何即時回應。每一個變化，都是理解海洋壓力的一條線索。"
        >
          <div className="simulation__intro-meta">
            <span className="simulation__intro-pulse" aria-hidden="true" />
            <div>
              <span>Live response</span>
              <strong>3 個變數 · 4 組反應曲線</strong>
            </div>
          </div>
        </PageIntro>

        <div className="simulation__layout">
          <aside className="simulation__controls" aria-label="環境參數控制器">
            <Card variant="glass" className="simulation__card">
              <div className="simulation__card-header">
                <div>
                  <span className="simulation__card-kicker">Variables</span>
                  <h2 className="simulation__card-title">環境控制器</h2>
                </div>
                <button type="button" className="simulation__reset" onClick={handleReset}>
                  <RotateCcw size={14} aria-hidden="true" />
                  重置
                </button>
              </div>

              <SliderControl
                label="海水溫度"
                value={temperature}
                min={simulationData.ranges.temperature.min}
                max={simulationData.ranges.temperature.max}
                unit={simulationData.ranges.temperature.unit}
                onChange={setTemperature}
                color="#e9a47c"
              />

              <SliderControl
                label="海洋污染"
                value={pollution}
                min={simulationData.ranges.pollution.min}
                max={simulationData.ranges.pollution.max}
                unit={simulationData.ranges.pollution.unit}
                onChange={setPollution}
                color="#e6c783"
              />

              <SliderControl
                label="塑膠污染"
                value={plastic}
                min={simulationData.ranges.plastic.min}
                max={simulationData.ranges.plastic.max}
                unit={simulationData.ranges.plastic.unit}
                onChange={setPlastic}
                color="#ea8b7e"
              />

              <div className="simulation__live">
                <span className="simulation__live-label">
                  <Activity size={15} aria-hidden="true" />
                  目前生態健康度
                </span>
                <strong>{metrics.ecosystemHealth}%</strong>
                <span className={`simulation__status simulation__status--${status.tone}`}>
                  {status.label}
                </span>
              </div>

              <p className="simulation__hint">
                拖動滑桿，右側指標與圖表會立即更新。重置可回到初始環境。
              </p>
            </Card>

            <div className="simulation__note">
              <span className="simulation__note-label">Model note</span>
              <p>
                此模擬以三項環境參數進行簡化估算，用於理解壓力之間的關係，並非真實海域的預測工具。
              </p>
            </div>
          </aside>

          <div className="simulation__results">
            <div className={`simulation__summary simulation__summary--${status.tone}`} aria-live="polite">
              <div className="simulation__summary-main">
                <div
                  className="simulation__score-ring"
                  style={{ '--score': `${metrics.ecosystemHealth}%` }}
                  aria-hidden="true"
                >
                  <span>
                    {metrics.ecosystemHealth}
                    <small>%</small>
                  </span>
                </div>
                <div className="simulation__summary-body">
                  <span className="simulation__summary-eyebrow">Overall health</span>
                  <h2 className="simulation__summary-label">整體生態健康度</h2>
                  <p className="simulation__summary-meta">
                    環境壓力指數 {metrics.stressIndex}% · 依目前三項參數估算
                  </p>
                </div>
              </div>
              <span className={`simulation__status simulation__status--${status.tone}`}>
                {status.label}
              </span>
            </div>

            <div className="simulation__metrics">
              {metricCards.map(({ label, value, tone, icon: Icon }) => (
                <Card
                  key={label}
                  variant="glass"
                  className={`simulation__metric-card simulation__metric-card--${tone}`}
                >
                  <div className="simulation__metric-head">
                    <span className="simulation__metric-icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    <span className="simulation__metric-label">{label}</span>
                  </div>
                  <div className="simulation__metric-value">
                    {value}
                    <small>%</small>
                  </div>
                  <div className="simulation__metric-track" aria-hidden="true">
                    <span style={{ width: `${value}%` }} />
                  </div>
                </Card>
              ))}
            </div>

            <div className="simulation__charts">
              <SimulationChart
                {...chartConfig.temperature}
                data={series.temperature}
                referenceX={temperature}
                referenceLabel="目前水溫"
                currentLabel={`目前水溫 ${temperature}°C`}
                currentValue={metrics.coralHealth}
              />
              <SimulationChart
                {...chartConfig.pollution}
                data={series.pollution}
                referenceX={pollution}
                referenceLabel="目前污染"
                currentLabel={`目前污染 ${pollution}%`}
                currentValue={metrics.biodiversity}
              />
              <SimulationChart
                {...chartConfig.plastic}
                data={series.plastic}
                referenceX={plastic}
                referenceLabel="目前塑膠"
                currentLabel={`目前塑膠 ${plastic}%`}
                currentValue={metrics.fishPopulation}
              />
              <SimulationChart
                {...chartConfig.ecosystem}
                data={series.ecosystem}
                referenceX={100}
                referenceLabel="目前設定"
                currentLabel="目前設定（倍率 100%）"
                currentValue={metrics.ecosystemHealth}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulation;
