import { lazy, Suspense, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Fish,
  Gauge,
  Play,
  Sun,
  Thermometer,
} from 'lucide-react';
import Button from '../components/Button/Button';
import DepthSelector from '../components/DepthSelector/DepthSelector';
import Loading3D from '../components/3d/Loading3D';
import Fallback3D from '../components/3d/Fallback3D';
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { oceanData } from '../data/oceanData';
import { speciesData } from '../data/speciesData';
import { getSpecies3DModel } from '../data/species3D';
import { getDepthZoneIds } from '../utils/depth.js';
import './Explore.css';

// Lazy load the 3D bundle so the rest of the page stays lightweight.
const OceanScene = lazy(() => import('../components/3d/OceanScene'));

const getCreatureType = (creatures = []) => {
  if (creatures.includes('深海鮟鱇魚')) return 'anglerfish';
  if (creatures.includes('水母') || creatures.includes('大型水母')) return 'jellyfish';
  if (creatures.includes('海龜')) return 'turtle';
  if (creatures.includes('大白鯊')) return 'shark';
  if (creatures.includes('藍鯨')) return 'whale';
  if (creatures.includes('珊瑚')) return 'coral';
  return 'fish';
};

const getZoneParts = (zone) => {
  const match = zone.match(/^(.*?)\s*\((.*?)\)$/);
  return match ? { name: match[1], english: match[2] } : { name: zone, english: '' };
};

const getBeamOpacity = (depth) => {
  if (depth < 200) return 0.52;
  if (depth < 1000) return 0.3;
  if (depth < 4000) return 0.12;
  return 0;
};

const PREVIEW_SPECIES_BY_TYPE = {
  anglerfish: 'anglerfish',
  jellyfish: 'jellyfish',
  turtle: 'turtle',
  shark: 'shark',
  whale: 'whale',
  coral: 'coral',
  fish: 'lanternfish',
};

const canAutoLoadExplore3D = () => {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  return !window.matchMedia('(max-width: 768px)').matches;
};

const getDepthPreview = (creatureType) => {
  const speciesId = PREVIEW_SPECIES_BY_TYPE[creatureType] ?? 'lanternfish';
  const species = speciesData.find((item) => item.id === speciesId);
  const model = getSpecies3DModel(speciesId);
  if (!species || !model?.model) return null;
  return {
    name: species.name,
    image: model.model.split('/').pop().replace(/\.glb$/i, '.webp'),
  };
};

