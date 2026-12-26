import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { USDZExporter } from '../../lib/USDZExporter';
import { loadEightWallEngine } from '../../lib/eightWall';
import { getARModelData } from '../../data/arModels';
import { speciesData } from '../../data/speciesData';
import {
  getTrueSizeViewDistance,
  parseSpeciesSize,
} from '../../utils/speciesSize';
import './PlaneARController.css';

const DEFAULT_PLANE_SCALE = 0.7;
const LOAD_TIMEOUT_MS = 45000;

const createPlaceholderCreature = () => {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0x00f5d4, roughness: 0.55, metalness: 0.15 }),
  );
  body.scale.set(1, 0.6, 0.4);
  body.castShadow = true;
  group.add(body);

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, 0.5, 24),
    new THREE.MeshStandardMaterial({ color: 0x00b4d8, roughness: 0.55 }),
  );
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -0.6;
  group.add(tail);

  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });
  const eyeGeometry = new THREE.SphereGeometry(0.08, 12, 12);
  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(0.3, 0.1, 0.35);
  group.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.3, 0.1, -0.35);
  group.add(rightEye);

  return group;
};

const normalizeCreature = (model, arModel) => {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const longest = Math.max(size.x, size.y, size.z);
  const targetScale = arModel.scale ?? DEFAULT_PLANE_SCALE;
  const scale = longest > 0 ? targetScale * (2 / longest) : 1;

  model.scale.setScalar(scale);
  model.position.set(
    -center.x * scale,
    box.isEmpty() ? 0 : -box.min.y * scale,
    -center.z * scale,
  );

  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.frustumCulled = false;
    }
  });

  return model;
};

const loadCreature = async (arModel) => {
  if (!arModel?.modelPath || arModel.placeholder) {
    return createPlaceholderCreature();
  }

  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(arModel.modelPath);
    return normalizeCreature(gltf.scene, arModel);
  } catch (error) {
    console.warn('[OceanLens AR] Dedicated model failed, using placeholder:', error);
    return createPlaceholderCreature();
  }
};

const addStageLights = (scene) => {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 2.2));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
  keyLight.position.set(2.5, 4, 2.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 12;
  keyLight.shadow.camera.left = -2.5;
  keyLight.shadow.camera.right = 2.5;
  keyLight.shadow.camera.top = 2.5;
  keyLight.shadow.camera.bottom = -2.5;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.1);
  rimLight.position.set(-2, 1.5, -2);
  scene.add(rimLight);
};

const isAppleMobileSafari = () => {
  const userAgent = navigator.userAgent || '';
  const isIpadOS = /Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1;
  const isIos = /iPhone|iPad|iPod/i.test(userAgent) || isIpadOS;
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(userAgent);
  return isIos && /Safari/i.test(userAgent) && !isOtherBrowser;
};

const createAnchorSeabed = () => {
  const group = new THREE.Group();

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(1.32, 64),
    new THREE.ShadowMaterial({ opacity: 0.3 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.001;
  ground.receiveShadow = true;
  group.add(ground);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.34, 1.39, 64),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.003;
  group.add(ring);

  return group;
};

const createMarineSnow = (count = 70) => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.35 + Math.random() * 1.05;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = 0.12 + Math.random() * 1.75;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xa5e4ff,
      size: 0.018,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
};

const cameraErrorMessage = (error) => {
  if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') {
    return new Error('相機權限被拒絕，請允許相機權限後重試。', { cause: error });
  }
  if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') {
    return new Error('找不到可用的相機裝置。', { cause: error });
  }
  if (error?.name === 'NotReadableError' || error?.name === 'TrackStartError') {
    return new Error('相機目前無法使用，請確認沒有其他應用程式正在使用相機。', {
      cause: error,
    });
  }
  return new Error('無法啟動相機，請確認已允許相機權限後重試。', { cause: error });
};

