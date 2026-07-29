/**
 * stressColors.ts
 * Quiet Precision Accent System & Theme Mapper for Flux-State.
 * Returns single accent hues mapped to cognitive states.
 */

export const STATE_ACCENTS = {
  flow: '#34D8A6',       // Mint
  night_flow: '#E8A855', // Warm Amber (after 8 PM)
  warning: '#EAB84B',    // Amber-Gold
  crisis: '#F2545B',     // Coral-Red
  meltdown: '#FF3B3B',   // Saturated Red (edge glow & status dot only)
  dead_zone: '#F2545B',  // Coral-Red
  idle: '#71717A',       // Neutral Zinc
};

/**
 * Returns a clean state accent hex color based on stress score (0-100).
 */
export function getStressColor(score: number, isRecovering: boolean = false): string {
  if (isRecovering) return STATE_ACCENTS.flow;
  if (score >= 95) return STATE_ACCENTS.meltdown;
  if (score >= 75) return STATE_ACCENTS.crisis;
  if (score >= 50) return STATE_ACCENTS.warning;
  return STATE_ACCENTS.flow;
}

/**
 * Returns human-readable state label.
 */
export function getStateLabel(score: number, isRecovering: boolean = false): string {
  if (isRecovering) return "Recovering";
  if (score <= 25) return "Flow State";
  if (score <= 50) return "Active Focus";
  if (score <= 75) return "Friction Detected";
  if (score <= 90) return "High Frustration";
  return "Cognitive Meltdown";
}

/**
 * Returns pulse animation class.
 */
export function getPulseAnimation(state: string, isRecovering: boolean = false): string {
  if (isRecovering) return "pulse-none";
  switch (state) {
    case 'crisis':
    case 'meltdown':
    case 'critical':
      return "pulse-critical";
    case 'warning':
    case 'elevated':
      return "pulse-elevated";
    default:
      return "pulse-none";
  }
}

/**
 * Base background is strictly --bg-void (#0A0A0B).
 * Returns transparent tint to preserve clean monochrome editor base.
 */
export function getBackgroundTint(state: string, isRecovering: boolean = false): string {
  return "transparent";
}
