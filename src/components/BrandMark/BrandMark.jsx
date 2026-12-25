import { useId } from 'react';
import './BrandMark.css';

const BrandMark = ({ size = 40, className = '' }) => {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `${id}-lens`;

  return (
    <svg
      className={`brand-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="8" y1="10" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7BE7E0" />
          <stop offset="1" stopColor="#19C5D8" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="21.5" fill="rgba(11,41,64,0.72)" stroke={`url(#${gradientId})`} strokeWidth="1.2" />
      <circle cx="24" cy="24" r="15.5" stroke="rgba(123,231,224,0.25)" strokeWidth="1" strokeDasharray="1.5 4" />
      <path
        d="M10.5 26c4.5-6.3 8.8-6.3 13.3 0s8.8 6.3 13.3 0"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M14.5 32c3.1 2.2 6.2 2.2 9.3 0s6.2-2.2 9.3 0"
        stroke="#7BE7E0"
        strokeOpacity="0.48"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="34.4" cy="14.5" r="2.1" fill="#7BE7E0" />
      <path d="M14 16.5h4M16 14.5v4" stroke="#7BE7E0" strokeOpacity="0.8" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
};

export default BrandMark;
