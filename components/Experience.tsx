import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import TreeParticles from './TreeParticles';
import Ornaments from './Ornaments';
import Polaroids from './Polaroids';
import { AppState, VisionData, HandGesture } from '../types';

interface ExperienceProps {
  appState: AppState;
  visionData: VisionData;
}

const Experience: React.FC<ExperienceProps> = ({ appState, visionData }) => {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  
  // Smooth Camera movement based on hand position
  useFrame((state, delta) => {
    if (cameraRef.current) {
        // Map hand X (0-1) to Azimuth angle (horizontal)
        // Map hand Y (0-1) to Polar angle/Height
        
        // Default pos
        const baseX = 0;
        const baseY = 4;
        const baseZ = 20;

        // Influence factor from hand (0.5 is center)
        // Invert X because camera moves opposite to object to look around
        const targetX = (visionData.handPosition.x - 0.5) * 20; 
        const targetY = (1.0 - visionData.handPosition.y) * 10; 

        // Lerp camera position for smoothness
        const damp = 2 * delta;
        cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, baseX + targetX, damp);
        cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, targetY, damp);
        cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, baseZ - (visionData.handPosition.y * 5), damp);

        cameraRef.current.lookAt(0, 5, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 4, 20]} fov={50} ref={cameraRef} />
      
      {/* 
         LUXURY LIGHTING SETUP (No HDR needed) 
         Replaces external Environment map to prevent fetch errors while keeping the "Gold" look.
      */}
      
      {/* 1. Base Ambient - Deep Green to unify shadows */}
      <ambientLight intensity={0.4} color="#001a0e" />

      {/* 2. Key Light - Warm Gold from top-right */}
      <directionalLight 
        position={[10, 15, 10]} 
        intensity={2.5} 
        color="#ffd700" 
        castShadow 
      />

      {/* 3. Rim Light - Cool White from back-left to outline the tree */}
      <spotLight 
        position={[-15, 10, -10]} 
        intensity={4} 
        color="#cceeff" 
        angle={0.6} 
        penumbra={1} 
        distance={50}
      />

      {/* 4. Fill/Under Light - Warm Orange from below to light up ornaments */}
      <pointLight 
        position={[0, -5, 5]} 
        intensity={1.5} 
        color="#ffaa00" 
        distance={20}
        decay={2}
      />

      {/* 5. Sparkle Highlights - Sharp white light for glitter */}
      <pointLight position={[5, 5, 15]} intensity={1} color="white" distance={20} />


      <group position={[0, 0, 0]}>
         {/* The Tree Core */}
         <TreeParticles appState={appState} />
         
         {/* Ornaments */}
         <Ornaments appState={appState} type="GIFT" count={20} />
         <Ornaments appState={appState} type="BALL" count={150} />
         <Ornaments appState={appState} type="LIGHT" count={300} />
         
         {/* Photos */}
         <Polaroids appState={appState} />

         {/* Ambient Sparkles */}
         <Sparkles count={200} scale={15} size={2} speed={0.4} opacity={0.5} color="#ffd700" />
      </group>

      {/* Post Processing for Cinematic Glow */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.6} 
            mipmapBlur 
            intensity={1.5} 
            radius={0.5}
        />
      </EffectComposer>
    </>
  );
};

export default Experience;