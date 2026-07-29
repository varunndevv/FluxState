import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import * as faceapi from 'face-api.js';
import { Camera, MousePointer2, Keyboard, Activity, Hand, ShieldCheck, EyeOff, Eye, Info } from 'lucide-react';
import useHandTracking from '../../hooks/useHandTracking.js';
import { getStressColor } from '../../lib/stressColors';

/**
 * ===========================================================================
 * DATA-HANDLING & PRIVACY GUARANTEE AUDIT
 * ===========================================================================
 * 1. LOCAL-ONLY INFERENCE: All webcam video processing (face-api.js & MediaPipe)
 *    runs 100% locally inside the client browser.
 * 2. ZERO VIDEO TRANSMISSION: No video frames, canvas pixels, or raw facial/hand
 *    landmarks are EVER transmitted over Socket.IO, HTTP, or to external servers.
 * 3. EXPORTED METRICS: Socket.IO receives only scalar derived telemetry (mouse
 *    velocity, backspace rates, and calculated 0-100 stress floats).
 * 4. GEMINI API ISOLATION: Gemini receives only code text and abstract state tags
 *    (e.g., "state_crisis"). Zero biometric data is sent to AI models.
 * ===========================================================================
 */
export default function TelemetryOverlay({ 
  socket, 
  sessionId, 
  showDiagnostics, 
  language = 'javascript',
  consent,
  isPaused 
}) {
  const videoRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [debugData, setDebugData] = useState(null);
  const [poseThreshold, setPoseThreshold] = useState(0.4);
  const [isPhantomMode, setIsPhantomMode] = useState(false);

  // Section 1: Biometrics off by default (opt-in configuration)
  const [enableBiometrics, setEnableBiometrics] = useState(() => {
    const stored = localStorage.getItem('flux_settings');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return !!parsed.enableBiometrics;
      } catch (e) {}
    }
    return false;
  });
  const [isCameraAuthorized, setIsCameraAuthorized] = useState(false);

  const [flashes, setFlashes] = useState({ mouse: false, keyboard: false, hand: false, face: false });

  const triggerFlash = useCallback((type) => {
    setFlashes(prev => ({ ...prev, [type]: true }));
    // Emit signal burst for status pill pulse
    window.dispatchEvent(new CustomEvent('signal_burst', { detail: { type } }));
    setTimeout(() => {
      setFlashes(prev => ({ ...prev, [type]: false }));
    }, 400);
  }, []);

  useEffect(() => {
    console.info('[FaceTracker] Running entirely in-browser. No frames transmitted.');
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('flux_settings');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.poseThreshold) setPoseThreshold(parsed.poseThreshold / 100);
        if (parsed.isPhantomMode) setIsPhantomMode(parsed.isPhantomMode);
      } catch (e) {}
    }
  }, []);

  const togglePhantomMode = () => {
    const next = !isPhantomMode;
    setIsPhantomMode(next);
    const stored = localStorage.getItem('flux_settings') || '{}';
    try {
      const parsed = JSON.parse(stored);
      parsed.isPhantomMode = next;
      localStorage.setItem('flux_settings', JSON.stringify(parsed));
    } catch (e) {}
  };

  // Hand tracking hook — consumes same videoRef as face-api
  const { handsDetected, handVelocity, fingerRatio, jitterScore, isHandNearHead } = useHandTracking(videoRef, poseThreshold);
  const handDataRef = useRef({ handVelocity, fingerRatio, jitterScore, handsDetected, isHandNearHead });

  // Telemetry rolling window state
  const T = useRef({
    lastPos: null,
    totalDistance: 0,
    clicks: 0,
    keyPresses: 0,
    backspaces: 0,
    rageBackspaceDetected: false,
    hasTyped: false,
    lastTick: Date.now()
  });

  // Zen Mode Audio
  const audioRef = useRef(null);
  useEffect(() => {
    // Note: Most browsers require user interaction before playing audio.
    const audio = new Audio('https://www.soundjay.com/nature/ocean-waves-1.mp3');
    audio.loop = true;
    audio.volume = 0;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  // Update Zen volume based on stress
  useEffect(() => {
    if (!audioRef.current) return;
    const isHighStress = debugData?.state === 'crisis' || debugData?.state === 'meltdown';
    
    if (isHighStress) {
      if (audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      }
      // Fade in
      let vol = audioRef.current.volume;
      const fade = setInterval(() => {
        vol = Math.min(0.3, vol + 0.05);
        if (audioRef.current) audioRef.current.volume = vol;
        if (vol >= 0.3) clearInterval(fade);
      }, 200);
      return () => clearInterval(fade);
    } else {
      // Fade out
      let vol = audioRef.current.volume;
      const fade = setInterval(() => {
        vol = Math.max(0, vol - 0.05);
        if (audioRef.current) audioRef.current.volume = vol;
        if (vol <= 0) {
          audioRef.current.pause();
          clearInterval(fade);
        }
      }, 200);
      return () => clearInterval(fade);
    }
  }, [debugData?.state]);

  // Sync hand data to ref for the emit loop to avoid re-triggering the interval
  useEffect(() => {
    handDataRef.current = { handVelocity, fingerRatio, jitterScore, handsDetected, isHandNearHead };
  }, [handVelocity, fingerRatio, jitterScore, handsDetected, isHandNearHead]);

  // 1. Mouse & Keyboard Tracking
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (T.current.lastPos) {
        const dx = e.clientX - T.current.lastPos.x;
        const dy = e.clientY - T.current.lastPos.y;
        T.current.totalDistance += Math.sqrt(dx * dx + dy * dy);
        if (Math.sqrt(dx * dx + dy * dy) > 100) triggerFlash('mouse');
      }
      T.current.lastPos = { x: e.clientX, y: e.clientY };
    };
    const handleClick = () => {
      T.current.clicks++;
      triggerFlash('mouse');
    };
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      T.current.hasTyped = true;
      T.current.keyPresses++;
      triggerFlash('keyboard');
      if (e.key === 'Backspace' || e.key === 'Delete') {
        T.current.backspaces++;
        // RAGE DETECTION: If > 10 backspaces in 1 second
        const now = Date.now();
        if (!T.current.lastBackspaceTime) T.current.lastBackspaceTime = now;
        if (now - T.current.lastBackspaceTime < 1000) {
          T.current.backspaceBurst = (T.current.backspaceBurst || 0) + 1;
          if (T.current.backspaceBurst > 10) T.current.rageBackspaceDetected = true;
        } else {
          T.current.backspaceBurst = 0;
        }
        T.current.lastBackspaceTime = now;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // 2. Face API Setup
  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ]);
        console.log("Face models loaded");
        setModelsLoaded(true);
      } catch (e) {
        console.error("Face API model load error:", e);
      }
    };

    loadModels();
  }, []);

  useEffect(() => {
    let localStream = null;

    if (enableBiometrics && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((stream) => {
          localStream = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
          setIsCameraAuthorized(true);
        })
        .catch(err => {
          console.warn("Webcam optional tracking not authorized:", err);
          setIsCameraAuthorized(false);
        });
    } else if (!enableBiometrics && videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraAuthorized(false);
    }

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, [enableBiometrics]);

  // 3. The 2-Second Emit Loop
  useEffect(() => {
    const interval = setInterval(async () => {
      let faceStressScore = 0;
      let expressions = null;

      if (enableBiometrics && modelsLoaded && videoRef.current && videoRef.current.videoWidth > 0) {
        try {
          const detections = await faceapi
            .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
            .withFaceExpressions();

          if (detections) {
            expressions = detections.expressions;
            faceStressScore = (expressions.angry * 100) + (expressions.sad * 80) +
                              (expressions.disgusted * 60) + (expressions.fearful * 90);
          }
        } catch (err) {
          console.error("Face detection error:", err);
        }
      }

      const dt = Date.now() - T.current.lastTick;
      const velocity = T.current.totalDistance / (dt / 1000);
      const hData = handDataRef.current;
      const clientTimestamp = Date.now();

      const payload = {
        sessionId,
        language,
        enableBiometrics,
        clientTimestamp,
        clientRttMs: window.__lastSocketRtt || 0,
        mouseVelocity: velocity,
        clickRate: T.current.clicks,
        backspaceCount: T.current.backspaces,
        isRageBackspacing: T.current.rageBackspaceDetected,
        faceStressScore: enableBiometrics ? faceStressScore : 0,
        hasTyped: T.current.hasTyped,
        handVelocity: enableBiometrics ? hData.handVelocity : 0,
        fingerRatio: hData.fingerRatio,
        handJitter: hData.jitterScore,
        handsDetected: enableBiometrics ? hData.handsDetected : 0,
        isHandNearHead: enableBiometrics ? hData.isHandNearHead : false,
      };

      if (socket?.connected) {
        socket.emit('telemetry', payload);
      }

      if (enableBiometrics && faceStressScore > 40) triggerFlash('face');
      if (enableBiometrics && hData.handVelocity > 200) triggerFlash('hand');

      setDebugData({
        velocity: Math.round(velocity),
        keys: T.current.keyPresses,
        backspaces: T.current.backspaces,
        faceScore: Math.round(faceStressScore),
        expressions,
        enableBiometrics,
        state: window.__lastState || 'idle',
        ...hData
      });

      T.current = {
        lastPos: T.current.lastPos,
        totalDistance: 0,
        clicks: 0,
        keyPresses: 0,
        backspaces: 0,
        rageBackspaceDetected: false,
        hasTyped: false,
        lastTick: Date.now()
      };
    }, 2000);

    return () => clearInterval(interval);
  }, [language, modelsLoaded, socket, sessionId, enableBiometrics]);

  // Finger ratio label
  const fingerLabel = (ratio) => {
    if (ratio === 0) return '✊ Fist';
    if (ratio < 0.5) return '🤏 Partial';
    if (ratio < 1) return '🖐 Open';
    return '🖐 Open';
  };

  const currentStressColor = getStressColor(window.__lastStress || 0, window.__isRecovering || false);

  return (
    <>
      <video 
        ref={videoRef} 
        autoPlay 
        muted 
        playsInline 
        className="opacity-0 absolute pointer-events-none w-[640px] h-[480px]" 
      />

      {showDiagnostics && (
        <motion.div 
          drag 
          dragConstraints={{ left: -window.innerWidth + 400, right: 0, top: -window.innerHeight + 500, bottom: 0 }}
          dragMomentum={false}
          whileDrag={{ cursor: 'grabbing', scale: 1.02, zIndex: 10000 }}
          className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end gap-3 pointer-events-auto cursor-grab"
        >
          <div className="glass-panel w-72 rounded-xl p-3 bg-[#0F0F0F]/95 backdrop-blur-3xl border border-white/10 shadow-2xl pointer-events-auto text-white">
            <div className="flex items-center gap-2 mb-3 border-b border-white/10 pb-2 select-none">
              <Activity className="text-green-400" size={16} />
              <h3 className="font-bold text-sm tracking-wide">Biometric HUD</h3>
            </div>

            <div className="relative rounded overflow-hidden bg-black aspect-video mb-3 border border-white/5 shadow-inner flex items-center justify-center">
              {!modelsLoaded && <div className="text-xs text-white/50 absolute z-10">Loading models...</div>}
              {isPhantomMode ? (
                <div className="flex flex-col items-center gap-2 text-white/30">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <ShieldCheck size={40} />
                  </motion.div>
                  <span className="text-[10px] font-mono uppercase tracking-widest">Phantom Logic Active</span>
                </div>
              ) : (
                <VideoPreview videoRef={videoRef} />
              )}
              
              <button 
                onClick={togglePhantomMode}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 border border-white/10 hover:bg-white/10 transition-colors z-20 group"
                title={isPhantomMode ? "Show Feed" : "Hide Feed (Phantom Mode)"}
              >
                {isPhantomMode ? <Eye size={14} className="text-white/60" /> : <EyeOff size={14} className="text-white/60" />}
              </button>
            </div>

            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-green-400/80 uppercase tracking-tight">
                <ShieldCheck size={12} />
                <span>Local processing only</span>
              </div>
              <div className="group relative">
                <Info size={12} className="text-white/20 cursor-help" />
                <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-black border border-white/10 rounded-lg text-[9px] leading-relaxed text-white/60 hidden group-hover:block z-[10001] shadow-2xl backdrop-blur-xl">
                  Flux-State uses on-device inference. No video frames are ever sent to our servers.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div 
                className={`p-2 rounded flex flex-col gap-1 ${flashes.mouse ? 'pill-flash-transition' : 'pill-fade-transition'}`}
                style={{ backgroundColor: flashes.mouse ? `${currentStressColor}44` : 'rgba(255,255,255,0.05)' }}
              >
                <div className="flex items-center gap-1 opacity-70">
                  <MousePointer2 size={12} /> <span>Mouse</span>
                </div>
                <span className="font-mono font-bold text-blue-400">{debugData?.velocity ?? 0} px/s</span>
              </div>

              <div 
                className={`p-2 rounded flex flex-col gap-1 ${flashes.keyboard ? 'pill-flash-transition' : 'pill-fade-transition'}`}
                style={{ backgroundColor: flashes.keyboard ? `${currentStressColor}44` : 'rgba(255,255,255,0.05)' }}
              >
                <div className="flex items-center gap-1 opacity-70">
                  <Keyboard size={12} /> <span>Input</span>
                </div>
                <span className="font-mono font-bold text-yellow-400">
                  {debugData ? `${debugData.keys}k ${debugData.backspaces}⌫` : '0k'}
                </span>
              </div>

              <div 
                className={`p-2 rounded flex flex-col gap-1 ${flashes.hand ? 'pill-flash-transition' : 'pill-fade-transition'}`}
                style={{ backgroundColor: flashes.hand ? `${currentStressColor}44` : 'rgba(255,255,255,0.05)' }}
              >
                <div className="flex items-center gap-1 opacity-70">
                  <Hand size={12} /> <span>Hand Speed</span>
                </div>
                <span className="font-mono font-bold text-purple-400">
                  {debugData?.handsDetected > 0 ? `${debugData.handVelocity} px/s` : '–'}
                </span>
              </div>

              <div className="bg-white/5 p-2 rounded flex flex-col gap-1">
                <div className="flex items-center gap-1 opacity-70">
                  <Hand size={12} /> <span>Hand Pose</span>
                </div>
                <span className={`font-mono font-bold ${debugData?.isHandNearHead ? 'text-red-400' : 'text-orange-400'}`}>
                  {debugData?.handsDetected > 0 ? (debugData.isHandNearHead ? '🤯 Head Pose' : fingerLabel(debugData.fingerRatio)) : '–'}
                </span>
              </div>

              <div 
                className={`p-2 rounded flex flex-col gap-1 col-span-2 ${flashes.face ? 'pill-flash-transition' : 'pill-fade-transition'}`}
                style={{ backgroundColor: flashes.face ? `${currentStressColor}44` : 'rgba(255,255,255,0.05)' }}
              >
                <div className="flex items-center justify-between opacity-70 mb-1">
                  <div className="flex items-center gap-1">
                    <Camera size={12} /> <span>Face Stress</span>
                  </div>
                  {debugData?.handsDetected > 0 && (
                    <span className="text-purple-400 text-[10px]">Jitter: {debugData.jitterScore}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 bg-black rounded-full overflow-hidden">
                    <div
                      className="h-full stress-bar-transition"
                      style={{ 
                        width: `${Math.min(100, (debugData?.faceScore || 0) / 2)}%`,
                        backgroundColor: currentStressColor
                      }}
                    />
                  </div>
                  <span className="font-mono font-bold text-red-400 w-8 text-right">
                    {debugData?.faceScore ?? 0}
                  </span>
                </div>
                {debugData?.expressions && (
                  <div className="flex justify-between mt-1 opacity-60 text-[10px] uppercase font-bold text-white/80">
                    <span>Anger: {Math.round(debugData.expressions.angry * 100)}%</span>
                    <span>Sad: {Math.round(debugData.expressions.sad * 100)}%</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}

function VideoPreview({ videoRef }) {
  const previewRef = useRef(null);

  useEffect(() => {
    const sync = () => {
      if (previewRef.current && videoRef.current?.srcObject) {
        if (previewRef.current.srcObject !== videoRef.current.srcObject) {
          previewRef.current.srcObject = videoRef.current.srcObject;
        }
      }
    };
    const id = setInterval(sync, 100);
    return () => clearInterval(id);
  }, [videoRef]);

  return (
    <video
      ref={previewRef}
      autoPlay muted playsInline
      className="w-full h-full object-cover transform -scale-x-100"
    />
  );
}
