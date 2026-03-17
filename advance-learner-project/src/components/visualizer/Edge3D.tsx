import { useSpring, animated } from "@react-spring/three";
import { EdgeState, NodeState } from "@/store/useVisualizerStore";

interface Edge3DProps {
  edge: EdgeState;
  nodes: NodeState[];
}

const EDGE_COLORS: Record<EdgeState["state"], string> = {
  default:     "#111111",   // structural tree edge — dark
  highlighted: "#4D9FFF",   // traversal highlight — blue
  relaxing:    "#9333EA",   // B+ leaf link — purple
  active:      "#FF6B9D",   // generic active — pink
};

export function Edge3D({ edge, nodes }: Edge3DProps) {
  const fromNode = nodes.find((n) => n.id === edge.from);
  const toNode   = nodes.find((n) => n.id === edge.to);

  const fromX = fromNode?.x ?? 0;
  const fromY = fromNode?.y ?? 0;
  const toX   = toNode?.x   ?? 0;
  const toY   = toNode?.y   ?? 0;

  const dx     = toX - fromX;
  const dy     = toY - fromY;
  const length = Math.sqrt(dx * dx + dy * dy);
  const midX   = (fromX + toX) / 2;
  const midY   = (fromY + toY) / 2;
  const angle  = Math.atan2(dy, dx);

  const isLeafLink  = edge.state === "relaxing";
  const radius      = isLeafLink ? 0.05 : 0.08;
  const zOffset     = isLeafLink ? 0.1 : -0.3;

  const { position, rotation, scaleY } = useSpring({
    position: [midX, midY, zOffset] as [number, number, number],
    rotation: [0, 0, angle - Math.PI / 2] as [number, number, number],
    scaleY: length,
    config: { mass: 1, tension: 170, friction: 20 },
  });

  // Guard after hooks (rules of hooks require all hooks to be called unconditionally)
  if (!fromNode || !toNode) return null;

  return (
    <animated.mesh
      position={position as unknown as [number, number, number]}
      rotation={rotation as unknown as [number, number, number]}
      scale-y={scaleY}
    >
      <cylinderGeometry args={[radius, radius, 1, 8]} />
      <meshBasicMaterial color={EDGE_COLORS[edge.state] ?? EDGE_COLORS.default} />
    </animated.mesh>
  );
}
