import { useMemo } from 'react';

const DepthEnvironment = ({ depth = 0 }) => {
  // Calculate environment parameters based on depth
  const environment = useMemo(() => {
    if (depth < 200) {
      // Surface zone - bright, blue
      return {
        fogColor: 0x00b4d8,
        fogNear: 10,
        fogFar: 50,
        backgroundColor: 0x00b4d8,
        ambientIntensity: 0.8,
        directionalIntensity: 1.0,
        lightColor: 0xffffff,
        skyColor: 0x9fe8ff,
        groundColor: 0x04506b,
        hemisphereIntensity: 0.55
      };
    } else if (depth < 1000) {
      // Mesopelagic - dimmer
      return {
        fogColor: 0x0077b6,
        fogNear: 5,
        fogFar: 30,
        backgroundColor: 0x0077b6,
        ambientIntensity: 0.55,
        directionalIntensity: 0.55,
        lightColor: 0x88ccff,
        skyColor: 0x4fc1e8,
        groundColor: 0x043a5e,
        hemisphereIntensity: 0.42
      };
    } else if (depth < 4000) {
      // Bathypelagic - dark
      return {
        fogColor: 0x023e8a,
        fogNear: 4,
        fogFar: 30,
        backgroundColor: 0x023e8a,
        ambientIntensity: 0.45,
        directionalIntensity: 0.35,
        lightColor: 0x4466aa,
        skyColor: 0x1b5e9c,
        groundColor: 0x021c33,
        hemisphereIntensity: 0.32
      };
    } else if (depth < 6000) {
      // Abyssopelagic - very dark
      return {
        fogColor: 0x03045e,
        fogNear: 3,
        fogFar: 26,
        backgroundColor: 0x03045e,
        ambientIntensity: 0.3,
        directionalIntensity: 0.22,
        lightColor: 0x223355,
        skyColor: 0x0d3a68,
        groundColor: 0x020f1e,
        hemisphereIntensity: 0.22
      };
    } else {
      // Hadal - extremely dark
      return {
        fogColor: 0x020c1b,
        fogNear: 2,
        fogFar: 24,
        backgroundColor: 0x020c1b,
        ambientIntensity: 0.22,
        directionalIntensity: 0.15,
        lightColor: 0x112233,
        skyColor: 0x07243f,
        groundColor: 0x010810,
        hemisphereIntensity: 0.14
      };
    }
  }, [depth]);
  
  return (
    <>
      <fog
        attach="fog"
        color={environment.fogColor}
        near={environment.fogNear}
        far={environment.fogFar}
      />
      <hemisphereLight
        args={[environment.skyColor, environment.groundColor, environment.hemisphereIntensity]}
      />
      <ambientLight intensity={environment.ambientIntensity} color={environment.lightColor} />
      <directionalLight
        position={[10, 10, 5]}
        intensity={environment.directionalIntensity}
        color={environment.lightColor}
        castShadow
      />
    </>
  );
};

export default DepthEnvironment;
