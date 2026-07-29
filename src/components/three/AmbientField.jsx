import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

function colorForMix(mix) {
  const clamped = Math.max(0, Math.min(1, mix));
  const mint = [52, 216, 166];
  const amber = [234, 184, 75];
  const coral = [242, 84, 91];
  let a, b, t;
  if (clamped < 0.5) {
    a = mint; b = amber; t = clamped / 0.5;
  } else {
    a = amber; b = coral; t = (clamped - 0.5) / 0.5;
  }
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
}

const AmbientField = forwardRef(function AmbientField(_, ref) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ intensity: 0.08, colorMix: 0, converge: 0, speed: 0.15, jitter: 0 });
  const particlesRef = useRef([]);

  useImperativeHandle(ref, () => ({
    set: (patch) => Object.assign(stateRef.current, patch),
  }));

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, DPR, raf;

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      assignTargets();
    }

    const N = reduceMotion ? 0 : 100;
    particlesRef.current = Array.from({ length: N }, () => ({
      x: Math.random() * (window.innerWidth || 800),
      y: Math.random() * (window.innerHeight || 600),
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      tx: 0,
      ty: 0,
    }));

    function assignTargets() {
      const curW = window.innerWidth;
      const curH = window.innerHeight;
      const cx = curW / 2;
      const cy = curH / 2 - 40; // Centered gracefully

      // Continuous, non-overlapping closed 2D lightning bolt contour
      const boltNodes = [
        { x: 40,  y: -160 }, // Top peak
        { x: -30, y: -20 },  // Upper zig-zag left
        { x: 15,  y: -20 },  // Upper step right
        { x: -60, y: 160 },  // Bottom tip
        { x: 0,   y: 25 },   // Lower return right
        { x: -35, y: 25 },   // Lower step left
        { x: 40,  y: -160 }  // Back to top peak
      ];

      const numSegments = boltNodes.length - 1;
      const particlesPerSeg = particlesRef.current.length / numSegments;

      particlesRef.current.forEach((p, i) => {
        const segIndex = Math.min(Math.floor(i / particlesPerSeg), numSegments - 1);
        const t = (i % particlesPerSeg) / particlesPerSeg;
        const pA = boltNodes[segIndex];
        const pB = boltNodes[segIndex + 1];

        // Slight linear variation along segment for organic energy look
        const jitterX = (Math.sin(i * 1.5) * 4);
        const jitterY = (Math.cos(i * 1.5) * 4);

        p.tx = cx + (pA.x + (pB.x - pA.x) * t) + jitterX;
        p.ty = cy + (pA.y + (pB.y - pA.y) * t) + jitterY;
      });
    }

    resize();
    window.addEventListener('resize', resize);

    function tick() {
      const s = stateRef.current;
      ctx.clearRect(0, 0, W, H);
      const col = colorForMix(s.colorMix);
      ctx.strokeStyle = col; ctx.fillStyle = col;

      const jx = s.jitter ? (Math.random() - 0.5) * s.jitter : 0;
      const jy = s.jitter ? (Math.random() - 0.5) * s.jitter : 0;

      const particles = particlesRef.current;
      particles.forEach((p) => {
        if (s.converge > 0) {
          const factor = 0.055 * Math.min(1, s.converge * 1.2);
          p.x += (p.tx - p.x) * factor + jx * 0.15;
          p.y += (p.ty - p.y) * factor + jy * 0.15;
        } else {
          p.x += p.vx * (1 + s.speed * 8);
          p.y += p.vy * (1 + s.speed * 8);
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
        }
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 140) {
            ctx.globalAlpha = Math.max(0, s.intensity * (1 - d / 140));
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = Math.min(Math.max(0, s.intensity * 3), 0.9);
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      const orbA = document.getElementById('orbA');
      if (orbA) orbA.style.background = col;

      raf = requestAnimationFrame(tick);
    }

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else if (!reduceMotion) {
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (!reduceMotion) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return <canvas id="field" ref={canvasRef} />;
});

export default AmbientField;
