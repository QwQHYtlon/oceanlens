import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import { Info, RefreshCw, RotateCcw, Ruler } from 'lucide-react';
import MarineCreature from './MarineCreature';
import CameraController from './CameraController';
import Fallback3D from './Fallback3D';
import SizeReference from './SizeReference';
import { getSpecies3DModel } from '../../data/species3D';
import { speciesData } from '../../data/speciesData';
import {
  formatMeters,
  getComparisonLayout,
  getSizeReference,
  parseSpeciesSize,
} from '../../utils/speciesSize';
import { getModelAccuracy } from '../../utils/modelAccuracy';
import './MarineCreatureViewer.css';

const FALLBACK_CAMERA = {
  position: [0, 0, 5],
  target: [0, 0, 0],
};

// A wider 3/4 view leaves room for both the animal and the reference figure.
const COMPARE_CAMERA = {
  position: [4.6, 1.75, 4.8],
  target: [0.35, 0.95, 0],
};

const ModelLoading = () => {
  const ref = useRef(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.45;
  });

  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.65, 1]} />
      <meshBasicMaterial color="#64d2ff" wireframe transparent opacity={0.3} />
    </mesh>
  );
};

const GltfModel = ({ url, scale = 1, rotation = [0, 0, 0] }) => {
  const { scene } = useGLTF(url);

  // Skinned models (e.g. clownfish) must keep their original skeleton. A plain
  // scene.clone(true) leaves their bones at raw scale, so reuse the cached
  // scene for those and apply transforms on the wrapper groups only.
  const cloned = useMemo(() => {
    let hasSkinnedMesh = false;
    scene.traverse((object) => {
      if (object.isSkinnedMesh) hasSkinnedMesh = true;
    });
    return hasSkinnedMesh ? scene : scene.clone(true);
  }, [scene]);

  // Center every asset and normalize its longest side to 2 display units.
  // Coral scans are already normalized (~2 units); low-poly pack assets use
  // real-world metres and range from 0.3 m to 25 m.
  const fit = useMemo(() => {
    const box = new Box3().setFromObject(cloned);
    if (box.isEmpty()) return { offset: [0, 0, 0], normalize: 1 };

    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const longest = Math.max(size.x, size.y, size.z);
    return {
      offset: [-center.x, -box.min.y, -center.z],
      normalize: longest > 0 ? 2 / longest : 1,
    };
  }, [cloned]);

  return (
    <group scale={scale * fit.normalize} rotation={rotation}>
      <group position={fit.offset}>
        <primitive object={cloned} />
      </group>
    </group>
  );
};

const CreatureScene = ({
  creatureType,
  speciesId,
  autoRotate,
  resetSignal,
  compareMode,
  comparisonLayout,
  sizeReference,
}) => {
  const modelConfig = getSpecies3DModel(speciesId);
  const camera = compareMode ? COMPARE_CAMERA : modelConfig?.camera ?? FALLBACK_CAMERA;
  const animalScale = compareMode ? comparisonLayout?.animalGroupScale ?? 1 : 1;

  return (
    <>
      <CameraController
        position={camera.position}
        target={camera.target}
        autoRotate={autoRotate}
        autoRotateSpeed={2}
        resetSignal={resetSignal}
        enableDamping={false}
      />
      <ambientLight intensity={0.95} />
      <hemisphereLight args={['#e8fffb', '#03111f', 0.75]} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} />
      <pointLight position={[-3, 2, 3]} intensity={1.1} color="#48cae4" />

      {modelConfig ? (
        <group position={compareMode ? [-0.45, 0, 0] : [0, 0, 0]}>
          <group scale={animalScale}>
            <Suspense fallback={<ModelLoading />}>
              <GltfModel
                url={modelConfig.model}
                scale={modelConfig.scale}
                rotation={modelConfig.rotation}
              />
            </Suspense>
          </group>
        </group>
      ) : (
        <MarineCreature type={creatureType} scale={2} position={[0, 0, 0]} />
      )}

      {compareMode && comparisonLayout && sizeReference && (
        <SizeReference
          reference={sizeReference}
          displayHeight={comparisonLayout.referenceDisplayHeight}
        />
      )}
    </>
  );
};

