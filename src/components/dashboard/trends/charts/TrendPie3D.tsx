"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

export interface ChartDatum {
  label: string;
  value: number;
  color: string;
  /** Text for the hover label; defaults to the rounded value. */
  display?: string;
}

function Slice({
  datum,
  start,
  angle,
  hovered,
  onHover,
}: {
  datum: ChartDatum;
  start: number;
  angle: number;
  hovered: boolean;
  onHover: (on: boolean) => void;
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 2, start, start + angle, false);
    shape.absarc(0, 0, 1.1, start + angle, start, true);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: false, curveSegments: 48 });
  }, [start, angle]);

  // Hovered slices slide out a little from the centre.
  const mid = start + angle / 2;
  const push = hovered ? 0.18 : 0;

  return (
    <group position={[Math.cos(mid) * push, 0, -Math.sin(mid) * push]}>
      <mesh
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        <meshStandardMaterial
          color={datum.color}
          emissive={datum.color}
          emissiveIntensity={hovered ? 0.9 : 0.45}
          roughness={0.35}
        />
      </mesh>
      {hovered && (
        <Html position={[Math.cos(mid) * 2.3, 0.8, -Math.sin(mid) * 2.3]} center>
          <div className="pointer-events-none whitespace-nowrap rounded-lg border border-white/20 bg-[#1C292A] px-3 py-1.5 text-xs text-white shadow-lg">
            {datum.label}: <b>{datum.display ?? Math.round(datum.value)}</b>
          </div>
        </Html>
      )}
    </group>
  );
}

function Pie({ data, spin }: { data: ChartDatum[]; spin: boolean }) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  useFrame((_, delta) => {
    if (group.current && spin && hovered === null) group.current.rotation.y += delta * 0.25;
  });

  const total = data.reduce((sum, d) => sum + Math.max(d.value, 0), 0) || 1;
  const slices = data.reduce<{ datum: ChartDatum; start: number; angle: number }[]>((acc, datum) => {
    const prev = acc[acc.length - 1];
    const start = prev ? prev.start + prev.angle : Math.PI / 2;
    acc.push({ datum, start, angle: (Math.max(datum.value, 0) / total) * Math.PI * 2 });
    return acc;
  }, []);

  return (
    <group ref={group}>
      {slices.map(({ datum, start, angle }, i) => (
        <Slice
          key={datum.label}
          datum={datum}
          start={start}
          angle={angle}
          hovered={hovered === i}
          onHover={(on) => setHovered(on ? i : null)}
        />
      ))}
    </group>
  );
}

/** Ring-shaped 3D pie. Each slice's size = its value's share of the total. */
export default function TrendPie3D({ data, spin = true }: { data: ChartDatum[]; spin?: boolean }) {
  return (
    <Canvas camera={{ position: [0, 4.2, 4.6], fov: 45 }} style={{ background: "transparent" }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 6, 5]} intensity={2} />
      <Pie data={data} spin={spin} />
      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
