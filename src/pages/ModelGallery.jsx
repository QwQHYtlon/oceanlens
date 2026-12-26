import { useDeferredValue, useMemo, useState } from 'react';
import { Box, Search, Smartphone, Sparkles, X } from 'lucide-react';
import PageIntro from '../components/PageIntro/PageIntro';
import SpeciesCard from '../components/SpeciesCard/SpeciesCard';
import Button from '../components/Button/Button';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { speciesData } from '../data/speciesData';
import { getSpecies3DModel } from '../data/species3D';
import {
  MODEL_ACCURACY_SUMMARY,
  getSpeciesModelAccuracy,
} from '../utils/modelAccuracy';
import './ModelGallery.css';

const PAGE_SIZE = 24;

const ModelGallery = () => {
  useDocumentTitle('3D 模型圖鑑');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [accuracyFilter, setAccuracyFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const deferredSearch = useDeferredValue(searchTerm);
  const normalizedQuery = deferredSearch.trim().toLowerCase();
  const isSearchPending = deferredSearch !== searchTerm;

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
      modeledSpecies.filter((species) => {
        const matchesCategory =
          selectedCategory === 'all' || species.category === selectedCategory;
        const matchesQuery =
          !normalizedQuery ||
          `${species.name} ${species.englishName} ${species.category} ${species.habitat}`
            .toLowerCase()
            .includes(normalizedQuery);
        const matchesAccuracy =
          accuracyFilter === 'all' || getSpeciesModelAccuracy(species.id).key === accuracyFilter;
        return matchesCategory && matchesQuery && matchesAccuracy;
      }),
    [accuracyFilter, modeledSpecies, normalizedQuery, selectedCategory],
  );

  const visible = filtered.slice(0, visibleCount);
  const remaining = Math.max(filtered.length - visible.length, 0);
  const hasFilters =
    selectedCategory !== 'all' || accuracyFilter !== 'all' || searchTerm.trim() !== '';

  const selectCategory = (category) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setVisibleCount(PAGE_SIZE);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setVisibleCount(PAGE_SIZE);
  };

  const clearAll = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setAccuracyFilter('all');
    setVisibleCount(PAGE_SIZE);
  };

  const accuracyFilters = [
    { key: 'all', label: '全部', count: MODEL_ACCURACY_SUMMARY.total },
    { key: 'scan', label: '掃描標本', count: MODEL_ACCURACY_SUMMARY.scan },
    { key: 'dedicated', label: '專屬模型', count: MODEL_ACCURACY_SUMMARY.dedicated },
    { key: 'representative', label: '代表模型', count: MODEL_ACCURACY_SUMMARY.representative },
  ];

  return (
    <div className="models-page">
      <div className="container">
        <PageIntro
          eyebrow="3D model gallery"
          title="轉動視角，看見完整生命。"
          description="點進任一物種，旋轉、縮放並近距離觀察牠們。從珊瑚掃描到低多邊形模型，每一個角度都比一張圖片多說一點故事。"
        >
          <div className="models-page__intro-stat">
            <strong>{modeledSpecies.length}</strong>
            <span>個可旋轉的 3D 模型</span>
          </div>
          <Button to="/ar" variant="secondary" size="medium">
            <Smartphone size={16} aria-hidden="true" />
            用 AR 放進空間
          </Button>
        </PageIntro>

        <div className="models-page__note">
          <Sparkles size={16} aria-hidden="true" />
          <p>
            356 種物種中，{MODEL_ACCURACY_SUMMARY.scan} 種使用研究機構掃描標本、
            {MODEL_ACCURACY_SUMMARY.dedicated} 種使用專屬模型、
            {MODEL_ACCURACY_SUMMARY.representative} 種使用代表模型；代表模型以相近物種示意，
            詳情頁與 AR 資訊卡會清楚標示。所有模型展示比例已正規化，非真實尺寸。
          </p>
        </div>

        <div className="models-page__controls">
          <div className="models-page__search">
            <Search className="models-page__search-icon" size={19} aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="搜尋模型名稱、英文名、分類或棲息地…"
              className="models-page__search-input"
              aria-label="搜尋 3D 模型"
            />
            {searchTerm && (
              <button
                type="button"
                className="models-page__search-clear"
                onClick={clearSearch}
                aria-label="清除模型搜尋"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="models-page__filters" role="group" aria-label="依分類篩選 3D 模型">
            <button
              type="button"
              className={`models-page__chip ${
                selectedCategory === 'all' ? 'models-page__chip--active' : ''
              }`}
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
                className={`models-page__chip ${
                  selectedCategory === category ? 'models-page__chip--active' : ''
                }`}
                onClick={() => selectCategory(category)}
                aria-pressed={selectedCategory === category}
              >
                {category}
                <span>{count}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="models-page__accuracy-row"
          role="group"
          aria-label="依模型精確度篩選 3D 模型"
        >
          <span className="models-page__accuracy-label">模型精確度</span>
          {accuracyFilters.map((item) => {
            const active = accuracyFilter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`models-page__chip models-page__chip--accuracy ${
                  active ? 'models-page__chip--active' : ''
                }`}
                onClick={() => {
                  setAccuracyFilter(item.key);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-pressed={active}
                data-accuracy-filter={item.key}
              >
                {item.label}
                <span>{item.count}</span>
              </button>
            );
          })}
        </div>

        <h2 className="sr-only">3D 模型列表</h2>

        <div className="models-page__meta">
          <span className="models-page__count" aria-live="polite">
            <Box size={15} aria-hidden="true" />
            顯示 <strong>{filtered.length}</strong> 個模型
            {isSearchPending && <span className="models-page__pending">更新結果中…</span>}
          </span>
          <span className="models-page__meta-side">
            {hasFilters ? (
              <button type="button" className="models-page__clear" onClick={clearAll}>
                清除搜尋與篩選
              </button>
            ) : (
              '所有模型皆可在詳情頁以 3D 或 AR 開啟'
            )}
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="models-page__grid">
            {visible.map((species) => (
              <SpeciesCard key={species.id} species={species} />
            ))}
          </div>
        ) : (
          <div className="models-page__empty">
            <span className="models-page__empty-icon" aria-hidden="true">
              <Search size={28} />
            </span>
            <h2>找不到符合條件的 3D 模型</h2>
            <p>試試其他關鍵字，或切換分類與模型精確度。</p>
            <Button variant="secondary" size="medium" onClick={clearAll}>
              清除搜尋與篩選
            </Button>
          </div>
        )}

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