const Explore = () => {
  useDocumentTitle('海洋深度探索');
  const [selectedDepth, setSelectedDepth] = useState(oceanData.depths[0]);
  const [loadScene3D, setLoadScene3D] = useState(canAutoLoadExplore3D);
  const [panelOpen, setPanelOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.matchMedia('(min-width: 901px)').matches,
  );

  const depthInfo = selectedDepth;
  const depths = oceanData.depths;
  const currentIndex = depths.findIndex((depth) => depth.depth === depthInfo.depth);
  const creatureType = getCreatureType(depthInfo.creatures);
  const zoneParts = getZoneParts(depthInfo.zone);
  const previousDepth = depths[(currentIndex - 1 + depths.length) % depths.length];
  const nextDepth = depths[(currentIndex + 1) % depths.length];
  const deepestZoneId = getDepthZoneIds(depthInfo.depth).slice(-1)[0] ?? 'all';
  const beamOpacity = getBeamOpacity(depthInfo.depth);
  const depthPreview = getDepthPreview(creatureType);

  const telemetry = [
    {
      label: '深度',
      english: 'Depth',
      value: `${depthInfo.depth.toLocaleString('en-US')} m`,
      icon: ArrowDown,
    },
    {
      label: '溫度',
      english: 'Temperature',
      value: depthInfo.temperature,
      icon: Thermometer,
    },
    {
      label: '水壓',
      english: 'Pressure',
      value: depthInfo.pressure,
      icon: Gauge,
    },
    {
      label: '光線強度',
      english: 'Light intensity',
      value: depthInfo.light,
      icon: Sun,
    },
  ];

  const selectPrevious = () => setSelectedDepth(previousDepth);
  const selectNext = () => setSelectedDepth(nextDepth);

  return (
    <div className="explore">
      <div className="explore__stage">
        {loadScene3D ? (
          <ErrorBoundary
            fallback={({ reset }) => (
              <div className="explore__stage-error">
                <Fallback3D message="3D 海洋場景載入失敗，請重試。" onRetry={reset} />
              </div>
            )}
          >
            <Suspense
              fallback={
                <div className="explore__loading">
                  <Loading3D message="正在潛入 3D 海洋場景…" />
                </div>
              }
            >
              <OceanScene depth={selectedDepth.depth} creatureType={creatureType} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <div className="explore__preview">
            {depthPreview && (
              <img
                className="explore__preview-creature"
                src={`/species-thumbs/${depthPreview.image}`}
                alt={`${depthPreview.name} 的 3D 模型靜態預覽`}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            )}
            <div className="explore__preview-copy">
              <span className="explore__preview-kicker">Lightweight depth preview</span>
              <p className="explore__preview-species">
                {depthInfo.creatures.slice(0, 3).join(' · ')}
              </p>
              <button
                type="button"
                className="explore__preview-cta"
                onClick={() => setLoadScene3D(true)}
              >
                <Play size={15} aria-hidden="true" />
                載入 3D 海洋場景
              </button>
              <small>行動裝置先顯示輕量深度預覽，避免下載 Three.js 場景。</small>
            </div>
          </div>
        )}

        <div className="explore__shade" aria-hidden="true" />
        <div
          className="explore__beams"
          aria-hidden="true"
          style={{ '--beam-opacity': beamOpacity }}
        />

        <header className="explore__hud">
          <span className="eyebrow explore__hud-eyebrow">Immersive 3D Ocean Exploration</span>
          <h1 className="explore__hud-title">海洋深度探索</h1>
          <p className="explore__hud-sub">
            {loadScene3D
              ? '拖曳旋轉 · 滾輪縮放，滑動底部刻度切換深度'
              : '滑動底部刻度切換深度 · 載入 3D 後可拖曳旋轉'}
          </p>
        </header>

        <span className="explore__live">
          <span className="explore__live-dot" aria-hidden="true" />
          <span className="explore__live-label">
            {loadScene3D ? 'Live · 3D Ocean' : 'Preview · Static depth'}
          </span>
        </span>

        <aside
          className={`explore__panel ${panelOpen ? 'explore__panel--open' : ''}`}
          aria-label="當前深度資訊"
        >
          <button
            type="button"
            className="explore__panel-toggle"
            onClick={() => setPanelOpen((open) => !open)}
            aria-expanded={panelOpen}
            aria-controls="explore-panel"
          >
            <span className="explore__panel-toggle-copy">
              <span className="explore__panel-kicker">Depth information</span>
              <strong>
                {depthInfo.depth.toLocaleString('en-US')}m · {zoneParts.name}
              </strong>
            </span>
            <ChevronDown size={18} aria-hidden="true" />
          </button>

          <div className="explore__panel-body" id="explore-panel" aria-live="polite">
            <div className="explore__panel-inner">
              <div className="explore__zone">
                <h2 className="explore__zone-name">{zoneParts.name}</h2>
                {zoneParts.english && (
                  <small className="explore__zone-english">{zoneParts.english}</small>
                )}
              </div>

              <div className="explore__metrics">
                {telemetry.map(({ label, english, value, icon: Icon }) => (
                  <div className="explore__metric" key={label}>
                    <span className="explore__metric-icon" aria-hidden="true">
                      <Icon size={17} strokeWidth={1.7} />
                    </span>
                    <span className="explore__metric-copy">
                      <span className="explore__metric-label">
                        {label} <em>{english}</em>
                      </span>
                      <strong className="explore__metric-value">{value}</strong>
                    </span>
                  </div>
                ))}
              </div>

              <div className="explore__section">
                <h3 className="explore__section-title">環境介紹</h3>
                <p className="explore__environment">{depthInfo.environment}</p>
              </div>

              <div className="explore__section explore__creatures">
                <h3 className="explore__section-title">
                  <Fish size={14} aria-hidden="true" />
                  主要生物
                </h3>
                <div className="explore__creature-list">
                  {depthInfo.creatures.map((creature) => (
                    <span key={creature} className="explore__creature-tag">
                      {creature}
                    </span>
                  ))}
                </div>
              </div>

              <Button
                to={`/species?depth=${deepestZoneId}`}
                variant="ghost"
                size="small"
                className="explore__panel-link"
              >
                查看這一層的生物
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </aside>

        <div className="explore__dock">
          <div className="explore__dock-readout" aria-live="polite">
            <span className="explore__dock-kicker">Current depth</span>
            <strong>{depthInfo.depth.toLocaleString('en-US')}m</strong>
            <small>
              {zoneParts.name} · {String(currentIndex + 1).padStart(2, '0')} /{' '}
              {String(depths.length).padStart(2, '0')}
            </small>
          </div>

          <div className="explore__dock-selector">
            <DepthSelector
              depths={depths}
              selectedDepth={selectedDepth.depth}
              onSelect={setSelectedDepth}
            />
          </div>

          <div className="explore__dock-nav">
            <button
              type="button"
              onClick={selectPrevious}
              aria-label={`上一層：${previousDepth.depth}m ${previousDepth.zone}`}
              title={`${previousDepth.depth}m — ${previousDepth.zone}`}
            >
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={selectNext}
              aria-label={`下一層：${nextDepth.depth}m ${nextDepth.zone}`}
              title={`${nextDepth.depth}m — ${nextDepth.zone}`}
            >
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Explore;
