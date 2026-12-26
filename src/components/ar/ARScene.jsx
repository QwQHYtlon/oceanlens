import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Check, Crosshair, ScanLine, X } from 'lucide-react';
import PlaneARController from './PlaneARController';
import ARError from './ARError';
import ARFallback from './ARFallback';
import ARPermission from './ARPermission';
import ARInfoCard from './ARInfoCard';
import ARControls from './ARControls';
import { getARModelData, getARModelInfo } from '../../data/arModels';
import { speciesData } from '../../data/speciesData';
import { getSpeciesModelAccuracy } from '../../utils/modelAccuracy';
import { parseSpeciesSize } from '../../utils/speciesSize';
import './ARScene.css';

const detectMobileOrTablet = () => {
  if (typeof navigator === 'undefined') return false;
  const userAgent = navigator.userAgent || '';
  const isIPadOS = /Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1;
  return /android|iphone|ipad|ipod|mobile|tablet/i.test(userAgent) || isIPadOS;
};

const INITIAL_CONTROLLER_STATUS = {
  engine: 'camera',
  isLoaded: false,
  isTracking: false,
  loadingStep: '正在啟動 AR…',
  loadingTimeout: false,
  cameraState: 'idle',
  waitingForCameraStart: false,
  quickLookReady: false,
};

const INITIAL_CONTROL_STATE = {
  autoRotate: true,
  scale: 1,
  rotation: 0,
  trueSize: false,
  trueSizeAvailable: false,
  comparisonMeters: null,
  sizeText: '',
  sizeLabel: '體長',
  trueSizeViewDistance: null,
};

const getChromeStatus = (phase, controllerStatus) => {
  let camera = { label: '待命', tone: 'idle' };
  let tracking = { label: '未開始', tone: 'idle' };

  if (phase === 'error' || phase === 'unsupported') {
    camera = { label: '不可用', tone: 'danger' };
    tracking = { label: '未啟用', tone: 'idle' };
  } else if (phase === 'quicklook' || controllerStatus.cameraState === 'external') {
    camera = { label: '系統 AR', tone: 'info' };
  } else if (phase === 'permission') {
    camera = { label: '待允許', tone: 'waiting' };
  } else if (controllerStatus.cameraState === 'active') {
    camera = { label: '已開啟', tone: 'ok' };
  } else if (
    controllerStatus.cameraState === 'requesting' ||
    controllerStatus.waitingForCameraStart
  ) {
    camera = { label: '等待權限', tone: 'waiting' };
  } else if (phase === 'initializing') {
    camera = { label: '啟動中', tone: 'waiting' };
  }

  if (phase === 'permission') {
    tracking = { label: '未開始', tone: 'idle' };
  } else if (phase === 'initializing' || phase === 'camera-permission') {
    tracking = { label: '初始化中', tone: 'waiting' };
  } else if (phase === 'scanning') {
    tracking = { label: '掃描平面中', tone: 'waiting' };
  } else if (phase === 'tracking') {
    tracking = {
      label:
        controllerStatus.engine === 'eightwall'
          ? '6DoF 追蹤中'
          : controllerStatus.engine === 'webxr'
            ? 'WebXR 追蹤中'
            : '追蹤中',
      tone: 'ok',
    };
  } else if (phase === 'target-lost') {
    tracking = { label: '目標遺失', tone: 'warning' };
  } else if (phase === 'preview') {
    tracking = { label: '平面預覽 · 無世界追蹤', tone: 'warning' };
  } else if (phase === 'quicklook') {
    tracking = { label: 'Quick Look 接管', tone: 'info' };
  } else if (phase === 'error' || phase === 'unsupported') {
    tracking = { label: '未啟用', tone: 'idle' };
  }

  return { camera, tracking };
};

