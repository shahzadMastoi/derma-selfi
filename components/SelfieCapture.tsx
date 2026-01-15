
import React, { useRef, useState, useEffect, useCallback } from 'react';

interface AnalysisResults {
  acneScore: number;
  hydration: string;
  texture: string;
  glow: number;
}

const SelfieCapture: React.FC = () => {
  // Refs for video element and canvas for frame extraction
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Camera & Stream states
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraEnabled, setCameraEnabled] = useState<boolean>(true);
  
  // UI states
  const [saveStatus, setSaveStatus] = useState<boolean>(false);
  const [lastSavedImage, setLastSavedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResults | null>(null);

  /**
   * Stops the current camera stream and cleans up tracks.
   */
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  /**
   * Requests camera access and starts the video stream.
   */
  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }, 
        audio: false 
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Unable to access camera. Please check your browser permissions.");
      setCameraEnabled(false);
    }
  }, []);

  /**
   * Manage camera lifecycle based on cameraEnabled state.
   */
  useEffect(() => {
    if (cameraEnabled) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      // Cleanup tracks on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraEnabled]);

  /**
   * Captures the current frame, saves to LocalStorage, and shows preview.
   */
  const takeSelfie = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas && stream) {
      const width = video.videoWidth;
      const height = video.videoHeight;
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/png');
        
        try {
          localStorage.setItem('userSelfie', dataUrl);
          setLastSavedImage(dataUrl);
          
          setShowResults(false);
          setIsAnalyzing(false);
          setAnalysisResults(null);
          
          setSaveStatus(true);
          setTimeout(() => setSaveStatus(false), 3000);
        } catch (storageError) {
          console.error("LocalStorage error:", storageError);
        }
      }
    }
  }, [stream]);

  /**
   * Simulates skin analysis logic.
   */
  const analyzeSkin = () => {
    setIsAnalyzing(true);
    setShowResults(false);
    
    setTimeout(() => {
      const results: AnalysisResults = {
        acneScore: Math.floor(Math.random() * 30) + 10,
        hydration: ['Critical', 'Low', 'Normal', 'Optimal', 'Plump'][Math.floor(Math.random() * 5)],
        texture: ['Smooth', 'Slightly Uneven', 'Rough', 'Dry Patching'][Math.floor(Math.random() * 4)],
        glow: Math.floor(Math.random() * 50) + 50
      };
      setAnalysisResults(results);
      setIsAnalyzing(false);
      setShowResults(true);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 transition-all duration-500">
        {/* Video Viewport */}
        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
          {error ? (
            <div className="p-8 text-center">
              <p className="text-red-400 font-medium mb-4">{error}</p>
              <button 
                onClick={() => setCameraEnabled(true)} 
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : !cameraEnabled ? (
            <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
              <div className="bg-slate-900 p-6 rounded-full border border-slate-700 text-slate-500">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              </div>
              <p className="text-slate-400 font-medium">Camera is disabled</p>
              <button 
                onClick={() => setCameraEnabled(true)}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold shadow-lg transition-all active:scale-95"
              >
                Turn On Camera
              </button>
            </div>
          ) : (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
              
              {/* Overlay indicators */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-xs font-bold tracking-widest text-white uppercase drop-shadow-md">Scanner Active</span>
              </div>

              {/* Close Camera Button (Top Right) */}
              <button 
                onClick={() => setCameraEnabled(false)}
                className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-red-500/80 text-white rounded-full transition-all backdrop-blur-md group"
                title="Turn off camera"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="p-6 flex flex-col items-center">
          <button
            onClick={takeSelfie}
            disabled={!!error || !stream || isAnalyzing || !cameraEnabled}
            className="group relative px-8 py-4 bg-white text-slate-900 rounded-full font-bold text-lg shadow-xl transition-all active:scale-95 disabled:opacity-30 disabled:grayscale flex items-center gap-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Take Selfie
          </button>

          {saveStatus && (
            <div className="mt-2 text-emerald-400 text-xs font-medium animate-pulse">
              Image saved to Local Storage!
            </div>
          )}
        </div>
      </div>

      {/* Captured Image Preview & Analyze Action */}
      {lastSavedImage && !isAnalyzing && !showResults && (
        <div className="bg-slate-800/50 p-6 rounded-3xl border border-dashed border-slate-700 animate-in fade-in duration-500 flex flex-col items-center gap-4">
          <div className="relative">
            <img 
              src={lastSavedImage} 
              alt="Preview" 
              className="w-48 h-48 object-cover rounded-2xl border-4 border-slate-700 shadow-xl"
            />
            <div className="absolute inset-0 bg-blue-500/10 rounded-2xl pointer-events-none"></div>
          </div>
          <button
            onClick={analyzeSkin}
            className="w-full max-w-xs py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold shadow-lg transition-all active:scale-[0.98]"
          >
            Analyze Skin
          </button>
        </div>
      )}

      {/* Scanning State */}
      {isAnalyzing && (
        <div className="bg-slate-800 p-12 rounded-3xl border border-blue-500/30 flex flex-col items-center justify-center gap-6">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 animate-spin"></div>
          </div>
          <div className="text-center">
            <h2 className="text-xl font-bold text-blue-400 animate-pulse">Scanning Bio-metrics...</h2>
            <p className="text-slate-400 text-sm">Our AI is processing your skin texture</p>
          </div>
        </div>
      )}

      {/* Results Card */}
      {showResults && analysisResults && (
        <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl animate-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-blue-500/20 p-3 rounded-2xl">
              <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Analysis Results</h2>
              <p className="text-slate-400 text-sm">Bio-scan complete</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700">
              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Acne Risk</p>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-red-400">{analysisResults.acneScore}%</span>
                <span className="text-xs text-slate-500 mb-1">Moderate</span>
              </div>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700">
              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Hydration</p>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-blue-400">{analysisResults.hydration}</span>
              </div>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700">
              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Texture</p>
              <div className="flex items-end gap-2">
                <span className="text-xl font-bold text-emerald-400">{analysisResults.texture}</span>
              </div>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700">
              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Skin Glow</p>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-yellow-400">{analysisResults.glow}%</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => { setShowResults(false); setLastSavedImage(null); }}
            className="w-full mt-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl font-medium transition-colors"
          >
            Start New Scan
          </button>
        </div>
      )}
    </div>
  );
};

export default SelfieCapture;
