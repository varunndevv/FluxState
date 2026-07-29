import React, { useState, useEffect } from 'react';

/**
 * Redesigned ConsentLayer
 * A warm, minimal onboarding experience focused on trust and agency.
 */
export default function ConsentLayer({ onConsented }) {
  const [settings, setSettings] = useState({
    face: false,
    mouse: true,
    keyboard: true,
  });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const isEnabled = settings.face || settings.mouse || settings.keyboard;

  const toggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="consent-overlay">
      <style>{`
        .consent-overlay {
          position: fixed;
          inset: 0;
          z-index: 100000;
          background: #0a0a0a;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          font-family: Inter, system-ui, -apple-system, sans-serif;
          user-select: none;
        }

        .consent-card {
          width: 100%;
          max-width: 440px;
          background: #1a1a1a;
          border-radius: 20px;
          border: 0.5px solid rgba(255, 255, 255, 0.07);
          padding: 40px;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 280ms cubic-bezier(0.16, 1, 0.3, 1), 
                      transform 280ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .consent-card.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .icon-block {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: rgba(74, 222, 128, 0.10);
          border: 0.5px solid rgba(74, 222, 128, 0.22);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
        }

        .heading {
          font-size: 22px;
          font-weight: 500;
          color: #f0f0f0;
          letter-spacing: -0.3px;
          margin-bottom: 8px;
        }

        .subtext {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.42);
          line-height: 1.65;
          margin-bottom: 2rem;
        }

        .section-label {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.22);
          margin-bottom: 12px;
        }

        .toggle-stack {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-bottom: 2rem;
        }

        .toggle-row {
          padding: 14px 16px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 14px;
          cursor: pointer;
          transition: all 150ms ease;
        }

        .toggle-row.is-off {
          background: rgba(255, 255, 255, 0.03);
          border: 0.5px solid rgba(255, 255, 255, 0.06);
        }

        .toggle-row.is-on {
          background: rgba(74, 222, 128, 0.04);
          border: 0.5px solid rgba(74, 222, 128, 0.14);
        }

        .toggle-track {
          width: 36px;
          height: 20px;
          border-radius: 10px;
          position: relative;
          flex-shrink: 0;
          transition: all 150ms ease;
        }

        .is-off .toggle-track {
          background: rgba(255, 255, 255, 0.09);
        }

        .is-on .toggle-track {
          background: #166534;
          border: 0.5px solid rgba(74, 222, 128, 0.28);
        }

        .toggle-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          position: absolute;
          top: 3px;
          transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .is-off .toggle-thumb {
          background: rgba(255, 255, 255, 0.28);
          transform: translateX(3px);
        }

        .is-on .toggle-thumb {
          background: #4ade80;
          transform: translateX(19px);
        }

        .label-group {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .row-label {
          font-size: 13px;
          font-weight: 500;
          transition: color 150ms ease;
        }

        .is-off .row-label { color: rgba(255, 255, 255, 0.65); }
        .is-on .row-label { color: rgba(255, 255, 255, 0.88); }

        .row-description {
          font-size: 12px;
          line-height: 1.4;
          transition: color 150ms ease;
        }

        .is-off .row-description { color: rgba(255, 255, 255, 0.28); }
        .is-on .row-description { color: rgba(255, 255, 255, 0.32); }

        .status-badge {
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 6px;
          text-transform: lowercase;
          font-weight: 500;
          transition: all 150ms ease;
        }

        .is-off .status-badge {
          color: rgba(255, 255, 255, 0.18);
          background: rgba(255, 255, 255, 0.05);
        }

        .is-on .status-badge {
          color: #4ade80;
          background: rgba(74, 222, 128, 0.10);
        }

        .cta-button {
          width: 100%;
          background: #4ade80;
          color: #052e16;
          font-size: 14px;
          font-weight: 500;
          border-radius: 12px;
          padding: 14px;
          border: none;
          cursor: pointer;
          transition: background 150ms ease, transform 100ms ease, opacity 150ms ease;
          margin-bottom: 14px;
        }

        .cta-button:hover:not(:disabled) {
          background: #22c55e;
        }

        .cta-button:active:not(:disabled) {
          transform: scale(0.98);
        }

        .cta-button:disabled {
          opacity: 0.38;
          cursor: not-allowed;
        }

        .footer-hint {
          text-align: center;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.18);
        }

        .kbd-badge {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          background: rgba(255, 255, 255, 0.07);
          border: 0.5px solid rgba(255, 255, 255, 0.12);
          padding: 2px 6px;
          border-radius: 5px;
          font-size: 11px;
          margin-left: 2px;
          color: rgba(255, 255, 255, 0.4);
        }
      `}</style>

      <div className={`consent-card ${isVisible ? 'is-visible' : ''}`}>
        <div className="icon-block">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>
          </svg>
        </div>

        <h1 className="heading">Your coding companion</h1>
        <p className="subtext">
          When you look stuck or frustrated, this quietly offers a nudge.
          Everything runs on your device — nothing is stored or sent anywhere.
        </p>

        <div className="section-label">Choose what it can see</div>

        <div className="toggle-stack">
          <ToggleRow 
            label="Facial expressions"
            description="Webcam, processed locally. No images saved."
            isOn={settings.face}
            onClick={() => toggle('face')}
          />
          <ToggleRow 
            label="Mouse movement"
            description="Erratic cursor patterns, discarded immediately."
            isOn={settings.mouse}
            onClick={() => toggle('mouse')}
          />
          <ToggleRow 
            label="Keyboard rhythm"
            description="Rapid backspacing — a common stuck signal."
            isOn={settings.keyboard}
            onClick={() => toggle('keyboard')}
          />
        </div>

        <button 
          className="cta-button"
          disabled={!isEnabled}
          onClick={() => isEnabled && onConsented(settings)}
        >
          Let's go
        </button>

        <div className="footer-hint">
          Pause anytime with <span className="kbd-badge">⌘ Shift P</span>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ label, description, isOn, onClick }) {
  return (
    <div className={`toggle-row ${isOn ? 'is-on' : 'is-off'}`} onClick={onClick}>
      <div className="toggle-track">
        <div className="toggle-thumb" />
      </div>
      <div className="label-group">
        <span className="row-label">{label}</span>
        <span className="row-description">{description}</span>
      </div>
      <div className="status-badge">{isOn ? 'on' : 'off'}</div>
    </div>
  );
}
