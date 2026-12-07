"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";

import type { ChartDatum } from "./TrendPie3D";

const MAX_HEIGHT = 3.2;

function Bar({ datum, x, max, width }: { datum: ChartDatum; x: number; max: number; width: number }) {
  const [hovered, setHovered] = useState(false);
  const height = Math.max((datum.value / max) * MAX_HEIGHT, 0.05);

  return (
    <group position={[x, 0, 0]}>
      <mesh
        position={[0, height / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[width, height, width]} />
        <meshStandardMaterial
          color={datum.color}
          emissive={datum.color}
          emissiveIntensity={hovered ? 1 : 0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Value always visible on top of the bar */}
      <Html position={[0, height + 0.35, 0]} center>
        <span className="pointer-events-none text-xs font-bold text-white">{Math.round(datum.value)}</span>
      </Html>

      {/* Rank under the bar */}
      <Html position={[0, -0.35, 0]} center>
        <span className="pointer-events-none whitespace-nowrap text-xs font-semibold" style={{ color: datum.color }}>
          {datum.label}
        </span>
      </Html>
    </group>
  );
}

// Up to 5 bars keep their full size; more bars share the same total width,
// so a Top 10 still fits the camera on a phone.
const FULL_GAP = 1.25;
const MAX_ROW_WIDTH = 7;

/** 3D bars, one per product, tallest = highest value. */
export default function TrendBars3D({ data, max = 100 }: { data: ChartDatum[]; max?: number }) {
  const gap = Math.min(FULL_GAP, MAX_ROW_WIDTH / Math.max(data.length, 1));
  const barWidth = gap * 0.6;
  const offset = ((data.length - 1) * gap) / 2;

  return (
    <Canvas camera={{ position: [0, 3.2, 6.4], fov: 45 }} style={{ background: "transparent" }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 8, 5]} intensity={2} />
      <group position={[0, -1.6, 0]}>
        {/* floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[data.length * gap + 1, 2]} />
          <meshStandardMaterial color="#1C292A" />
        </mesh>
        {data.map((datum, i) => (
          <Bar key={datum.label} datum={datum} x={i * gap - offset} max={max} width={barWidth} />
        ))}
      </group>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 2.2}
        minPolarAngle={Math.PI / 3.2}
      />
    </Canvas>
  );
}
