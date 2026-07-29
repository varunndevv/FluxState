import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Camera, RefreshCw } from 'lucide-react';
import useHandTracking from '../hooks/useHandTracking';
import { getTelemetryConfig, saveTelemetryConfig } from '../config/telemetryConfig';

export default function SettingsPage() {
  const [config, setConfig] = useState(getTelemetryConfig());
  const [saved, setSaved] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [permissionState, setPermissionState] = useState('prompt');

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const handData = useHandTracking(
    videoRef, 
    config.poseThreshold, 
    { isPrivacyFirst: config.enablePrivacyMode }
  );

  useEffect(() => {
    saveTelemetryConfig(config);
    setSaved(true);
    const t = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(t);
  }, [config]);

  // Stop camera stream helper
  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  // Explicit Browser Permission Request Handler
  const requestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Permission granted, immediately stop test stream unless calibrating
      stream.getTracks().forEach(t => t.stop());
      setPermissionState('granted');
      return true;
    } catch (err) {
      console.warn("Camera permission denied:", err);
      setPermissionState('denied');
      return false;
    }
  };

  // Toggle Biometrics with Explicit Permission Prompt
  const handleToggleBiometrics = async () => {
    const nextState = !config.enableBiometrics;
    if (nextState) {
      const granted = await requestCameraPermission();
      if (!granted) {
        alert("Camera permission is required to enable biometric tracking.");
        return;
      }
    } else {
      stopCameraStream();
      setIsCalibrating(false);
    }
    setConfig(p => ({ ...p, enableBiometrics: nextState }));
  };

  // Calibration Stream Lifecycle & Cleanup on Unmount / Stop Calibration
  useEffect(() => {
    if (isCalibrating) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error("Webcam calibration error:", err);
          setIsCalibrating(false);
        });
    } else {
      stopCameraStream();
    }

    // Unmount cleanup: MUST kill camera tracks when leaving Settings page
    return () => {
      stopCameraStream();
    };
  }, [isCalibrating]);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F4F5] p-6 md:p-12 font-inter selection:bg-[#34D8A6]/20 z-10 relative">
      <div className="max-w-2xl mx-auto space-y-10 pb-20">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#26262A] pb-6">
          <div className="space-y-1">
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors mb-2">
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <h1 className="text-3xl font-space font-medium text-[#F4F4F5]">Settings & Calibration</h1>
          </div>
          {saved && (
            <span className="text-xs font-mono text-[#34D8A6] flex items-center gap-1.5">
              <ShieldCheck size={14} /> Saved
            </span>
          )}
        </div>

        {/* Biometric Sensor Configuration */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-space font-medium text-[#F4F4F5]">Biometric Sensors</h3>
            <p className="text-xs text-[#A1A1AA]">Optional enhancement layer. Runs 100% locally in browser memory.</p>
          </div>

          <div className="p-6 rounded-xl bg-[#121214] border border-[#26262A] space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-[#F4F4F5] block">Enable Biometric Tracking</span>
                <span className="text-xs text-[#A1A1AA]">
                  {permissionState === 'denied' 
                    ? '⚠️ Camera Permission Denied in Browser' 
                    : 'Webcam face and hand pose tracking (Off by default)'}
                </span>
              </div>
              <button
                onClick={handleToggleBiometrics}
                className={`w-11 h-6 rounded-full transition-all p-0.5 ${config.enableBiometrics ? 'bg-[#34D8A6]' : 'bg-[#26262A]'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-[#0A0A0B] transition-transform ${config.enableBiometrics ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>

            {config.enableBiometrics && (
              <>
                <div className="border-t border-[#26262A] pt-4 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-[#F4F4F5] block">Face Expression Tracking</span>
                    <span className="text-xs text-[#A1A1AA]">face-api.js local expression analysis</span>
                  </div>
                  <button
                    onClick={() => setConfig(p => ({ ...p, enableFaceTracking: !p.enableFaceTracking }))}
                    className={`w-11 h-6 rounded-full transition-all p-0.5 ${config.enableFaceTracking ? 'bg-[#34D8A6]' : 'bg-[#26262A]'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-[#0A0A0B] transition-transform ${config.enableFaceTracking ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="border-t border-[#26262A] pt-4 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-[#F4F4F5] block">Hand Gesture Analysis</span>
                    <span className="text-xs text-[#A1A1AA]">MediaPipe local hand pose detection</span>
                  </div>
                  <button
                    onClick={() => setConfig(p => ({ ...p, enableHandTracking: !p.enableHandTracking }))}
                    className={`w-11 h-6 rounded-full transition-all p-0.5 ${config.enableHandTracking ? 'bg-[#34D8A6]' : 'bg-[#26262A]'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-[#0A0A0B] transition-transform ${config.enableHandTracking ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Intervention Sliders */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-space font-medium text-[#F4F4F5]">Intervention Limits</h3>
            <p className="text-xs text-[#A1A1AA]">Adjust friction score thresholds required to surface AI code patches.</p>
          </div>

          <div className="p-6 rounded-xl bg-[#121214] border border-[#26262A] space-y-6 font-mono text-xs">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Stress Intervention Threshold</span>
                <span className="text-[#34D8A6] font-semibold">{config.stressThreshold} pts</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                value={config.stressThreshold}
                onChange={e => setConfig(p => ({ ...p, stressThreshold: Number(e.target.value) }))}
                className="w-full accent-[#34D8A6] bg-[#26262A] h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Calibration Video Section */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-space font-medium text-[#F4F4F5]">Sensor Calibration</h3>
            <p className="text-xs text-[#A1A1AA]">Test hand-to-head pose threshold alignment.</p>
          </div>

          <div className="p-6 rounded-xl bg-[#121214] border border-[#26262A] space-y-4">
            <div className="flex justify-between items-center">
              <button
                onClick={async () => {
                  if (!isCalibrating) {
                    const granted = await requestCameraPermission();
                    if (granted) setIsCalibrating(true);
                    else alert("Camera permission required for pose test.");
                  } else {
                    setIsCalibrating(false);
                    stopCameraStream();
                  }
                }}
                className="px-4 py-2 rounded-lg bg-[#18181B] border border-[#26262A] text-xs font-mono text-[#F4F4F5] hover:bg-[#26262A] transition-all flex items-center gap-2"
              >
                <Camera size={14} className="text-[#34D8A6]" />
                {isCalibrating ? 'Stop Calibration' : 'Start Pose Test'}
              </button>
              {handData.isHandNearHead && (
                <span className="text-xs font-mono text-[#F2545B] animate-pulse">
                  🤯 Pose Triggered
                </span>
              )}
            </div>

            {isCalibrating && (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#0A0A0B] border border-[#26262A]">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-x-0 h-0.5 bg-[#34D8A6] opacity-70 animate-pulse top-1/2" />
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <div className="pt-8 border-t border-[#26262A] flex justify-between items-center text-xs font-mono text-[#52525B]">
          <span>Flux-State v1.0.4</span>
          <button
            onClick={() => {
              stopCameraStream();
              setIsCalibrating(false);
              setConfig(getTelemetryConfig());
            }}
            className="hover:text-[#F4F4F5] transition-colors flex items-center gap-1.5"
          >
            <RefreshCw size={12} /> Reset Defaults
          </button>
        </div>

      </div>
    </div>
  );
}