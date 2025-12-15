import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import Experience from './components/Experience';
import VisionController from './components/VisionController';
import { AppState, VisionData, HandGesture } from './types';

const App = () => {
  const [appState, setAppState] = useState<AppState>(AppState.FORMED);
  const [visionData, setVisionData] = useState<VisionData>({ 
    gesture: HandGesture.UNKNOWN, 
    handPosition: { x: 0.5, y: 0.5 } 
  });

  const handleVisionUpdate = (data: VisionData) => {
    setVisionData(data);
    
    // Logic: Open Hand = Unleash (Chaos), Closed Hand/Fist = Form Tree
    // If unknown, default to previous or FORMED
    if (data.gesture === HandGesture.OPEN) {
        setAppState(AppState.CHAOS);
    } else if (data.gesture === HandGesture.CLOSED) {
        setAppState(AppState.FORMED);
    }
  };

  return (
    <div className="w-full h-screen bg-black relative">
      <Canvas 
        gl={{ antialias: true, toneMappingExposure: 1.5 }} 
        dpr={[1, 2]}
      >
        <Experience appState={appState} visionData={visionData} />
      </Canvas>
      
      <VisionController onUpdate={handleVisionUpdate} />
      
      {/* UI Overlay */}
      <div className="absolute bottom-10 left-0 right-0 text-center pointer-events-none">
        <h1 className="text-4xl font-serif text-[#ffd700] tracking-widest uppercase drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]">
          Grand Luxury Holiday
        </h1>
        <p className="text-white/70 mt-2 font-sans text-sm tracking-wider">
           Gestures: <span className="text-green-400 font-bold">Open Hand</span> to Unleash • <span className="text-green-400 font-bold">Closed Fist</span> to Form
        </p>
         <p className="text-white/40 mt-1 font-sans text-xs">
           Move hand to adjust perspective
        </p>
      </div>
      
      {/* Decorative Border */}
      <div className="absolute inset-0 border-[10px] border-[#ffd700] opacity-20 pointer-events-none" />

      <Loader 
        containerStyles={{ background: 'black' }} 
        innerStyles={{ width: '200px', height: '10px', background: '#333' }}
        barStyles={{ background: '#ffd700', height: '10px' }}
        dataStyles={{ color: '#ffd700', fontFamily: 'serif' }}
      />
    </div>
  );
};

export default App;
