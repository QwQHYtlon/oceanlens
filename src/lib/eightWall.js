// Loads the self-hosted/distributed 8th Wall engine binary on demand.
// The engine provides cross-platform world tracking (SLAM) in Safari and Chrome.
let enginePromise = null;

export const loadEightWallEngine = () => {
  if (window.XR8) return Promise.resolve(window.XR8);
  if (enginePromise) return enginePromise;

  enginePromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      window.removeEventListener('xrloaded', onLoaded);
      window.clearTimeout(timer);
    };

    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      if (window.XR8) {
        resolve(window.XR8);
      } else {
        enginePromise = null;
        reject(new Error('8th Wall 引擎載入後未提供 XR8。'));
      }
    };

    const onLoaded = () => {
      if (window.XR8) finish();
    };

    script.src = 'https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1/dist/xr.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-preload-chunks', 'slam');
    script.onload = () => {
      if (window.XR8) finish();
    };
    script.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      enginePromise = null;
      reject(new Error('8th Wall 引擎載入失敗，請檢查網路連線。'));
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      enginePromise = null;
      reject(new Error('8th Wall 引擎載入超時，請檢查網路連線。'));
    }, 45000);

    window.addEventListener('xrloaded', onLoaded);
    document.head.appendChild(script);
  });

  return enginePromise;
};