/* -------------------------------------------------------------------------- */
/*  Camera fallback: a virtual horizontal plane is composited over the feed.  */
/*  The creature is placed on it immediately; no marker or image is needed.   */
/* -------------------------------------------------------------------------- */
const startCameraPlane = async ({
  container,
  arModel,
  isCancelled,
  callbacksRef,
  registerCleanup,
  setLoadingStep,
  setEngine,
  setCameraState,
  interactionRef,
}) => {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('此瀏覽器不支援相機，請使用最新版 Safari 或 Chrome。');
  }

  setEngine('camera');
  setLoadingStep('正在開啟相機…');
  setCameraState('requesting');

  let stream = null;
  let video = null;
  let renderer = null;
  let resizeHandler = null;
  let animationActive = false;
  let activeControls = null;
  const pointerListeners = [];

  const cleanup = () => {
    animationActive = false;
    if (activeControls && interactionRef?.current === activeControls) {
      interactionRef.current = null;
    }
    if (renderer) {
      renderer.setAnimationLoop(null);
      renderer.domElement?.remove();
      renderer.dispose();
      renderer = null;
    }
    pointerListeners.forEach(({ target, type, handler }) => {
      target.removeEventListener(type, handler);
    });
    pointerListeners.length = 0;
    if (resizeHandler) {
      window.removeEventListener('resize', resizeHandler);
      resizeHandler = null;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
    if (video) {
      video.srcObject = null;
      video.remove();
      video = null;
    }
  };
  registerCleanup(cleanup);

  try {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
    } catch (error) {
      throw cameraErrorMessage(error);
    }

    if (isCancelled()) {
      cleanup();
      return cleanup;
    }

    video = document.createElement('video');
    video.className = 'plane-ar__camera';
    video.srcObject = stream;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    container.appendChild(video);

    try {
      await video.play();
    } catch (error) {
      throw cameraErrorMessage(error);
    }

    if (isCancelled()) {
      cleanup();
      return cleanup;
    }

    setCameraState('active');
    setLoadingStep('正在載入海洋生物…');

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.className = 'plane-ar__canvas';
    renderer.domElement.setAttribute('aria-label', '平面上的 3D 海洋生物');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;
    addStageLights(scene);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      80,
    );
    camera.position.set(0, 1.65, 4.05);
    camera.lookAt(0, 0.68, 0);

    // A subtle circular stage makes the projection plane visible without
    // covering the live camera feed.
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.65, 64),
      new THREE.ShadowMaterial({ opacity: 0.32 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.66, 1.71, 64),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    scene.add(ring);

    const grid = new THREE.GridHelper(3.2, 10, 0x38bdf8, 0x2563eb);
    grid.material.transparent = true;
    grid.material.opacity = 0.13;
    grid.material.depthWrite = false;
    grid.position.y = 0.001;
    scene.add(grid);

    const anchor = new THREE.Group();
    anchor.rotation.y = -0.25;
    scene.add(anchor);

    const placeholder = createPlaceholderCreature();
    anchor.add(placeholder);

    const marineSnow = createMarineSnow();
    anchor.add(marineSnow);

    let autoRotate = true;
    let interacting = false;
    let lastFrameTime = performance.now();
    let pinchDistance = 0;
    let pointerMap = new Map();
    const baseScale = 1;

    const reportControls = () => {
      callbacksRef.current.onControlsChange?.({
        autoRotate,
        scale: anchor.scale.x / baseScale,
        rotation: anchor.rotation.y,
      });
    };

    const onPointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      try {
        renderer.domElement.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is optional for older browsers.
      }
      pointerMap.set(event.pointerId, { x: event.clientX, y: event.clientY });
      interacting = true;
      if (pointerMap.size === 2) {
        const [a, b] = [...pointerMap.values()];
        pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };

    const onPointerMove = (event) => {
      const previous = pointerMap.get(event.pointerId);
      if (!previous) return;

      if (pointerMap.size === 1) {
        anchor.rotation.y += (event.clientX - previous.x) * 0.009;
      }

      previous.x = event.clientX;
      previous.y = event.clientY;

      if (pointerMap.size === 2) {
        const [a, b] = [...pointerMap.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDistance > 0 && distance > 0) {
          const nextScale = THREE.MathUtils.clamp(
            anchor.scale.x * (distance / pinchDistance),
            0.6,
            2.2,
          );
          anchor.scale.setScalar(nextScale);
          reportControls();
        }
        pinchDistance = distance;
      }
    };

    const onPointerUp = (event) => {
      pointerMap.delete(event.pointerId);
      pinchDistance = 0;
      interacting = pointerMap.size > 0;
    };

    const addPointerListener = (type, handler) => {
      renderer.domElement.addEventListener(type, handler, { passive: true });
      pointerListeners.push({ target: renderer.domElement, type, handler });
    };
    addPointerListener('pointerdown', onPointerDown);
    addPointerListener('pointermove', onPointerMove);
    addPointerListener('pointerup', onPointerUp);
    addPointerListener('pointercancel', onPointerUp);

    resizeHandler = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', resizeHandler);

    animationActive = true;
    renderer.setAnimationLoop((time) => {
      if (!animationActive) return;
      const delta = Math.min((time - lastFrameTime) / 1000, 0.05);
      lastFrameTime = time;
      if (autoRotate && !interacting) anchor.rotation.y += delta * 0.16;
      marineSnow.rotation.y = time * 0.00004;
      renderer.render(scene, camera);
    });

    const model = await loadCreature(arModel);
    if (isCancelled()) {
      cleanup();
      return cleanup;
    }

    anchor.remove(placeholder);
    anchor.add(model);

    const controls = {
      rotate: (delta = Math.PI / 8) => {
        anchor.rotation.y += delta;
        reportControls();
      },
      scale: (factor = 1.16) => {
        anchor.scale.setScalar(
          THREE.MathUtils.clamp(anchor.scale.x * factor, 0.6, 2.2),
        );
        reportControls();
      },
      setAutoRotate: (value) => {
        autoRotate = Boolean(value);
        reportControls();
      },
      reset: () => {
        anchor.rotation.y = -0.25;
        anchor.scale.setScalar(baseScale);
        autoRotate = true;
        reportControls();
      },
    };
    activeControls = controls;
    if (interactionRef) interactionRef.current = controls;
    reportControls();
    callbacksRef.current.onAnchorFound?.();
    callbacksRef.current.onReady?.();

    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
};

