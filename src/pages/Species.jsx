import { useDeferredValue, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  ChevronDown,
  Heart,
  History,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Waves,
  X,
} from 'lucide-react';
import PageIntro from '../components/PageIntro/PageIntro';
import SpeciesCard from '../components/SpeciesCard/SpeciesCard';
import Button from '../components/Button/Button';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useFavorites } from '../hooks/useFavorites';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { speciesData, speciesCategories } from '../data/speciesData';
import { getSpecies3DModel } from '../data/species3D';
import { OCEAN_TAGS, speciesMatchesOcean } from '../data/oceanTags';
import { DEPTH_ZONES, getDepthZoneIds } from '../utils/depth.js';
import { SORT_OPTIONS, filterSpecies, sortSpecies } from '../utils/species';
import './Species.css';

const PAGE_SIZE = 24;

const PRIMARY_CATEGORIES = [
  { id: 'all', name: '全部' },
  { id: 'fish', name: '魚類' },
  { id: 'mammal', name: '哺乳類' },
  { id: 'reptile', name: '爬行類' },
  { id: 'invertebrate', name: '無脊椎動物' },
];
const PRIMARY_CATEGORY_IDS = new Set(PRIMARY_CATEGORIES.map((category) => category.id));
const EXTRA_CATEGORIES = speciesCategories.filter(
  (category) => !PRIMARY_CATEGORY_IDS.has(category.id),
);

