/**
 * Telemetry Configuration
 * Controls primary state engine inputs and optional biometric layer.
 */
export const TELEMETRY_CONFIG = {
  // Section 1: Biometric tracking is an optional enhancement layer, OFF by default
  ENABLE_BIOMETRIC_TRACKING: false,
  enableBiometrics: false,
  enableFaceTracking: false,
  enableHandTracking: false,
  enablePrivacyMode: true,
  stressThreshold: 75,
  poseThreshold: 0.4,
};

export function getTelemetrySettings() {
  if (typeof window === 'undefined') return TELEMETRY_CONFIG;
  const stored = localStorage.getItem('flux_settings');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return {
        ENABLE_BIOMETRIC_TRACKING: parsed.enableBiometrics ?? false,
        ...TELEMETRY_CONFIG,
        ...parsed,
      };
    } catch (e) {}
  }
  return TELEMETRY_CONFIG;
}

export function getTelemetryConfig() {
  return getTelemetrySettings();
}

export function saveTelemetryConfig(newConfig) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('flux_settings', JSON.stringify(newConfig));
  } catch (e) {}
}
