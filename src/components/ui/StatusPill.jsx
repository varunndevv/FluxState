import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { STATE_ACCENTS, getStateLabel } from '../../lib/stressColors';

/**
 * StatusPill
 * Inline status pill with a 4px dot + status label.
 * No pulsing at rest; pulses once when cognitive state changes.
 */
export default function StatusPill({ stressLevel = 0, isPaused = false, onOpenSettings, isFixed = false }) {
  const [prevState, setPrevState] = useState(stressLevel);
  const [isStateShift, setIsStateShift] = useState(false);

  useEffect(() => {
    if (Math.abs(stressLevel - prevState) > 20) {
      setIsStateShift(true);
      const timer = setTimeout(() => setIsStateShift(false), 600);
      setPrevState(stressLevel);
      return () => clearTimeout(timer);
    }
  }, [stressLevel, prevState]);

  let accentColor = STATE_ACCENTS.flow;
  if (stressLevel >= 95) accentColor = STATE_ACCENTS.meltdown;
  else if (stressLevel >= 75) accentColor = STATE_ACCENTS.crisis;
  else if (stressLevel >= 50) accentColor = STATE_ACCENTS.warning;

  const stateLabel = getStateLabel(stressLevel);

  return (
    <motion.div 
      onClick={onOpenSettings}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`${isFixed ? 'fixed top-4 right-6 z-[1000]' : 'relative'} flex items-center gap-2 px-3 py-1 rounded-full bg-[#121214] border border-[#26262A] cursor-pointer hover:border-[#3F3F46] transition-all text-xs font-mono shrink-0`}
    >
      <motion.div 
        animate={{ scale: isStateShift ? 1.8 : 1 }}
        transition={{ duration: 0.3 }}
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: isPaused ? '#52525B' : accentColor }}
      />
      <span className="text-[#A1A1AA] text-[10px] font-medium tracking-tight whitespace-nowrap">
        {isPaused ? 'Telemetry Paused' : stateLabel}
      </span>
    </motion.div>
  );
}