/* -------------------------------------------------------------------------- */
/*  WebXR path: detect a real horizontal plane with hit-test and place the    */
/*  creature automatically on the first hit. Tap on a plane to reposition.     */
/* -------------------------------------------------------------------------- */
const startWebXR = async ({
  container,
  arModel,
  domOverlayRoot,
  isCancelled,
  callbacksRef,
  registerCleanup,
  setLoadingStep,
  setEngine,
  setCameraState,
  interactionRef,
}) => {
  if (!navigator.xr) return null;

  const supported = await navigator.xr
    .isSessionSupported('immersive-ar')
    .catch(() => false);
  if (!supported) return null;

  setEngine('webxr');
  setLoadingStep('正在準備平面偵測…');

  let session = null;
  let renderer = null;
  let hitTestSource = null;
  let selectHandler = null;
  let endHandler = null;
  let sessionEnded = false;
  let cleanupDone = false;
  let activeControls = null;

  const cleanup = () => {
    if (cleanupDone) return;
    cleanupDone = true;
    if (activeControls && interactionRef?.current === activeControls) {
      interactionRef.current = null;
    }
    if (session) {
      if (selectHandler) session.removeEventListener('select', selectHandler);
      if (endHandler) session.removeEventListener('end', endHandler);
      if (!sessionEnded) {
        Promise.resolve(session.end()).catch(() => {});
      }
    }
    if (hitTestSource) {
      try {
        hitTestSource.cancel?.();
      } catch {
        // Hit-test sources expire automatically when the session ends.
      }
      hitTestSource = null;
    }
    if (renderer) {
      renderer.setAnimationLoop(null);
      renderer.domElement?.remove();
      renderer.dispose();
      renderer = null;
    }
  };
  registerCleanup(cleanup);

  try {
    const options = { requiredFeatures: ['hit-test'], optionalFeatures: [] };
    if (domOverlayRoot) {
      options.optionalFeatures.push('dom-overlay');
      options.domOverlay = { root: domOverlayRoot };
    }

    setCameraState('requesting');
    try {
      session = await navigator.xr.requestSession('immersive-ar', options);
    } catch (error) {
      if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') {
        throw new Error('相機權限被拒絕，請允許相機權限後重試。', { cause: error });
      }
      // Devices without hit-test capable AR fall back to the camera plane view.
      return null;
    }

    if (isCancelled()) {
      cleanup();
      return null;
    }

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.className = 'plane-ar__canvas';
    container.appendChild(renderer.domElement);

    await renderer.xr.setSession(session);
    if (isCancelled()) {
      cleanup();
      return null;
    }
    setCameraState('active');

    const scene = new THREE.Scene();
    addStageLights(scene);

    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.01,
      80,
    );
    scene.add(camera);

    const anchor = new THREE.Group();
    anchor.visible = false;
    scene.add(anchor);

    anchor.add(createAnchorSeabed());
    const marineSnow = createMarineSnow();
    anchor.add(marineSnow);

    const placeholder = createPlaceholderCreature();
    anchor.add(placeholder);

    let autoRotate = true;
    let lastFrameTime = 0;
    let trackingLost = false;
    let trackingLostSince = 0;
    const baseScale = 1;
    const reportControls = () => {
      callbacksRef.current.onControlsChange?.({
        autoRotate,
        scale: anchor.scale.x / baseScale,
        rotation: anchor.rotation.y,
      });
    };
    const controls = {
      rotate: (delta = Math.PI / 8) => {
        anchor.rotation.y += delta;
        reportControls();
      },
      scale: (factor = 1.16) => {
        anchor.scale.setScalar(
          THREE.MathUtils.clamp(anchor.scale.x * factor, 0.5, 1.8),
        );
        reportControls();
      },
      setAutoRotate: (value) => {
        autoRotate = Boolean(value);
        reportControls();
      },
      reset: () => {
        anchor.rotation.y = 0;
        anchor.scale.setScalar(baseScale);
        autoRotate = true;
        reportControls();
      },
    };
    activeControls = controls;
    if (interactionRef) interactionRef.current = controls;
    reportControls();

    const reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.1, 0.14, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      }),
    );
    reticle.visible = false;
    scene.add(reticle);

    const viewerSpace = await session.requestReferenceSpace('viewer');
    hitTestSource = await session.requestHitTestSource({ space: viewerSpace });
    if (!hitTestSource) {
      throw new Error('此裝置的 AR 無法讀取平面資訊。');
    }

    let placed = false;
    let lastHit = null;

    const placeAnchorFromHit = () => {
      if (!lastHit) return false;
      const referenceSpace = renderer.xr.getReferenceSpace();
      const pose = referenceSpace ? lastHit.getPose(referenceSpace) : null;
      if (!pose) return false;

      anchor.position.setFromMatrixPosition(pose.transform.matrix);
      anchor.position.y += 0.005;
      anchor.visible = true;
      reticle.visible = false;

      if (!placed) {
        placed = true;
        callbacksRef.current.onAnchorFound?.();
      }
      return true;
    };

    selectHandler = () => {
      placeAnchorFromHit();
    };
    session.addEventListener('select', selectHandler);

    endHandler = () => {
      sessionEnded = true;
      if (!isCancelled()) callbacksRef.current.onSessionEnd?.();
    };
    session.addEventListener('end', endHandler);

    renderer.setAnimationLoop((time, frame) => {
      const delta = Math.min((time - lastFrameTime) / 1000, 0.05);
      lastFrameTime = time;
      if (placed && autoRotate) anchor.rotation.y += delta * 0.16;
      marineSnow.rotation.y = time * 0.00004;

      if (frame) {
        const referenceSpace = renderer.xr.getReferenceSpace();
        if (referenceSpace) {
          const viewerPose = frame.getViewerPose(referenceSpace);
          if (placed) {
            if (!viewerPose) {
              if (!trackingLostSince) trackingLostSince = time;
              if (!trackingLost && time - trackingLostSince > 700) {
                trackingLost = true;
                callbacksRef.current.onAnchorLost?.();
              }
            } else {
              trackingLostSince = 0;
              if (trackingLost) {
                trackingLost = false;
                callbacksRef.current.onAnchorFound?.();
              }
            }
          }

          const results = frame.getHitTestResults(hitTestSource);
          if (results.length > 0) {
            lastHit = results[0];
            const pose = lastHit.getPose(referenceSpace);
            if (pose) {
              reticle.position.setFromMatrixPosition(pose.transform.matrix);
              reticle.position.y += 0.005;
              reticle.visible = !placed;
            }
            if (!placed) placeAnchorFromHit();
          } else {
            lastHit = null;
            reticle.visible = false;
          }
        }
      }
      renderer.render(scene, camera);
    });

    setLoadingStep('正在載入海洋生物…');
    const model = await loadCreature(arModel);
    if (isCancelled()) {
      cleanup();
      return null;
    }

    anchor.remove(placeholder);
    anchor.add(model);
    callbacksRef.current.onReady?.();

    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
};

