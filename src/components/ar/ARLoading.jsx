import './ARLoading.css';

const ARLoading = ({ 
  message = '正在載入海洋生物……',
  step = 'initial' // initial, camera, plane, model
}) => {
  const stepMessages = {
    initial: '正在啟動 AR…',
    camera: '正在開啟相機…',
    plane: '請對準地面或桌面',
    model: '正在載入海洋生物…'
  };
  
  const displayMessage = stepMessages[step] || message;
  
  return (
    <div className="ar-loading">
      <div className="ar-loading__spinner">
        <div className="ar-loading__wave ar-loading__wave--1"></div>
        <div className="ar-loading__wave ar-loading__wave--2"></div>
        <div className="ar-loading__wave ar-loading__wave--3"></div>
      </div>
      <p className="ar-loading__message">{displayMessage}</p>
    </div>
  );
};

export default ARLoading;
