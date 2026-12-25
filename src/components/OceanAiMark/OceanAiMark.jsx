import { useId } from 'react';
import './OceanAiMark.css';

const OceanAiMark = ({ size = 48, className = '' }) => {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyId = `${id}-body`;
  const glowId = `${id}-glow`;
  const bgId = `${id}-bg`;

  return (
    <svg
      className={`ocean-ai-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={bgId} cx="0" cy="0" r="1" gradientTransform="translate(25 17) rotate(55) scale(55)">
          <stop stopColor="#10344a" />
          <stop offset="1" stopColor="#04111d" />
        </radialGradient>
        <linearGradient id={bodyId} x1="20" y1="19" x2="45" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d8fbf8" />
          <stop offset="0.5" stopColor="#19c5d8" />
          <stop offset="1" stopColor="#7be7e0" />
        </linearGradient>
        <linearGradient id={glowId} x1="32" y1="8" x2="32" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#19c5d8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#0b657d" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="32" r="30" fill={`url(#${bgId})`} stroke="rgba(123,231,224,0.34)" />
      <circle cx="32" cy="32" r="24" stroke="rgba(123,231,224,0.17)" strokeDasharray="2 5" />
      <path d="M9 44c5-4 10-4 15 0s10 4 15 0 10-4 16 0" stroke="rgba(123,231,224,0.24)" strokeLinecap="round" />

      <path
        d="M19 30.5C19 22 24.8 16 32 16s13 6 13 14.5c0 1.4-1.1 2.5-2.5 2.5h-21c-1.4 0-2.5-1.1-2.5-2.5Z"
        fill={`url(#${bodyId})`}
        stroke="#eaf7fa"
        strokeWidth="1.2"
      />
      <path d="M24 26.5c.6-4 3.3-6.3 6.7-6.6" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M23 34c0 4.5-3 6-2 11M29 34c0 5 2.5 6.5 1.5 12M35 34c0 5-2.5 6.5-1.5 12M41 34c0 4.5 3 6 2 11" stroke={`url(#${glowId})`} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M23 34c0 4.5-3 6-2 11M29 34c0 5 2.5 6.5 1.5 12M35 34c0 5-2.5 6.5-1.5 12M41 34c0 4.5 3 6 2 11" stroke="#9fece8" strokeOpacity="0.75" strokeWidth="0.9" strokeLinecap="round" />

      <circle cx="47" cy="20" r="2" fill="#7be7e0" />
      <circle cx="49.5" cy="25.5" r="1" fill="#9fece8" fillOpacity="0.8" />
      <path d="M14 22v5M11.5 24.5h5" stroke="#19c5d8" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M50 43v4M48 45h4" stroke="#9fece8" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
};

export default OceanAiMark;
