import { useId } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from '../ChartCard/ChartCard';
import './SimulationChart.css';

const TOOLTIP_STYLE = {
  backgroundColor: 'rgba(6, 24, 39, 0.97)',
  border: '1px solid rgba(234, 247, 250, 0.14)',
  borderRadius: '12px',
  color: '#eaf7fa',
  boxShadow: '0 18px 40px rgba(0, 7, 14, 0.38)',
  fontSize: '12px',
};

const SimulationChart = ({
  title,
  data,
  xLabel,
  lineName,
  color,
  referenceX,
  referenceLabel,
  currentLabel,
  currentValue,
}) => {
  const rawId = useId();
  const gradientId = `chart-fill-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const hasData = Array.isArray(data) && data.length > 0;
  const hasCurrentValue = Number.isFinite(currentValue);
  const xMin = hasData ? data[0]?.x : undefined;
  const xMax = hasData ? data[data.length - 1]?.x : undefined;
  const showReference =
    hasData &&
    typeof referenceX === 'number' &&
    referenceX > xMin &&
    referenceX < xMax;

  return (
    <ChartCard title={title}>
      <div
        className="simulation-chart"
        role="img"
        aria-label={`${title}。${
          hasCurrentValue && currentLabel
            ? `${currentLabel}，${lineName} ${currentValue}%。`
            : ''
        }`}
      >
        {hasCurrentValue && currentLabel && (
          <p className="simulation-chart__current">
            {currentLabel}
            <span aria-hidden="true"> · </span>
            <strong>
              {lineName} {currentValue}%
            </strong>
          </p>
        )}

        {hasData ? (
          <ResponsiveContainer width="100%" height={228}>
            <AreaChart data={data} margin={{ top: 12, right: 14, left: -12, bottom: 20 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.26} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="rgba(234, 247, 250, 0.075)"
                strokeDasharray="2 5"
              />
              <XAxis
                dataKey="x"
                type="number"
                domain={['dataMin', 'dataMax']}
                tickCount={6}
                stroke="#6f919f"
                tick={{ fontSize: 10, fill: '#83a5b3' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(234, 247, 250, 0.12)' }}
                label={{
                  value: xLabel,
                  position: 'insideBottom',
                  offset: -13,
                  fill: '#83a5b3',
                  fontSize: 10,
                }}
              />
              <YAxis
                domain={[0, 100]}
                tickCount={5}
                width={46}
                stroke="#6f919f"
                tick={{ fontSize: 10, fill: '#83a5b3' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(234, 247, 250, 0.12)' }}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                itemStyle={{ color: '#eaf7fa', fontSize: '12px' }}
                labelStyle={{ color: '#9cbac5', fontSize: '11px' }}
                cursor={{ stroke: 'rgba(234, 247, 250, 0.28)', strokeDasharray: '3 4' }}
                formatter={(value) => [`${value}%`, lineName]}
                labelFormatter={(value) => `${xLabel}: ${value}`}
              />
              {showReference && (
                <ReferenceLine
                  x={referenceX}
                  stroke="rgba(234, 247, 250, 0.42)"
                  strokeDasharray="4 4"
                  label={{
                    value: referenceLabel || '目前',
                    position: 'insideTopRight',
                    fill: '#eaf7fa',
                    fontSize: 10,
                  }}
                />
              )}
              <Area
                type="monotone"
                dataKey="y"
                name={lineName}
                stroke={color}
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: color }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="simulation-chart__empty">目前沒有可繪製的資料。</p>
        )}
        <div className="sr-only">
          <table>
            <caption>
              {title}：{lineName}對{xLabel}
            </caption>
            <thead>
              <tr>
                <th scope="col">{xLabel}</th>
                <th scope="col">{lineName}</th>
              </tr>
            </thead>
            <tbody>
              {(hasData ? data : []).map((point) => (
                <tr key={point.x}>
                  <td>{point.x}</td>
                  <td>{point.y}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ChartCard>
  );
};

export default SimulationChart;