/* -------------------------------------------------------------------------- */
/*  iOS Safari path: generate a USDZ and hand it to AR Quick Look. ARKit     */
/*  detects the real plane and anchors the creature there, like WebXR.       */
/* -------------------------------------------------------------------------- */
const startQuickLook = async ({
  arModel,
  isCancelled,
  callbacksRef,
  registerCleanup,
  setLoadingStep,
  setEngine,
  setQuickLook,
  setCameraState,
}) => {
  setEngine('quicklook');
  setCameraState('external');
  setLoadingStep('正在準備 iPhone 原生 AR 模型…');

  let objectUrl = null;
  const cleanup = () => {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
  };
  registerCleanup(cleanup);

  const gltf = await new GLTFLoader().loadAsync(arModel.modelPath);
  if (isCancelled()) return cleanup;

  const model = normalizeCreature(gltf.scene, arModel);
  const exportScene = new THREE.Scene();
  exportScene.add(model);
  // USDZExporter reads each object's matrix, so update it after normalization.
  exportScene.updateMatrixWorld(true);

  const exporter = new USDZExporter();
  const usdz = await exporter.parseAsync(exportScene, {
    includeAnchoringProperties: true,
    ar: {
      anchoring: { type: 'plane' },
      planeAnchoring: { alignment: 'horizontal' },
    },
    quickLookCompatible: true,
    onlyVisible: true,
    maxTextureSize: 1024,
  });
  if (isCancelled()) return cleanup;

  objectUrl = URL.createObjectURL(new Blob([usdz], { type: 'model/vnd.usdz+zip' }));
  setQuickLook({
    url: objectUrl,
    fileName: `oceanlens-${arModel.id}.usdz`,
    size: usdz.byteLength,
  });
  callbacksRef.current.onReady?.();
  return cleanup;
};

