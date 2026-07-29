import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SettleSection({ fieldRef }) {
  const ctaRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: '.settle',
      start: 'top center',
      end: 'top top',
      scrub: true,
      onUpdate: (self) => {
        if (fieldRef?.current) {
          fieldRef.current.set({
            intensity: 0.18 - self.progress * 0.1,
            speed: 0.15,
            jitter: 0,
          });
        }
      },
    });

    const cta = ctaRef.current;
    if (cta) {
      const handleMouseMove = (e) => {
        const r = cta.getBoundingClientRect();
        gsap.to(cta, {
          x: (e.clientX - r.left - r.width / 2) * 0.25,
          y: (e.clientY - r.top - r.height / 2) * 0.25,
          duration: 0.3,
          ease: 'power2.out',
        });
      };

      const handleMouseLeave = () => {
        gsap.to(cta, {
          x: 0,
          y: 0,
          duration: 0.4,
          ease: 'elastic.out(1,0.4)',
        });
      };

      cta.addEventListener('mousemove', handleMouseMove);
      cta.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        trigger.kill();
        cta.removeEventListener('mousemove', handleMouseMove);
        cta.removeEventListener('mouseleave', handleMouseLeave);
      };
    }

    return () => {
      trigger.kill();
    };
  }, [fieldRef]);

  return (
    <section className="settle" data-chapter="4">
      <h2>Now imagine this behind your own editor.</h2>
      <p>Same field, same signal — just sitting quietly behind the code you're actually writing.</p>
      <button
        ref={ctaRef}
        className="cta-btn"
        id="ctaBtn"
        onClick={() => navigate('/editor')}
      >
        Open the workspace
      </button>
    </section>
  );
}
