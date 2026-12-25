import { AlertCircle, XCircle, CameraOff, AlertTriangle } from 'lucide-react';
import Button from '../Button/Button';
import './ARError.css';

const ARError = ({ 
  errorType = 'general',
  message = '3D 模型載入失敗',
  errorDetails = null,
  onRetry,
  onView3D,
  onClose
}) => {
  const errorConfig = {
    camera_denied: {
      icon: CameraOff,
      title: '相機權限被拒絕',
      message: '無法使用 AR，請允許相機權限後重試'
    },
    camera_unavailable: {
      icon: AlertTriangle,
      title: '相機無法使用',
      message: '您的裝置不支援相機或相機被其他應用佔用'
    },
    browser_unsupported: {
      icon: AlertCircle,
      title: '瀏覽器不支援',
      message: '您的瀏覽器不支援 WebAR，請使用最新版 Chrome 或 Safari'
    },
    ar_init_failed: {
      icon: AlertTriangle,
      title: 'AR 初始化失敗',
      message: '無法初始化 AR 系統，請重新整理頁面'
    },
    plane_not_detected: {
      icon: AlertCircle,
      title: '無法偵測平面',
      message: '請將鏡頭對準平坦的地面或桌面後重新嘗試'
    },
    model_loading_failed: {
      icon: XCircle,
      title: '模型載入失敗',
      message: '無法載入 3D 模型，請檢查網路連線'
    },
    general: {
      icon: XCircle,
      title: '載入失敗',
      message: message
    }
  };
  
  const config = errorConfig[errorType] || errorConfig.general;
  const Icon = config.icon;
  const isCameraPermissionError =
    errorType === 'ar_init_failed' && message?.includes('相機權限');
  const title = isCameraPermissionError ? '相機權限被拒絕' : config.title;
  const displayMessage =
    errorType === 'ar_init_failed' && message ? message : config.message;

  return (
    <div className="ar-error">
      <Icon className="ar-error__icon" size={48} />
      <h3 className="ar-error__title">{title}</h3>
      <p className="ar-error__message">{displayMessage}</p>
      {errorDetails && (
        <details className="ar-error__debug">
          <summary className="ar-error__debug-title">技術詳情</summary>
          <p className="ar-error__debug-item">步驟: {errorDetails.step}</p>
          <p className="ar-error__debug-item">時間: {errorDetails.timestamp}</p>
          <p className="ar-error__debug-item">設備: {errorDetails.userAgent}</p>
          <p className="ar-error__debug-item">URL: {errorDetails.url}</p>
          {errorDetails.stack && (
            <details className="ar-error__debug-stack">
              <summary>查看錯誤堆疊</summary>
              <pre>{errorDetails.stack}</pre>
            </details>
          )}
        </details>
      )}
      <div className="ar-error__actions">
        {onRetry && (
          <Button onClick={onRetry} variant="primary" size="small">
            重新載入
          </Button>
        )}
        {onView3D && (
          <Button onClick={onView3D} variant="secondary" size="small">
            查看 3D 模型
          </Button>
        )}
        {onClose && (
          <Button onClick={onClose} variant="ghost" size="small">
            返回
          </Button>
        )}
      </div>
    </div>
  );
};

export default ARError;
