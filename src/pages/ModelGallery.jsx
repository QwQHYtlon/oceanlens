import { useMemo, useState } from 'react';
import { Box, Sparkles } from 'lucide-react';
import SectionTitle from '../components/SectionTitle/SectionTitle';
import SpeciesCard from '../components/SpeciesCard/SpeciesCard';
import Button from '../components/Button/Button';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { speciesData } from '../data/speciesData';
import { getSpecies3DModel } from '../data/species3D';
import './ModelGallery.css';

const PAGE_SIZE = 24;

const ModelGallery = () => {
  useDocumentTitle('3D 模型圖鑑');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const modeledSpecies = useMemo(
    () => speciesData.filter((species) => getSpecies3DModel(species.id)),
    [],
  );

  const categories = useMemo(() => {
    const counts = new Map();
    for (const species of modeledSpecies) {
      counts.set(species.category, (counts.get(species.category) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [modeledSpecies]);

  const filtered = useMemo(
    () =>
      selectedCategory === 'all'
        ? modeledSpecies
        : modeledSpecies.filter((species) => species.category === selectedCategory),
    [modeledSpecies, selectedCategory],
  );

  const visible = filtered.slice(0, visibleCount);
  const remaining = Math.max(filtered.length - visible.length, 0);

  const selectCategory = (category) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="models-page">
      <div className="container">
        <SectionTitle
          eyebrow="3D MODEL GALLERY"
          title="3D 模型圖鑑"
          subtitle="點進任一物種，旋轉、縮放並近距離觀察牠們"
          align="center"
        />

        <div className="models-page__summary">
          <div className="models-page__stat">
            <span className="models-page__stat-value">{modeledSpecies.length}</span>
            <span className="models-page__stat-label">個物種有專屬 3D 模型</span>
          </div>
          <div className="models-page__summary-divider" aria-hidden="true" />
          <p className="models-page__summary-copy">
            <Sparkles size={16} aria-hidden="true" />
            4 個真實珊瑚掃描 + {modeledSpecies.length - 4} 個 CC0 低多邊形模型。部分物種使用相近物種代表，詳情頁會清楚標示。
          </p>
        </div>

        <div className="models-page__filters" role="group" aria-label="依分類篩選 3D 模型">
          <button
            type="button"
            className={`models-page__chip ${selectedCategory === 'all' ? 'models-page__chip--active' : ''}`}
            onClick={() => selectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
          >
            全部
            <span>{modeledSpecies.length}</span>
          </button>
          {categories.map(([category, count]) => (
            <button
              key={category}
              type="button"
              className={`models-page__chip ${selectedCategory === category ? 'models-page__chip--active' : ''}`}
              onClick={() => selectCategory(category)}
              aria-pressed={selectedCategory === category}
            >
              {category}
              <span>{count}</span>
            </button>
          ))}
        </div>

        <div className="models-page__meta">
          <span>
            <Box size={15} aria-hidden="true" />
            顯示 <strong>{filtered.length}</strong> 個模型
          </span>
          <span className="models-page__meta-note">所有模型皆可在詳情頁以 3D 或 AR 開啟</span>
        </div>

        <div className="models-page__grid">
          {visible.map((species) => (
            <SpeciesCard key={species.id} species={species} />
          ))}
        </div>

        {remaining > 0 && (
          <div className="models-page__footer">
            <span>已顯示 {visible.length} / {filtered.length} 個模型</span>
            <Button
              variant="secondary"
              size="medium"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              載入更多（剩餘 {remaining} 個）
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelGallery;
