import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Download,
  Droplets,
  Fish,
  FlaskConical,
  Info,
  Link2,
  Play,
  RotateCcw,
  Save,
  Thermometer,
  Trash2,
  Waves,
} from 'lucide-react';
import PageIntro from '../components/PageIntro/PageIntro';
import SimulationChart from '../components/SimulationChart/SimulationChart';
import RealDataScenario from '../components/RealDataScenario/RealDataScenario';
import ExploratoryCalibration from '../components/RealDataScenario/ExploratoryCalibration';
import SliderControl from '../components/SliderControl/SliderControl';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useAnimatedNumber from '../hooks/useAnimatedNumber';
import { simulationData } from '../data/simulationData';
import {
  MAX_SAVED_SCENARIOS,
  addScenarioToList,
  buildSimulationFilename,
  buildSimulationReport,
  buildSimulationSearch,
  buildSimulationShareUrl,
  createScenario,
  formatScenarioDate,
  formatScenarioSummary,
  loadSavedScenarios,
  parseSimulationSearch,
  persistSavedScenarios,
  sanitizeScenarioName,
} from '../utils/simulationScenarios';
import './Simulation.css';

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));

const getStatus = (health) => {
  if (health >= 70) return { label: '健康', tone: 'good' };
  if (health >= 40) return { label: '警戒', tone: 'warning' };
  return { label: '危險', tone: 'danger' };
};

const getImpactNote = (health) => {
  if (health >= 70) {
    return '生態系統仍有韌性。持續降低污染與水溫壓力，可以讓珊瑚與多樣性維持在較穩定的區間。';
  }
  if (health >= 40) {
    return '系統正承受明顯壓力：珊瑚與魚群開始失去緩衝，污染物的累積正在放大影響。';
  }
  return '多重壓力已超過系統的緩衝：珊瑚白化、魚群減少與多樣性下降正在同時發生。';
};

const formatDelta = (delta) => {
  if (delta === 0) return '±0';
  return `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`;
};

const hexToRgb = (hex) => {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((char) => char + char).join('') : value;
  return [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16));
};

const mixHex = (from, to, amount) => {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  return `rgb(${a.map((channel, index) => Math.round(channel + (b[index] - channel) * amount)).join(', ')})`;
};

const BASELINE_METRICS = simulationData.calculate(
  simulationData.initial.temperature,
  simulationData.initial.pollution,
  simulationData.initial.plastic,
);

const FISH_SLOTS = Array.from({ length: 18 }, (_, index) => ({
  x: 84 + ((index * 137) % 592),
  y: 122 + ((index * 61) % 222),
  scale: 0.52 + (index % 4) * 0.12,
  direction: index % 3 === 0 ? -1 : 1,
  duration: 6.5 + (index % 5) * 1.3,
  delay: -(index * 0.63),
  tone: ['#dcfaf5', '#f4e9bc', '#9dd9e3'][index % 3],
}));

const DEBRIS_SLOTS = Array.from({ length: 20 }, (_, index) => ({
  x: 48 + ((index * 179) % 672),
  y: 84 + ((index * 109) % 288),
  scale: 0.7 + (index % 3) * 0.38,
  rotation: (index * 47) % 360,
  shape: index % 3,
}));

const BUBBLE_SLOTS = Array.from({ length: 8 }, (_, index) => ({
  x: 90 + ((index * 89) % 580),
  y: 310 - (index % 4) * 44,
  r: 2 + (index % 3) * 1.2,
  delay: -(index * 1.1),
}));

const SEAGRASS_SLOTS = Array.from({ length: 14 }, (_, index) => {
  const rightCluster = index >= 8;
  const localIndex = rightCluster ? index - 8 : index;
  const baseX = rightCluster ? 618 + localIndex * 16 : 40 + localIndex * 18;
  const height = 62 + ((index * 37) % 60);
  const sway = index % 2 === 0 ? 16 : -14;
  return {
    d: `M ${baseX} 414 C ${baseX + sway} ${414 - height * 0.42}, ${baseX - sway} ${414 - height * 0.78}, ${baseX + sway * 0.35} ${414 - height}`,
    delay: -(index * 0.55),
  };
});

const TURBIDITY_SLOTS = Array.from({ length: 24 }, (_, index) => ({
  cx: 30 + ((index * 113) % 700),
  cy: 68 + ((index * 89) % 326),
  r: 1 + (index % 3) * 0.6,
}));

