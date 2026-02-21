import React, { useEffect, useRef, useState } from 'react';
import { Camera, AlertTriangle } from 'lucide-react';

interface CameraFeedProps {
  overlay?: React.ReactNode;
  className?: string;
}

export default function CameraFeed({ overlay, className = "" }: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    let mounted = true;

    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user' },
          audio: false 
        });
        
        if (mounted) {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        }
      } catch (err) {
        console.error("Camera error:", err);
        if (mounted) {
          setError("Camera access denied or unavailable.");
        }
      }
    };

    startCamera();

    return () => {
      mounted = false;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className={`relative bg-black rounded-xl overflow-hidden border border-slate-800 ${className}`}>
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
          <AlertTriangle className="w-12 h-12 mb-2 text-red-500" />
          <p>{error}</p>
        </div>
      ) : (
        <video 
          ref={videoRef}
          autoPlay 
          playsInline 
          muted
          className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
        />
      )}
      
      {!stream && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
          <Camera className="w-8 h-8 text-slate-600 animate-pulse" />
        </div>
      )}

      {overlay && (
        <div className="absolute inset-0 pointer-events-none">
          {overlay}
        </div>
      )}
    </div>
  );
}
