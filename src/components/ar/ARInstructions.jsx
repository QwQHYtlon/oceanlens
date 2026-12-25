import { Camera, Eye } from 'lucide-react';
import Button from '../Button/Button';
import './ARInstructions.css';

const ARInstructions = ({ onStart, onCancel }) => {
  return (
    <div className="ar-instructions">
      <div className="ar-instructions__content">
        <div className="ar-instructions__icon">
          <Camera size={64} />
        </div>
        
        <h2 className="ar-instructions__title">AR 探索指南</h2>
        
        <div className="ar-instructions__steps">
          <div className="ar-instructions__step">
            <div className="ar-instructions__step-number">1</div>
            <div className="ar-instructions__step-content">
              <h3 className="ar-instructions__step-title">允許相機權限</h3>
              <p className="ar-instructions__step-desc">
                點「開始 AR」，再點「開啟相機」並允許相機與動作權限
              </p>
            </div>
          </div>
          
          <div className="ar-instructions__step">
            <div className="ar-instructions__step-number">2</div>
            <div className="ar-instructions__step-content">
              <h3 className="ar-instructions__step-title">對準有紋理的地面</h3>
              <p className="ar-instructions__step-desc">
                鏡頭稍微朝下，對準有紋理的地面
              </p>
            </div>
          </div>
          
          <div className="ar-instructions__step">
            <div className="ar-instructions__step-number">3</div>
            <div className="ar-instructions__step-content">
              <h3 className="ar-instructions__step-title">觀看海洋生物</h3>
              <p className="ar-instructions__step-desc">
                模型會自動投影到平面；拖曳可旋轉、雙指可縮放、點地面可重新定位。
              </p>
            </div>
          </div>
        </div>
        
        <div className="ar-instructions__note">
          <Eye size={16} />
          <span>提示：選有紋理的地面或桌面，鏡頭慢速左右移動，更容易偵測平面</span>
        </div>
        
        <div className="ar-instructions__actions">
          <Button onClick={onStart} variant="primary" size="medium">
            開始 AR
          </Button>
          <Button onClick={onCancel} variant="ghost" size="medium">
            取消
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ARInstructions;
