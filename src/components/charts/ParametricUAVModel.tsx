/**
 * @file ParametricUAVModel.tsx
 * @description React Three Fiber 3D parametric UAV visualization
 * Real-time wing geometry morphing and force vector visualization
 */

import React, { useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  Grid,
  PerspectiveCamera,
} from '@react-three/drei';
import * as THREE from 'three';
import { LiftDragParams, LiftDragResult } from '../../types/aerodynamics';

interface ParametricUAVModelProps {
  params: LiftDragParams;
  result: LiftDragResult | null;
}

/**
 * Wing component - morphs based on aerodynamic parameters
 */
const Wing: React.FC<{
  params: LiftDragParams;
  position: [number, number, number];
}> = ({ params, position }) => {
  const ref = useRef<THREE.Group>(null);

  // Calculate wing geometry from parameters
  const geometry = useMemo(() => {
    const wingArea = params.wingArea;
    const aspectRatio = params.aspectRatio;
    const taperRatio = params.taperRatio;
    const sweepAngle = (params.sweepAngle * Math.PI) / 180;

    // Wing dimensions
    const wingspan = Math.sqrt(wingArea * aspectRatio);
    const avgChord = wingArea / wingspan;
    const rootChord = (2 * avgChord) / (1 + taperRatio);
    const tipChord = taperRatio * rootChord;

    // Create wing mesh vertices
    const vertices: number[] = [];
    const halfSpan = wingspan / 2;
    const sweepOffset = halfSpan * Math.tan(sweepAngle);

    // Wing outline (simplified trapezoid in 3D)
    // Root leading edge
    vertices.push(-rootChord / 2, 0, 0);
    // Root trailing edge
    vertices.push(rootChord / 2, 0, 0);
    // Tip trailing edge
    vertices.push(sweepOffset + tipChord / 2, halfSpan, 0);
    // Tip leading edge
    vertices.push(sweepOffset - tipChord / 2, halfSpan, 0);

    // Port wing mirror
    // Root leading edge
    vertices.push(-rootChord / 2, 0, 0);
    // Root trailing edge
    vertices.push(rootChord / 2, 0, 0);
    // Tip trailing edge
    vertices.push(sweepOffset + tipChord / 2, -halfSpan, 0);
    // Tip leading edge
    vertices.push(sweepOffset - tipChord / 2, -halfSpan, 0);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));

    // Define faces (two triangles per wing section)
    const indices = [
      // Starboard wing
      0, 1, 2, 0, 2, 3,
      // Port wing
      4, 6, 5, 4, 7, 6,
    ];
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
    geo.computeVertexNormals();

    return geo;
  }, [params.wingArea, params.aspectRatio, params.taperRatio, params.sweepAngle]);

  return (
    <group ref={ref} position={position}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          color="#1e40af"
          metalness={0.7}
          roughness={0.2}
          wireframe={false}
          emissive="#0ea5e9"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Wireframe overlay */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color="#06b6d4" wireframe emissiveIntensity={0} />
      </mesh>
    </group>
  );
};

/**
 * Force vectors - visualize lift and drag as 3D arrows
 */
const ForceVectors: React.FC<{ result: LiftDragResult | null }> = ({ result }) => {
  if (!result) return null;

  // Logarithmic scaling for vector visualization
  const liftScale = Math.log1p(result.lift) * 0.05;
  const dragScale = Math.log1p(result.drag) * 0.05;

  return (
    <group>
      {/* Lift vector (upward) */}
      <group>
        <mesh position={[0, 0, liftScale / 2]}>
          <cylinderGeometry args={[0.08, 0.1, liftScale, 8]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#34d399"
            emissiveIntensity={0.5}
          />
        </mesh>
        {/* Arrow head */}
        <mesh position={[0, 0, liftScale]}>
          <coneGeometry args={[0.15, 0.3, 8]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#34d399"
            emissiveIntensity={0.7}
          />
        </mesh>
      </group>

      {/* Drag vector (backward) */}
      <group>
        <mesh position={[-dragScale / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.1, dragScale, 8]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#f87171"
            emissiveIntensity={0.5}
          />
        </mesh>
        {/* Arrow head */}
        <mesh position={[-dragScale, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.15, 0.3, 8]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#f87171"
            emissiveIntensity={0.7}
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Main 3D scene component
 */
const Scene: React.FC<ParametricUAVModelProps> = ({ params, result }) => {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} color="#ffffff" />
      <directionalLight
        position={[10, 15, 10]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight position={[-5, 3, -10]} intensity={0.4} color="#06b6d4" />

      {/* Grid and axes */}
      <Grid args={[20, 20]} cellSize={0.5} cellColor="#1e293b" sectionSize={5} />

      {/* Camera */}
      <PerspectiveCamera makeDefault position={[8, 6, 8]} fov={50} />

      {/* Parametric Wing */}
      <Wing params={params} position={[0, 0, 0]} />

      {/* Force Vectors */}
      <ForceVectors result={result} />

      {/* Fuselage (simple cylinder) */}
      <mesh position={[0, 0, -0.5]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.12, 2, 8]} />
        <meshStandardMaterial
          color="#064e3b"
          metalness={0.5}
          roughness={0.4}
          emissive="#059669"
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Orbit Controls */}
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        enableZoom
        minDistance={3}
        maxDistance={30}
        autoRotate={false}
      />
    </>
  );
};

/**
 * Canvas wrapper component
 */
export const ParametricUAVModel: React.FC<ParametricUAVModelProps> = (
  props
) => {
  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
        }}
        dpr={[1, 2]}
        shadows
        style={{ width: '100%', height: '100%' }}
      >
        <Scene {...props} />
      </Canvas>
    </div>
  );
};
