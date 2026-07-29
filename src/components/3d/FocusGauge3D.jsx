import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Torus } from '@react-three/drei';
import * as THREE from 'three';

function GaugeRing({ score = 0, color = '#34D8A6' }) {
  const ringRef = useRef();

  useFrame((state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.y += delta * 0.4;
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={ringRef}>
      {/* Outer subtle ring */}
      <Torus args={[2.2, 0.08, 16, 64]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#26262A" wireframe />
      </Torus>

      {/* Primary score ring */}
      <Torus args={[2.2, 0.12, 16, 64, (score / 100) * Math.PI * 2]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.8} />
      </Torus>
    </group>
  );
}

export default function FocusGauge3D({ score = 0, color = '#34D8A6' }) {
  return (
    <div className="w-36 h-36 relative flex items-center justify-center">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <GaugeRing score={score} color={color} />
      </Canvas>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="font-space font-semibold text-3xl text-[#F4F4F5]">{score}</span>
        <span className="text-[9px] font-mono text-[#A1A1AA] uppercase tracking-widest">/ 100</span>
      </div>
    </div>
  );
}
