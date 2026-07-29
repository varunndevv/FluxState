import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function HijackSection() {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.children];

    const trigger = ScrollTrigger.create({
      trigger: '.hijack',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const maxScroll = Math.max(0, track.scrollWidth - window.innerWidth + 96);
        const xPos = -self.progress * maxScroll;
        gsap.set(track, { x: xPos });
        cards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const centerDist = (rect.left + rect.width / 2 - window.innerWidth / 2) / window.innerWidth;
          gsap.set(card, {
            rotateY: centerDist * 22,
            scale: 1 - Math.min(Math.abs(centerDist) * 0.18, 0.18),
            opacity: 1 - Math.min(Math.abs(centerDist) * 0.5, 0.55),
          });
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section className="hijack" data-chapter="2">
      <div className="hijack-viewport">
        <div className="hijack-hint">SCROLLING DOWN MOVES THESE SIDEWAYS →</div>
        <div className="hijack-track" id="hijackTrack" ref={trackRef}>
          <div className="hcard">
            <div className="num">01</div>
            <h3>Telemetry</h3>
            <p>Keystroke timing, pause length, and edit velocity, read in real time.</p>
          </div>
          <div className="hcard">
            <div className="num">02</div>
            <h3>Cognitive Scoring</h3>
            <p>A live stress score, from Flow to Meltdown, updated every two seconds.</p>
          </div>
          <div className="hcard">
            <div className="num">03</div>
            <h3>AI Synthesis</h3>
            <p>The moment you're stuck, a patch lands exactly where your cursor is.</p>
          </div>
          <div className="hcard">
            <div className="num">04</div>
            <h3>Session Report</h3>
            <p>A full cognitive timeline, ready the moment you finish.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
