import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppState } from '../types';

interface TreeParticlesProps {
  appState: AppState;
}

const COUNT = 4000;
const TREE_HEIGHT = 12;
const TREE_RADIUS = 5;

const TreeParticles: React.FC<TreeParticlesProps> = ({ appState }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Initialize data once
  const { positions, colors, targetPositions, chaosPositions } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const targetPositions = new Float32Array(COUNT * 3);
    const chaosPositions = new Float32Array(COUNT * 3);
    
    const color1 = new THREE.Color('#004b23'); // Deep Emerald
    const color2 = new THREE.Color('#003318'); // Darker Green
    const color3 = new THREE.Color('#0f6b3e'); // Lighter Emerald

    for (let i = 0; i < COUNT; i++) {
      // Chaos: Random sphere
      const r = 20 * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      const cx = r * Math.sin(phi) * Math.cos(theta);
      const cy = r * Math.sin(phi) * Math.sin(theta);
      const cz = r * Math.cos(phi);

      chaosPositions[i * 3] = cx;
      chaosPositions[i * 3 + 1] = cy;
      chaosPositions[i * 3 + 2] = cz;

      // Target: Cone
      // Height from -2 to 10 (total 12)
      const y = (Math.random() * TREE_HEIGHT) - 2; 
      const relY = (y + 2) / TREE_HEIGHT; // 0 to 1
      const coneRadius = TREE_RADIUS * (1 - relY); // Taper to top
      const angle = Math.random() * Math.PI * 2;
      // Add some volume thickness
      const rad = coneRadius * Math.sqrt(Math.random()); 

      const tx = Math.cos(angle) * rad;
      const tz = Math.sin(angle) * rad;
      
      targetPositions[i * 3] = tx;
      targetPositions[i * 3 + 1] = y;
      targetPositions[i * 3 + 2] = tz;

      // Start at Chaos
      positions[i * 3] = cx;
      positions[i * 3 + 1] = cy;
      positions[i * 3 + 2] = cz;

      // Colors
      const mixedColor = Math.random() > 0.5 ? color1 : (Math.random() > 0.5 ? color2 : color3);
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    return { positions, colors, targetPositions, chaosPositions };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const geometry = pointsRef.current.geometry;
    const posAttribute = geometry.attributes.position;
    
    // Lerp Speed
    const lerpFactor = THREE.MathUtils.clamp(delta * 2.5, 0, 1);
    
    // "Gold" Lux Sparkle Logic handled in shader or simple size modulation
    
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      const targetX = appState === AppState.FORMED ? targetPositions[ix] : chaosPositions[ix];
      const targetY = appState === AppState.FORMED ? targetPositions[iy] : chaosPositions[iy];
      const targetZ = appState === AppState.FORMED ? targetPositions[iz] : chaosPositions[iz];

      // Current
      let cx = posAttribute.array[ix];
      let cy = posAttribute.array[iy];
      let cz = posAttribute.array[iz];

      // Simple Lerp
      cx += (targetX - cx) * lerpFactor;
      cy += (targetY - cy) * lerpFactor;
      cz += (targetZ - cz) * lerpFactor;
      
      // Add a subtle "breathing" or "wind" effect when formed
      if (appState === AppState.FORMED) {
         const time = state.clock.elapsedTime;
         cx += Math.sin(time + iy) * 0.005;
         cz += Math.cos(time + ix) * 0.005;
      }

      posAttribute.setXYZ(i, cx, cy, cz);
    }
    
    posAttribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={0.15}
        sizeAttenuation={true}
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default TreeParticles;
