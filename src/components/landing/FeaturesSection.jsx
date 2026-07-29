import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function FeaturesSection({ fieldRef }) {
  const containerRef = useRef(null);
  const [stressScore, setStressScore] = useState(4);
  const [stateLabel, setStateLabel] = useState('Flow');
  const [stateColor, setStateColor] = useState('#34D8A6');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mobileCheck = window.innerWidth < 768;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsMobile(mobileCheck);

    if (reduceMotion) return;

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const progress = self.progress;
        const sinVal = Math.sin(progress * Math.PI);
        const score = Math.round(sinVal * 96 + 4);
        setStressScore(score);

        // Drive AmbientField
        if (fieldRef?.current) {
          fieldRef.current.set({
            colorMix: sinVal,
            speed: 0.15 + sinVal * 0.9,
            intensity: 0.1 + sinVal * 0.25,
            converge: 0,
          });
        }

        // State labels & colors
        if (progress < 0.25) {
          setStateLabel('Flow');
          setStateColor('#34D8A6');
        } else if (progress < 0.55) {
          setStateLabel('Warning');
          setStateColor('#EAB84B');
        } else if (progress < 0.8) {
          setStateLabel('Crisis');
          setStateColor('#F2545B');
        } else {
          setStateLabel('Flow (Recovered)');
          setStateColor('#34D8A6');
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [fieldRef]);

  if (isMobile) {
    return (
      <section className="py-20 px-6 bg-[#0A0A0B] border-t border-[#26262A] text-center space-y-8">
        <span className="text-xs font-mono uppercase tracking-widest text-[#34D8A6]">Live Telemetry Dynamics</span>
        <h2 className="text-3xl font-space font-medium text-[#F4F4F5]">Cognitive State Classification</h2>
        <div className="p-8 rounded-2xl bg-[#121214] border border-[#26262A] max-w-sm mx-auto space-y-4">
          <span className="text-6xl font-space font-semibold text-[#34D8A6]">Flow</span>
          <p className="text-sm text-[#A1A1AA]">Real-time momentum evaluation with automatic recovery hints.</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className="relative h-[280vh] w-full bg-[#0A0A0B]">
      <div className="sticky top-0 h-screen w-full flex flex-col justify-center items-center px-6 overflow-hidden">
        <div className="max-w-xl mx-auto text-center space-y-8 z-10">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-[#34D8A6]">Telemetry Dynamics</span>
            <h2 className="text-3xl md:text-5xl font-space font-medium text-[#F4F4F5]">Real-Time Cognitive Scoring</h2>
          </div>

          {/* Kinetic Number Display */}
          <div className="p-10 rounded-3xl bg-[#121214] border border-[#26262A] space-y-4 shadow-2xl transition-all">
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-7xl md:text-8xl font-space font-semibold tracking-tight" style={{ color: stateColor, transition: 'color 0.2s ease' }}>
                {stressScore}
              </span>
              <span className="text-sm font-mono text-[#52525B]">/ 100</span>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#26262A] bg-[#18181B]">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: stateColor, transition: 'background-color 0.2s ease' }} />
              <span className="text-xs font-mono font-medium uppercase tracking-wider text-[#F4F4F5]">
                {stateLabel}
              </span>
            </div>
          </div>

          <p className="text-sm text-[#A1A1AA] max-w-md mx-auto leading-relaxed font-inter">
            As cognitive load spikes, Flux-State smoothly transitions from silent monitoring to active AI patch intervention.
          </p>
        </div>
      </div>
    </section>
  );
}
