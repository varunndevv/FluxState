import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, Lock, Terminal, Activity, Zap } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  {
    icon: Cpu,
    title: "Primary Editor Telemetry",
    tag: "Keystroke Engine",
    desc: "Monitors keystroke intervals, backspace frequencies, and typing cadence directly from Monaco Editor without external hardware.",
  },
  {
    icon: Lock,
    title: "100% Local Privacy",
    tag: "WASM / WebGL",
    desc: "Optional webcam face and pose tracking runs entirely in browser memory. Zero video frames or facial data ever leave your machine.",
  },
  {
    icon: Terminal,
    title: "Context-Anchored AI Patches",
    tag: "Gemini 3.6 Flash",
    desc: "Extracts windowed code context + precise cursor offsets to surface instant inline fix suggestions before frustration takes over.",
  },
  {
    icon: Activity,
    title: "Real-Time Sensor HUD",
    tag: "Sparkline Visualizer",
    desc: "Displays a 60-second continuous sparkline graph of cognitive stress levels alongside current typing speed and error burst rates.",
  },
  {
    icon: Zap,
    title: "Non-Intrusive Interventions",
    tag: "Flow Partner",
    desc: "Adapts assistance intensity seamlessly based on developer momentum — staying silent in Flow and providing surgical hints in Crisis.",
  },
];

export default function FeatureCarousel() {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mobileCheck = window.innerWidth < 768;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsMobile(mobileCheck);

    if (mobileCheck || reduceMotion) return;

    const track = trackRef.current;
    if (!track) return;

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const scrollDistance = track.scrollWidth - window.innerWidth + 96;
        gsap.set(track, { x: -self.progress * Math.max(0, scrollDistance) });
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  if (isMobile) {
    return (
      <section className="py-20 px-6 bg-[#0A0A0B] border-t border-[#26262A]">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-2 text-center">
            <span className="text-xs font-mono uppercase tracking-widest text-[#34D8A6]">Capabilities</span>
            <h2 className="text-3xl font-space font-medium text-[#F4F4F5]">Engineered for Focus</h2>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {CARDS.map((card, i) => {
              const Icon = card.icon;
              return (
                <div key={i} className="p-6 rounded-2xl bg-[#121214] border border-[#26262A] space-y-4">
                  <div className="flex justify-between items-center">
                    <Icon size={24} className="text-[#34D8A6]" />
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA]">{card.tag}</span>
                  </div>
                  <h3 className="text-xl font-space font-medium text-[#F4F4F5]">{card.title}</h3>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className="relative h-[280vh] w-full bg-[#0A0A0B]">
      <div className="sticky top-0 h-screen w-full flex flex-col justify-center overflow-hidden">
        
        {/* Header */}
        <div className="max-w-6xl mx-auto px-6 w-full mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-[#34D8A6]">Capabilities</span>
          <h2 className="text-3xl md:text-5xl font-space font-medium text-[#F4F4F5]">Engineered for Unbroken Flow</h2>
        </div>

        {/* Horizontal Scroll Track */}
        <div ref={trackRef} className="flex gap-6 px-12 w-max will-change-transform">
          {CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={i}
                className="w-[380px] md:w-[440px] p-8 rounded-2xl bg-[#121214] border border-[#26262A] hover:border-[#3F3F46] transition-all flex flex-col justify-between space-y-6 shrink-0 shadow-2xl"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#18181B] border border-[#26262A] flex items-center justify-center text-[#34D8A6]">
                    <Icon size={24} />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#34D8A6]">{card.tag}</span>
                  <h3 className="text-2xl font-space font-medium text-[#F4F4F5]">{card.title}</h3>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed font-inter">{card.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
