import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import { Info, RefreshCw, RotateCcw } from 'lucide-react';
import MarineCreature from './MarineCreature';
import CameraController from './CameraController';
import Fallback3D from './Fallback3D';
import { getSpecies3DModel } from '../../data/species3D';
import { getModelAccuracy } from '../../utils/modelAccuracy';
import './MarineCreatureViewer.css';

const FALLBACK_CAMERA = {
  position: [0, 0, 5],
  target: [0, 0, 0],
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
  const cloned = useMemo(() => scene.clone(true), [scene]);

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
      <primitive object={cloned} position={fit.offset} />
    </group>
  );
};

const CreatureScene = ({ creatureType, speciesId, autoRotate, resetSignal }) => {
  const modelConfig = getSpecies3DModel(speciesId);
  const camera = modelConfig?.camera ?? FALLBACK_CAMERA;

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
        <Suspense fallback={<ModelLoading />}>
          <GltfModel
            url={modelConfig.model}
            scale={modelConfig.scale}
            rotation={modelConfig.rotation}
          />
        </Suspense>
      ) : (
        <MarineCreature type={creatureType} scale={2} position={[0, 0, 0]} />
      )}
    </>
  );
};

const MarineCreatureViewer = ({ creatureType = 'fish', speciesId, variant = 'default' }) => {
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const isHero = variant === 'hero';
  const [error, setError] = useState(false);
  const modelConfig = getSpecies3DModel(speciesId);
  const modelAccuracy = getModelAccuracy(modelConfig);
  const [dpr] = useState(() => {
    if (typeof window === 'undefined') return [1, 2];
    return window.matchMedia('(max-width: 768px)').matches ? [1, 1.5] : [1, 2];
  });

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
          />
        </Canvas>
      </div>

      {!isHero && (
        <div className="creature-viewer__hints">
          <p className="creature-viewer__hint">拖曳以旋轉 · 滾輪或雙指縮放</p>
          <p className={`creature-viewer__accuracy-note creature-viewer__accuracy-note--${modelAccuracy.tone}`}>
            <Info size={12} aria-hidden="true" />
            <span>
              {modelAccuracy.description}
              {modelAccuracy.referenceText ? `（${modelAccuracy.referenceText}）` : ''}
              {' '}展示比例已正規化，非真實尺寸。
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
