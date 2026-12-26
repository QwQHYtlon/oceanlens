import { lazy, Suspense, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  Info,
  Move,
  Smartphone,
  ZoomIn,
} from 'lucide-react';
import Button from '../components/Button/Button';
import PageIntro from '../components/PageIntro/PageIntro';
import Loading3D from '../components/3d/Loading3D';
import Fallback3D from '../components/3d/Fallback3D';
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { speciesData } from '../data/speciesData';
import { getARModelData } from '../data/arModels';
import { getSpeciesModelAccuracy } from '../utils/modelAccuracy';
import './ARHub.css';

const MarineCreatureViewer = lazy(() => import('../components/3d/MarineCreatureViewer'));
const ARScene = lazy(() => import('../components/ar/ARScene'));

const FEATURED_IDS = ['whale', 'manta-ray', 'turtle', 'jellyfish', 'coral', 'orca'];

const getSpecies = (id) => speciesData.find((species) => species.id === id);

const ARHub = () => {
  useDocumentTitle('AR 體驗');
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryId = searchParams.get('species');
  const initialId =
    (queryId && getSpecies(queryId)?.id) ||
    (id && getSpecies(id)?.id) ||
    FEATURED_IDS[0];
  const [showAR, setShowAR] = useState(false);
  const selectedSpecies = getSpecies(initialId) ?? getSpecies(FEATURED_IDS[0]);
  const hasARModel = Boolean(getARModelData(selectedSpecies.id));
  const modelAccuracy = getSpeciesModelAccuracy(selectedSpecies.id);
  const featuredSpecies = FEATURED_IDS.map(getSpecies).filter(Boolean);

  const handleSelect = (speciesId) => {
    setSearchParams({ species: speciesId }, { replace: true });
  };

  return (
    <div className="ar-hub">
      <div className="container">
        <PageIntro
          eyebrow="WebAR experience"
          title="把海洋，放進你的空間。"
          description="用手機或平板開啟相機，把喜愛的海洋生物放在桌面、地板或任何有紋理的地面。靠近一點，從牠的真實比例重新認識海洋。"
        >
          <div className="ar-hub__intro-badge">
            <span className="ar-hub__intro-icon">
              <Smartphone size={17} aria-hidden="true" />
            </span>
            <div>
              <span>WebAR · 8th Wall SLAM</span>
              <strong>手機與平板皆可體驗</strong>
            </div>
          </div>
        </PageIntro>

        <div className="ar-hub__picker" role="group" aria-label="選擇 AR 展示的海洋生物">
          <span className="ar-hub__picker-label">Choose a specimen</span>
          <div className="ar-hub__picker-list">
            {featuredSpecies.map((species) => {
              const active = species.id === selectedSpecies.id;
              return (
                <button
                  key={species.id}
                  type="button"
                  className={`ar-hub__chip ${active ? 'ar-hub__chip--active' : ''}`}
                  onClick={() => handleSelect(species.id)}
                  aria-pressed={active}
                >
                  <span aria-hidden="true">{species.image}</span>
                  {species.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="ar-hub__layout">
          <section className="ar-hub__stage" aria-label={`${selectedSpecies.name} 的 3D 預覽`}>
            <div className="ar-hub__stage-hud">
              <span className="ar-hub__stage-label">WebAR specimen · 3D preview</span>
              <span className="ar-hub__stage-live">
                <span aria-hidden="true" />
                Live 3D
              </span>
            </div>

            <div className="ar-hub__stage-rings" aria-hidden="true">
              <span />
              <span />
            </div>

            <div className="ar-hub__stage-viewer">
              <ErrorBoundary
                fallback={({ reset }) => (
                  <Fallback3D
                    message="3D 預覽載入失敗，你仍然可以嘗試開啟 AR。"
                    onRetry={reset}
                  />
                )}
              >
                <Suspense
                  fallback={
                    <div className="ar-hub__stage-loading">
                      <Loading3D message="正在準備 AR 生物模型…" />
                    </div>
                  }
                >
                  <MarineCreatureViewer
                    speciesId={selectedSpecies.id}
                    creatureType="fish"
                    variant="hero"
                  />
                </Suspense>
              </ErrorBoundary>
            </div>

            <div className="ar-hub__stage-foot">
              <span>
                {selectedSpecies.image} {selectedSpecies.name}
              </span>
              <span>3D 預覽 · 拖曳可旋轉</span>
            </div>
          </section>

          <aside className="ar-hub__panel">
            <span className="eyebrow ar-hub__panel-eyebrow">Selected specimen</span>
            <h2 className="ar-hub__panel-title">{selectedSpecies.name}</h2>
            <p className="ar-hub__panel-english">{selectedSpecies.englishName}</p>
            <p className="ar-hub__panel-description">{selectedSpecies.description}</p>

            <p
              className={`ar-hub__accuracy ar-hub__accuracy--${modelAccuracy.tone}`}
              data-model-accuracy={modelAccuracy.key}
            >
              <span className="ar-hub__accuracy-label">{modelAccuracy.label}</span>
              <span>
                {modelAccuracy.referenceText
                  ? `${modelAccuracy.referenceText}，非本物種精確形態。`
                  : modelAccuracy.description}
              </span>
              <span className="ar-hub__accuracy-scale">展示比例非真實尺寸</span>
            </p>

            <dl className="ar-hub__meta">
              <div>
                <dt>生存深度</dt>
                <dd>{selectedSpecies.depth}</dd>
              </div>
              <div>
                <dt>棲息地</dt>
                <dd>{selectedSpecies.habitat}</dd>
              </div>
            </dl>

            <Button
              variant="primary"
              size="large"
              onClick={() => setShowAR(true)}
              className="ar-hub__launch"
              aria-label={`開始 ${selectedSpecies.name} 的 AR 體驗`}
            >
              <Smartphone size={18} aria-hidden="true" />
              開始 AR 體驗
              <ArrowRight size={17} aria-hidden="true" />
            </Button>

            <div className="ar-hub__launch-note">
              <Info size={14} aria-hidden="true" />
              <p>
                {hasARModel
                  ? '手機會開啟相機 AR；桌面電腦會顯示 QR Code，掃描後在手機接續。'
                  : '此物種以示意模型呈現 AR 體驗。'}
              </p>
            </div>

            <Link to={`/species/${selectedSpecies.id}`} className="ar-hub__profile-link">
              <Eye size={15} aria-hidden="true" />
              先看完整物種資料
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </aside>
        </div>

        <div className="ar-hub__steps">
          <div className="ar-hub__steps-head">
            <span className="eyebrow">Before you place it</span>
            <h2>三個步驟，開始觀察。</h2>
          </div>
          <ol className="ar-hub__steps-list">
            <li className="ar-hub__step">
              <span className="ar-hub__step-number" aria-hidden="true">01</span>
              <span className="ar-hub__step-icon" aria-hidden="true">
                <Camera size={19} />
              </span>
              <h3>允許相機與動作權限</h3>
              <p>點擊「開始 AR 體驗」後，依瀏覽器提示允許使用。iOS Safari 請使用一般分頁。</p>
            </li>
            <li className="ar-hub__step">
              <span className="ar-hub__step-number" aria-hidden="true">02</span>
              <span className="ar-hub__step-icon" aria-hidden="true">
                <Move size={19} />
              </span>
              <h3>慢慢掃描有紋理的地面</h3>
              <p>將鏡頭稍微朝下，對準地板或桌面。緩慢左右移動，讓系統找到可以放置模型的平面。</p>
            </li>
            <li className="ar-hub__step">
              <span className="ar-hub__step-number" aria-hidden="true">03</span>
              <span className="ar-hub__step-icon" aria-hidden="true">
                <ZoomIn size={19} />
              </span>
              <h3>靠近、旋轉，從各角度觀察</h3>
              <p>模型就位後，單指拖曳可旋轉、雙指可縮放，輕點地面可重新定位。</p>
            </li>
          </ol>
        </div>

        <div className="ar-hub__compatibility">
          <CheckCircle2 size={17} aria-hidden="true" />
          <p>
            AR 體驗需要 HTTPS 與相機權限。首次使用會下載 8th Wall 世界追蹤引擎；
            若裝置不支援，系統會嘗試 WebXR、AR Quick Look 或相機平面預覽。
          </p>
        </div>
      </div>

      {showAR &&
        createPortal(
          <Suspense
            fallback={
              <div className="ar-hub__overlay-loading">
                <Loading3D message="正在載入 AR 體驗…" />
              </div>
            }
          >
            <ARScene speciesId={selectedSpecies.id} onClose={() => setShowAR(false)} />
          </Suspense>,
          document.body,
        )}
    </div>
  );
};

export default ARHub;