/* -------------------------------------------------------------------------- */
/*  Cross-platform path: 8th Wall distributed engine binary (SLAM).           */
/*  Works in both iOS Safari and Android Chrome without image targets.         */
/* -------------------------------------------------------------------------- */
const startEightWall = async ({
  container,
  arModel,
  isCancelled,
  callbacksRef,
  registerCleanup,
  setLoadingStep,
  setEngine,
  onPrepared,
  interactionRef,
}) => {
  setLoadingStep('正在載入 8th Wall 世界追蹤引擎…');

  let XR8;
  try {
    XR8 = await loadEightWallEngine();
  } catch (error) {
    console.warn('[OceanLens AR] 8th Wall engine unavailable:', error);
    return null;
  }
  if (isCancelled()) return null;

  setLoadingStep('正在載入海洋生物…');
  const model = await loadCreature(arModel);
  if (isCancelled()) return null;

  // True 1:1 mode uses the upper bound of the species length range. The GLB is
  // normalized so its longest side is 2 * arModel.scale metres at anchor scale 1.
  const species = speciesData.find((item) => item.id === (arModel?.speciesId || arModel?.id));
  const sizeInfo = parseSpeciesSize(species?.size, species?.name);
  const normalizedLongest = 2 * (arModel.scale ?? DEFAULT_PLANE_SCALE);

  if (!window.THREE) window.THREE = {};
  Object.assign(window.THREE, THREE);
  window.THREE.GLTFLoader = GLTFLoader;

  setEngine('eightwall');
  setLoadingStep('正在準備 8th Wall 相機與世界追蹤…');

  const canvas = document.createElement('canvas');
  canvas.className = 'plane-ar__canvas';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.appendChild(canvas);

  let cleaned = false;
  let camera = null;
  let anchor = null;
  let reticle = null;
  let marineSnow = null;
  let placed = false;
  let startedAt = 0;
  let pointerListeners = [];
  let raycaster = null;
  let groundPlane = null;
  const hitPoint = new THREE.Vector3();
  let readySettled = false;
  let resolveReady;
  let rejectReady;
  let activeControls = null;
  let autoRotate = true;
  let interacting = false;
  let lastFrameTime = 0;
  let reportControls = () => {};
  let trackingLost = false;
  let trackingLimitedSince = 0;

  const ready = new Promise((resolve, reject) => {
    resolveReady = (value) => {
      if (readySettled) return;
      readySettled = true;
      resolve(value);
    };
    rejectReady = (error) => {
      if (readySettled) return;
      readySettled = true;
      reject(error);
    };
  });

  // If the session is closed while the start button is still waiting, the
  // ready promise is rejected during cleanup. Attach a no-op handler so that
  // does not surface as an unhandled rejection. Awaited rejections still work.
  ready.catch(() => {});

  const getGroundPoint = (ndcX, ndcY) => {
    if (!camera || !raycaster) return null;
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const point = raycaster.ray.intersectPlane(groundPlane, hitPoint);
    if (!point || point.distanceTo(camera.position) > 12) return null;
    return point;
  };

  const placeAt = (point) => {
    if (!anchor || !point) return;
    anchor.position.set(point.x, 0.002, point.z);
    anchor.visible = true;
    if (reticle) reticle.visible = false;
    if (!placed) {
      placed = true;
      callbacksRef.current.onAnchorFound?.();
    }
  };

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (activeControls && interactionRef?.current === activeControls) {
      interactionRef.current = null;
    }
    for (const { type, handler } of pointerListeners) {
      canvas.removeEventListener(type, handler);
    }
    pointerListeners = [];
    try {
      XR8.clearCameraPipelineModules?.();
    } catch {
      // The engine may already be stopped after a camera failure.
    }
    Promise.resolve(XR8.stop()).catch(() => {});
    canvas.remove();
    rejectReady(new Error('AR 已取消。'));
  };
  registerCleanup(cleanup);

  const placementModule = {
    name: 'oceanlens-slam-placement',

    onCameraStatusChange: ({ status, reason } = {}) => {
      if (status !== 'failed') return;
      const error = new Error(`8th Wall 相機無法啟動（${reason || 'UNSPECIFIED'}）。`);
      error.cameraReason = reason;
      rejectReady(error);
      cleanup();
    },

    onStart: () => {
      try {
        const xr = XR8.Threejs.xrScene();
        camera = xr.camera;
        const { scene, renderer } = xr;

        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        addStageLights(scene);

        camera.position.set(0, 1.5, 0);
        XR8.XrController.updateCameraProjectionMatrix({
          origin: camera.position,
          facing: camera.quaternion,
        });

        anchor = new THREE.Group();
        anchor.visible = false;
        // The shared GLB normalization targets a 2-unit longest side. Half of
        // that looks comfortable on a phone screen while staying world-locked.
        anchor.scale.setScalar(0.5);
        scene.add(anchor);
        anchor.add(createAnchorSeabed());
        marineSnow = createMarineSnow();
        anchor.add(marineSnow);
        anchor.add(model);

        reticle = new THREE.Mesh(
          new THREE.RingGeometry(0.13, 0.18, 40).rotateX(-Math.PI / 2),
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        reticle.visible = false;
        scene.add(reticle);

        raycaster = new THREE.Raycaster();
        groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        lastFrameTime = performance.now();
        autoRotate = true;
        interacting = false;
        const baseScale = 0.5;
        const trueSizeAnchorScale = sizeInfo.usable
          ? sizeInfo.comparisonMeters / normalizedLongest
          : baseScale;
        let trueSize = false;
        let trueSizeViewDistance = null;
        let savedDisplayPosition = null;

        const exitTrueSize = () => {
          if (!trueSize) return;
          trueSize = false;
          trueSizeViewDistance = null;
          anchor.scale.setScalar(baseScale);
          // Returning to display mode should not leave a tiny 0.7 m model
          // quarantined at the far 1:1 viewing distance.
          if (savedDisplayPosition) {
            anchor.position.copy(savedDisplayPosition);
            savedDisplayPosition = null;
          }
        };

        reportControls = () => {
          callbacksRef.current.onControlsChange?.({
            autoRotate,
            scale: anchor.scale.x / baseScale,
            rotation: anchor.rotation.y,
            trueSize,
            trueSizeAvailable: sizeInfo.usable,
            comparisonMeters: sizeInfo.comparisonMeters,
            sizeText: sizeInfo.text,
            sizeLabel: sizeInfo.label,
            trueSizeViewDistance,
          });
        };
        const controls = {
          rotate: (delta = Math.PI / 8) => {
            anchor.rotation.y += delta;
            reportControls();
          },
          scale: (factor = 1.16) => {
            if (trueSize) exitTrueSize();
            anchor.scale.setScalar(
              THREE.MathUtils.clamp(anchor.scale.x * factor, 0.25, 1.25),
            );
            reportControls();
          },
          setTrueSize: (value) => {
            if (!sizeInfo.usable) return;
            const next = Boolean(value);
            if (next === trueSize) return;

            if (next) {
              // Frame a 1:1 animal at a comfortable distance: a 4 m manatee no
              // longer spawns around the camera, and very large species are
              // intentionally moved far away. Toggling off restores the
              // original display placement.
              savedDisplayPosition = anchor.position.clone();
              const viewDistance = getTrueSizeViewDistance(sizeInfo.comparisonMeters, {
                aspect: camera.aspect,
                fovDegrees: camera.fov,
              });
              const camPosition = new THREE.Vector3();
              const forward = new THREE.Vector3();
              camera.getWorldPosition(camPosition);
              camera.getWorldDirection(forward);
              forward.y = 0;
              // When the phone points almost straight at the floor the look
              // vector is vertical. In that case use the horizontal direction
              // of the top of the screen so raising the phone finds the model.
              if (forward.lengthSq() < 0.09) {
                const up = new THREE.Vector3(0, 1, 0).applyQuaternion(
                  camera.getWorldQuaternion(new THREE.Quaternion()),
                );
                up.y = 0;
                if (up.lengthSq() > forward.lengthSq()) forward.copy(up);
              }
              if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
              forward.normalize();
              anchor.position.set(
                camPosition.x + forward.x * viewDistance,
                savedDisplayPosition.y,
                camPosition.z + forward.z * viewDistance,
              );
              anchor.scale.setScalar(trueSizeAnchorScale);
              trueSize = true;
              trueSizeViewDistance = viewDistance;
            } else {
              exitTrueSize();
            }
            reportControls();
          },
          setAutoRotate: (value) => {
            autoRotate = Boolean(value);
            reportControls();
          },
          reset: () => {
            exitTrueSize();
            anchor.rotation.y = 0;
            anchor.scale.setScalar(baseScale);
            autoRotate = true;
            reportControls();
          },
        };
        activeControls = controls;
        if (interactionRef) interactionRef.current = controls;
        reportControls();

        // One-finger drag rotates the animal in place; two-finger pinch
        // scales it; a short tap on the ground moves the anchor.
        const pointers = new Map();
        let gesture = null;

        const onPointerDown = (event) => {
          if (!anchor) return;
          if (event.pointerType === 'mouse' && event.button !== 0) return;
          if (pointers.size >= 2) return;
          interacting = true;
          try {
            canvas.setPointerCapture?.(event.pointerId);
          } catch {
            // Pointer capture is optional.
          }
          pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

          if (pointers.size === 1) {
            gesture = {
              type: 'rotate',
              pointerId: event.pointerId,
              startX: event.clientX,
              startY: event.clientY,
              lastX: event.clientX,
              lastY: event.clientY,
              startTime: performance.now(),
              moved: false,
            };
          } else if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            gesture = {
              type: 'pinch',
              distance: Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1),
              startScale: anchor.scale.x,
            };
          }
        };

        const onPointerMove = (event) => {
          const previous = pointers.get(event.pointerId);
          if (!previous || !anchor) return;

          const dx = event.clientX - previous.x;
          pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

          if (pointers.size === 1 && gesture?.type === 'rotate') {
            if (!gesture.moved) {
              const totalMove = Math.hypot(
                event.clientX - gesture.startX,
                event.clientY - gesture.startY,
              );
              if (totalMove >= 6) gesture.moved = true;
            }
            if (gesture.moved) anchor.rotation.y += dx * 0.012;
          } else if (pointers.size === 2 && gesture?.type === 'pinch') {
            const [a, b] = [...pointers.values()];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (trueSize) {
              // Pinching is a display-scale gesture; leave 1:1, restore the
              // display placement and resume the normal 0.25–1.25× range
              // instead of pinching a 17× anchor scale.
              exitTrueSize();
              gesture.startScale = baseScale;
            }
            const nextScale = THREE.MathUtils.clamp(
              gesture.startScale * (distance / gesture.distance),
              0.25,
              1.25,
            );
            anchor.scale.setScalar(nextScale);
            reportControls();
          }
        };

        const endPointer = (event, cancelled = false) => {
          const tracked = pointers.get(event.pointerId);
          pointers.delete(event.pointerId);
          try {
            canvas.releasePointerCapture?.(event.pointerId);
          } catch {
            // Pointer capture is optional.
          }
          if (!tracked) return;
          interacting = pointers.size > 0;

          if (gesture?.type === 'rotate' && pointers.size === 0) {
            if (!cancelled && gesture.pointerId === event.pointerId) {
              const elapsed = performance.now() - gesture.startTime;
              const moved = Math.hypot(
                event.clientX - gesture.startX,
                event.clientY - gesture.startY,
              );
              if (!gesture.moved && moved < 8 && elapsed < 600) {
                const bounds = canvas.getBoundingClientRect();
                if (bounds.width && bounds.height) {
                  const ndcX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
                  const ndcY = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
                  const point = getGroundPoint(ndcX, ndcY);
                  if (point) placeAt(point);
                }
              }
            }
            gesture = null;
          } else if (gesture?.type === 'pinch') {
            if (pointers.size === 1) {
              const [[pointerId, point]] = [...pointers.entries()];
              gesture = {
                type: 'rotate',
                pointerId,
                startX: point.x,
                startY: point.y,
                lastX: point.x,
                lastY: point.y,
                startTime: performance.now(),
                moved: true,
              };
            } else if (pointers.size === 0) {
              gesture = null;
            }
          } else if (pointers.size === 0) {
            gesture = null;
          }
        };

        const handlers = {
          pointerdown: onPointerDown,
          pointermove: onPointerMove,
          pointerup: (event) => endPointer(event, false),
          pointercancel: (event) => endPointer(event, true),
        };
        for (const [type, handler] of Object.entries(handlers)) {
          canvas.addEventListener(type, handler, { passive: true });
          pointerListeners.push({ type, handler });
        }

        startedAt = performance.now();
        resolveReady();
        callbacksRef.current.onReady?.();
      } catch (error) {
        rejectReady(error);
        cleanup();
      }
    },

    onUpdate: ({ processCpuResult } = {}) => {
      if (!camera || !raycaster || !anchor) return;
      marineSnow.rotation.y = performance.now() * 0.00004;
      const now = performance.now();
      const delta = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      if (autoRotate && !interacting) anchor.rotation.y += delta * 0.16;

      // 8th Wall reports its real tracking quality per frame. Defer briefly
      // before showing Target Lost so momentary limited frames do not flicker.
      const trackingStatus = processCpuResult?.reality?.trackingStatus;
      if (placed && trackingStatus) {
        if (trackingStatus === 'NORMAL') {
          trackingLimitedSince = 0;
          if (trackingLost) {
            trackingLost = false;
            callbacksRef.current.onAnchorFound?.();
          }
        } else if (!trackingLost) {
          if (!trackingLimitedSince) trackingLimitedSince = now;
          if (now - trackingLimitedSince > 700) {
            trackingLost = true;
            callbacksRef.current.onAnchorLost?.();
          }
        }
      }

      const point = getGroundPoint(0, 0);
      if (!point) {
        reticle.visible = false;
        return;
      }

      reticle.position.set(point.x, 0.004, point.z);
      reticle.visible = !placed;

      // Once the world map is available, place the animal automatically on
      // the first usable horizontal-plane point. Tapping the floor can
      // reposition it; the placed group stays in world space.
      if (
        !placed &&
        performance.now() - startedAt > 1200 &&
        point.distanceTo(camera.position) < 6
      ) {
        placeAt(point);
      }
    },
  };

  try {
    XR8.XrController.configure({
      disableWorldTracking: false,
      enableLighting: true,
      scale: 'responsive',
    });
    XR8.clearCameraPipelineModules?.();
    XR8.addCameraPipelineModules([
      XR8.GlTextureRenderer.pipelineModule(),
      XR8.Threejs.pipelineModule(),
      XR8.XrController.pipelineModule(),
      placementModule,
    ]);
  } catch (error) {
    cleanup();
    throw error;
  }

  if (isCancelled()) {
    cleanup();
    return null;
  }

  // Safari (iOS) silently rejects getUserMedia unless it is called from a
  // direct user gesture. The engine/model setup above is asynchronous, so
  // calling XR8.run() here would lose that gesture and hang on the loading
  // screen. Return a start function to be called synchronously by the
  // "開啟相機" button's click handler.
  const startCamera = () => {
    if (cleaned) return Promise.reject(new Error('AR 已取消。'));
    try {
      XR8.run({ canvas });
    } catch (error) {
      rejectReady(error);
      cleanup();
      return Promise.reject(error);
    }
    return ready;
  };

  onPrepared?.(startCamera);
  return cleanup;
};

