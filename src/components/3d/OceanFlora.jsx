import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide } from 'three';

// Deterministic, depth-aware decorative flora: seagrass clumps and coral
// clusters around the seafloor. Everything fades away below the photic zone,
// matching the real light logic of the scene.
const SEAGRASS_CLUMPS = [
  { position: [-2.9, -5.05, 2.2], count: 8, spread: 0.95, minHeight: 1.3, maxHeight: 2.1, color: '#2f8f74' },
  { position: [2.6, -5.08, 1.5], count: 7, spread: 0.85, minHeight: 1.1, maxHeight: 1.9, color: '#3ba587' },
  { position: [-1.5, -5.06, -3.1], count: 9, spread: 1, minHeight: 1.4, maxHeight: 2.3, color: '#277f6a' },
  { position: [4, -5.1, -2.7], count: 7, spread: 0.9, minHeight: 1.2, maxHeight: 2, color: '#34a382' },
  { position: [0.8, -5.05, 3.2], count: 6, spread: 0.75, minHeight: 1, maxHeight: 1.7, color: '#3f9e80' },
];

const CORAL_CLUSTERS = [
  { position: [-3.5, -5.02, -1.2], scale: 1, color: '#e07f9a' },
  { position: [3.3, -5.04, -1.9], scale: 0.82, color: '#f09a6a' },
  { position: [-0.9, -5.02, 2.7], scale: 1.08, color: '#d06f8d' },
  { position: [4.7, -5.06, 1.2], scale: 0.72, color: '#e88c76' },
  { position: [1.9, -5.03, -3.4], scale: 0.9, color: '#e586a2' },
];

const SeagrassClump = ({ clump }) => {
  const bladeRefs = useRef([]);
  const blades = useMemo(
    () =>
      Array.from({ length: clump.count }).map((_, index) => {
        const seed = clump.count === 1 ? 0.5 : index / (clump.count - 1);
        return {
          x: (seed - 0.5) * clump.spread,
          z: ((index * 0.37) % 1 - 0.5) * clump.spread * 0.55,
          height:
            clump.minHeight + ((index * 1.7) % 3) * ((clump.maxHeight - clump.minHeight) / 2),
          angle: index * 1.9,
          lean: (seed - 0.5) * 0.34,
          phase: index * 0.53,
        };
      }),
    [clump],
  );

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    bladeRefs.current.forEach((group, index) => {
      if (!group) return;
      const blade = blades[index];
      group.rotation.z = blade.lean + Math.sin(time * 0.85 + blade.phase) * 0.055;
    });
  });

  return (
    <group position={clump.position}>
      {blades.map((blade, index) => (
        <group
          key={index}
          ref={(element) => {
            bladeRefs.current[index] = element;
          }}
          position={[blade.x, 0, blade.z]}
          rotation={[0, blade.angle, blade.lean]}
        >
          <mesh position={[0, blade.height / 2, 0]}>
            <planeGeometry args={[0.09, blade.height, 1, 5]} />
            <meshStandardMaterial
              color={clump.color}
              roughness={0.85}
              metalness={0.02}
              side={DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const CoralCluster = ({ cluster, depthScale }) => {
  const branches = useMemo(() => {
    const base = [
      { position: [0, 0.18, 0], rotation: [0, 0, 0], top: 0.02, bottom: 0.08, height: 0.36 },
      { position: [0.12, 0.38, 0.05], rotation: [0.24, 0.6, 0], top: 0.014, bottom: 0.045, height: 0.28 },
      { position: [-0.1, 0.4, -0.06], rotation: [-0.2, 2.4, 0], top: 0.014, bottom: 0.04, height: 0.24 },
      { position: [0.22, 0.15, -0.05], rotation: [0.15, 1.2, 0], top: 0.012, bottom: 0.04, height: 0.2 },
      { position: [-0.16, 0.14, 0.08], rotation: [-0.1, 4.1, 0], top: 0.01, bottom: 0.036, height: 0.16 },
    ];
    return base.map((branch) => ({
      ...branch,
      top: branch.top * cluster.scale * depthScale,
      bottom: branch.bottom * cluster.scale * depthScale,
      height: branch.height * cluster.scale * depthScale,
      position: branch.position.map((value) => value * cluster.scale * depthScale),
    }));
  }, [cluster, depthScale]);

  return (
    <group position={cluster.position}>
      {branches.map((branch, index) => (
        <mesh key={index} position={branch.position} rotation={branch.rotation}>
          <cylinderGeometry args={[branch.top, branch.bottom, branch.height, 6]} />
          <meshStandardMaterial
            color={cluster.color}
            roughness={0.9}
            metalness={0.02}
            emissive={cluster.color}
            emissiveIntensity={0.14}
          />
        </mesh>
      ))}
    </group>
  );
};

const OceanFlora = ({ depth = 0 }) => {
  if (depth >= 1400) return null;

  const depthScale = depth < 200 ? 1 : depth < 1000 ? 0.78 : 0.5;

  return (
    <group>
      {SEAGRASS_CLUMPS.map((clump, index) => (
        <SeagrassClump key={`seagrass-${index}`} clump={clump} />
      ))}
      {CORAL_CLUSTERS.map((cluster, index) => (
        <CoralCluster key={`coral-${index}`} cluster={cluster} depthScale={depthScale} />
      ))}
    </group>
  );
};

export default OceanFlora;
