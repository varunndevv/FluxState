import { useRef } from 'react';
import { useLenis } from '../hooks/useLenis';
import AmbientField from '../components/three/AmbientField';
import CustomCursor from '../components/landing/CustomCursor';
import ProgressNav from '../components/landing/ProgressNav';
import HeroSection from '../components/landing/HeroSection';
import ConvergeSection from '../components/landing/ConvergeSection';
import HijackSection from '../components/landing/HijackSection';
import SpikeSection from '../components/landing/SpikeSection';
import SettleSection from '../components/landing/SettleSection';
import './LandingPage.css';

export default function LandingPage() {
  // Smooth scroll Lenis integration for LandingPage only
  useLenis();

  // Imperative ref handle for AmbientField canvas particle system
  const fieldRef = useRef(null);

  return (
    <div className="landing-container">
      {/* Shared Ambient Particle Field Canvas */}
      <AmbientField ref={fieldRef} />

      {/* Background Glow Orbs */}
      <div className="glow-orb" id="orbA" />
      <div className="glow-orb" id="orbB" />

      {/* Lerping Custom Cursor Dot & Blob */}
      <CustomCursor />

      {/* Scroll Progress Rail & 5-Dot Chapter Navigation */}
      <ProgressNav />

      {/* Footer Info Note */}
      <div className="note">Everything here is driven by scroll position — scrub up and it reverses exactly.</div>

      {/* Main 5-Chapter Storyboard Sequence */}
      <main className="relative z-10">
        <HeroSection fieldRef={fieldRef} />
        <ConvergeSection fieldRef={fieldRef} />
        <HijackSection />
        <SpikeSection fieldRef={fieldRef} />
        <SettleSection fieldRef={fieldRef} />
      </main>
    </div>
  );
}
