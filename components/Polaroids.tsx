import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Image } from '@react-three/drei';
import * as THREE from 'three';
import { AppState } from '../types';

interface PolaroidsProps {
  appState: AppState;
}

const PHOTO_COUNT = 12;

const Polaroids: React.FC<PolaroidsProps> = ({ appState }) => {
    // Generate static positions
    const items = useMemo(() => {
        const arr = [];
        for(let i=0; i<PHOTO_COUNT; i++) {
             // Target
             const y = (Math.random() * 8) - 1;
             const relY = (y + 1) / 10;
             const r = (4 * (1 - relY)) + 0.5; // Slightly outside tree
             const angle = (i / PHOTO_COUNT) * Math.PI * 2;
             
             const tx = Math.cos(angle) * r;
             const tz = Math.sin(angle) * r;
             const target = new THREE.Vector3(tx, y, tz);

             // Chaos
             const cx = (Math.random() - 0.5) * 30;
             const cy = (Math.random() - 0.5) * 30;
             const cz = (Math.random() - 0.5) * 30;
             const chaos = new THREE.Vector3(cx, cy, cz);
             
             arr.push({ id: i, target, chaos, url: `https://picsum.photos/200/300?random=${i + 100}` });
        }
        return arr;
    }, []);

    return (
        <group>
            {items.map((item) => (
                <SinglePolaroid key={item.id} item={item} appState={appState} />
            ))}
        </group>
    );
};

interface SinglePolaroidProps {
    item: any;
    appState: AppState;
}

const SinglePolaroid: React.FC<SinglePolaroidProps> = ({ item, appState }) => {
    const groupRef = useRef<THREE.Group>(null);
    const pos = useRef(item.chaos.clone());

    useFrame((state, delta) => {
        if (!groupRef.current) return;
        const dest = appState === AppState.FORMED ? item.target : item.chaos;
        const lerpSpeed = 2.0 * delta;

        pos.current.lerp(dest, lerpSpeed);
        groupRef.current.position.copy(pos.current);
        
        // Look at center when formed, tumble when chaos
        if (appState === AppState.FORMED) {
            const lookAtPos = new THREE.Vector3(0, pos.current.y, 0);
            groupRef.current.lookAt(lookAtPos);
            // Add polaroid hang tilt
            groupRef.current.rotateX(0.1); 
        } else {
             groupRef.current.rotation.z += delta;
             groupRef.current.rotation.x += delta * 0.5;
        }
    });

    return (
        <group ref={groupRef}>
            {/* White Frame */}
            <mesh position={[0, 0, -0.01]}>
                <planeGeometry args={[1.2, 1.5]} />
                <meshStandardMaterial color="#ffffff" roughness={0.8} />
            </mesh>
            {/* Photo */}
            <Image 
                url={item.url} 
                transparent 
                position={[0, 0.15, 0.01]} 
                scale={[1, 1]}
            />
        </group>
    );
}

export default Polaroids;