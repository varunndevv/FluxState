import { motion } from 'framer-motion';
import { X, Sparkles, AlertTriangle, Wand2 } from 'lucide-react';
import { STATE_ACCENTS } from '../../lib/stressColors';

export default function MagicFixModal({ suggestion, onDismiss, theme }) {
  if (!suggestion || (!suggestion.intent && !suggestion.suggestion)) return null;

  const accentColor = theme?.bright || STATE_ACCENTS.flow;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg rounded-2xl bg-[#121214] border border-[#26262A] shadow-2xl overflow-hidden font-inter text-[#F4F4F5]"
      >
        {/* Header */}
        <div className="p-4 px-6 flex justify-between items-center border-b border-[#26262A]">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
            <h2 className="font-space font-medium text-sm">Cognitive Assistant Fix</h2>
          </div>
          <button 
            onClick={onDismiss}
            className="p-1 hover:bg-[#18181B] rounded-md text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {suggestion.contextMessage && (
            <p className="text-xs text-[#EAB84B] flex items-center gap-2 font-mono">
              <AlertTriangle size={14} />
              {suggestion.contextMessage}
            </p>
          )}
          
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA]">Intent Detected</span>
            <p className="text-base font-space font-medium text-[#F4F4F5] mt-0.5">{suggestion.intent || 'Roadblock fix'}</p>
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA]">Suggested Fix</span>
            <div className="p-3 bg-[#0A0A0B] rounded-lg border border-[#26262A] mt-1.5 font-mono text-xs text-[#34D8A6] leading-relaxed">
              {suggestion.suggestion}
            </div>
          </div>

          {suggestion.developerMemory && (
            <div className="text-xs text-[#A1A1AA] border-l-2 border-[#34D8A6] pl-3 py-1 font-mono">
              🧠 {suggestion.developerMemory}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 bg-[#18181B] border-t border-[#26262A] flex justify-end gap-3">
          <button 
            className="px-4 py-2 rounded-lg text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
            onClick={onDismiss}
          >
            Dismiss
          </button>
          <button 
            className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#F4F4F5] text-[#0A0A0B] hover:bg-white transition-all flex items-center gap-2 shadow-sm"
            onClick={onDismiss}
          >
            <Wand2 size={14} /> Apply Fix
          </button>
        </div>
      </motion.div>
    </div>
  );
}
