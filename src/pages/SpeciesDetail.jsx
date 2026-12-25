import { useMemo, useState, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Box, Ruler, Utensils, Shield, Smartphone } from 'lucide-react';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';
import Loading3D from '../components/3d/Loading3D';
import DepthGauge from '../components/DepthGauge/DepthGauge';
import Fallback3D from '../components/3d/Fallback3D';
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { speciesData } from '../data/speciesData';
import { getOceanLabels } from '../data/oceanTags';
import { getCreatureTypeForSpecies, getSpecies3DModel } from '../data/species3D';
import { getARModelData } from '../data/arModels';
import './SpeciesDetail.css';

// Lazy load heavy 3D and AR bundles only when a detail page needs them.
const MarineCreatureViewer = lazy(() => import('../components/3d/MarineCreatureViewer'));
const ARScene = lazy(() => import('../components/ar/ARScene'));

const SpeciesDetail = () => {
  const { id } = useParams();
  const species = speciesData.find((item) => item.id === id);
  const [showAR, setShowAR] = useState(false);
  const hasARModel = species ? Boolean(getARModelData(species.id)) : false;
  const modelConfig = species ? getSpecies3DModel(species.id) : null;
  const modeledSpecies = useMemo(
    () => speciesData.filter((item) => getSpecies3DModel(item.id)),
    [],
  );
  const modelIndex = species
    ? modeledSpecies.findIndex((item) => item.id === species.id)
    : -1;
  const previousModel = modelIndex > 0 ? modeledSpecies[modelIndex - 1] : null;
  const nextModel =
    modelIndex >= 0 && modeledSpecies.length > 1
      ? modeledSpecies[(modelIndex + 1) % modeledSpecies.length]
      : null;
  useDocumentTitle(species ? species.name : '找不到海洋生物');

  if (!species) {
    return (
      <div className="species-detail">
        <div className="container">
          <div className="species-detail__not-found">
            <h2>找不到該海洋生物</h2>
            <p>這個生物可能尚未收錄，或連結已經失效。</p>
            <Button to="/species" variant="primary" size="medium">
              <ArrowLeft size={16} />
              返回海洋生物
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const creatureType = getCreatureTypeForSpecies(species);
  const oceanLabels = getOceanLabels(species.habitat);

  return (
    <div className="species-detail">
      <div className="container">
        <div className="species-detail__back">
          <Button to="/species" variant="ghost" size="small">
            <ArrowLeft size={16} aria-hidden="true" />
            返回
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="species-detail__header">
            <div className="species-detail__emoji" aria-hidden="true">
              {species.image}
            </div>
            <div className="species-detail__titles">
              <h1 className="species-detail__name">{species.name}</h1>
              <p className="species-detail__english">{species.englishName}</p>
            </div>
          </div>

          <div className="species-detail__content">
            <div className="species-detail__main">
              <div className="species-detail__viewer-actions">
                <ErrorBoundary
                  fallback={({ reset }) => (
                    <Fallback3D message="3D 模型載入失敗，請重試。" onRetry={reset} />
                  )}
                >
                  <Suspense
                    fallback={
                      <div className="species-detail__viewer-loading">
                        <Loading3D message="正在載入 3D 模型…" />
                      </div>
                    }
                  >
                    <MarineCreatureViewer creatureType={creatureType} speciesId={species.id} />
                  </Suspense>
                </ErrorBoundary>

                <Button
                  variant="primary"
                  size="medium"
                  onClick={() => setShowAR(true)}
                  className="species-detail__ar-button"
                  aria-label={hasARModel ? '開啟 AR 探索' : '開啟 AR 示意模型'}
                  title={
                    hasARModel
                      ? '以 AR 查看此物種的專屬模型'
                      : '此物種尚無專屬 AR 模型，將以通用模型示意'
                  }
                  data-has-ar={hasARModel ? 'true' : 'false'}
                >
                  <Smartphone size={18} aria-hidden="true" />
                  {hasARModel ? 'AR 探索' : 'AR 示意'}
                </Button>
              </div>

              <div className={`species-detail__model-nav ${modelConfig ? '' : 'species-detail__model-nav--placeholder'}`}>
                {modelConfig ? (
                  <>
                    <Button
                      to={`/species/${previousModel?.id}`}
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
                      to={`/species/${nextModel?.id}`}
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

              <Card variant="glass" className="species-detail__card">
                <h2 className="species-detail__section-title">詳細介紹</h2>
                <p className="species-detail__description">{species.detailedDescription}</p>
              </Card>

              <Card variant="glass" className="species-detail__card">
                <h2 className="species-detail__section-title">基本資訊</h2>
                <div className="species-detail__info">
                  <div className="species-detail__info-item">
                    <Ruler className="species-detail__info-icon" aria-hidden="true" />
                    <div>
                      <div className="species-detail__info-label">體型</div>
                      <div className="species-detail__info-value">{species.size}</div>
                    </div>
                  </div>

                  <div className="species-detail__info-item">
                    <Utensils className="species-detail__info-icon" aria-hidden="true" />
                    <div>
                      <div className="species-detail__info-label">食性</div>
                      <div className="species-detail__info-value">{species.diet}</div>
                    </div>
                  </div>

                  <div className="species-detail__info-item">
                    <Shield className="species-detail__info-icon" aria-hidden="true" />
                    <div>
                      <div className="species-detail__info-label">保育狀況</div>
                      <div className="species-detail__info-value">{species.conservation}</div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="species-detail__sidebar">
              <Card variant="glass" className="species-detail__card">
                <h2 className="species-detail__section-title">棲息環境</h2>
                <div className="species-detail__meta">
                  <div className="species-detail__meta-item">
                    <span className="species-detail__meta-label">生存深度</span>
                    <span className="species-detail__meta-value">{species.depth}</span>
                  </div>
                  <div className="species-detail__meta-item">
                    <span className="species-detail__meta-label">棲息地</span>
                    <span className="species-detail__meta-value">{species.habitat}</span>
                  </div>
                  <div className="species-detail__meta-item">
                    <span className="species-detail__meta-label">大洋分布</span>
                    <span className="species-detail__ocean-tags">
                      {oceanLabels.map((label) => (
                        <span key={label} className="species-detail__ocean-tag">
                          {label}
                        </span>
                      ))}
                    </span>
                  </div>
                  <div className="species-detail__meta-item">
                    <span className="species-detail__meta-label">分類</span>
                    <span className="species-detail__meta-value">{species.category}</span>
                  </div>
                </div>
              </Card>

              <Card variant="glass" className="species-detail__card">
                <h2 className="species-detail__section-title">深度位置</h2>
                <DepthGauge depth={species.depth} />
              </Card>

              <Card variant="glass" className="species-detail__card">
                <h2 className="species-detail__section-title">有趣事實</h2>
                <ul className="species-detail__facts">
                  {species.facts.map((fact) => (
                    <li key={fact} className="species-detail__fact">
                      {fact}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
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