const Species = () => {
  useDocumentTitle('探索海洋生命');
  const [searchParams] = useSearchParams();
  const initialDepth = searchParams.get('depth');
  const initialCategory = searchParams.get('category');
  const initialCategoryEntry = speciesCategories.find(
    (category) => category.id === initialCategory || category.category === initialCategory,
  );
  const initialCategoryId = initialCategoryEntry?.id ?? 'all';
  const hasInitialDepth = DEPTH_ZONES.some((zone) => zone.id === initialDepth);
  const initialRecentOnly = searchParams.get('recent') === '1';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId);
  const [selectedOcean, setSelectedOcean] = useState('all');
  const [selectedDepth, setSelectedDepth] = useState(hasInitialDepth ? initialDepth : 'all');
  const [sortBy, setSortBy] = useState('default');
  const [modelOnly, setModelOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [recentlyViewedOnly, setRecentlyViewedOnly] = useState(initialRecentOnly);
  const { favorites } = useFavorites();
  const { recentlyViewed } = useRecentlyViewed();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [extraCategoriesOpen, setExtraCategoriesOpen] = useState(
    Boolean(initialCategoryEntry && !PRIMARY_CATEGORY_IDS.has(initialCategoryEntry.id)),
  );
  const [advancedOpen, setAdvancedOpen] = useState(hasInitialDepth);

  const deferredSearch = useDeferredValue(searchTerm);
  const normalizedQuery = deferredSearch.trim().toLowerCase();
  const isSearchPending = deferredSearch !== searchTerm;

  const categoryFilter = useMemo(
    () => speciesCategories.find((category) => category.id === selectedCategory)?.category ?? null,
    [selectedCategory],
  );

  const categoryCounts = useMemo(() => {
    const counts = { all: speciesData.length };
    for (const species of speciesData) {
      counts[species.category] = (counts[species.category] || 0) + 1;
    }
    return counts;
  }, []);

  const oceanCounts = useMemo(() => {
    const counts = {};
    for (const tag of OCEAN_TAGS) {
      counts[tag.id] =
        tag.id === 'all'
          ? speciesData.length
          : speciesData.filter((species) => speciesMatchesOcean(species, tag.id)).length;
    }
    return counts;
  }, []);

  const modeledCount = useMemo(
    () => speciesData.filter((species) => getSpecies3DModel(species.id)).length,
    [],
  );

  const depthCounts = useMemo(() => {
    const counts = { all: speciesData.length };
    for (const zone of DEPTH_ZONES) {
      counts[zone.id] = speciesData.filter((species) =>
        getDepthZoneIds(species.depth).includes(zone.id),
      ).length;
    }
    return counts;
  }, []);

  const filteredSpecies = useMemo(() => {
    const matches = filterSpecies(speciesData, {
      query: normalizedQuery,
      category: categoryFilter,
      ocean: selectedOcean,
      depthZone: selectedDepth,
    });

    let next = modelOnly
      ? matches.filter((species) => getSpecies3DModel(species.id))
      : matches;

    if (favoritesOnly) {
      next = next.filter((species) => favorites.includes(species.id));
    }

    if (recentlyViewedOnly) {
      const byId = new Map(next.map((species) => [species.id, species]));
      next = recentlyViewed.map((id) => byId.get(id)).filter(Boolean);
    }

    return next;
  }, [categoryFilter, favorites, favoritesOnly, modelOnly, normalizedQuery, recentlyViewed, recentlyViewedOnly, selectedOcean, selectedDepth]);

  const sortedSpecies = useMemo(
    () => (recentlyViewedOnly && sortBy === 'default'
      ? filteredSpecies
      : sortSpecies(filteredSpecies, sortBy)),
    [filteredSpecies, recentlyViewedOnly, sortBy],
  );

  const viewedSpeciesCount = useMemo(() => {
    const ids = new Set(speciesData.map((species) => species.id));
    return recentlyViewed.filter((id) => ids.has(id)).length;
  }, [recentlyViewed]);

  const visibleSpecies = sortedSpecies.slice(0, visibleCount);
  const hasFilters =
    searchTerm.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedOcean !== 'all' ||
    selectedDepth !== 'all' ||
    modelOnly ||
    favoritesOnly ||
    recentlyViewedOnly;
  const activeFilterCount =
    Number(selectedCategory !== 'all') +
    Number(selectedOcean !== 'all') +
    Number(selectedDepth !== 'all') +
    Number(modelOnly) +
    Number(favoritesOnly) +
    Number(recentlyViewedOnly) +
    Number(searchTerm.trim() !== '');
  const advancedFilterCount =
    Number(selectedOcean !== 'all') +
    Number(selectedDepth !== 'all') +
    Number(modelOnly);
  const remainingCount = Math.max(sortedSpecies.length - visibleSpecies.length, 0);
  const emptyRecentHistory = recentlyViewedOnly && viewedSpeciesCount === 0;
  const selectedExtraCategory = EXTRA_CATEGORIES.find(
    (category) => category.id === selectedCategory,
  );

  const getCategoryCount = (categoryId) => {
    const category = speciesCategories.find((entry) => entry.id === categoryId)?.category;
    return category ? categoryCounts[category] ?? 0 : speciesData.length;
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    setVisibleCount(PAGE_SIZE);
  };

  const handleOceanChange = (oceanId) => {
    setSelectedOcean(oceanId);
    setVisibleCount(PAGE_SIZE);
  };

  const handleDepthChange = (depthId) => {
    setSelectedDepth(depthId);
    setVisibleCount(PAGE_SIZE);
  };

  const handleModelOnlyChange = () => {
    setModelOnly((value) => !value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleFavoritesOnlyChange = () => {
    setFavoritesOnly((value) => !value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleRecentlyViewedOnlyChange = () => {
    setRecentlyViewedOnly((value) => !value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSortChange = (event) => {
    setSortBy(event.target.value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedOcean('all');
    setSelectedDepth('all');
    setModelOnly(false);
    setFavoritesOnly(false);
    setRecentlyViewedOnly(false);
    setSortBy('default');
    setVisibleCount(PAGE_SIZE);
  };

  const handleClearAdvancedFilters = () => {
    setSelectedOcean('all');
    setSelectedDepth('all');
    setModelOnly(false);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="species">
      <div className="container">
        <PageIntro
          eyebrow="Species encyclopedia"
          title="探索海洋生命"
          description="認識不同深度、不同環境中的海洋生物。"
          className="species__header"
        >
          <div className="species__intro-stats" aria-label="物種資料庫摘要">
            <div>
              <strong>{speciesData.length}</strong>
              <span>種海洋生物</span>
            </div>
            <div>
              <strong>{DEPTH_ZONES.length}</strong>
              <span>個深度分層</span>
            </div>
            <div>
              <strong>{viewedSpeciesCount}</strong>
              <span>種已探索</span>
            </div>
          </div>
          <Button to="/3d-models" variant="secondary" size="medium">
            <Box size={16} aria-hidden="true" />
            3D 模型圖鑑
            <ArrowUpRight size={15} aria-hidden="true" />
          </Button>
        </PageIntro>

        <div className="species__search">
          <Search className="species__search-icon" size={22} aria-hidden="true" />
          <input
            type="search"
            placeholder="搜尋海洋生物的中文或英文名稱…"
            value={searchTerm}
            onChange={handleSearchChange}
            className="species__search-input"
            aria-label="搜尋海洋生物的中文或英文名稱"
          />
          <span className="species__search-hint" aria-hidden="true">
            中文 / English
          </span>
          {searchTerm && (
            <button
              type="button"
              className="species__search-clear"
              onClick={() => {
                setSearchTerm('');
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="清除搜尋"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="species__filter-bar">
          <div className="species__categories" role="group" aria-label="依分類篩選">
            {PRIMARY_CATEGORIES.map((category) => {
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  className={`species__category-chip ${
                    active ? 'species__category-chip--active' : ''
                  }`}
                  onClick={() => handleCategoryChange(category.id)}
                  aria-pressed={active}
                >
                  <span>{category.name}</span>
                  <span className="species__category-count">
                    {getCategoryCount(category.id)}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              className={`species__category-chip species__category-more ${
                selectedExtraCategory ? 'species__category-more--active' : ''
              }`}
              onClick={() => setExtraCategoriesOpen((open) => !open)}
              aria-expanded={extraCategoriesOpen}
              aria-controls="species-extra-categories"
            >
              更多分類
              {selectedExtraCategory && (
                <span className="species__category-selected">{selectedExtraCategory.name}</span>
              )}
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={extraCategoriesOpen ? 'species__chevron--open' : ''}
              />
            </button>
          </div>

          <div className="species__filter-actions">
            <label className="species__sort" htmlFor="species-sort">
              <span>排序</span>
              <select id="species-sort" value={sortBy} onChange={handleSortChange}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className={`species__advanced-toggle species__favorites-toggle ${
                favoritesOnly ? 'species__favorites-toggle--active' : ''
              }`}
              onClick={handleFavoritesOnlyChange}
              aria-pressed={favoritesOnly}
            >
              <Heart
                size={15}
                aria-hidden="true"
                fill={favoritesOnly ? 'currentColor' : 'none'}
              />
              我的收藏
              <span className="species__filter-count">{favorites.length}</span>
            </button>

            <button
              type="button"
              className={`species__advanced-toggle species__recent-toggle ${
                recentlyViewedOnly ? 'species__recent-toggle--active' : ''
              }`}
              onClick={handleRecentlyViewedOnlyChange}
              aria-pressed={recentlyViewedOnly}
            >
              <History size={15} aria-hidden="true" />
              最近瀏覽
              <span className="species__filter-count">{viewedSpeciesCount}</span>
            </button>

            <button
              type="button"
              className={`species__advanced-toggle ${
                advancedOpen ? 'species__advanced-toggle--open' : ''
              }`}
              onClick={() => setAdvancedOpen((open) => !open)}
              aria-expanded={advancedOpen}
              aria-controls="species-advanced-filters"
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              進階篩選
              {advancedFilterCount > 0 && (
                <span className="species__filter-count">{advancedFilterCount}</span>
              )}
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={advancedOpen ? 'species__chevron--open' : ''}
              />
            </button>
          </div>
        </div>

          <div
            className="species__extra-categories"
            id="species-extra-categories"
            hidden={!extraCategoriesOpen}
            role="group"
            aria-label="更多分類"
          >
            <span className="species__extra-label">更多分類</span>
            {EXTRA_CATEGORIES.map((category) => {
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  className={`species__extra-chip ${
                    active ? 'species__extra-chip--active' : ''
                  }`}
                  onClick={() => handleCategoryChange(category.id)}
                  aria-pressed={active}
                >
                  <span>{category.name}</span>
                  <span className="species__chip-count">
                    {categoryCounts[category.category] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="species__advanced-panel" id="species-advanced-filters" hidden={!advancedOpen}>
            <div className="species__advanced-head">
              <span className="species__advanced-title">
                <SlidersHorizontal size={15} aria-hidden="true" />
                海域、深度與模型
              </span>
              {advancedFilterCount > 0 && (
                <button
                  type="button"
                  className="species__clear-filters"
                  onClick={handleClearAdvancedFilters}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  重設進階條件
                </button>
              )}
            </div>

            <div className="species__advanced-grid">
              <section className="species__filter-group">
                <div className="species__filter-label">
                  <span>
                    <Waves size={14} aria-hidden="true" />
                    海域
                  </span>
                  <span className="species__filter-label-meta">Ocean</span>
                </div>
                <div className="species__filter-options" role="group" aria-label="依海域篩選">
                  {OCEAN_TAGS.map((tag) => {
                    const active = selectedOcean === tag.id;
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        className={`species__filter-chip ${
                          active ? 'species__filter-chip--active' : ''
                        }`}
                        onClick={() => handleOceanChange(tag.id)}
                        aria-pressed={active}
                      >
                        <span className="species__chip-label">{tag.name}</span>
                        <span className="species__chip-count">{oceanCounts[tag.id] ?? 0}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="species__filter-group">
                <div className="species__filter-label">
                  <span>
                    <ArrowDown size={14} aria-hidden="true" />
                    深度
                  </span>
                  <span className="species__filter-label-meta">Depth</span>
                </div>
                <div className="species__filter-options" role="group" aria-label="依深度分層篩選">
                  <button
                    type="button"
                    className={`species__filter-chip ${
                      selectedDepth === 'all' ? 'species__filter-chip--active' : ''
                    }`}
                    onClick={() => handleDepthChange('all')}
                    aria-pressed={selectedDepth === 'all'}
                    style={{ '--zone-color': 'var(--color-highlight)' }}
                  >
                    <span className="species__depth-dot" aria-hidden="true" />
                    <span className="species__chip-label">全部</span>
                    <span className="species__chip-count">{depthCounts.all}</span>
                  </button>
                  {DEPTH_ZONES.map((zone) => {
                    const active = selectedDepth === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        className={`species__filter-chip ${
                          active ? 'species__filter-chip--active' : ''
                        }`}
                        onClick={() => handleDepthChange(zone.id)}
                        aria-pressed={active}
                        title={`${zone.name}：${zone.min}–${
                          zone.max === Number.POSITIVE_INFINITY ? '∞' : zone.max
                        }m`}
                        style={{ '--zone-color': zone.color }}
                      >
                        <span className="species__depth-dot" aria-hidden="true" />
                        <span className="species__chip-label">{zone.name}</span>
                        <span className="species__chip-count">{depthCounts[zone.id] ?? 0}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="species__filter-group species__filter-group--models">
                <div className="species__filter-label">
                  <span>
                    <Box size={14} aria-hidden="true" />
                    3D 模型
                  </span>
                  <span className="species__filter-label-meta">Models</span>
                </div>
                <button
                  type="button"
                  className={`species__filter-chip species__filter-chip--model ${
                    modelOnly ? 'species__filter-chip--active' : ''
                  }`}
                  onClick={handleModelOnlyChange}
                  aria-pressed={modelOnly}
                >
                  <span className="species__model-spark" aria-hidden="true">3D</span>
                  <span className="species__chip-label">只看有 3D 模型的物種</span>
                  <span className="species__chip-count">{modeledCount}</span>
                </button>
              </section>
            </div>

            <p className="species__filter-note">
              同一物種可能跨越多個海域與深度帶；標籤數字代表符合該條件的物種數。
            </p>
          </div>

        <section className="species__results" aria-label="搜尋結果">
          <h2 className="sr-only">海洋生物列表</h2>
          <div className="species__meta">
            <p className="species__result-count" aria-live="polite">
              共 <strong>{filteredSpecies.length}</strong> 種海洋生物
              {normalizedQuery && ` · 搜尋「${deferredSearch.trim()}」`}
              {modelOnly && ' · 僅顯示 3D 模型'}
              {favoritesOnly && ' · 我的收藏'}
              {recentlyViewedOnly && ' · 最近瀏覽'}
              {isSearchPending && (
                <span className="species__pending" role="status">
                  <span aria-hidden="true" />
                  更新結果中…
                </span>
              )}
            </p>
            <div className="species__meta-side">
              <span className="species__meta-note">
                {hasFilters ? `${activeFilterCount} 項條件套用中` : '完整資料庫'}
              </span>
              {hasFilters && (
                <button type="button" className="species__clear-inline" onClick={handleClearFilters}>
                  重設
                </button>
              )}
            </div>
          </div>

          {filteredSpecies.length > 0 ? (
            <>
              <div className="species__grid">
                {visibleSpecies.map((species) => (
                  <SpeciesCard key={species.id} species={species} />
                ))}
              </div>

              <div className="species__footer">
                <span className="species__progress">
                  已顯示 {visibleSpecies.length} / {filteredSpecies.length} 種
                </span>
                {remainingCount > 0 && (
                  <Button
                    variant="secondary"
                    size="medium"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    載入更多（剩餘 {remainingCount} 種）
                  </Button>
                )}
              </div>
            </>
          ) : (
            <div className="species__empty">
              <span className="species__empty-icon" aria-hidden="true">
                {emptyRecentHistory ? (
                  <History size={28} aria-hidden="true" />
                ) : favoritesOnly && favorites.length === 0 ? (
                  <Heart size={28} aria-hidden="true" />
                ) : (
                  <Search size={28} aria-hidden="true" />
                )}
              </span>
              <h2 className="species__empty-title">
                {emptyRecentHistory
                  ? '還沒有瀏覽紀錄'
                  : favoritesOnly && favorites.length === 0
                    ? '還沒有收藏任何海洋生物'
                    : '沒有找到符合條件的海洋生物'}
              </h2>
              <p className="species__empty-text">
                {emptyRecentHistory
                  ? '打開任一物種的詳情頁後，這裡會依觀看順序保留最近的瀏覽紀錄。'
                  : favoritesOnly && favorites.length === 0
                    ? '點擊物種卡片或詳情頁上的愛心，把想再次觀察的海洋生物收藏起來。'
                    : '試試其他關鍵字，或放寬分類、海域與深度條件。'}
              </p>
              <Button variant="secondary" size="medium" onClick={handleClearFilters}>
                <RotateCcw size={15} aria-hidden="true" />
                清除所有篩選
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Species;
