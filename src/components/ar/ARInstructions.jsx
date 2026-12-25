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
                點擊「開始 AR」並允許瀏覽器使用相機
              </p>
            </div>
          </div>
          
          <div className="ar-instructions__step">
            <div className="ar-instructions__step-number">2</div>
            <div className="ar-instructions__step-content">
              <h3 className="ar-instructions__step-title">對準地面或桌面</h3>
              <p className="ar-instructions__step-desc">
                將手機鏡頭稍微朝下，對準平坦的地面或桌面
              </p>
            </div>
          </div>
          
          <div className="ar-instructions__step">
            <div className="ar-instructions__step-number">3</div>
            <div className="ar-instructions__step-content">
              <h3 className="ar-instructions__step-title">觀看海洋生物</h3>
              <p className="ar-instructions__step-desc">
                模型會直接投影到平面上，不需要圖片或 QR Code；iPhone 的 AR Quick Look 請在偵測到平面後輕點螢幕放置
              </p>
            </div>
          </div>
        </div>
        
        <div className="ar-instructions__note">
          <Eye size={16} />
          <span>提示：光線充足、平坦的表面能讓投影更穩定</span>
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
