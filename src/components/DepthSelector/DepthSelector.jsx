import './DepthSelector.css';

const DepthSelector = ({ depths, selectedDepth, onSelect }) => {
  const lastIndex = Math.max(depths.length - 1, 1);
  const activeIndex = Math.max(
    0,
    depths.findIndex((depth) => depth.depth === selectedDepth),
  );
  const fillRatio = activeIndex / lastIndex;

  return (
    <div className="depth-selector">
      <div className="depth-selector__track" role="group" aria-label="選擇海洋深度（0m 至 10,994m）">
        <span className="depth-selector__line" aria-hidden="true" />
        <span
          className="depth-selector__fill"
          style={{ '--fill': fillRatio }}
          aria-hidden="true"
        />
        {depths.map((depth, index) => {
          const isActive = selectedDepth === depth.depth;
          const ratio = index / lastIndex;
          return (
            <button
              key={depth.depth}
              type="button"
              className={`depth-selector__stop ${
                isActive ? 'depth-selector__stop--active' : ''
              }`}
              style={{ '--pos': ratio, '--count': depths.length }}
              onClick={() => onSelect(depth)}
              aria-pressed={isActive}
              aria-label={`${depth.depth}m，${depth.zone}`}
              title={`${depth.depth}m — ${depth.zone}`}
            >
              <span className="depth-selector__tick" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="depth-selector__scale" aria-hidden="true">
        {depths.map((depth, index) => {
          const isActive = selectedDepth === depth.depth;
          return (
            <span
              key={depth.depth}
              className={`depth-selector__scale-label ${
                isActive ? 'depth-selector__scale-label--active' : ''
              }`}
              style={{ '--pos': index / lastIndex }}
            >
              {depth.depth.toLocaleString('en-US')}m
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default DepthSelector;
