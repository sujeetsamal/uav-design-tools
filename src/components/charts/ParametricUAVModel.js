import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * @file ParametricUAVModel.tsx
 * @description React Three Fiber 3D parametric UAV visualization
 * Real-time wing geometry morphing and force vector visualization
 */
import { useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera, } from '@react-three/drei';
import * as THREE from 'three';
/**
 * Wing component - morphs based on aerodynamic parameters
 */
const Wing = ({ params, position }) => {
    const ref = useRef(null);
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
        const vertices = [];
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
    return (_jsxs("group", { ref: ref, position: position, children: [_jsx("mesh", { geometry: geometry, castShadow: true, receiveShadow: true, children: _jsx("meshStandardMaterial", { color: "#1e40af", metalness: 0.7, roughness: 0.2, wireframe: false, emissive: "#0ea5e9", emissiveIntensity: 0.2 }) }), _jsx("mesh", { geometry: geometry, castShadow: true, receiveShadow: true, children: _jsx("meshStandardMaterial", { color: "#06b6d4", wireframe: true, emissiveIntensity: 0 }) })] }));
};
/**
 * Force vectors - visualize lift and drag as 3D arrows
 */
const ForceVectors = ({ result }) => {
    if (!result)
        return null;
    // Logarithmic scaling for vector visualization
    const liftScale = Math.log1p(result.lift) * 0.05;
    const dragScale = Math.log1p(result.drag) * 0.05;
    return (_jsxs("group", { children: [_jsxs("group", { children: [_jsxs("mesh", { position: [0, 0, liftScale / 2], children: [_jsx("cylinderGeometry", { args: [0.08, 0.1, liftScale, 8] }), _jsx("meshStandardMaterial", { color: "#10b981", emissive: "#34d399", emissiveIntensity: 0.5 })] }), _jsxs("mesh", { position: [0, 0, liftScale], children: [_jsx("coneGeometry", { args: [0.15, 0.3, 8] }), _jsx("meshStandardMaterial", { color: "#10b981", emissive: "#34d399", emissiveIntensity: 0.7 })] })] }), _jsxs("group", { children: [_jsxs("mesh", { position: [-dragScale / 2, 0, 0], rotation: [0, 0, Math.PI / 2], children: [_jsx("cylinderGeometry", { args: [0.08, 0.1, dragScale, 8] }), _jsx("meshStandardMaterial", { color: "#ef4444", emissive: "#f87171", emissiveIntensity: 0.5 })] }), _jsxs("mesh", { position: [-dragScale, 0, 0], rotation: [0, 0, Math.PI / 2], children: [_jsx("coneGeometry", { args: [0.15, 0.3, 8] }), _jsx("meshStandardMaterial", { color: "#ef4444", emissive: "#f87171", emissiveIntensity: 0.7 })] })] })] }));
};
/**
 * Main 3D scene component
 */
const Scene = ({ params, result }) => {
    return (_jsxs(_Fragment, { children: [_jsx("ambientLight", { intensity: 0.6, color: "#ffffff" }), _jsx("directionalLight", { position: [10, 15, 10], intensity: 1, castShadow: true, "shadow-mapSize-width": 2048, "shadow-mapSize-height": 2048 }), _jsx("directionalLight", { position: [-5, 3, -10], intensity: 0.4, color: "#06b6d4" }), _jsx(Grid, { args: [20, 20], cellSize: 0.5, cellColor: "#1e293b", sectionSize: 5 }), _jsx(PerspectiveCamera, { makeDefault: true, position: [8, 6, 8], fov: 50 }), _jsx(Wing, { params: params, position: [0, 0, 0] }), _jsx(ForceVectors, { result: result }), _jsxs("mesh", { position: [0, 0, -0.5], castShadow: true, receiveShadow: true, children: [_jsx("cylinderGeometry", { args: [0.15, 0.12, 2, 8] }), _jsx("meshStandardMaterial", { color: "#064e3b", metalness: 0.5, roughness: 0.4, emissive: "#059669", emissiveIntensity: 0.15 })] }), _jsx(OrbitControls, { enableDamping: true, dampingFactor: 0.05, enableZoom: true, minDistance: 3, maxDistance: 30, autoRotate: false })] }));
};
/**
 * Canvas wrapper component
 */
export const ParametricUAVModel = (props) => {
    return (_jsx("div", { className: "w-full h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950", style: { position: 'relative', width: '100%', height: '100%' }, children: _jsx(Canvas, { gl: {
                antialias: true,
                alpha: false,
                powerPreference: 'high-performance',
                preserveDrawingBuffer: true,
            }, dpr: [1, 2], shadows: true, style: { width: '100%', height: '100%' }, children: _jsx(Scene, { ...props }) }) }));
};
