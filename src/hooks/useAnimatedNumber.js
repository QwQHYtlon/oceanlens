import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly interpolates a number whenever its target value changes.
 * Falls back to the exact value when the user prefers reduced motion.
 */
const useAnimatedNumber = (value, duration = 460) => {
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(value);
  const frameRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    cancelAnimationFrame(frameRef.current);

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || duration <= 0) {
      displayRef.current = value;
      frameRef.current = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frameRef.current);
    }

    const from = displayRef.current;
    if (from === value) return undefined;

    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = from + (value - from) * eased;
      displayRef.current = current;
      setDisplay(current);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        displayRef.current = value;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [value, duration]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  return display;
};

export default useAnimatedNumber;