const AnimatedValue = ({ value, suffix = '%' }) => {
  const display = useAnimatedNumber(value);
  return (
    <>
      {Math.round(display)}
      {suffix}
    </>
  );
};

const DeltaBadge = ({ delta }) => {
  const direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
  const Icon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : null;
  return (
    <span className={`simulation__delta simulation__delta--${direction}`}>
      {Icon && <Icon size={12} aria-hidden="true" />}
      <span>{formatDelta(delta)}</span>
      <span className="sr-only"> 百分點（相對初始）</span>
    </span>
  );
};

const CoralCluster = ({ x, y, scale = 1, flip = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip * scale} ${scale})`}>
    <ellipse cx="0" cy="2" rx="48" ry="9" fill="rgba(2, 12, 18, 0.36)" />
    <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0 C-2 -19 -4 -30 -5 -44" />
      <path d="M-4 -26 C-20 -34 -27 -48 -32 -64" />
      <path d="M-5 -33 C10 -40 19 -54 22 -72" />
      <path d="M-26 -49 C-34 -57 -35 -68 -32 -78" />
      <path d="M17 -60 C26 -67 29 -78 27 -88" />
      <path d="M7 -42 C15 -48 24 -45 31 -52" />
    </g>
    <g fill="currentColor">
      <circle cx="-32" cy="-78" r="4.6" />
      <circle cx="27" cy="-88" r="4.8" />
      <circle cx="-32" cy="-64" r="3.5" />
      <circle cx="22" cy="-72" r="3.5" />
      <circle cx="31" cy="-52" r="3" />
    </g>
  </g>
);

const EcosystemVisualization = ({ temperature, pollution, plastic, metrics }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const waterId = `sim-water-${uid}`;
  const lightId = `sim-light-${uid}`;
  const glowId = `sim-glow-${uid}`;
  const tempNorm = clamp((temperature - 24) / 8, 0, 1);
  const healthNorm = clamp(metrics.ecosystemHealth / 100, 0, 1);
  const visibleFish = Math.round((metrics.fishPopulation / 100) * FISH_SLOTS.length);
  const visibleDebris = Math.round((plastic / 100) * DEBRIS_SLOTS.length);

  const sceneStyle = {
    '--sim-water-top': `hsl(${192 - tempNorm * 18} 60% ${25 + healthNorm * 4}%)`,
    '--sim-water-mid': `hsl(${195 - tempNorm * 20} 62% ${16 + healthNorm * 2}%)`,
    '--sim-water-deep': `hsl(${201 - tempNorm * 16} 64% ${7 + healthNorm * 2}%)`,
    '--sim-coral-color': mixHex('#f08e79', '#8e9492', 1 - metrics.coralHealth / 100),
    '--sim-grass-color': mixHex('#5ac79a', '#748b8c', 1 - healthNorm),
    '--sim-warmth': tempNorm.toFixed(2),
    '--sim-pollution': (pollution / 100).toFixed(2),
    '--sim-plastic': (plastic / 100).toFixed(2),
  };

  return (
    <div
      className="simulation__stage"
      style={sceneStyle}
      role="img"
      aria-label={`Ocean ecosystem visualization: simulated water temperature ${temperature}°C, pollution level ${pollution}%, plastic pollution ${plastic}%, ecosystem health ${metrics.ecosystemHealth}%, coral health ${metrics.coralHealth}%, biodiversity indicator ${metrics.biodiversity}%.`}
      data-sim-health={metrics.ecosystemHealth}
      data-sim-fish={metrics.fishPopulation}
      data-sim-visible-fish={visibleFish}
      data-sim-visible-debris={visibleDebris}
    >
      <svg className="simulation__ocean" viewBox="0 0 760 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={waterId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--sim-water-top)" />
            <stop offset="52%" stopColor="var(--sim-water-mid)" />
            <stop offset="100%" stopColor="var(--sim-water-deep)" />
          </linearGradient>
          <linearGradient id={lightId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d7fffb" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#d7fffb" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="0%" r="78%">
            <stop offset="0%" stopColor="#fff2ca" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#fff2ca" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="760" height="470" fill={`url(#${waterId})`} />
        <rect width="760" height="470" fill={`url(#${glowId})`} style={{ opacity: 0.16 + tempNorm * 0.42 }} />

        <g className="simulation__light-beams" style={{ opacity: 0.32 + tempNorm * 0.35 }}>
          <polygon points="118,0 238,0 480,430 320,430" fill={`url(#${lightId})`} />
          <polygon points="356,0 424,0 610,398 530,398" fill={`url(#${lightId})`} opacity="0.55" />
          <polygon points="560,0 604,0 760,360 690,360" fill={`url(#${lightId})`} opacity="0.34" />
        </g>

        <path d="M0 37 Q 190 12 380 34 T 760 28 L 760 48 Q 570 72 380 48 T 0 53 Z" fill="rgba(173, 250, 240, 0.1)" />
        <path d="M0 52 Q 190 28 380 49 T 760 43" fill="none" stroke="rgba(185, 255, 247, 0.22)" strokeWidth="1.5" />

        <g className="simulation__turbidity" style={{ opacity: 0.08 + pollution / 100 * 0.5 }}>
          {TURBIDITY_SLOTS.map((particle, index) => (
            <circle key={index} cx={particle.cx} cy={particle.cy} r={particle.r} fill="#c3d9bf" />
          ))}
        </g>

        <g className="simulation__bubbles" fill="none" stroke="rgba(197, 249, 243, 0.35)" strokeWidth="1.2">
          {BUBBLE_SLOTS.map((bubble, index) => (
            <circle
              key={index}
              className="simulation__bubble"
              cx={bubble.x}
              cy={bubble.y}
              r={bubble.r}
              style={{ animationDelay: `${bubble.delay}s` }}
            />
          ))}
        </g>

        <g className="simulation__seagrass-layer" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round">
          {SEAGRASS_SLOTS.map((blade, index) => (
            <path
              key={index}
              className="simulation__grass-blade"
              d={blade.d}
              style={{ animationDelay: `${blade.delay}s` }}
            />
          ))}
        </g>

        <g className="simulation__coral-layer">
          <CoralCluster x={145} y={414} scale={1} />
          <CoralCluster x={606} y={416} scale={0.86} flip={-1} />
          <CoralCluster x={388} y={434} scale={0.56} flip={1} />
        </g>

        <path d="M0 402 C 120 385 186 418 300 400 C 414 381 532 413 642 393 C 692 384 728 391 760 386 L 760 470 L 0 470 Z" fill="rgba(3, 17, 24, 0.56)" />
        <path d="M0 427 C 132 410 222 440 342 424 C 480 405 600 439 760 416 L 760 470 L 0 470 Z" fill="rgba(4, 18, 24, 0.8)" />

        <g className="simulation__fish-layer">
          {FISH_SLOTS.map((fish, index) => (
            <g
              key={index}
              transform={`translate(${fish.x} ${fish.y}) scale(${fish.direction * fish.scale} ${fish.scale})`}
              style={{ opacity: index < visibleFish ? 1 : 0, color: fish.tone }}
              className="simulation__fish-position"
            >
              <g
                className="simulation__fish"
                style={{ animationDuration: `${fish.duration}s`, animationDelay: `${fish.delay}s` }}
              >
                <path d="M-18 0 C-10 -8 2 -10 11 -3 L21 -9 L17 0 L21 9 L11 3 C2 10 -10 8 -18 0 Z" fill="currentColor" />
                <circle cx="-10" cy="-2" r="1.5" fill="#05202e" />
              </g>
            </g>
          ))}
        </g>

        <g className="simulation__debris-layer" style={{ opacity: plastic > 0 ? 1 : 0 }}>
          {DEBRIS_SLOTS.map((debris, index) => (
            <g
              key={index}
              transform={`translate(${debris.x} ${debris.y}) rotate(${debris.rotation}) scale(${debris.scale})`}
              style={{ opacity: index < visibleDebris ? 0.85 : 0 }}
              className="simulation__debris"
            >
              {debris.shape === 0 && <rect x="-5" y="-3" width="10" height="6" rx="1" fill="#d9c8a0" />}
              {debris.shape === 1 && <ellipse cx="0" cy="0" rx="4.5" ry="3" fill="#c4b594" />}
              {debris.shape === 2 && <path d="M-5 3 L0 -4 L6 2 L1 5 Z" fill="#e3d3ae" />}
            </g>
          ))}
        </g>
      </svg>

      <div className="simulation__stage-warmth" style={{ opacity: 0.08 + tempNorm * 0.22 }} aria-hidden="true" />
      <div className="simulation__stage-haze" style={{ opacity: 0.06 + pollution / 100 * 0.48 }} aria-hidden="true" />

      <span className="simulation__stage-stamp">
        <FlaskConical size={12} aria-hidden="true" />
        Simulated ocean
      </span>
      <div className="simulation__stage-params" aria-hidden="true">
        <span><Thermometer size={12} />{temperature}°C</span>
        <span><Droplets size={12} />{pollution}%</span>
        <span><Trash2 size={12} />{plastic}%</span>
      </div>
    </div>
  );
};

