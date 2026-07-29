import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const blobRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    if (reduceMotion || isMobile) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let bx = mx;
    let by = my;
    let raf;

    const handleMouseMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.left = mx + 'px';
        dotRef.current.style.top = my + 'px';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    function loop() {
      bx += (mx - bx) * 0.12;
      by += (my - by) * 0.12;
      if (blobRef.current) {
        blobRef.current.style.left = bx + 'px';
        blobRef.current.style.top = by + 'px';
      }
      raf = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <>
      <div id="cursorBlob" ref={blobRef} className="cursor-blob" />
      <div id="cursorDot" ref={dotRef} className="cursor-dot" />
    </>
  );
}
