import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ConvergeSection({ fieldRef }) {
  const containerRef = useRef(null);
  const tagRef = useRef(null);
  const h2Ref = useRef(null);
  const descRef = useRef(null);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: '.converge',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (fieldRef?.current) {
          fieldRef.current.set({
            intensity: 0.08 + p * 0.24,
            converge: Math.sin(p * Math.PI),
          });
        }
        const opacity = Math.min(1, Math.sin(p * Math.PI) * 2);
        if (tagRef.current) tagRef.current.style.opacity = String(opacity);
        if (h2Ref.current) h2Ref.current.style.opacity = String(opacity);
        if (descRef.current) descRef.current.style.opacity = String(opacity);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [fieldRef]);

  return (
    <section ref={containerRef} className="converge" data-chapter="1">
      <div className="converge-viewport">
        <div className="converge-caption" id="cap1">
          <div ref={tagRef} className="tag">01 — FLUID TELEMETRY STREAM</div>
          <h2 ref={h2Ref}>Every keystroke joins the cognitive field.</h2>
          <p ref={descRef} className="converge-desc">
            Flux-State measures typing cadence, backspace bursts, and pause frequencies natively within Monaco Editor, inferring developer momentum in real time.
          </p>
        </div>
      </div>
    </section>
  );
}
