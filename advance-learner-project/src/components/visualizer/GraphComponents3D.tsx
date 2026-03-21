import React from "react";
import { useSpring, animated } from "@react-spring/three";
import { Html } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense } from "react";

// --- GraphEdge3D -------------------------
interface GraphEdge3Props {
  start: [number, number, number];
  end: [number, number, number];
  label?: string;
  directed?: boolean;
  color?: string;
}

export function GraphEdge3D({ start, end, label, directed, color = "#111111" }: GraphEdge3Props) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const length = Math.sqrt(dx * dx + dy * dy);
  const midX = (start[0] + end[0]) / 2;
  const midY = (start[1] + end[1]) / 2;
  const angle = Math.atan2(dy, dx);

  const { position, rotation, scaleY } = useSpring({
    position: [midX, midY, -0.3] as [number, number, number],
    rotation: [0, 0, angle - Math.PI / 2] as [number, number, number],
    scaleY: Math.max(length - 1.5, 0),
    config: { mass: 1, tension: 170, friction: 20 },
  });

  // Perpendicular offset for the label (rotated 90° from edge direction)
  const perpX = -Math.sin(angle) * 0.6;
  const perpY = Math.cos(angle) * 0.6;

  return (
    <>
      {/* The edge cylinder */}
      <animated.mesh
        position={position as unknown as [number, number, number]}
        rotation={rotation as unknown as [number, number, number]}
        scale-y={scaleY}
      >
        <cylinderGeometry args={[0.08, 0.08, 1, 8]} />
        <meshBasicMaterial color={color} />
      </animated.mesh>

      {/* Weight label at midpoint, offset perpendicularly */}
      {label && (
        <group position={[midX + perpX, midY + perpY, 0.5]}>
          <Html center style={{ pointerEvents: "none" }}>
            <div style={{
              background: "white",
              padding: "1px 5px",
              border: `2px solid ${color}`,
              borderRadius: "4px",
              fontSize: "11px",
              fontWeight: "bold",
              color: "black",
              whiteSpace: "nowrap",
            }}>
              {label}
            </div>
          </Html>
        </group>
      )}

      {/* Arrow at endpoint for directed graphs */}
      {directed && (
        <group position={[
          start[0] + dx * 0.78,
          start[1] + dy * 0.78,
          0.2
        ]}>
          <Html center style={{ pointerEvents: "none" }}>
            <div style={{
              color: color,
              fontSize: "16px",
              lineHeight: "16px",
              transform: `rotate(${90 - angle * 180 / Math.PI}deg)`,
            }}>
              ▲
            </div>
          </Html>
        </group>
      )}
    </>
  );
}

// --- GraphNode3D -------------------------
interface GraphNode3Props {
  id: string;
  position: [number, number, number];
  label: string;
  color?: string;
}

export function GraphNode3D({ position: pos, label, color = "#ffffff" }: GraphNode3Props) {
  const { position, scale, materialColor } = useSpring({
    position: pos,
    materialColor: color,
    scale: color === "#FFE500" ? [1.15, 1.15, 1.15] as [number, number, number] : [1, 1, 1] as [number, number, number],
    config: { mass: 1, tension: 170, friction: 20 },
  });

  return (
    <animated.group position={position as unknown as [number, number, number]} scale={scale as unknown as [number, number, number]}>
      {/* Black border box (slightly larger) */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[1.45, 1.45, 0.32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Colored face */}
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[1.2, 1.2, 0.26]} />
        <animated.meshStandardMaterial
          color={materialColor}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Value label */}
      <Html center position={[0, 0, 0.3]} style={{ pointerEvents: "none", width: '120px', textAlign: 'center' }}>
        <div
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontWeight: 900,
            fontSize: "14px",
            color: "#000000",
            userSelect: "none",
            background: "transparent",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word"
          }}
        >
          {label}
        </div>
      </Html>
    </animated.group>
  );
}

// --- GraphCodePane -------------------------
interface GraphCodePaneProps {
  code: string[];
  activeLine: number;
  onClose: () => void;
}

export function GraphCodePane({ code, activeLine, onClose }: GraphCodePaneProps) {
  return (
    <div className="w-[400px] bg-background border-l-brutal z-20 flex flex-col shrink-0 overflow-y-auto">
      <div className="flex items-center justify-between p-4 border-b-brutal bg-white sticky top-0 z-10">
        <h3 className="font-black uppercase tracking-wider text-sm flex items-center gap-2">
          Algorithm Code
        </h3>
        <button
          onClick={onClose}
          className="p-1 border-brutal hover:bg-surface transition-colors"
          title="Close Visualizer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 p-4 bg-white">
        <div className="w-full font-mono text-xs border-brutal bg-white shadow-brutal overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 border-b-brutal bg-primary">
            <div className="w-3 h-3 border-brutal-thin bg-secondary" />
            <div className="w-3 h-3 border-brutal-thin bg-accent-green" />
            <div className="w-3 h-3 border-brutal-thin bg-accent-blue" />
          </div>
          <div className="p-2 overflow-x-auto">
            {code.map((line, index) => {
              const isActive = index + 1 === activeLine;
              return (
                <div
                  key={index}
                  className={`flex items-start px-2 py-0.5 transition-colors duration-100 ${
                    isActive
                      ? "bg-primary border-l-4 border-black font-bold"
                      : "border-l-4 border-transparent hover:bg-surface-alt"
                  }`}
                >
                  <span className="w-6 text-right text-text-muted mr-3 select-none shrink-0 border-r border-[#ccc] pr-2">
                    {index + 1}
                  </span>
                  <pre
                    className={`whitespace-pre-wrap word-break ${
                      isActive ? "text-black" : "text-text-secondary"
                    }`}
                  >
                    {line}
                  </pre>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
