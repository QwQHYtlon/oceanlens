const BODY_MATERIAL = {
  color: '#8debe6',
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
};

const HUMAN_PARTS = [
  { position: [0, 1.58, 0], geometry: 'sphere', args: [0.115, 20, 16] },
  { position: [0, 1.42, 0], geometry: 'cylinder', args: [0.055, 0.075, 0.14, 12] },
  { position: [0, 1.08, 0], geometry: 'cylinder', args: [0.145, 0.185, 0.56, 16] },
  { position: [-0.085, 0.4, 0], geometry: 'cylinder', args: [0.058, 0.075, 0.8, 12] },
  { position: [0.085, 0.4, 0], geometry: 'cylinder', args: [0.058, 0.075, 0.8, 12] },
  { position: [-0.24, 1.08, 0], geometry: 'cylinder', args: [0.042, 0.055, 0.62, 10], rotation: [0, 0, 0.16] },
  { position: [0.24, 1.08, 0], geometry: 'cylinder', args: [0.042, 0.055, 0.62, 10], rotation: [0, 0, -0.16] },
  { position: [-0.11, 0.04, 0.04], geometry: 'box', args: [0.13, 0.08, 0.25] },
  { position: [0.11, 0.04, 0.04], geometry: 'box', args: [0.13, 0.08, 0.25] },
];

const HumanReference = () => (
  <group>
    {HUMAN_PARTS.map((part, index) => (
      <mesh key={index} position={part.position} rotation={part.rotation || [0, 0, 0]}>
        {part.geometry === 'sphere' && <sphereGeometry args={part.args} />}
        {part.geometry === 'cylinder' && <cylinderGeometry args={part.args} />}
        {part.geometry === 'box' && <boxGeometry args={part.args} />}
        <meshBasicMaterial {...BODY_MATERIAL} />
      </mesh>
    ))}
  </group>
);

const RULER_TICKS = [0, 0.25, 0.5, 0.75, 1];

const RulerReference = () => (
  <group>
    <mesh position={[0, 0.5, 0]}>
      <boxGeometry args={[0.045, 1, 0.035]} />
      <meshBasicMaterial {...BODY_MATERIAL} opacity={0.5} />
    </mesh>
    {RULER_TICKS.map((tick) => (
      <mesh key={tick} position={[0.07, tick, 0]}>
        <boxGeometry args={[0.1, 0.018, 0.03]} />
        <meshBasicMaterial {...BODY_MATERIAL} opacity={0.65} />
      </mesh>
    ))}
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[0.22, 0.02, 0.12]} />
      <meshBasicMaterial {...BODY_MATERIAL} opacity={0.45} />
    </mesh>
  </group>
);

const SizeReference = ({ reference, displayHeight }) => {
  if (!reference || !displayHeight) return null;
  const isHuman = reference.key === 'human';
  // The human is modelled in metres (1.7 m tall). Rulers are modelled at a
  // unit height so their bar width stays sensible for millimetre-scale rulers.
  const scale = isHuman ? displayHeight / 1.7 : displayHeight;
  return (
    <group position={[1.55, 0, 0]} scale={scale} name="size-reference">
      {isHuman ? <HumanReference /> : <RulerReference />}
    </group>
  );
};

export default SizeReference;
