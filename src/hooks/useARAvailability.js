import { useEffect, useState } from 'react';

const isMobileDevice = () => {
  if (typeof navigator === 'undefined') return false;
  const userAgent = navigator.userAgent || '';
  const isIPadOS = /Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1;
  return /android|iphone|ipad|ipod|mobile|tablet/i.test(userAgent) || isIPadOS;
};

/**
 * Probe the browser-reported AR capabilities before promising an AR experience.
 * A positive result only means the browser exposes a native path; permissions
 * and real world tracking are still confirmed inside the AR scene itself.
 */
export const useARAvailability = () => {
  const [availability, setAvailability] = useState({
    state: 'checking',
    webxr: false,
    quicklook: false,
    mobile: false,
  });

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const secure = typeof window === 'undefined' ? false : window.isSecureContext;
      const hasCamera = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);
      const mobile = isMobileDevice();
      let webxr = false;
      let quicklook = false;

      if (secure && hasCamera) {
        if (typeof navigator.xr?.isSessionSupported === 'function') {
          try {
            webxr = await navigator.xr.isSessionSupported('immersive-ar');
          } catch {
            webxr = false;
          }
        }

        try {
          quicklook = Boolean(document.createElement('a').relList?.supports?.('ar'));
        } catch {
          quicklook = false;
        }
      }

      if (cancelled) return;

      let state = 'desktop';
      if (!secure || !hasCamera) state = 'unavailable';
      else if (webxr) state = 'webxr';
      else if (quicklook) state = 'quicklook';
      else if (mobile) state = 'limited';

      setAvailability({ state, webxr, quicklook, mobile });
    };

    check();
    return () => {
      cancelled = true;
    };
  }, []);

  return availability;
};
