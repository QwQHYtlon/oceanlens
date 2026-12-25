import { useEffect, useRef } from 'react';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

const CameraController = ({ 
  position = [0, 0, 5],
  target = [0, 0, 0],
  enableZoom = true,
  enableRotate = true,
  enablePan = false,
  autoRotate = false,
  autoRotateSpeed = 1,
  resetSignal = 0,
  enableDamping = true
}) => {
  const controlsRef = useRef(null);
  const lastResetRef = useRef(resetSignal);

  useEffect(() => {
    if (resetSignal === lastResetRef.current) return;
    lastResetRef.current = resetSignal;
    const controls = controlsRef.current;
    if (!controls) return;

    controls.target.set(target[0], target[1], target[2]);
    controls.object.position.set(position[0], position[1], position[2]);
    controls.update();
  }, [resetSignal, position, target]);

  return (
    <>
      <PerspectiveCamera makeDefault position={position} fov={50} />
      <OrbitControls
        ref={controlsRef}
        target={target}
        enableZoom={enableZoom}
        enableRotate={enableRotate}
        enablePan={enablePan}
        autoRotate={autoRotate}
        autoRotateSpeed={autoRotateSpeed}
        enableDamping={enableDamping}
        minDistance={2}
        maxDistance={10}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2}
      />
    </>
  );
};

export default CameraController;
