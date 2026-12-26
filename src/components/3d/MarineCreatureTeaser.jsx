import { Info, Play } from 'lucide-react';
import { getSpecies3DModel } from '../../data/species3D';
import { getModelAccuracy } from '../../utils/modelAccuracy';
import './MarineCreatureViewer.css';

// Lightweight static preview shown on phones before the Three.js viewer is
// requested. It keeps the accuracy disclosure and model credit visible without
// downloading the engine, GLB or comparison helpers.
const MarineCreatureTeaser = ({ species, onLoad3D }) => {
  const modelConfig = getSpecies3DModel(species.id);
  const modelAccuracy = getModelAccuracy(modelConfig);
  const thumbnail = modelConfig?.model
    ? `/species-thumbs/${modelConfig.model.split('/').pop().replace(/\.glb$/i, '.webp')}`
    : null;

  return (
    <div
      className="creature-viewer creature-viewer--teaser"
      aria-label="3D 生物模型檢視器（輕量預覽）"
      role="group"
      data-size-mode="display"
      data-viewer-teaser="true"
    >
      <div className="creature-viewer__header">
        <div className="creature-viewer__heading">
          <span className="creature-viewer__eyebrow">Interactive 3D specimen</span>
          <p className="creature-viewer__title">
            3D 模型
            <span
              className={`creature-viewer__accuracy-badge creature-viewer__accuracy-badge--${modelAccuracy.tone}`}
              data-model-accuracy={modelAccuracy.key}
            >
              {modelAccuracy.label}
            </span>
          </p>
          <p className="creature-viewer__model">{modelConfig?.modelName || '示意模型'}</p>
        </div>
      </div>

      <div className="creature-viewer__canvas creature-viewer__canvas--teaser">
        {thumbnail ? (
          <img
            className="creature-viewer__teaser-image"
            src={thumbnail}
            alt={`${species.name} 的 3D 模型靜態預覽`}
            loading="eager"
            decoding="async"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <span className="creature-viewer__teaser-symbol" aria-hidden="true">
            {species.image}
          </span>
        )}
        <div className="creature-viewer__teaser-overlay">
          <span className="creature-viewer__teaser-kicker">Lightweight preview</span>
          <p className="creature-viewer__teaser-copy">
            行動裝置先顯示輕量預覽，避免下載 3D 引擎與 GLB。
          </p>
          <button
            type="button"
            className="creature-viewer__teaser-cta"
            onClick={onLoad3D}
          >
            <Play size={15} aria-hidden="true" />
            載入互動 3D 模型
          </button>
          <small className="creature-viewer__teaser-note">
            載入後可使用旋轉、縮放與「真實尺寸對照」。
          </small>
        </div>
      </div>

      <div className="creature-viewer__hints">
        <p className="creature-viewer__hint">輕量預覽 · 載入 3D 後可拖曳旋轉</p>
        <p
          className={`creature-viewer__accuracy-note creature-viewer__accuracy-note--${modelAccuracy.tone}`}
        >
          <Info size={12} aria-hidden="true" />
          <span>
            {modelAccuracy.description}
            {modelAccuracy.referenceText ? `（${modelAccuracy.referenceText}）` : ''}
            {' '}展示比例已正規化，非真實尺寸。
          </span>
        </p>
        {modelConfig ? (
          <p className="creature-viewer__credit">
            3D 模型：{modelConfig.modelName} · {modelConfig.credit} · {modelConfig.license}
            {modelConfig.source && (
              <>
                {' · '}
                <a href={modelConfig.source} target="_blank" rel="noreferrer">
                  來源
                </a>
              </>
            )}
          </p>
        ) : (
          <p className="creature-viewer__credit creature-viewer__credit--placeholder">
            此物種尚未接入專屬 3D 模型，目前以通用模型示意。
          </p>
        )}
      </div>
    </div>
  );
};

export default MarineCreatureTeaser;
