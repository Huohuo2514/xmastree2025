import React, { useMemo, useRef, useState, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppState } from '../types';

interface OrnamentProps {
  appState: AppState;
  type: 'GIFT' | 'BALL' | 'LIGHT';
  count: number;
}

const Ornaments: React.FC<OrnamentProps> = ({ appState, type, count }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Precompute Dual Positions
  const data = useMemo(() => {
    const chaos = [];
    const target = [];
    const speeds = [];
    const rotations = []; // Random rotation speeds

    const treeHeight = 11;
    const treeRadiusBase = 4.5;

    for (let i = 0; i < count; i++) {
      // Chaos
      const r = 25 * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      chaos.push(new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      ));

      // Target
      const y = (Math.random() * treeHeight) - 1.5;
      const relY = (y + 1.5) / treeHeight;
      const coneR = treeRadiusBase * (1 - relY);
      
      // Ornaments sit ON the surface or slightly inside
      const rad = type === 'LIGHT' ? coneR * 0.9 : coneR * (0.8 + Math.random() * 0.3); 
      const angle = Math.random() * Math.PI * 2;

      target.push(new THREE.Vector3(
        Math.cos(angle) * rad,
        y,
        Math.sin(angle) * rad
      ));

      // Physics weight simulation: Gifts are slow/heavy, Lights are fast
      const weight = type === 'GIFT' ? 0.05 : (type === 'BALL' ? 0.1 : 0.2);
      speeds.push(Math.random() * 0.05 + weight);
      
      rotations.push({
          x: Math.random() * 0.02,
          y: Math.random() * 0.02,
          z: Math.random() * 0.02
      });
    }
    return { chaos, target, speeds, rotations };
  }, [count, type]);

  // Current positions state (to maintain continuity)
  // We use a mutable Float32Array to track current positions to avoid React state overhead in loop
  const currentPositions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    data.chaos.forEach((v, i) => {
        arr[i*3] = v.x;
        arr[i*3+1] = v.y;
        arr[i*3+2] = v.z;
    });
    return arr;
  }, [data, count]);


  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Time factor for slight bobbing
    const time = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const dest = appState === AppState.FORMED ? data.target[i] : data.chaos[i];
      const speed = data.speeds[i];
      
      // Lerp logic
      // P_new = P_old + (Target - P_old) * speed
      // Adjust lerp speed by delta for frame independence, but keep "weight" feel
      const lerpVal = THREE.MathUtils.clamp(speed * delta * 60 * 0.05, 0, 1);

      currentPositions[idx] += (dest.x - currentPositions[idx]) * lerpVal;
      currentPositions[idx+1] += (dest.y - currentPositions[idx+1]) * lerpVal;
      currentPositions[idx+2] += (dest.z - currentPositions[idx+2]) * lerpVal;

      dummy.position.set(
        currentPositions[idx],
        currentPositions[idx+1],
        currentPositions[idx+2]
      );

      // Rotation
      if (type === 'GIFT') {
          // Gifts don't spin wildly when formed, but tumble in chaos
          if (appState === AppState.CHAOS) {
              dummy.rotation.x += data.rotations[i].x;
              dummy.rotation.y += data.rotations[i].y;
          } else {
             // Reset rotation upright-ish when formed
             dummy.rotation.set(0, dummy.position.x * 0.5, 0); 
          }
      } else {
         // Balls and lights can glimmer/rotate
         dummy.rotation.y += 0.01;
      }
      
      // Scaling for "Pop" effect
      const scale = appState === AppState.FORMED 
        ? (type === 'LIGHT' ? 1 + Math.sin(time * 3 + i) * 0.3 : 1) 
        : 1;
        
      dummy.scale.setScalar(scale);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Materials & Geometry based on Type
  let geometry;
  let material;

  if (type === 'GIFT') {
    geometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
    material = new THREE.MeshStandardMaterial({ 
        color: '#d4af37', // Gold 
        roughness: 0.2, 
        metalness: 0.9 
    });
  } else if (type === 'BALL') {
    geometry = new THREE.SphereGeometry(0.35, 16, 16);
    material = new THREE.MeshPhysicalMaterial({ 
        color: '#ff0000', 
        roughness: 0.1, 
        metalness: 0.8, 
        clearcoat: 1.0 
    });
  } else {
    // Light
    geometry = new THREE.SphereGeometry(0.1, 8, 8);
    material = new THREE.MeshBasicMaterial({ color: '#ffecb3' });
  }

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, count]} />
  );
};

export default Ornaments;
