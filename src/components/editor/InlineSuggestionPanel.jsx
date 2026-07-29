import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, X } from 'lucide-react';
import { STATE_ACCENTS } from '../../lib/stressColors';

export default function InlineSuggestionPanel({ suggestion, activeFile, theme, onApply, onDismiss }) {
  if (!suggestion || (!suggestion.inlineHint && !suggestion.suggestion)) {
    return null;
  }

  const accentColor = theme?.bright || STATE_ACCENTS.flow;

  return (
    <AnimatePresence>
      <motion.div
        key={`${suggestion.intent}-${suggestion.suggestion}`}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 30 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="h-full w-full rounded-xl flex flex-col p-5 bg-[#121214] border border-[#26262A] relative overflow-hidden shrink-0 font-inter"
      >
        <div className="relative z-10 flex flex-col h-full">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: accentColor }} />
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA]">AI Context Patch</span>
                <p className="text-sm font-space font-medium text-[#F4F4F5]">{suggestion.intent || "Suggested Fix"}</p>
              </div>
            </div>
            <button
              onClick={onDismiss}
              className="p-1.5 rounded-md hover:bg-[#18181B] text-[#A1A1AA] hover:text-[#F4F4F5] transition-all border border-transparent hover:border-[#26262A]"
            >
              <X size={14} />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-4 flex-1 flex flex-col min-h-0">
            <div className="p-3.5 rounded-lg bg-[#18181B] border border-[#26262A] text-xs text-[#A1A1AA] leading-relaxed">
              {suggestion.inlineHint || suggestion.suggestion}
            </div>

            {suggestion.suggestedCode && (
              <div className="relative flex-1 flex flex-col min-h-0 min-h-[100px]">
                <div className="text-[10px] font-mono text-[#52525B] uppercase tracking-wider mb-1.5">
                  Diff Preview
                </div>
                <pre className="flex-1 overflow-y-auto rounded-lg border border-[#26262A] bg-[#0A0A0B] p-3 text-[11px] leading-5 text-[#34D8A6] font-mono no-scrollbar">
                  <code>{`+ ${suggestion.suggestedCode}`}</code>
                </pre>
              </div>
            )}

            {/* Actions */}
            <div className="pt-2 flex items-center gap-3 shrink-0">
              <button
                onClick={onApply}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold text-[#0A0A0B] bg-[#F4F4F5] hover:bg-white transition-all shadow-sm"
              >
                <Wand2 size={14} /> Apply Patch
              </button>
              <button
                onClick={onDismiss}
                className="px-4 py-2.5 rounded-lg border border-[#26262A] bg-[#18181B] text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#3F3F46] transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
