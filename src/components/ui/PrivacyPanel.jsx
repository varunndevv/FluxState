import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Eye, MousePointer2, Keyboard, Pause, Play } from 'lucide-react';

/**
 * Slide-in Privacy Settings Panel.
 */
export default function PrivacyPanel({ 
  isOpen, 
  onClose, 
  consent, 
  updateConsent, 
  isPaused, 
  togglePause 
}) {
  const toggle = (key) => {
    updateConsent({ ...consent, [key]: !consent[key] });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[2000] bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm z-[2001] bg-[#0F0F0F] border-l border-white/10 p-8 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <Shield size={20} className="text-emerald-400" />
                <h2 className="text-xl font-bold text-white">What's being watched</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-8 flex-1">
              <SettingsRow
                icon={<Eye size={18} />}
                label="Facial expressions"
                isActive={consent.face}
                onToggle={() => toggle('face')}
              />
              <SettingsRow
                icon={<MousePointer2 size={18} />}
                label="Mouse movement"
                isActive={consent.mouse}
                onToggle={() => toggle('mouse')}
              />
              <SettingsRow
                icon={<Keyboard size={18} />}
                label="Keyboard patterns"
                isActive={consent.keyboard}
                onToggle={() => toggle('keyboard')}
              />

              <div className="pt-8 border-t border-white/10">
                <button
                  onClick={togglePause}
                  className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold uppercase tracking-widest text-[11px] transition-all
                    ${isPaused 
                      ? 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                      : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                >
                  {isPaused ? <Play size={16} fill="black" /> : <Pause size={16} fill="white" />}
                  {isPaused ? 'Resume tracking' : 'Pause everything'}
                </button>
              </div>

              <div className="space-y-4 pt-4">
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/30">How this works</h3>
                <ul className="space-y-3">
                  <li className="flex gap-3 text-[12px] text-white/50 leading-relaxed">
                    <div className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    Your webcam is processed on this device. No images are saved or sent.
                  </li>
                  <li className="flex gap-3 text-[12px] text-white/50 leading-relaxed">
                    <div className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    Mouse and keyboard patterns are checked locally and discarded immediately.
                  </li>
                  <li className="flex gap-3 text-[12px] text-white/50 leading-relaxed">
                    <div className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    The assistant is only triggered when frustration signals are high.
                  </li>
                </ul>
              </div>
            </div>

            <p className="mt-8 text-center text-[10px] text-white/20 font-medium">
              Nothing you do here is stored on any server.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SettingsRow({ icon, label, isActive, onToggle }) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-white/20'}`}>
          {icon}
        </div>
        <span className={`text-[13px] font-bold ${isActive ? 'text-white' : 'text-white/40'}`}>{label}</span>
      </div>
      <div 
        onClick={onToggle}
        className={`w-10 h-5 rounded-full p-1 cursor-pointer transition-all relative ${isActive ? 'bg-emerald-500/80' : 'bg-white/10'}`}
      >
        <motion.div
          animate={{ x: isActive ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="w-3 h-3 bg-white rounded-full"
        />
      </div>
    </div>
  );
}
