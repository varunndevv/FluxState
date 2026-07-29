import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function FooterSection({ fieldRef }) {
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion) {
      const trigger = ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top center',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          if (fieldRef?.current) {
            fieldRef.current.set({
              intensity: 0.1 - self.progress * 0.02,
              speed: 0.3 - self.progress * 0.15,
              colorMix: 0,
              converge: 0,
            });
          }
        },
      });

      return () => {
        trigger.kill();
      };
    }
  }, [fieldRef]);

  // Magnetic CTA Button Effect
  const handleMouseMove = (e) => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    gsap.to(buttonRef.current, {
      x: dx * 0.25,
      y: dy * 0.25,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  const handleMouseLeave = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !buttonRef.current) return;

    gsap.to(buttonRef.current, {
      x: 0,
      y: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.4)',
    });
  };

  return (
    <footer ref={containerRef} className="relative py-32 px-6 bg-[#0A0A0B] border-t border-[#26262A] z-10 font-inter">
      <div className="max-w-4xl mx-auto text-center space-y-12">
        <div className="space-y-4">
          <h2 className="text-4xl md:text-6xl font-space font-medium text-[#F4F4F5]">Ready to Code in Flow?</h2>
          <p className="text-base text-[#A1A1AA] max-w-md mx-auto">
            Experience cognitive-aware assistance in your browser now.
          </p>
        </div>

        {/* Magnetic Primary CTA Button */}
        <div>
          <Link
            ref={buttonRef}
            to="/editor"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="inline-block px-10 py-4 rounded-xl bg-[#F4F4F5] text-[#0A0A0B] text-base font-semibold hover:bg-white transition-all shadow-xl font-inter"
          >
            Launch IDE Workspace
          </Link>
        </div>

        <div className="pt-16 border-t border-[#26262A] flex flex-col sm:flex-row justify-between items-center gap-6 text-xs font-mono text-[#52525B]">
          <div className="flex items-center gap-3">
            <span className="text-[#F4F4F5] font-space font-medium">Flux-State</span>
            <span>© 2026. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/editor" className="hover:text-[#F4F4F5] transition-colors">Workspace</Link>
            <Link to="/settings" className="hover:text-[#F4F4F5] transition-colors">Settings</Link>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-[#F4F4F5] transition-colors">GitHub</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
