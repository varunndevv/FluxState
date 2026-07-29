import { useState, useEffect, useCallback } from 'react';

/**
 * usePrivacy Hook
 * Single source of truth for consent, pause state, and privacy settings.
 */
export function usePrivacy() {
  const [consent, setConsent] = useState(() => {
    const stored = localStorage.getItem('eia_consent_v1');
    return stored ? JSON.parse(stored) : null;
  });

  const [isPaused, setIsPaused] = useState(false);

  const hasConsented = consent !== null;

  const updateConsent = useCallback((newConsent) => {
    const updated = {
      ...newConsent,
      consentedAt: new Date().toISOString(),
      version: 1,
    };
    localStorage.setItem('eia_consent_v1', JSON.stringify(updated));
    setConsent(updated);
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isP = e.key.toLowerCase() === 'p';
      const isModifier = e.metaKey || e.ctrlKey;
      if (isModifier && e.shiftKey && isP) {
        e.preventDefault();
        togglePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePause]);

  return {
    consent,
    isPaused,
    togglePause,
    updateConsent,
    hasConsented,
  };
}
