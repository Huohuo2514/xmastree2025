import React, { useEffect, useRef, useState } from 'react';
import { analyzeFrame } from '../services/geminiService';
import { AppState, HandGesture, VisionData } from '../types';

interface VisionControllerProps {
  onUpdate: (data: VisionData) => void;
}

const VisionController: React.FC<VisionControllerProps> = ({ onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const startWebcam = async () => {
      try {
        setError(null);
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 320, height: 240, frameRate: 15 } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err: any) {
        console.warn("Camera access failed:", err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            setError("Camera permission denied. Gesture control disabled.");
        } else {
            setError("Camera unavailable. Gesture control disabled.");
        }
      }
    };

    startWebcam();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    // Poll Gemini every 500ms
    intervalRef.current = window.setInterval(async () => {
      if (error || isProcessing || !videoRef.current || !canvasRef.current) return;
      
      // Check if video is actually playing
      if (videoRef.current.readyState !== 4) return;

      setIsProcessing(true);

      try {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0, 320, 240);
            const base64 = canvasRef.current.toDataURL('image/jpeg', 0.6).split(',')[1];
            
            const data = await analyzeFrame(base64);
            onUpdate(data);
        }
      } catch (e) {
        console.error("Frame capture error", e);
      } finally {
        setIsProcessing(false);
      }

    }, 500);

    return () => { 
        if(intervalRef.current) clearInterval(intervalRef.current); 
    };
  }, [isProcessing, onUpdate, error]);

  return (
    <div className="absolute top-4 left-4 z-50 pointer-events-none opacity-70">
       <video ref={videoRef} autoPlay playsInline muted className="w-32 h-24 rounded-lg border-2 border-gold hidden" />
       <canvas ref={canvasRef} width={320} height={240} className="hidden" />
       
       <div className={`font-mono text-xs mt-2 p-2 rounded backdrop-blur-md border ${error ? 'bg-red-900/50 border-red-500 text-red-200' : 'bg-black/50 border-yellow-500/30 text-yellow-500'}`}>
          {error ? (
              <span>{error}</span>
          ) : (
              <span>{isProcessing ? 'Gemini Vision Active...' : 'Vision Ready'}</span>
          )}
       </div>
    </div>
  );
};

export default VisionController;