const MarineCreatureViewer = ({ creatureType = 'fish', speciesId, variant = 'default' }) => {
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [compareMode, setCompareMode] = useState(false);
  const isHero = variant === 'hero';
  const [error, setError] = useState(false);
  const modelConfig = getSpecies3DModel(speciesId);
  const modelAccuracy = getModelAccuracy(modelConfig);
  const species = speciesData.find((item) => item.id === speciesId);
  const sizeInfo = useMemo(() => parseSpeciesSize(species?.size, species?.name), [species]);
  const sizeReference = getSizeReference(sizeInfo);
  const comparisonLayout = getComparisonLayout(sizeInfo, sizeReference);
  const canCompare = Boolean(sizeInfo.usable && sizeReference && comparisonLayout);
  const [dpr] = useState(() => {
    if (typeof window === 'undefined') return [1, 2];
    return window.matchMedia('(max-width: 768px)').matches ? [1, 1.5] : [1, 2];
  });

  const toggleCompareMode = () => {
    if (!canCompare) return;
    setCompareMode((value) => {
      const next = !value;
      if (next) setAutoRotate(false);
      return next;
    });
    setResetSignal((value) => value + 1);
  };

  if (error) {
    return (
      <Fallback3D
        message="3D 模型載入失敗，請確認瀏覽器支援 WebGL。"
        onRetry={() => setError(false)}
      />
    );
  }

  return (
    <div
      className={`creature-viewer ${isHero ? 'creature-viewer--hero' : ''}`.trim()}
      aria-label="3D 生物模型檢視器"
      role="group"
      data-size-mode={compareMode ? 'real' : 'display'}
    >
      {!isHero && (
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
            <p className="creature-viewer__model">
              {modelConfig ? modelConfig.modelName : '示意模型'}
            </p>
          </div>

          <div className="creature-viewer__controls" role="group" aria-label="3D 模型視角控制">
            <button
              type="button"
              className={`creature-viewer__control creature-viewer__toggle ${
                autoRotate ? 'creature-viewer__toggle--active' : ''
              }`}
              onClick={() => setAutoRotate((value) => !value)}
              aria-pressed={autoRotate}
              aria-label={autoRotate ? 'Auto Rotate：關閉自動旋轉' : 'Auto Rotate：開啟自動旋轉'}
              title={autoRotate ? '停止自動旋轉' : '開啟自動旋轉'}
            >
              <RefreshCw size={14} aria-hidden="true" />
              Auto Rotate
            </button>
            <button
              type="button"
              className={`creature-viewer__control creature-viewer__compare-toggle ${
                compareMode ? 'creature-viewer__toggle--active' : ''
              }`}
              onClick={toggleCompareMode}
              disabled={!canCompare}
              aria-pressed={compareMode}
              aria-label={
                compareMode
                  ? '切換回展示比例'
                  : '真實尺寸對照模式：以實際體長上限等比例顯示'
              }
              title={
                canCompare
                  ? compareMode
                    ? '切換回展示比例'
                    : `真實尺寸對照：以 ${formatMeters(sizeInfo.comparisonMeters)} 作為${sizeInfo.label}對照上限`
                  : '此物種為群落尺度或缺少單一長度，無法換算真實比例'
              }
            >
              <Ruler size={14} aria-hidden="true" />
              {compareMode ? '展示比例' : '真實尺寸對照'}
            </button>
            <button
              type="button"
              className="creature-viewer__control creature-viewer__reset"
              onClick={() => setResetSignal((value) => value + 1)}
              aria-label="Reset Camera：重設相機視角"
              title="重設相機到預設視角"
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset Camera
            </button>
          </div>
        </div>
      )}

      <div className="creature-viewer__canvas">
        {!isHero && compareMode && canCompare && (
          <div className="creature-viewer__compare-hud" role="status">
            <span className="creature-viewer__compare-pill">1:1 真實尺寸對照</span>
            <span>
              實際{sizeInfo.label} {sizeInfo.text} · 以 {formatMeters(sizeInfo.comparisonMeters)} 對照
            </span>
            <span className="creature-viewer__compare-ref">參考：{sizeReference.label}</span>
          </div>
        )}
        <Canvas
          dpr={dpr}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%' }}
          onError={() => setError(true)}
        >
          <CreatureScene
            creatureType={creatureType}
            speciesId={speciesId}
            autoRotate={autoRotate}
            resetSignal={resetSignal}
            compareMode={compareMode}
            comparisonLayout={comparisonLayout}
            sizeReference={sizeReference}
          />
        </Canvas>
      </div>

      {!isHero && (
        <div className="creature-viewer__hints">
          <p className="creature-viewer__hint">
            {compareMode
              ? '1:1 真實尺寸對照 · 拖曳可旋轉觀察 · 滾輪或雙指縮放'
              : '拖曳以旋轉 · 滾輪或雙指縮放'}
          </p>
          <p className={`creature-viewer__accuracy-note creature-viewer__accuracy-note--${modelAccuracy.tone}`}>
            <Info size={12} aria-hidden="true" />
            <span>
              {modelAccuracy.description}
              {modelAccuracy.referenceText ? `（${modelAccuracy.referenceText}）` : ''}
              {' '}
              {compareMode
                ? `真實尺寸對照：以${sizeInfo.label}上限 ${formatMeters(sizeInfo.comparisonMeters)} 等比例顯示。`
                : '展示比例已正規化，非真實尺寸。'}
            </span>
          </p>
          {modelConfig ? (
            <p className="creature-viewer__credit">
              3D 模型：{modelConfig.modelName} · {modelConfig.credit} ·{' '}
              {modelConfig.license}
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
      )}
    </div>
  );
};

export default MarineCreatureViewer;