const MetricRow = ({ metric, value, baseline }) => {
  const Icon = metric.icon;
  const delta = value - baseline;
  return (
    <div
      className={`simulation__metric-row simulation__metric-row--${metric.tone}`}
      data-metric={metric.key}
      data-sim-value={value}
      data-baseline={baseline}
    >
      <div className="simulation__metric-row-head">
        <span className="simulation__metric-row-icon" aria-hidden="true">
          <Icon size={16} />
        </span>
        <div className="simulation__metric-row-labels">
          <span className="simulation__metric-row-en">{metric.en}</span>
          <span className="simulation__metric-row-zh">{metric.zh}</span>
        </div>
        <span className="simulation__metric-row-value">
          <AnimatedValue value={value} />
        </span>
      </div>
      <div className="simulation__metric-track" aria-hidden="true">
        <span style={{ width: `${value}%` }} />
        <i style={{ left: `${baseline}%` }} />
      </div>
      <div className="simulation__metric-row-foot">
        <span>初始 {baseline}%</span>
        <DeltaBadge delta={delta} />
      </div>
    </div>
  );
};

const copyTextToClipboard = async (text) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
};

const Simulation = () => {
  useDocumentTitle('海洋生態模擬實驗室');
  const [initialShared] = useState(() =>
    parseSimulationSearch(typeof window === 'undefined' ? '' : window.location.search),
  );
  const [temperature, setTemperature] = useState(
    () => initialShared?.temperature ?? simulationData.initial.temperature,
  );
  const [pollution, setPollution] = useState(
    () => initialShared?.pollution ?? simulationData.initial.pollution,
  );
  const [plastic, setPlastic] = useState(
    () => initialShared?.plastic ?? simulationData.initial.plastic,
  );
  const [scenarioName, setScenarioName] = useState(() => initialShared?.name || '');
  const [savedScenarios, setSavedScenarios] = useState(() => loadSavedScenarios());
  const [notice, setNotice] = useState(() =>
    initialShared ? '已套用分享連結的模擬情境。' : '',
  );
  const noticeTimerRef = useRef(null);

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

  const announce = (message) => {
    setNotice(message);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(''), 5200);
  };

  useEffect(
    () => () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    },
    [],
  );

  // Keep the address bar in sync so sharing/copying the URL reproduces this
  // exact scenario. Baseline with no name returns to the clean /simulation URL.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const search = buildSimulationSearch(
      { temperature, pollution, plastic, name: scenarioName },
      { includeDefaults: false },
    );
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [temperature, pollution, plastic, scenarioName]);

  const scrollToLab = () => {
    requestAnimationFrame(() => {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      document.querySelector('.simulation__lab')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  const handleSaveScenario = () => {
    const scenario = createScenario({
      name: scenarioName,
      temperature,
      pollution,
      plastic,
    });
    const nextScenarios = addScenarioToList(savedScenarios, scenario);
    setSavedScenarios(nextScenarios);
    setScenarioName(scenario.name);
    const persisted = persistSavedScenarios(nextScenarios);
    announce(
      persisted
        ? `已儲存「${scenario.name}」，可在下方情境庫重播。`
        : '已加入情境庫，但無法寫入瀏覽器儲存；重新整理後可能遺失。',
    );
  };

  const handleReplayScenario = (scenario) => {
    setTemperature(scenario.temperature);
    setPollution(scenario.pollution);
    setPlastic(scenario.plastic);
    setScenarioName(scenario.name);
    announce(`正在重播「${scenario.name}」。`);
    scrollToLab();
  };

  const handleDeleteScenario = (scenarioId) => {
    const nextScenarios = savedScenarios.filter((item) => item.id !== scenarioId);
    setSavedScenarios(nextScenarios);
    const persisted = persistSavedScenarios(nextScenarios);
    announce(persisted ? '已刪除情境。' : '已從清單移除，但無法更新瀏覽器儲存。');
  };

  const handleShareScenario = async () => {
    const input = { temperature, pollution, plastic, name: scenarioName };
    const url = buildSimulationShareUrl(input, window.location.href);
    const safeName = sanitizeScenarioName(scenarioName);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'OceanLens 模擬情境',
          text: `${safeName || '海洋生態模擬情境'} · ${formatScenarioSummary(input)}`,
          url,
        });
        announce('已開啟系統分享。');
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    const copied = await copyTextToClipboard(url);
    announce(
      copied
        ? '已複製分享連結；開啟連結即可重播此情境。'
        : '無法自動複製連結，請從網址列複製。',
    );
  };

  const handleExportScenario = () => {
    const input = { temperature, pollution, plastic, name: scenarioName };
    const report = buildSimulationReport(input, {
      sourceUrl: buildSimulationShareUrl(input, window.location.href),
    });
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = buildSimulationFilename(input);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    announce('已匯出 JSON 報告；模擬數據聲明已包含在檔案內。');
  };

  const status = getStatus(metrics.ecosystemHealth);
  const chartConfig = simulationData.charts;
  const hasChanges =
    temperature !== simulationData.initial.temperature ||
    pollution !== simulationData.initial.pollution ||
    plastic !== simulationData.initial.plastic;

  const comparisonRows = [
    { key: 'ecosystemHealth', label: '生態系統健康', before: BASELINE_METRICS.ecosystemHealth, after: metrics.ecosystemHealth },
    { key: 'coralHealth', label: '珊瑚健康', before: BASELINE_METRICS.coralHealth, after: metrics.coralHealth },
    { key: 'biodiversity', label: '生物多樣性指標', before: BASELINE_METRICS.biodiversity, after: metrics.biodiversity },
  ];

  const metricRows = [
    {
      key: 'coralHealth',
      en: 'Coral Health',
      zh: '珊瑚健康',
      icon: Waves,
      tone: 'mint',
      value: metrics.coralHealth,
      baseline: BASELINE_METRICS.coralHealth,
    },
    {
      key: 'biodiversity',
      en: 'Biodiversity Indicator',
      zh: '生物多樣性指標',
      icon: Fish,
      tone: 'sand',
      value: metrics.biodiversity,
      baseline: BASELINE_METRICS.biodiversity,
    },
  ];

  const handleReset = () => {
    setTemperature(simulationData.initial.temperature);
    setPollution(simulationData.initial.pollution);
    setPlastic(simulationData.initial.plastic);
    setScenarioName('');
    announce('已重置為初始基準。');
  };

  return (
    <div className="simulation">
      <div className="container">
        <PageIntro
          eyebrow="Marine Ecosystem Simulation Lab"
          title="海洋生態模擬實驗室"
          description="上方滑桿與圖表是簡化公式的模型推演；下方另附 NOAA Coral Reef Watch 5 km 觀測快照、OBIS 物種紀錄、RLS 魚類基線與 07 探索性壓力—反應校準，以及各自的來源。兩者分開呈現，都不是環境預測。"
        >
          <div className="simulation__intro-meta">
            <span className="simulation__intro-icon" aria-hidden="true">
              <FlaskConical size={18} />
            </span>
            <div>
              <span>Simulation model · 模擬推演</span>
              <strong>3 variables · 4 response curves</strong>
              <small>滑桿模型 · 非實測數據</small>
            </div>
          </div>
        </PageIntro>

        <div className="simulation__lab">
          <aside className="simulation__controls simulation__panel" aria-label="Simulation Controls">
            <div className="simulation__panel-head">
              <div>
                <span className="simulation__panel-kicker">01 · Simulation Controls</span>
                <h2 className="simulation__panel-title">實驗控制台</h2>
              </div>
              <span className="simulation__panel-count">3 variables</span>
            </div>
            <p className="simulation__panel-copy">
              拖動滑桿，模型會立即重算。右側指標與下方曲線都屬於模擬輸出。
            </p>

            <div className="simulation__sliders">
              <SliderControl
                label="水溫"
                labelEn="Water Temperature"
                value={temperature}
                min={simulationData.ranges.temperature.min}
                max={simulationData.ranges.temperature.max}
                unit={simulationData.ranges.temperature.unit}
                onChange={setTemperature}
                color="#efb087"
              />
              <SliderControl
                label="海洋污染"
                labelEn="Pollution Level"
                value={pollution}
                min={simulationData.ranges.pollution.min}
                max={simulationData.ranges.pollution.max}
                unit={simulationData.ranges.pollution.unit}
                onChange={setPollution}
                color="#e3c57d"
              />
              <SliderControl
                label="塑膠污染"
                labelEn="Plastic Pollution"
                value={plastic}
                min={simulationData.ranges.plastic.min}
                max={simulationData.ranges.plastic.max}
                unit={simulationData.ranges.plastic.unit}
                onChange={setPlastic}
                color="#ed9786"
              />
            </div>

            <button
              type="button"
              className="simulation__reset"
              onClick={handleReset}
              aria-label="Reset Simulation — 重置所有模擬參數"
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset Simulation</span>
              <small>重置</small>
            </button>

            <div className="simulation__baseline">
              <span className="simulation__baseline-label">Baseline</span>
              <span>28°C · 20% · 15%</span>
              <span className={`simulation__baseline-state ${hasChanges ? 'is-modified' : ''}`}>
                {hasChanges ? '已偏離初始' : '初始設定'}
              </span>
            </div>

            <div className="simulation__scenario-tools" aria-label="情境工具">
              <div className="simulation__scenario-tools-head">
                <span className="simulation__scenario-kicker">Scenario Tools</span>
                <span className="simulation__scenario-local">僅儲存於此裝置</span>
              </div>
              <label className="simulation__scenario-name">
                <span>情境名稱（選填）</span>
                <input
                  type="text"
                  value={scenarioName}
                  maxLength={48}
                  onChange={(event) => setScenarioName(event.target.value)}
                  placeholder="例如：珊瑚白化警戒"
                />
              </label>
              <div className="simulation__scenario-actions">
                <button
                  type="button"
                  className="simulation__scenario-button simulation__scenario-button--primary"
                  onClick={handleSaveScenario}
                >
                  <Save size={15} aria-hidden="true" />
                  <span>儲存情境</span>
                </button>
                <button
                  type="button"
                  className="simulation__scenario-button"
                  onClick={handleShareScenario}
                >
                  <Link2 size={15} aria-hidden="true" />
                  <span>分享連結</span>
                </button>
                <button
                  type="button"
                  className="simulation__scenario-button"
                  onClick={handleExportScenario}
                >
                  <Download size={15} aria-hidden="true" />
                  <span>匯出 JSON</span>
                </button>
              </div>
              {notice && (
                <p className="simulation__scenario-notice" role="status" aria-live="polite">
                  {notice}
                </p>
              )}
            </div>

            <div className="simulation__notice">
              <Info size={15} aria-hidden="true" />
              <p>這是簡化的生態模型。所有數值皆為模擬估算，不能當作現場監測資料。</p>
            </div>
          </aside>

          <section className="simulation__visualization simulation__panel" aria-labelledby="simulation-visualization-title">
            <div className="simulation__panel-head">
              <div>
                <span className="simulation__panel-kicker">02 · Ocean Ecosystem Visualization</span>
                <h2 className="simulation__panel-title" id="simulation-visualization-title">海洋生態模擬視窗</h2>
              </div>
              <span className="simulation__simulated-tag">
                <span aria-hidden="true" />
                Simulated
              </span>
            </div>

            <EcosystemVisualization
              temperature={temperature}
              pollution={pollution}
              plastic={plastic}
              metrics={metrics}
            />

            <div className="simulation__stage-caption">
              <div className="simulation__stage-caption-main">
                <span className={`simulation__status simulation__status--${status.tone}`}>{status.label}</span>
                <p>{getImpactNote(metrics.ecosystemHealth)}</p>
              </div>
              <div className="simulation__stage-caption-legend" aria-hidden="true">
                <span><Fish size={13} />魚群 {metrics.fishPopulation}%</span>
                <span><Waves size={13} />珊瑚 {metrics.coralHealth}%</span>
                <span><Trash2 size={13} />塑膠 {plastic}%</span>
              </div>
            </div>
          </section>

          <aside className="simulation__metrics simulation__panel" aria-label="Live Metrics · simulated output">
            <div className="simulation__panel-head">
              <div>
                <span className="simulation__panel-kicker">03 · Live Metrics</span>
                <h2 className="simulation__panel-title">即時生態指標</h2>
              </div>
              <span className="simulation__simulated-tag">
                <span aria-hidden="true" />
                Simulated
              </span>
            </div>

            <div
              className={`simulation__health-card simulation__health-card--${status.tone}`}
              data-metric="ecosystemHealth"
              data-sim-value={metrics.ecosystemHealth}
              data-baseline={BASELINE_METRICS.ecosystemHealth}
            >
              <div className="simulation__health-head">
                <div>
                  <span className="simulation__metric-en">Ecosystem Health</span>
                  <span className="simulation__metric-zh">生態系統健康</span>
                </div>
                <span className={`simulation__status simulation__status--${status.tone}`}>{status.label}</span>
              </div>

              <div className="simulation__health-main">
                <div className="simulation__health-ring">
                  <svg viewBox="0 0 100 100" focusable="false" aria-hidden="true">
                    <circle className="simulation__health-ring-track" cx="50" cy="50" r="40" />
                    <circle
                      className="simulation__health-ring-fill"
                      cx="50"
                      cy="50"
                      r="40"
                      style={{ strokeDashoffset: `${251.33 * (1 - metrics.ecosystemHealth / 100)}` }}
                    />
                  </svg>
                  <span className="simulation__health-number">
                    <AnimatedValue value={metrics.ecosystemHealth} />
                  </span>
                </div>
                <div className="simulation__health-side">
                  <span className="simulation__health-side-kicker">Overall index</span>
                  <p>珊瑚健康、生物多樣性與魚群數量的模型平均。</p>
                  <div className="simulation__health-compare">
                    <span>初始 {BASELINE_METRICS.ecosystemHealth}%</span>
                    <ArrowRight size={13} aria-hidden="true" />
                    <strong>目前 {metrics.ecosystemHealth}%</strong>
                    <DeltaBadge delta={metrics.ecosystemHealth - BASELINE_METRICS.ecosystemHealth} />
                  </div>
                </div>
              </div>
            </div>

            <div className="simulation__metric-rows">
              {metricRows.map((metric) => (
                <MetricRow
                  key={metric.key}
                  metric={metric}
                  value={metric.value}
                  baseline={metric.baseline}
                />
              ))}
            </div>

            <div className="simulation__minor-metrics">
              <div
                data-metric="fishPopulation"
                data-sim-value={metrics.fishPopulation}
                data-baseline={BASELINE_METRICS.fishPopulation}
              >
                <span className="simulation__minor-label">Fish Population</span>
                <small>魚群數量</small>
                <strong><AnimatedValue value={metrics.fishPopulation} /></strong>
              </div>
              <div
                data-metric="stressIndex"
                data-sim-value={metrics.stressIndex}
                data-baseline={BASELINE_METRICS.stressIndex}
              >
                <span className="simulation__minor-label">Stress Index</span>
                <small>環境壓力指數</small>
                <strong><AnimatedValue value={metrics.stressIndex} /></strong>
              </div>
            </div>

            <div className="simulation__comparison" aria-label="模擬前後比較 Before / After">
              <div className="simulation__comparison-head">
                <span className="simulation__comparison-kicker">Before / After</span>
                <span className="simulation__comparison-sub">初始基準 → 目前模擬</span>
              </div>
              <ul className="simulation__comparison-list">
                {comparisonRows.map((row) => {
                  const delta = row.after - row.before;
                  const direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
                  return (
                    <li key={row.key}>
                      <span className="simulation__comparison-label">{row.label}</span>
                      <span className="simulation__comparison-before">{row.before}%</span>
                      <ArrowRight size={12} aria-hidden="true" />
                      <strong
                        className="simulation__comparison-after"
                        data-compare-after={row.key}
                      >
                        <AnimatedValue value={row.after} />
                      </strong>
                      <span className={`simulation__comparison-delta simulation__comparison-delta--${direction}`}>
                        {formatDelta(delta)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="simulation__live-note">
              <Info size={13} aria-hidden="true" />
              Live Metrics 為模型即時輸出，不是真實監測數據。
            </p>
            <p className="sr-only" aria-live="polite">
              模擬結果：生態系統健康 {metrics.ecosystemHealth}%，珊瑚健康 {metrics.coralHealth}%，
              生物多樣性指標 {metrics.biodiversity}%。
            </p>
          </aside>
        </div>

        <section className="simulation__scenarios" aria-labelledby="simulation-scenarios-title">
          <div className="simulation__charts-head simulation__scenarios-head">
            <div>
              <span className="simulation__panel-kicker">04 · Scenario Library</span>
              <h2 className="simulation__charts-title" id="simulation-scenarios-title">已儲存情境</h2>
              <p className="simulation__charts-copy">
                情境儲存在此瀏覽器；「載入重播」會套用當時的三項參數。「分享連結」可把目前情境帶到另一部裝置。
              </p>
            </div>
            <span className="simulation__charts-badge">
              此裝置 · {savedScenarios.length} / {MAX_SAVED_SCENARIOS}
            </span>
          </div>

          {savedScenarios.length === 0 ? (
            <div className="simulation__scenarios-empty">
              <Bookmark size={16} aria-hidden="true" />
              <p>尚未儲存情境。設定三個滑桿後，按左側「儲存情境」。</p>
            </div>
          ) : (
            <ul className="simulation__scenario-grid">
              {savedScenarios.map((scenario) => {
                const scenarioMetrics = simulationData.calculate(
                  scenario.temperature,
                  scenario.pollution,
                  scenario.plastic,
                );
                const scenarioStatus = getStatus(scenarioMetrics.ecosystemHealth);
                return (
                  <li
                    key={scenario.id}
                    className="simulation__scenario-card"
                    data-scenario-id={scenario.id}
                  >
                    <div className="simulation__scenario-card-head">
                      <div>
                        <span className="simulation__scenario-card-date">
                          {formatScenarioDate(scenario.createdAt)}
                        </span>
                        <h3>{scenario.name}</h3>
                      </div>
                      <span
                        className={`simulation__status simulation__status--${scenarioStatus.tone}`}
                      >
                        {scenarioStatus.label} {scenarioMetrics.ecosystemHealth}%
                      </span>
                    </div>
                    <p className="simulation__scenario-card-params">
                      {formatScenarioSummary(scenario)}
                    </p>
                    <p className="simulation__scenario-card-metrics">
                      珊瑚 {scenarioMetrics.coralHealth}% · 多樣性 {scenarioMetrics.biodiversity}% ·
                      魚群 {scenarioMetrics.fishPopulation}%
                    </p>
                    <div className="simulation__scenario-card-actions">
                      <button
                        type="button"
                        className="simulation__scenario-button simulation__scenario-button--primary"
                        onClick={() => handleReplayScenario(scenario)}
                        aria-label={`載入重播情境 ${scenario.name}`}
                      >
                        <Play size={14} aria-hidden="true" />
                        載入重播
                      </button>
                      <button
                        type="button"
                        className="simulation__scenario-button"
                        onClick={() => handleDeleteScenario(scenario.id)}
                        aria-label={`刪除情境 ${scenario.name}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        刪除
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="simulation__charts-section" aria-labelledby="simulation-charts-title">
          <div className="simulation__charts-head">
            <div>
              <span className="simulation__panel-kicker">05 · Data Visualization Charts</span>
              <h2 className="simulation__charts-title" id="simulation-charts-title">模擬參數圖表</h2>
              <p className="simulation__charts-copy">
                每張圖固定其餘兩個變數，只掃描一個參數。虛線標示目前設定的位置，曲線全部由模型計算。
              </p>
            </div>
            <span className="simulation__charts-badge">Recharts · 4 model curves</span>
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
        </section>

        <RealDataScenario />

        <ExploratoryCalibration />

        <div className="simulation__model-disclaimer">
          <Info size={16} aria-hidden="true" />
          <p>
            <strong>範圍聲明</strong>
            01–05 的指標、曲線與海洋視覺化，由三項環境參數經簡化公式推算，用於探索概念上的壓力關係，
            不是實測或預測；06 的 NOAA CRW 熱壓力、OBIS 物種紀錄與 RLS 魚類基線則是已發布的觀測／調查快照
            （非即時、非預報、非因果）；07 的探索性校準是統計檢定，結果不支持預測，也不是因果證明。
            這些數字不能與公式模型的數字混用，皆不適合作為環境預測或決策依據。
          </p>
        </div>
      </div>
    </div>
  );
};

export default Simulation;
