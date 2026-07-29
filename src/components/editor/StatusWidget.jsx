import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit, Watch } from 'lucide-react';
import { getStressColor, getStateLabel } from '../../lib/stressColors';

export default function StatusWidget({ sessionData, setSessionData, theme, setAlert }) {
  const { state, stressLevel } = sessionData;
  const [history, setHistory] = useState([20, 25, 30, 22, 28, 35, 40, 30]);

  useEffect(() => {
    setHistory(prev => [...prev.slice(-15), stressLevel]);
  }, [stressLevel]);

  const stressColor = getStressColor(stressLevel);
  const stateLabel = getStateLabel(stressLevel);

  return (
    <div className="w-full h-8 flex items-center justify-between px-4 z-[100] border-t border-[#26262A] bg-[#121214] text-[#A1A1AA] text-xs font-mono select-none shrink-0">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-[#F4F4F5] font-space font-medium">
          <BrainCircuit size={14} className="text-[#34D8A6]" />
          <span>Flux-State</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: stressColor }} />
          <span>{stateLabel}</span>
        </div>
      </div>

      {/* Right side: Sparkline & Controls */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-[11px] text-[#52525B]">
          <Watch size={12} />
          <span>{sessionData.sessionId?.slice(0, 8)}</span>
        </div>

        {/* 60s Micro Sparkline */}
        <div className="flex items-center gap-2" title={`Cognitive Load: ${stressLevel}%`}>
          <span className="font-semibold text-[11px]" style={{ color: stressColor }}>{stressLevel}%</span>
          <div className="flex items-end gap-[2px] h-3 w-16 px-1 border border-[#26262A] rounded bg-[#0A0A0B]">
            {history.map((val, i) => (
              <div 
                key={i} 
                className="w-1 bg-[#34D8A6] rounded-t-sm transition-all duration-300"
                style={{ height: `${Math.max(15, (val / 100) * 100)}%`, opacity: 0.4 + (i / history.length) * 0.6 }}
              />
            ))}
          </div>
        </div>

        {/* Override Button */}
        {stressLevel >= 75 && (
          <button
            onClick={async () => {
              try {
                await fetch('http://localhost:3000/api/telemetry/reset', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ sessionId: sessionData.sessionId })
                });
                setSessionData(prev => ({ ...prev, stressLevel: 0, state: 'idle' }));
                setAlert?.({ type: 'warning', message: 'Override applied. State reset.' });
              } catch (e) {}
            }}
            className="px-2 py-0.5 rounded border border-[#F2545B]/40 bg-[#F2545B]/10 text-[#F2545B] text-[10px] font-semibold hover:bg-[#F2545B]/20 transition-all uppercase tracking-wider"
          >
            Force Calm
          </button>
        )}
      </div>
    </div>
  );
}
