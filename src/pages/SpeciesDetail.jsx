import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Box,
  ChevronRight,
  Globe2,
  Heart,
  Layers,
  Ruler,
  Shield,
  Smartphone,
  Utensils,
  Waves,
} from 'lucide-react';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';
import SpeciesCard from '../components/SpeciesCard/SpeciesCard';
import Loading3D from '../components/3d/Loading3D';
import MarineCreatureTeaser from '../components/3d/MarineCreatureTeaser';
import DepthGauge from '../components/DepthGauge/DepthGauge';
import Fallback3D from '../components/3d/Fallback3D';
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useARAvailability } from '../hooks/useARAvailability';
import { useFavorites } from '../hooks/useFavorites';
import { recordRecentlyViewed } from '../hooks/useRecentlyViewed';
import { speciesData } from '../data/speciesData';
import { getSpeciesScientificName } from '../data/speciesScientificNames';
import { getOceanLabels, getSpeciesOceans } from '../data/oceanTags';
import { getSpeciesCategoryLabel } from '../utils/species';
import { getDepthZoneIds } from '../utils/depth.js';
import { getCreatureTypeForSpecies, getSpecies3DModel } from '../data/species3D';
import './SpeciesDetail.css';

// Lazy load heavy 3D and AR bundles only when a detail page needs them.
const MarineCreatureViewer = lazy(() => import('../components/3d/MarineCreatureViewer'));
const ARScene = lazy(() => import('../components/ar/ARScene'));

const RANK_LABELS = {
  species: '種',
  subspecies: '亞種',
  genus: '屬',
  subgenus: '亞屬',
  family: '科',
  subfamily: '亞科',
  order: '目',
  suborder: '亞目',
  class: '綱',
  subclass: '亞綱',
  superclass: '總綱',
  infraclass: '下綱',
  superfamily: '總科',
  infraorder: '下目',
  variety: '變種',
  form: '型',
  phylum: '門',
  subphylum: '亞門',
  kingdom: '界',
  tribe: '族',
  complex: '種團',
  section: '組',
};

const AR_STATUS_COPY = {
  checking: {
    tone: 'dev',
    label: 'AR 體驗 · 開發中',
    description: '正在確認此裝置的 AR 與相機能力；確認前不會宣稱世界追蹤可用。',
  },
  webxr: {
    tone: 'ready',
    label: 'AR 體驗 · 支援 WebXR',
    description:
      '此裝置回報支援 WebXR 沉浸式 AR。進入後仍需授予相機權限，實際追蹤狀態會由 AR 場景回報。',
  },
  quicklook: {
    tone: 'ready',
    label: 'AR 體驗 · 支援 Quick Look',
    description:
      '此裝置回報支援 AR Quick Look。進入後仍需由系統偵測真實平面；若未完成，畫面會明確顯示。',
  },
  limited: {
    tone: 'dev',
    label: 'AR 體驗 · 開發中',
    description:
      '此裝置未回報原生 AR 追蹤能力。進入後會嘗試 8th Wall／相機平面備援；若沒有可用的世界追蹤，會如實顯示相機平面預覽或錯誤狀態。',
  },
  desktop: {
    tone: 'dev',
    label: 'AR 體驗 · 開發中',
    description:
      '桌面裝置不會啟動相機 AR。進入後可取得 QR Code 並在手機接續；世界追蹤仍屬實機驗證中的開發預覽。',
  },
  unavailable: {
    tone: 'dev',
    label: 'AR 體驗 · 開發中',
    description:
      '此環境缺少相機或安全連線，無法啟動 AR。你仍可使用 3D 模型檢視器，或在支援的裝置上前往 AR 入口。',
  },
};

