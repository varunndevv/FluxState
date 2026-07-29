import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection({ fieldRef }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion) {
      gsap.to('.hero h1 span', { y: '0%', duration: 1, ease: 'power4.out', stagger: 0.12, delay: 0.15 });
    }
    gsap.to('#eyebrow, #heroSub', { opacity: 1, duration: 1, delay: 0.5 });

    const trigger = ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        if (fieldRef?.current) {
          fieldRef.current.set({ speed: 0.15 + self.progress * 0.3 });
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [fieldRef]);

  return (
    <section ref={containerRef} className="hero" data-chapter="0">
      <div className="eyebrow" id="eyebrow">Flux-State — Cognitive IDE</div>
      <h1>
        <div className="mask-line"><span>Your code has a pulse.</span></div>
        <div className="mask-line"><span>Now you can see it.</span></div>
      </h1>
      <p id="heroSub">A field of live signal sits behind everything you write — calm in flow, restless when you're stuck.</p>
      <div className="scroll-cue"><span>SCROLL</span><div className="line" /></div>
    </section>
  );
}
