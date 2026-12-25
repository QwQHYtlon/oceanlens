import MarineCreature from '../3d/MarineCreature';

// Lightweight placeholder renderer for non-coral AR slots.
// Legacy geometry fallback for AR slots that do not have a dedicated GLB.
const MarineARModel = ({ type, scale = 1, position = [0, 0, 0] }) => {
  return <MarineCreature type={type} scale={scale} position={position} />;
};

export default MarineARModel;
