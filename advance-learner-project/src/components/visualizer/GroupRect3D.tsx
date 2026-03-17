"use client";

import { GroupRect } from "@/store/useVisualizerStore";

interface GroupRect3DProps {
  group: GroupRect;
}

const BOX_H      = 1.45;  // matches Node3D border box height
const PADDING_X  = 0.15;  // extra horizontal padding on each side
const BORDER_T   = 0.09;  // border thickness
const Z_RECT     = -0.06; // just behind the key nodes

/**
 * Renders a flat outlined rectangle around all keys belonging to one B-Tree node.
 * Leaf nodes get a solid yellow-green border; internal nodes get a blue border.
 */
export function GroupRect3D({ group }: GroupRect3DProps) {
  const w        = group.width + PADDING_X * 2;
  const h        = BOX_H + 0.26;  // slightly taller than keys
  const cx       = group.x + group.width / 2;  // group.x is left edge
  const cy       = group.y;
  const color    = group.isLeaf ? "#22C55E" : "#4D9FFF";   // green for leaf, blue for internal
  const bgColor  = group.isLeaf ? "#F0FFF4" : "#EFF6FF";   // very light tint behind keys

  return (
    <group position={[cx, cy, Z_RECT]}>
      {/* Light background tint */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={bgColor} transparent opacity={0.6} />
      </mesh>

      {/* Top border */}
      <mesh position={[0, h / 2 - BORDER_T / 2, 0]}>
        <boxGeometry args={[w, BORDER_T, 0.05]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Bottom border */}
      <mesh position={[0, -(h / 2 - BORDER_T / 2), 0]}>
        <boxGeometry args={[w, BORDER_T, 0.05]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Left border */}
      <mesh position={[-(w / 2 - BORDER_T / 2), 0, 0]}>
        <boxGeometry args={[BORDER_T, h, 0.05]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Right border */}
      <mesh position={[w / 2 - BORDER_T / 2, 0, 0]}>
        <boxGeometry args={[BORDER_T, h, 0.05]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Dividers between keys (vertical lines inside the group) */}
      {/* We don't have key count here, but spacing is KEY_GAP. The group stores width. */}
    </group>
  );
}