const PlaneARController = ({
  speciesId,
  domOverlayRootRef,
  onAnchorFound,
  onAnchorLost,
  onError,
  onReady,
  onSessionEnd,
  onStatusChange,
  onControlsChange,
  interactionRef,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [engine, setEngine] = useState('camera');
  const [error, setError] = useState(null);
  const [loadingStep, setLoadingStep] = useState('正在啟動 AR…');
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [quickLook, setQuickLook] = useState(null);
  const [eightWallStart, setEightWallStart] = useState(null);
  const [cameraState, setCameraState] = useState('idle');
  const eightWallStartTimerRef = useRef(null);

  const containerRef = useRef(null);
  const cleanupRef = useRef(null);
  const propCallbacksRef = useRef({
    onAnchorFound,
    onAnchorLost,
    onError,
    onReady,
    onSessionEnd,
    onControlsChange,
  });
  const callbacksRef = useRef({
    onAnchorFound: () => {
      setIsTracking(true);
      propCallbacksRef.current.onAnchorFound?.();
    },
    onAnchorLost: () => {
      setIsTracking(false);
      propCallbacksRef.current.onAnchorLost?.();
    },
    onError: (err) => propCallbacksRef.current.onError?.(err),
    onReady: () => propCallbacksRef.current.onReady?.(),
    onSessionEnd: () => propCallbacksRef.current.onSessionEnd?.(),
    onControlsChange: (state) => propCallbacksRef.current.onControlsChange?.(state),
  });
  const stepRef = useRef('正在啟動 AR…');

  useEffect(() => {
    propCallbacksRef.current = {
      onAnchorFound,
      onAnchorLost,
      onError,
      onReady,
      onSessionEnd,
      onControlsChange,
    };
  }, [onAnchorFound, onAnchorLost, onError, onReady, onSessionEnd, onControlsChange]);

  useEffect(() => {
    onStatusChange?.({
      engine,
      isLoaded,
      isTracking,
      loadingStep,
      loadingTimeout,
      cameraState,
      waitingForCameraStart: Boolean(eightWallStart),
      quickLookReady: Boolean(quickLook),
    });
  }, [engine, isLoaded, isTracking, loadingStep, loadingTimeout, cameraState, eightWallStart, quickLook, onStatusChange]);

  useEffect(() => {
    let cancelled = false;
    let failed = false;
    let timeoutId = null;

    const setStep = (message) => {
      stepRef.current = message;
      if (!cancelled) setLoadingStep(message);
    };

    const fail = (err) => {
      if (cancelled || failed) return;
      failed = true;
      if (timeoutId) clearTimeout(timeoutId);
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }

      const message = err?.message || 'AR 初始化失敗';
      const details = {
        step: stepRef.current,
        message,
        stack: err?.stack || '',
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      };
      setError(message);
      setStep('');
      const errorObject = new Error(message, { cause: err });
      errorObject.details = details;
      callbacksRef.current.onError?.(errorObject);
    };

    const start = async () => {
      if (!containerRef.current) {
        throw new Error('AR 容器尚未準備好，請重試。');
      }

      const arModel = getARModelData(speciesId);
      const domOverlayRoot = domOverlayRootRef?.current || null;

      timeoutId = setTimeout(() => {
        if (cancelled || failed) return;
        setLoadingTimeout(true);
        const errorObject = new Error('AR 載入超時，請檢查網路連線後重試。');
        errorObject.details = {
          step: stepRef.current,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href,
        };
        fail(errorObject);
      }, LOAD_TIMEOUT_MS);

      const common = {
        container: containerRef.current,
        arModel,
        isCancelled: () => cancelled || failed,
        callbacksRef,
        registerCleanup: (fn) => {
          cleanupRef.current = fn;
        },
        setLoadingStep: setStep,
        setEngine,
        setQuickLook,
        setCameraState,
        interactionRef,
      };

      let cleanup = null;
      let preparedEightWallStart = null;
      try {
        cleanup = await startEightWall({
          ...common,
          onPrepared: (startCamera) => {
            preparedEightWallStart = startCamera;
          },
        });
      } catch (error) {
        console.warn('[OceanLens AR] 8th Wall unavailable, trying fallbacks:', error);
      }

      if (!cleanup && !cancelled) {
        cleanup = await startWebXR({
          ...common,
          domOverlayRoot,
        }).catch((error) => {
          if (error?.cause?.name === 'NotAllowedError') throw error;
          if (error?.message.includes('相機權限')) throw error;
          console.warn('[OceanLens AR] WebXR unavailable, using camera plane:', error);
          return null;
        });
      }

      if (!cleanup && !cancelled && isAppleMobileSafari()) {
        try {
          cleanup = await startQuickLook(common);
        } catch (error) {
          console.warn('[OceanLens AR] AR Quick Look export failed, using camera plane:', error);
          cleanup = null;
        }
      }

      if (!cleanup && !cancelled) {
        cleanup = await startCameraPlane(common);
      }

      if (cancelled || failed) {
        cleanup?.();
        return;
      }
      if (!cleanup) {
        throw new Error('無法啟動 AR 平面投影。');
      }

      cleanupRef.current = cleanup;
      if (timeoutId) clearTimeout(timeoutId);
      setLoadingTimeout(false);

      if (preparedEightWallStart) {
        setStep('世界追蹤引擎已就緒，請點擊下方按鈕');
        setEightWallStart(() => preparedEightWallStart);
        return;
      }

      setStep('');
      setIsLoaded(true);
    };

    start().catch(fail);

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, [domOverlayRootRef, speciesId, interactionRef]);

  useEffect(
    () => () => {
      if (eightWallStartTimerRef.current) {
        clearTimeout(eightWallStartTimerRef.current);
        eightWallStartTimerRef.current = null;
      }
    },
    [],
  );

  const handleEightWallStart = async () => {
    const startCamera = eightWallStart;
    if (!startCamera) return;
    setEightWallStart(null);
    setLoadingStep('正在啟動 8th Wall 相機與世界追蹤…');
    setCameraState('requesting');

    if (eightWallStartTimerRef.current) clearTimeout(eightWallStartTimerRef.current);
    eightWallStartTimerRef.current = setTimeout(() => {
      const timeoutError = new Error('8th Wall 相機啟動超時，請確認已允許相機權限後重試。');
      setLoadingStep('');
      setError(timeoutError.message);
      callbacksRef.current.onError?.(timeoutError);
    }, 30000);

    try {
      // Must be invoked synchronously from the click event: iOS Safari
      // rejects getUserMedia once the transient user gesture has expired.
      await startCamera();
      if (eightWallStartTimerRef.current) {
        clearTimeout(eightWallStartTimerRef.current);
        eightWallStartTimerRef.current = null;
      }
      setLoadingStep('');
      setCameraState('active');
      setIsLoaded(true);
    } catch (startError) {
      if (eightWallStartTimerRef.current) {
        clearTimeout(eightWallStartTimerRef.current);
        eightWallStartTimerRef.current = null;
      }
      setLoadingStep('');
      setError(startError?.message || '8th Wall 相機無法啟動。');
      callbacksRef.current.onError?.(startError);
    }
  };

  if (error) {
    return (
      <div className="plane-ar__error" role="alert">
        <p>AR 載入失敗</p>
        <p className="plane-ar__error-detail">{error}</p>
      </div>
    );
  }

  return (
    <div className="plane-ar">
      {!isLoaded && (
        <div className="plane-ar__loading" role="status" aria-live="polite">
          <span className="plane-ar__loading-orbit" aria-hidden="true">
            <span />
          </span>
          <span className="plane-ar__loading-kicker">
            {eightWallStart || cameraState === 'requesting'
              ? 'Camera Permission'
              : 'Initializing AR'}
          </span>
          <p className="plane-ar__loading-step">{loadingStep}</p>
          {eightWallStart && (
            <>
              <button
                type="button"
                className="plane-ar__start-button"
                onClick={handleEightWallStart}
              >
                開啟相機並開始 AR
              </button>
              <p className="plane-ar__loading-hint">點擊後會詢問相機與動作權限</p>
            </>
          )}
          {loadingTimeout && (
            <p className="plane-ar__loading-timeout">載入超時，請重新整理頁面</p>
          )}
        </div>
      )}
      <div ref={containerRef} className="plane-ar__stage" />

      {isLoaded && !isTracking && !quickLook && (
        <div className="plane-ar__instruction" role="status">
          <p>{engine === 'eightwall' ? '請將鏡頭朝下，對準有紋理的地面' : '請將鏡頭對準地面或桌面'}</p>
        </div>
      )}
      {isLoaded && isTracking && (
        <div className="plane-ar__status" role="status">
          <p>{engine === 'camera' ? '相機平面預覽' : '✓ 已鎖定平面'}</p>
          {engine === 'webxr' && <span>移動手機時模型會留在原處</span>}
          {engine === 'eightwall' && <span>6DoF 世界追蹤</span>}
          {engine === 'eightwall' && <span>拖曳旋轉 · 雙指縮放 · 點地面重新定位</span>}
          {engine === 'camera' && <span>此瀏覽器不支援世界追蹤</span>}
          {engine === 'camera' && <span>拖曳旋轉 · 雙指縮放</span>}
        </div>
      )}
      {quickLook && (
        <div className="plane-ar__quicklook">
          <p className="plane-ar__quicklook-kicker">iPhone 原生 AR</p>
          <h3>世界定位已就緒</h3>
          <p className="plane-ar__quicklook-private">
            iPhone Safari 請使用一般分頁，勿用「私密瀏覽」；私密模式可能令 ARKit 無法定位平面。
          </p>
          <p>
            點擊「在 AR 中查看」後，將鏡頭慢慢對準地面或桌面，等 ARKit 偵測到平面。
          </p>
          <p className="plane-ar__quicklook-tap">
            <strong>看到平面後，輕點螢幕一下</strong>把生物放下。
          </p>
          <p>
            如果模型只是半透明浮在畫面中央，表示尚未放置；輕點螢幕即可。
          </p>
          <a
            rel="ar"
            href={quickLook.url}
            download={quickLook.fileName}
            className="plane-ar__quicklook-link"
            data-usdz-size={quickLook.size}
          >
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
            <span>在 AR 中查看</span>
          </a>
          <p className="plane-ar__quicklook-hint">
            若輕點後沒有反應：請把鏡頭對著有紋理的地面或桌面，慢慢左右移動手機，
            等 ARKit 重新偵測平面。模型鎖定後，移動手機時位置不會跟著畫面移動。
          </p>
        </div>
      )}
    </div>
  );
};

export default PlaneARController;
