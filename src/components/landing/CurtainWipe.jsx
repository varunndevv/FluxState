import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function CurtainWipe() {
  const containerRef = useRef(null);
  const curtainRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        const progress = self.progress;
        // Inset from bottom to top and back
        const insetVal = (1 - Math.sin(progress * Math.PI)) * 100;
        if (curtainRef.current) {
          curtainRef.current.style.clipPath = `inset(${insetVal}% 0 0 0)`;
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-[20vh] w-full pointer-events-none z-20">
      <div
        ref={curtainRef}
        className="fixed inset-0 bg-[#34D8A6]/10 backdrop-blur-md pointer-events-none"
        style={{ clipPath: 'inset(100% 0 0 0)' }}
      />
    </div>
  );
}
