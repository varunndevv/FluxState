import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const spikeStates = [
  { max: 0.25, label: 'Flow', color: '#34D8A6' },
  { max: 0.5, label: 'Warning', color: '#EAB84B' },
  { max: 0.8, label: 'Crisis', color: '#F2545B' },
  { max: 1.0, label: 'Flow (recovered)', color: '#34D8A6' },
];

export default function SpikeSection({ fieldRef }) {
  const numberRef = useRef(null);
  const ghostRef = useRef(null);
  const labelRef = useRef(null);
  const barFillRef = useRef(null);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: '.spike',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        const score = Math.round(Math.sin(p * Math.PI) * 96 + 4);

        if (numberRef.current) numberRef.current.textContent = score;
        if (ghostRef.current) ghostRef.current.textContent = score;

        if (fieldRef?.current) {
          fieldRef.current.set({
            colorMix: Math.sin(p * Math.PI),
            speed: 0.15 + Math.sin(p * Math.PI) * 0.9,
            intensity: 0.1 + Math.sin(p * Math.PI) * 0.25,
            converge: Math.sin(p * Math.PI),
            jitter: score > 78 ? 8 : 0,
          });
        }

        const atPeak = score > 78;
        if (ghostRef.current) {
          ghostRef.current.style.opacity = atPeak ? String(Math.random() * 0.5) : '0';
          ghostRef.current.style.transform = atPeak
            ? `translate(${(Math.random() - 0.5) * 6}px,${(Math.random() - 0.5) * 6}px)`
            : 'none';
        }

        const s = spikeStates.find((st) => p <= st.max) || spikeStates[spikeStates.length - 1];
        if (labelRef.current) {
          labelRef.current.textContent = s.label;
          labelRef.current.style.color = s.color;
        }
        if (numberRef.current) {
          numberRef.current.style.color = s.color;
        }
        if (barFillRef.current) {
          barFillRef.current.style.width = score + '%';
          barFillRef.current.style.background = s.color;
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [fieldRef]);

  return (
    <section className="spike" data-chapter="3">
      <div className="spike-viewport">
        <div className="spike-number">
          <span id="spikeNumber" ref={numberRef}>04</span>
          <span className="ghost" id="spikeGhost" ref={ghostRef}>04</span>
        </div>
        <div className="spike-label" id="spikeLabel" ref={labelRef}>Flow</div>
        <div className="spike-bar">
          <div className="spike-bar-fill" id="spikeBarFill" ref={barFillRef} />
        </div>
      </div>
    </section>
  );
}
