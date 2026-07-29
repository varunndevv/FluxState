import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ProgressNav() {
  useEffect(() => {
    const progressFill = document.getElementById('progressFill');
    const dots = [...document.querySelectorAll('.chapter-dot')];
    const chapters = [...document.querySelectorAll('[data-chapter]')];

    const bodyTrigger = ScrollTrigger.create({
      trigger: document.body,
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (progressFill) {
          progressFill.style.width = (self.progress * 100) + '%';
        }
      },
    });

    const chapterTriggers = chapters.map((ch, i) => {
      return ScrollTrigger.create({
        trigger: ch,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => dots.forEach((d, j) => d.classList.toggle('active', j === i)),
        onEnterBack: () => dots.forEach((d, j) => d.classList.toggle('active', j === i)),
      });
    });

    return () => {
      bodyTrigger.kill();
      chapterTriggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <div className="chapter-nav" id="chapterNav">
        <div className="chapter-dot active" data-i="0" />
        <div className="chapter-dot" data-i="1" />
        <div className="chapter-dot" data-i="2" />
        <div className="chapter-dot" data-i="3" />
        <div className="chapter-dot" data-i="4" />
      </div>
  );
}
