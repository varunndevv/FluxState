import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const POINT_COUNT = 1500;

function Particles({ stressLevel = 0, route = '/' }) {
  const meshRef = useRef();
  const linesRef = useRef();

  // Check prefers-reduced-motion
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const handler = (e) => setReducedMotion(e.matches);
    query.addEventListener('change', handler);
    return () => query.removeEventListener('change', handler);
  }, []);

  // Generate initial point positions & velocities
  const { positions, basePositions, velocities } = useMemo(() => {
    const pos = new Float32Array(POINT_COUNT * 3);
    const base = new Float32Array(POINT_COUNT * 3);
    const vel = new Float32Array(POINT_COUNT * 3);

    for (let i = 0; i < POINT_COUNT; i++) {
      const x = (Math.random() - 0.5) * 40;
      const y = (Math.random() - 0.5) * 30;
      const z = (Math.random() - 0.5) * 20;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;

      vel[i * 3] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    }

    return { positions: pos, basePositions: base, velocities: vel };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Frame Loop Animation
  useFrame((state, delta) => {
    if (!meshRef.current || reducedMotion) return;

    // Calculate speed factor based on route and stress level
    let speedFactor = 0.5;
    if (route === '/editor') {
      speedFactor = 0.3 + (stressLevel / 100) * 2.5; // Turbulence scales with stress
    } else if (route === '/settings') {
      speedFactor = 0.1; // Near static
    } else if (route.startsWith('/report')) {
      speedFactor = 0.05; // Frozen constellation
    }

    for (let i = 0; i < POINT_COUNT; i++) {
      const idx = i * 3;

      if (route === '/editor' && stressLevel > 70) {
        // High stress fraying / turbulence
        positions[idx] += velocities[idx] * speedFactor + (Math.random() - 0.5) * 0.05;
        positions[idx + 1] += velocities[idx + 1] * speedFactor + (Math.random() - 0.5) * 0.05;
      } else {
        // Normal drift
        positions[idx] += velocities[idx] * speedFactor;
        positions[idx + 1] += velocities[idx + 1] * speedFactor;
      }

      // Boundary reset
      if (Math.abs(positions[idx]) > 25) positions[idx] *= -0.9;
      if (Math.abs(positions[idx + 1]) > 20) positions[idx + 1] *= -0.9;

      dummy.position.set(positions[idx], positions[idx + 1], positions[idx + 2]);
      
      const scale = route === '/editor' && stressLevel > 75 
        ? 0.04 + Math.random() * 0.03
        : 0.035;

      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();

      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Particle color based on route and stress
  const colorHex = useMemo(() => {
    if (route === '/editor') {
      if (stressLevel >= 75) return '#F2545B'; // Coral Red
      if (stressLevel >= 50) return '#EAB84B'; // Amber Gold
      return '#34D8A6'; // Mint
    }
    return '#A1A1AA'; // Neutral Zinc for landing/settings
  }, [route, stressLevel]);

  return (
    <instancedMesh ref={meshRef} args={[null, null, POINT_COUNT]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={colorHex} transparent opacity={0.4} />
    </instancedMesh>
  );
}

export default function AmbientField({ stressLevel = 0, route = '/' }) {
  const [isVisible, setIsVisible] = useState(true);

  // Tab visibility pause optimization
  useEffect(() => {
    const handleVisibility = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  if (!isVisible) return null;

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-1000"
      style={{ opacity: route === '/editor' ? 0.12 : 0.08 }}
    >
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        style={{ width: '100vw', height: '100vh' }}
      >
        <Particles stressLevel={stressLevel} route={route} />
      </Canvas>
    </div>
  );
}
