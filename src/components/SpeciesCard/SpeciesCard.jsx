import { useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../Card/Card';
import { ArrowDown, ArrowUpRight, Box, Heart } from 'lucide-react';
import { getSpeciesOceans } from '../../data/oceanTags';
import { getSpeciesCategoryLabel } from '../../utils/species';
import { getSpecies3DModel } from '../../data/species3D';
import { getDeepestZone, getDepthZoneIds, getDepthZoneLabel } from '../../utils/depth.js';
import { useFavorites } from '../../hooks/useFavorites';
import './SpeciesCard.css';

const getThumbnailUrl = (modelConfig) => {
  if (!modelConfig?.model) return null;
  const fileName = modelConfig.model.split('/').pop().replace(/\.glb$/i, '.webp');
  return `/species-thumbs/${fileName}`;
};

const SpeciesCard = ({ species }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();
  const favorite = favorites.includes(species.id);
  const deepestZone = getDeepestZone(species.depth);
  const modelConfig = getSpecies3DModel(species.id);
  const has3DModel = Boolean(modelConfig);
  const thumbnailUrl = getThumbnailUrl(modelConfig);
  const showThumbnail = Boolean(thumbnailUrl) && !imageFailed;
  const categoryLabel = getSpeciesCategoryLabel(species.category);

  return (
    <article className="species-card-link">
      <Card
        variant="glass"
        hover
        className="species-card"
        data-category={species.category}
        data-species-id={species.id}
        data-oceans={getSpeciesOceans(species.habitat).join(' ')}
        data-depth-zone={deepestZone?.id ?? ''}
        data-depth-zones={getDepthZoneIds(species.depth).join(' ')}
        data-has-3d={has3DModel ? 'true' : 'false'}
      >
        <div className="species-card__visual">
          <div className="species-card__visual-top">
            <span
              className="species-card__zone"
              title={`深度位置：${species.depth}（${getDepthZoneLabel(species.depth)}）`}
            >
              <ArrowDown size={11} aria-hidden="true" />
              {deepestZone?.name ?? '深度不明'}
            </span>
            {has3DModel && (
              <span className="species-card__model-badge">
                <Box size={11} aria-hidden="true" />
                3D 模型
              </span>
            )}
          </div>

          <span className="species-card__halo" aria-hidden="true" />

          <div className="species-card__media">
            {showThumbnail ? (
              <img
                className="species-card__image"
                src={thumbnailUrl}
                alt={`${species.name} ${species.englishName}`}
                width="600"
                height="450"
                loading="lazy"
                decoding="async"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <span className="species-card__emoji" aria-hidden="true">
                {species.image}
              </span>
            )}
          </div>

          <span className="species-card__visual-shade" aria-hidden="true" />
        </div>

        <div className="species-card__content">
          <div className="species-card__heading">
            <h3 className="species-card__name">{species.name}</h3>
            <p className="species-card__english">{species.englishName}</p>
          </div>

          <div className="species-card__meta">
            <span className="species-card__meta-item species-card__depth">
              <ArrowDown size={12} aria-hidden="true" />
              {species.depth}
            </span>
            <span className="species-card__meta-item species-card__category">
              {categoryLabel}
            </span>
          </div>

          <p className="species-card__description">{species.description}</p>

          <span className="species-card__cta">
            查看詳情
            <span className="species-card__cta-icon" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </span>
        </div>
      </Card>
      <Link
        to={`/species/${species.id}`}
        className="species-card__hit"
        aria-label={`查看 ${species.name}（${species.englishName}）的物種詳情`}
      />
      <button
        type="button"
        className="species-card__favorite"
        aria-pressed={favorite}
        aria-label={favorite ? `取消收藏 ${species.name}` : `收藏 ${species.name}`}
        title={favorite ? '取消收藏' : '加入收藏'}
        onClick={() => toggleFavorite(species.id)}
      >
        <Heart size={16} aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
};

export default SpeciesCard;
