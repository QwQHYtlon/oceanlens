import { Camera, Check, X } from 'lucide-react';
import Button from '../Button/Button';
import './ARPermission.css';

const ARPermission = ({
  onAllow,
  onDeny,
  message = 'OceanLens AR 需要使用你的相機。',
}) => {
  return (
    <div className="ar-permission">
      <div className="ar-permission__panel">
        <div className="ar-permission__status">
          <span className="ar-permission__status-dot" aria-hidden="true" />
          Camera Permission
        </div>

        <div className="ar-permission__icon" aria-hidden="true">
          <Camera size={30} strokeWidth={1.6} />
        </div>

        <h2 className="ar-permission__title">允許相機，開始探索</h2>
        <p className="ar-permission__message">{message}</p>

        <ul className="ar-permission__points">
          <li>
            <Check size={15} aria-hidden="true" />
            將鏡頭對準地面或桌面
          </li>
          <li>
            <Check size={15} aria-hidden="true" />
            把海洋生物放進你的空間
          </li>
        </ul>

        <div className="ar-permission__actions">
          <Button onClick={onAllow} variant="primary" size="large">
            允許相機
          </Button>
          <Button onClick={onDeny} variant="ghost" size="medium">
            <X size={16} aria-hidden="true" />
            返回
          </Button>
        </div>

        <p className="ar-permission__note">相機畫面只用於 AR 背景與平面偵測。</p>
      </div>
    </div>
  );
};

export default ARPermission;