const ARScene = ({ speciesId, onClose }) => {
  const [showPermission, setShowPermission] = useState(true);
  const [isTracking, setIsTracking] = useState(false);
  const [hasTracked, setHasTracked] = useState(false);
  const [error, setError] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null);
  const [isMobile] = useState(detectMobileOrTablet);
  const [arReady, setArReady] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [controllerStatus, setControllerStatus] = useState(INITIAL_CONTROLLER_STATUS);
  const [controlState, setControlState] = useState(INITIAL_CONTROL_STATE);
  const overlayRootRef = useRef(null);
  const interactionRef = useRef(null);

  const arModelInfo = getARModelInfo(speciesId);
  const arModel = getARModelData(speciesId);
  const species = speciesData.find((item) => item.id === speciesId);
  const sizeInfo = parseSpeciesSize(species?.size, species?.name);
  const isDebug = import.meta.env.VITE_AR_DEBUG === 'true';

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('ar-scene-open');

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('ar-scene-open');
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleAllowPermission = useCallback(() => setShowPermission(false), []);
  const handleAnchorFound = useCallback(() => {
    setIsTracking(true);
    setHasTracked(true);
  }, []);
  const handleAnchorLost = useCallback(() => setIsTracking(false), []);
  const handleARReady = useCallback(() => setArReady(true), []);
  const handleView3D = useCallback(() => onClose(), [onClose]);
  const handleControllerStatus = useCallback((next) => {
    setControllerStatus((previous) => ({ ...previous, ...next }));
  }, []);
  const handleControlsChange = useCallback((next) => {
    setControlState((previous) => ({ ...previous, ...next }));
  }, []);

  const handleARError = useCallback((err) => {
    setError(err.message || 'AR 載入失敗');
    setErrorDetails(err.details || null);
  }, []);

  const handleRetry = useCallback(() => {
    setError(null);
    setErrorDetails(null);
    setArReady(false);
    setIsTracking(false);
    setHasTracked(false);
    setControllerStatus(INITIAL_CONTROLLER_STATUS);
    setControlState(INITIAL_CONTROL_STATE);
    interactionRef.current = null;
    setRetryKey((key) => key + 1);
  }, []);

  let phase = 'initializing';
  if (!isMobile) {
    phase = 'unsupported';
  } else if (showPermission) {
    phase = 'permission';
  } else if (error) {
    phase = 'error';
  } else if (controllerStatus.quickLookReady) {
    phase = 'quicklook';
  } else if (controllerStatus.isLoaded) {
    if (isTracking) {
      phase = controllerStatus.engine === 'camera' ? 'preview' : 'tracking';
    } else if (hasTracked && controllerStatus.engine !== 'camera') {
      phase = 'target-lost';
    } else {
      phase = 'scanning';
    }
  } else if (
    controllerStatus.waitingForCameraStart ||
    controllerStatus.cameraState === 'requesting'
  ) {
    phase = 'camera-permission';
  }

  const chrome = getChromeStatus(phase, controllerStatus);

  const topBar = (
    <header className="ar-scene__topbar">
      <div className="ar-scene__topbar-row">
        <div className="ar-scene__brand">
          <span className="ar-scene__brand-icon" aria-hidden="true">
            <ScanLine size={18} strokeWidth={1.7} />
          </span>
          <span className="ar-scene__brand-name">
            OceanLens <span>AR</span>
          </span>
        </div>
        <button type="button" className="ar-scene__close" onClick={onClose} aria-label="關閉 AR">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="ar-scene__statuses" role="status" aria-live="polite">
        <div className={`ar-scene__status ar-scene__status--${chrome.camera.tone}`}>
          <span className="ar-scene__status-label">Camera Status</span>
          <span className="ar-scene__status-value">
            <span className="ar-scene__status-dot" aria-hidden="true" />
            {chrome.camera.label}
          </span>
        </div>
        <div className={`ar-scene__status ar-scene__status--${chrome.tracking.tone}`}>
          <span className="ar-scene__status-label">Tracking Status</span>
          <span className="ar-scene__status-value">
            <span className="ar-scene__status-dot" aria-hidden="true" />
            {chrome.tracking.label}
          </span>
        </div>
      </div>
    </header>
  );

  const handleRotate = () => interactionRef.current?.rotate?.();
  const handleScale = () => {
    if (controlState.trueSize) return;
    const nextFactor = controlState.scale >= 1.5 ? 1 / controlState.scale : 1.16;
    interactionRef.current?.scale?.(nextFactor);
  };
  const handleResetControls = () => interactionRef.current?.reset?.();
  const handleToggleAutoRotate = () =>
    interactionRef.current?.setAutoRotate?.(!controlState.autoRotate);
  const handleToggleTrueSize = () => {
    interactionRef.current?.setTrueSize?.(!controlState.trueSize);
  };

  if (!isMobile) {
    return (
      <div
        className="ar-scene ar-scene--fallback"
        role="dialog"
        aria-modal="true"
        aria-label="OceanLens AR"
        data-ar-phase="unsupported"
      >
        {topBar}
        <div className="ar-scene__state-layer">
          <ARFallback onView3D={handleView3D} currentUrl={window.location.href} />
        </div>
      </div>
    );
  }

  if (showPermission) {
    return (
      <div
        className="ar-scene ar-scene--permission"
        role="dialog"
        aria-modal="true"
        aria-label="OceanLens AR"
        data-ar-phase="permission"
      >
        {topBar}
        <div className="ar-scene__state-layer">
          <ARPermission
            onAllow={handleAllowPermission}
            onDeny={onClose}
            message="OceanLens AR 需要使用相機，才能掃描你的環境，把海洋生物放到你的空間。"
          />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="ar-scene ar-scene--error"
        role="dialog"
        aria-modal="true"
        aria-label="OceanLens AR"
        data-ar-phase="error"
      >
        {topBar}
        <div className="ar-scene__state-layer">
          <ARError
            errorType="ar_init_failed"
            message={error}
            errorDetails={errorDetails}
            onRetry={handleRetry}
            onView3D={handleView3D}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  const isModelVisiblePhase = phase === 'tracking' || phase === 'preview';

  return (
    <div
      className={`ar-scene ar-scene--live ar-scene--${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="OceanLens AR"
      data-ar-phase={phase}
      data-ar-engine={controllerStatus.engine}
      data-ar-scale={Math.round(controlState.scale * 100)}
      data-ar-auto-rotate={controlState.autoRotate ? 'true' : 'false'}
      data-ar-rotation={Number(controlState.rotation || 0).toFixed(3)}
      data-ar-true-size={controlState.trueSize ? 'true' : 'false'}
      data-ar-true-size-available={controlState.trueSizeAvailable ? 'true' : 'false'}
    >
      <div className="ar-scene__viewport">
        <PlaneARController
          key={retryKey}
          speciesId={speciesId}
          domOverlayRootRef={overlayRootRef}
          onAnchorFound={handleAnchorFound}
          onAnchorLost={handleAnchorLost}
          onError={handleARError}
          onReady={handleARReady}
          onSessionEnd={onClose}
          onStatusChange={handleControllerStatus}
          onControlsChange={handleControlsChange}
          interactionRef={interactionRef}
        />
      </div>

      <div ref={overlayRootRef} className="ar-scene__overlay">
        {topBar}

        <div className="ar-scene__center-layer">
          {phase === 'scanning' && (
            <div className="ar-scene__center-hud" role="status">
              <div className="ar-scene__scan-target" aria-hidden="true">
                <span className="ar-scene__scan-ring ar-scene__scan-ring--outer" />
                <span className="ar-scene__scan-ring ar-scene__scan-ring--inner" />
                <ScanLine size={30} strokeWidth={1.5} />
              </div>
              <span className="ar-scene__center-eyebrow">Target Scanning</span>
              <p className="ar-scene__center-title">
                {controllerStatus.engine === 'eightwall'
                  ? '對準有紋理的地面'
                  : '對準地面或桌面'}
              </p>
              <p className="ar-scene__center-hint">
                慢慢移動手機，平面出現後就會自動放置你的海洋生物。
              </p>
            </div>
          )}

          {phase === 'tracking' && (
            <div className="ar-scene__found" role="status">
              <span className="ar-scene__found-icon" aria-hidden="true">
                <Check size={16} strokeWidth={2.4} />
              </span>
              <span className="ar-scene__found-copy">
                <span className="ar-scene__center-eyebrow">Target Found</span>
                <strong>
                  {controllerStatus.engine === 'eightwall' ? '6DoF 平面已鎖定' : '平面已鎖定'}
                </strong>
              </span>
            </div>
          )}

          {phase === 'target-lost' && (
            <div className="ar-scene__center-hud ar-scene__center-hud--lost" role="alert">
              <div className="ar-scene__scan-target" aria-hidden="true">
                <span className="ar-scene__scan-ring ar-scene__scan-ring--outer" />
                <span className="ar-scene__scan-ring ar-scene__scan-ring--inner" />
                <Crosshair size={30} strokeWidth={1.5} />
              </div>
              <span className="ar-scene__center-eyebrow">Target Lost</span>
              <p className="ar-scene__center-title">目標暫時遺失</p>
              <p className="ar-scene__center-hint">
                請把鏡頭重新對準地面或桌面，OceanLens AR 會繼續尋找平面。
              </p>
            </div>
          )}

          {phase === 'preview' && (
            <div className="ar-scene__preview-note" role="status">
              <Camera size={16} aria-hidden="true" />
              <span>
                <span className="ar-scene__center-eyebrow">Camera Preview</span>
                <strong>平面預覽 · 不支援世界追蹤</strong>
              </span>
            </div>
          )}
        </div>

        <div className="ar-scene__bottom-layer">
          {isModelVisiblePhase && arModelInfo && (
            <ARInfoCard
              name={arModelInfo.name}
              englishName={arModelInfo.englishName}
              depth={arModelInfo.depth}
              description={arModelInfo.description}
              modelAccuracy={getSpeciesModelAccuracy(speciesId)}
              trueSize={controlState.trueSize}
              sizeInfo={sizeInfo}
              trueSizeViewDistance={controlState.trueSizeViewDistance}
            />
          )}

          {isTracking && (
            <ARControls
              onRotate={handleRotate}
              onScale={handleScale}
              onReset={handleResetControls}
              autoRotate={controlState.autoRotate}
              onToggleAutoRotate={handleToggleAutoRotate}
              scaleLabel={controlState.trueSize ? '1:1' : `${Math.round(controlState.scale * 100)}%`}
              trueSize={controlState.trueSize}
              trueSizeAvailable={controlState.trueSizeAvailable}
              trueSizeUnavailableReason={
                sizeInfo.usable
                  ? '僅 8th Wall 世界追蹤模式支援 1:1 真實尺寸'
                  : '此物種為群落尺度或缺少單一長度，無法換算真實比例'
              }
              scaleDisabled={controlState.trueSize}
              onToggleTrueSize={handleToggleTrueSize}
            />
          )}
        </div>
      </div>

      {isDebug && (
        <div className="ar-scene__debug">
          <div>Phase: {phase}</div>
          <div>AR Engine: {controllerStatus.engine}</div>
          <div>Camera: {controllerStatus.cameraState}</div>
          <div>Loaded: {arReady ? 'READY' : 'INITIALIZING'}</div>
          <div>Tracking: {isTracking ? 'ON' : 'OFF'}</div>
          <div>Model: {arModel && !arModel.placeholder ? 'GLB' : 'PLACEHOLDER'}</div>
        </div>
      )}
    </div>
  );
};

export default ARScene;
