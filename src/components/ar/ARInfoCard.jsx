import './ARInfoCard.css';

const ARInfoCard = ({ name, englishName, depth, description, modelAccuracy }) => {
  return (
    <aside className="ar-info-card" aria-label={`${name} 生物資訊`}>
      <div className="ar-info-card__head">
        <div className="ar-info-card__title-group">
          <span className="ar-info-card__eyebrow">Current Species</span>
          <h3 className="ar-info-card__name">{name}</h3>
          {englishName && <p className="ar-info-card__english">{englishName}</p>}
        </div>
        {depth && <span className="ar-info-card__depth">深度 · {depth}</span>}
      </div>
      {modelAccuracy && (
        <p
          className={`ar-info-card__accuracy ar-info-card__accuracy--${modelAccuracy.tone}`}
          data-model-accuracy={modelAccuracy.key}
        >
          <span className="ar-info-card__accuracy-label">{modelAccuracy.label}</span>
          <span>
            {modelAccuracy.referenceText ? `${modelAccuracy.referenceText}，` : ''}
            展示比例非真實尺寸
          </span>
        </p>
      )}
      <p className="ar-info-card__description">{description}</p>
    </aside>
  );
};

export default ARInfoCard;