const getRelatedSpecies = (species) => {
  if (!species) return [];

  const zones = new Set(getDepthZoneIds(species.depth));
  const oceans = new Set(getSpeciesOceans(species.habitat));

  return speciesData
    .filter((item) => item.id !== species.id)
    .map((item) => {
      let score = 0;
      if (item.category === species.category) score += 4;

      const sharedZones = getDepthZoneIds(item.depth).filter((zone) => zones.has(zone)).length;
      score += sharedZones * 2;

      const sharedOceans = getSpeciesOceans(item.habitat).filter((ocean) => oceans.has(ocean)).length;
      score += sharedOceans * 2;

      if (item.habitat === species.habitat) score += 2;
      return { item, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score || a.item.name.localeCompare(b.item.name, 'zh-Hant'),
    )
    .slice(0, 4)
    .map(({ item }) => item);
};

const canAutoLoadDetail3D = () => {
  if (typeof window === 'undefined') return true;
  if (navigator.connection?.saveData) return false;
  return !window.matchMedia('(max-width: 768px)').matches;
};

const SpeciesDetail = () => {
  const { id } = useParams();
  const species = speciesData.find((item) => item.id === id);
  const [showAR, setShowAR] = useState(false);
  const [loadDetail3D, setLoadDetail3D] = useState(canAutoLoadDetail3D);
  const reduceMotion = useReducedMotion();
  const arAvailability = useARAvailability();
  const { favorites, toggleFavorite } = useFavorites();
  const favorite = species ? favorites.includes(species.id) : false;

  const modeledSpecies = useMemo(
    () => speciesData.filter((item) => getSpecies3DModel(item.id)),
    [],
  );
  const relatedSpecies = useMemo(() => getRelatedSpecies(species), [species]);

  useDocumentTitle(species ? species.name : '找不到海洋生物');

  useEffect(() => {
    if (species?.id) recordRecentlyViewed(species.id);
  }, [species?.id]);

  if (!species) {
    return (
      <div className="species-detail">
        <div className="container">
          <div className="species-detail__not-found">
            <span className="species-detail__not-found-code" aria-hidden="true">404</span>
            <h1>找不到該海洋生物</h1>
            <p>這個生物可能尚未收錄，或連結已經失效。回到圖鑑，繼續探索其他物種。</p>
            <Button to="/species" variant="primary" size="medium">
              <ArrowLeft size={16} aria-hidden="true" />
              返回海洋生物
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const categoryLabel = getSpeciesCategoryLabel(species.category);
  const creatureType = getCreatureTypeForSpecies(species);
  const modelConfig = getSpecies3DModel(species.id);
  const oceanLabels = getOceanLabels(species.habitat);
  const aiQuestion = encodeURIComponent(`請介紹${species.name}的特色與生態角色`);
  const scientificName = getSpeciesScientificName(species.id);
  const scientificRank = scientificName?.rank ? RANK_LABELS[scientificName.rank] ?? scientificName.rank : null;
  const arStatus = AR_STATUS_COPY[arAvailability.state] ?? AR_STATUS_COPY.checking;
  const modelIndex = modeledSpecies.findIndex((item) => item.id === species.id);
  const previousModel = modelIndex > 0 ? modeledSpecies[modelIndex - 1] : null;
  const nextModel =
    modelIndex >= 0 && modeledSpecies.length > 1
      ? modeledSpecies[(modelIndex + 1) % modeledSpecies.length]
      : null;

  const profileFacts = [
    { icon: Layers, label: '生物分類', value: categoryLabel },
    { icon: ArrowDown, label: '棲息深度', value: species.depth },
    { icon: Waves, label: '棲息環境', value: species.habitat },
    { icon: Utensils, label: '食性', value: species.diet },
  ];

  return (
    <div className="species-detail">
      <div className="container">
        <nav className="species-detail__breadcrumb" aria-label="麵包屑">
          <Link to="/species">海洋生物</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link to={`/species?category=${encodeURIComponent(species.category)}`}>
            {categoryLabel}
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{species.name}</span>
        </nav>

        <motion.div
          {...(reduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 14 },
                animate: { opacity: 1, y: 0 },
                transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
              })}
        >
          <section className="species-detail__hero" aria-labelledby="species-name">
            <div className="species-detail__viewer-column">
              {loadDetail3D ? (
                <ErrorBoundary
                  key={species.id}
                  fallback={({ reset }) => (
                    <Fallback3D message="3D 模型載入失敗，請重試。" onRetry={reset} />
                  )}
                >
                  <Suspense
                    key={species.id}
                    fallback={
                      <div className="species-detail__viewer-loading">
                        <Loading3D message="正在載入 3D 模型…" />
                      </div>
                    }
                  >
                    <MarineCreatureViewer
                      key={species.id}
                      creatureType={creatureType}
                      speciesId={species.id}
                    />
                  </Suspense>
                </ErrorBoundary>
              ) : (
                <MarineCreatureTeaser
                  species={species}
                  onLoad3D={() => setLoadDetail3D(true)}
                />
              )}

              <div
                className={`species-detail__model-nav ${
                  modelConfig ? '' : 'species-detail__model-nav--placeholder'
                }`}
              >
                {modelConfig ? (
                  <>
                    <Button
                      to={previousModel ? `/species/${previousModel.id}` : undefined}
                      variant="secondary"
                      size="small"
                      className="species-detail__model-nav-button"
                      disabled={!previousModel}
                      aria-label={previousModel ? `上一個 3D 模型：${previousModel.name}` : '上一個 3D 模型'}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>{previousModel?.name ?? '上一個'}</span>
                    </Button>
                    <Link to="/3d-models" className="species-detail__model-nav-center">
                      <Box size={15} aria-hidden="true" />
                      <span>3D 圖鑑</span>
                      <small>{modelIndex + 1} / {modeledSpecies.length}</small>
                    </Link>
                    <Button
                      to={nextModel ? `/species/${nextModel.id}` : undefined}
                      variant="secondary"
                      size="small"
                      className="species-detail__model-nav-button"
                      aria-label={nextModel ? `下一個 3D 模型：${nextModel.name}` : '下一個 3D 模型'}
                    >
                      <span>{nextModel?.name ?? '下一個'}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="species-detail__model-nav-note">此物種尚未接入專屬 3D 模型</span>
                    <Link to="/3d-models" className="species-detail__model-nav-center">
                      <Box size={15} aria-hidden="true" />
                      <span>瀏覽 3D 圖鑑</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            </div>

            <aside className="species-detail__info" aria-label="物種介紹">
              <div className="species-detail__title-block">
                <span className="eyebrow species-detail__eyebrow">
                  {categoryLabel} · {species.depth}
                </span>
                <h1 className="species-detail__name" id="species-name">{species.name}</h1>
                <p className="species-detail__english">{species.englishName}</p>
                <p className="species-detail__scientific">
                  <span className="species-detail__scientific-label">學名</span>
                  {scientificName ? (
                    <span className="species-detail__scientific-value" lang="la">
                      <em>{scientificName.name}</em>
                      {scientificRank && scientificName.rank !== 'species' && (
                        <span className="species-detail__scientific-rank" title={`分類階層：${scientificRank}`}>
                          {scientificRank}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="species-detail__scientific-pending">資料待考證</span>
                  )}
                </p>
              </div>

              <div className="species-detail__ar-block">
                <div className="species-detail__actions">
                  <Button
                    variant="primary"
                    size="large"
                    onClick={() => setShowAR(true)}
                    className="species-detail__ar-button"
                    aria-label={`進入 AR 體驗：${species.name}`}
                  >
                    <Smartphone size={19} aria-hidden="true" />
                    進入 AR 體驗
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Button>
                  <Button
                    to={`/ai?q=${aiQuestion}`}
                    variant="secondary"
                    size="large"
                    className="species-detail__ai-button"
                    aria-label={`問 AI：認識 ${species.name}`}
                  >
                    <Bot size={18} aria-hidden="true" />
                    問 AI
                  </Button>
                  <Button
                    variant="secondary"
                    size="large"
                    className="species-detail__favorite-button"
                    aria-pressed={favorite}
                    aria-label={favorite ? `取消收藏 ${species.name}` : `收藏 ${species.name}`}
                    onClick={() => toggleFavorite(species.id)}
                  >
                    <Heart
                      size={18}
                      aria-hidden="true"
                      fill={favorite ? 'currentColor' : 'none'}
                    />
                    {favorite ? '已收藏' : '收藏'}
                  </Button>
                </div>

                <div
                  className={`species-detail__ar-status species-detail__ar-status--${arStatus.tone}`}
                  data-ar-status={arAvailability.state}
                  role="status"
                >
                  <span className="species-detail__ar-dot" aria-hidden="true" />
                  <div>
                    <strong className="species-detail__ar-title">{arStatus.label}</strong>
                    <p className="species-detail__ar-note">{arStatus.description}</p>
                  </div>
                </div>
              </div>

              <dl className="species-detail__profile">
                {profileFacts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="species-detail__profile-item">
                    <dt>
                      <Icon size={14} aria-hidden="true" />
                      {label}
                    </dt>
                    <dd>{value}</dd>
                  </div>
                ))}
                <div className="species-detail__profile-item species-detail__profile-item--wide">
                  <dt>
                    <Globe2 size={14} aria-hidden="true" />
                    海域分布
                  </dt>
                  <dd>
                    {oceanLabels.length > 0 ? (
                      <span className="species-detail__ocean-tags">
                        {oceanLabels.map((label) => (
                          <span key={label} className="species-detail__ocean-tag">
                            {label}
                          </span>
                        ))}
                      </span>
                    ) : (
                      '資料未標示'
                    )}
                  </dd>
                </div>
              </dl>

              <section className="species-detail__science" aria-labelledby="science-title">
                <div className="species-detail__section-heading">
                  <span className="species-detail__section-kicker">About this species</span>
                  <h2 className="species-detail__section-title" id="science-title">科普介紹</h2>
                </div>
                <p className="species-detail__description">{species.detailedDescription}</p>
              </section>

              <div className="species-detail__quick-stats" aria-label="體型與保育狀況">
                <div>
                  <Ruler size={15} aria-hidden="true" />
                  <span>體型</span>
                  <strong>{species.size}</strong>
                </div>
                <div>
                  <Shield size={15} aria-hidden="true" />
                  <span>保育狀況</span>
                  <strong>{species.conservation}</strong>
                </div>
              </div>

            </aside>
          </section>

          <section className="species-detail__supplement" aria-label="更多物種資訊">
            <Card variant="glass" className="species-detail__extra-card species-detail__facts-card">
              <div className="species-detail__section-heading">
                <span className="species-detail__section-kicker">Interesting facts</span>
                <h2 className="species-detail__section-title">有趣事實</h2>
              </div>
              <ul className="species-detail__facts">
                {species.facts.map((fact, index) => (
                  <li key={fact} className="species-detail__fact">
                    <span className="species-detail__fact-index" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card variant="glass" className="species-detail__extra-card species-detail__depth-card">
              <div className="species-detail__section-heading">
                <span className="species-detail__section-kicker">Depth position</span>
                <h2 className="species-detail__section-title">深度位置</h2>
              </div>
              <p className="species-detail__depth-caption">此物種的生存深度：{species.depth}</p>
              <DepthGauge depth={species.depth} />
            </Card>
          </section>

          {relatedSpecies.length > 0 && (
            <section className="species-detail__related" aria-labelledby="related-title">
              <div className="species-detail__related-head">
                <div>
                  <span className="eyebrow species-detail__related-eyebrow">Continue exploring</span>
                  <h2 className="species-detail__related-title" id="related-title">相關海洋生物</h2>
                  <p className="species-detail__related-copy">
                    從相同分類、相近深度與海域，繼續認識這些海洋生命。
                  </p>
                </div>
                <Link to="/species" className="species-detail__all-link">
                  查看全部物種
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <div className="species-detail__related-grid">
                {relatedSpecies.map((item) => (
                  <SpeciesCard key={item.id} species={item} />
                ))}
              </div>
            </section>
          )}
        </motion.div>
      </div>

      {showAR &&
        createPortal(
          <Suspense
            fallback={
              <div className="species-detail__ar-loading">
                <Loading3D message="正在載入 AR 體驗…" />
              </div>
            }
          >
            <ARScene speciesId={id} onClose={() => setShowAR(false)} />
          </Suspense>,
          document.body,
        )}
    </div>
  );
};

export default SpeciesDetail;
