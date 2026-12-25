import { RefreshCw, RotateCcw, RotateCw, ZoomIn } from 'lucide-react';
import './ARControls.css';

const ARControls = ({
  onRotate,
  onScale,
  onReset,
  onToggleAutoRotate,
  autoRotate = true,
  scaleLabel = '100%',
  disabled = false,
}) => {
  return (
    <div className="ar-controls" role="group" aria-label="AR 模型控制">
      <button
        type="button"
        className="ar-controls__button"
        onClick={onRotate}
        disabled={disabled}
        aria-label="Rotate — 旋轉模型"
      >
        <span className="ar-controls__icon" aria-hidden="true">
          <RotateCw size={21} strokeWidth={1.8} />
        </span>
        <span className="ar-controls__copy">
          <span className="ar-controls__label">Rotate</span>
          <span className="ar-controls__meta">旋轉</span>
        </span>
      </button>

      <button
        type="button"
        className="ar-controls__button"
        onClick={onScale}
        disabled={disabled}
        aria-label={`Scale — 縮放模型，目前 ${scaleLabel}`}
      >
        <span className="ar-controls__icon" aria-hidden="true">
          <ZoomIn size={21} strokeWidth={1.8} />
        </span>
        <span className="ar-controls__copy">
          <span className="ar-controls__label">Scale</span>
          <span className="ar-controls__meta">{scaleLabel}</span>
        </span>
      </button>

      <button
        type="button"
        className={`ar-controls__button ${autoRotate ? 'ar-controls__button--active' : ''}`}
        onClick={onToggleAutoRotate}
        disabled={disabled}
        aria-pressed={autoRotate}
        aria-label={`Auto Rotate — ${autoRotate ? '關閉自動旋轉' : '開啟自動旋轉'}`}
      >
        <span className="ar-controls__icon" aria-hidden="true">
          <RefreshCw size={21} strokeWidth={1.8} />
        </span>
        <span className="ar-controls__copy">
          <span className="ar-controls__label">Auto Rotate</span>
          <span className="ar-controls__meta">{autoRotate ? '開啟' : '關閉'}</span>
        </span>
      </button>

      <button
        type="button"
        className="ar-controls__button"
        onClick={onReset}
        disabled={disabled}
        aria-label="Reset — 重置模型旋轉與縮放"
      >
        <span className="ar-controls__icon" aria-hidden="true">
          <RotateCcw size={21} strokeWidth={1.8} />
        </span>
        <span className="ar-controls__copy">
          <span className="ar-controls__label">Reset</span>
          <span className="ar-controls__meta">重置</span>
        </span>
      </button>
    </div>
  );
};

export default ARControls;
