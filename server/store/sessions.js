const EventEmitter = require('events');
const { logStateTransition } = require('../services/analytics');
const { upsertSession, recordStressPoint, recordAIIntervention, recordBugLog } = require('./db');
const { setSessionCache } = require('./redisStore');

/**
 * StressEngine manages the core cognitive load logic.
 * Implements decay, cooldown locking, and hysteresis.
 */
class StressEngine extends EventEmitter {
  constructor(initialScore = 0) {
    super();
    this.score = initialScore;
    this.state = 'calm';
    this.inCooldownLock = false;
    this.canEnterCritical = true;
    this.wasInCooldownLock = false;
    this.calmTimers = { mouse: 0, backspace: 0, face: 0 };
    this.aggressiveThisTick = { mouse: false, backspace: false, face: false };
  }

  /**
   * Add a signal from telemetry.
   * @param {'mouse' | 'backspace' | 'face'} type
   * @param {boolean} isAggressive
   */
  addSignal(type, isAggressive) {
    if (isAggressive) {
      const points = { mouse: 5, backspace: 6, face: 8 }[type];
      this.score = Math.min(100, this.score + points);
      this.calmTimers[type] = 0;
      this.aggressiveThisTick[type] = true;
    }
    // Note: We ignore non-aggressive signals here; the tick() handles their timers.
  }

  /**
   * Main logic loop called every 500ms.
   */
  tick() {
    const prevState = this.state;

    // 1. Apply Decay or Cooldown Lock
    const hasAggressiveSignal = this.aggressiveThisTick.mouse || this.aggressiveThisTick.backspace || this.aggressiveThisTick.face;

    if (this.inCooldownLock) {
      // Decay is frozen. Increment calm timers if no aggressive signal fired.
      if (!this.aggressiveThisTick.mouse) this.calmTimers.mouse++;
      if (!this.aggressiveThisTick.backspace) this.calmTimers.backspace++;
      if (!this.aggressiveThisTick.face) this.calmTimers.face++;
    } else if (!hasAggressiveSignal) {
      // Exiting critical resets canEnterCritical until score < 55.
      // Slower decay (0.8) during this recovery phase.
      const decay = this.wasInCooldownLock ? 0.8 : 1.5;
      this.score = Math.max(0, this.score - decay);
    }

    // Reset tick-level aggression flags
    this.aggressiveThisTick.mouse = false;
    this.aggressiveThisTick.backspace = false;
    this.aggressiveThisTick.face = false;

    // 2. Cooldown Lock Exit Condition
    if (this.inCooldownLock) {
      if (this.calmTimers.mouse >= 30 && this.calmTimers.backspace >= 30 && this.calmTimers.face >= 20) {
        this.inCooldownLock = false;
        this.wasInCooldownLock = true;
        this.canEnterCritical = false;
        this.emit('criticalExited', { score: this.score });
      }
    }

    // Hysteresis: Allow critical entry again once score drops below 55
    if (!this.canEnterCritical && this.score < 55) {
      this.canEnterCritical = true;
      this.wasInCooldownLock = false;
    }

    // 3. Update State & Handle Entry
    if (this.score >= 70 && this.canEnterCritical) {
      if (!this.inCooldownLock) {
        this.inCooldownLock = true;
        this.emit('criticalEntered', { score: this.score });
      }
      this.state = 'critical';
    } else if (this.score >= 30) {
      this.state = 'elevated';
    } else {
      this.state = 'calm';
    }

    if (this.state !== prevState) {
      this.emit('stateChanged', { from: prevState, to: this.state });
    }

    this.emit('scoreUpdate', {
      score: this.score,
      state: this.state,
      inCooldownLock: this.inCooldownLock,
      calmTimers: { ...this.calmTimers }
    });
  }
}

/**
 * Dual-Mode Session Store Adapter
 * Primary: High-performance in-memory Map.
 * Extension: Supports JSON serialization for Redis persistence via process.env.REDIS_URL.
 */
function serializeSession(session) {
  return JSON.stringify({
    id: session.id,
    createdAt: session.createdAt,
    lastActivity: session.lastActivity,
    lastAIRequestTime: session.lastAIRequestTime,
    score: session.stressEngine.score,
    state: session.stressEngine.state,
    stressHistory: session.stressHistory,
    currentState: session.currentState,
    currentStress: session.currentStress,
    isCalibrated: session.isCalibrated,
    adaptiveThreshold: session.adaptiveThreshold,
    mistakeLog: session.mistakeLog,
    aiTriggerCount: session.aiTriggerCount,
    bugHistory: session.bugHistory,
  });
}

const sessions = new Map();

/**
 * Get or create a session by ID
 */
function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    const session = {
      id: sessionId,
      createdAt: Date.now(),
      lastActivity: Date.now(),
      lastAIRequestTime: 0,

      // Stress Engine Integration
      stressEngine: new StressEngine(),
      triggerAI: false,

      // Metadata
      stressHistory: [],
      currentState: 'idle',
      currentStress: 0,
      
      // Adaptive threshold (legacy support)
      calibrationSamples: [],
      isCalibrated: false,
      adaptiveThreshold: 75,

      // Dead zone tracking
      lastTypingTimestamp: Date.now(),
      deadZoneTriggered: false,

      // Developer memory
      mistakeLog: {},
      aiTriggerCount: 0,
      bugHistory: [],
      suggestionLog: [],
    };

    // Hook into engine events
    session.stressEngine.on('criticalEntered', () => {
      session.triggerAI = true;
    });

    sessions.set(sessionId, session);
  }

  const session = sessions.get(sessionId);
  session.lastActivity = Date.now();
  return session;
}

/**
 * Centralized Stress Calculation Logic
 */
function processTelemetry(sessionId, data) {
  const {
    mouseVelocity = 0,
    clickRate = 0,
    backspaceCount = 0,
    faceStressScore = 0,
    hasTyped = false,
    handVelocity = 0,
    isRageBackspacing = false,
    enableBiometrics = false,
  } = data;

  const session = getSession(sessionId);
  const engine = session.stressEngine;

  // Update typing & activity timestamp
  if (hasTyped) {
    session.lastTypingTimestamp = Date.now();
    session.deadZoneTriggered = false;
  }

  const idleMs = Date.now() - session.lastTypingTimestamp;
  
  // Section 1: Dead zone is driven primarily by editor pause length (>= 45s of editing stall)
  const isDeadZone = idleMs > 45000;

  // Primary Signals (Editor Telemetry: Keystroke timing, backspacing, mouse velocity)
  const isMouseAggressive = mouseVelocity > 2500 || clickRate > 8;
  const isBackspaceAggressive = backspaceCount > 5 || isRageBackspacing;

  engine.addSignal('mouse', isMouseAggressive);
  engine.addSignal('backspace', isBackspaceAggressive);

  // Optional Enhancement Layer (Webcam Biometrics, off by default)
  if (enableBiometrics) {
    const isBiometricNegative = faceStressScore > 40 || handVelocity > 250;
    engine.addSignal('face', isBiometricNegative);
  }

  // Calibration (Preserved for optional biometric mode)
  if (enableBiometrics && !session.isCalibrated) {
    session.calibrationSamples.push(faceStressScore);
    if (session.calibrationSamples.length >= 15) {
      const avg = session.calibrationSamples.reduce((a, b) => a + b, 0) / session.calibrationSamples.length;
      session.adaptiveThreshold = Math.min(85, Math.max(65, avg + 30));
      session.isCalibrated = true;
    }
  }

  const stressScore = Math.round(engine.score);
  
  // Map Engine states to UI states
  let state = engine.state === 'critical' ? 'crisis' : (engine.state === 'elevated' ? 'warning' : 'flow');
  if (isDeadZone) state = 'dead_zone';
  if (stressScore >= 95) state = 'meltdown';

  // AI Trigger Logic
  const shouldTriggerAI = session.triggerAI || isRageBackspacing;
  if (shouldTriggerAI) session.triggerAI = false; // Reset after consumption

  const shouldTriggerDeadZone = state === 'dead_zone' && !session.deadZoneTriggered;
  if (shouldTriggerDeadZone) session.deadZoneTriggered = true;

  // Persist
  const prevState = session.currentState;
  if (prevState !== state) {
    logStateTransition(sessionId, prevState, state, stressScore);
  }
  session.stressHistory.push({ timestamp: Date.now(), score: stressScore, state });
  session.currentState = state;
  session.currentStress = engine.score;
  if (session.stressHistory.length > 500) session.stressHistory.shift();

  // Dual-mode SQL + Redis Persistence & Caching
  upsertSession({ id: session.id, createdAt: session.createdAt, lastActivity: session.lastActivity, language: session.language, peakStress: stressScore });
  recordStressPoint(session.id, Date.now(), stressScore, state);

  const telemetryResult = {
    stressLevel: stressScore,
    state,
    shouldTriggerAI,
    shouldTriggerDeadZone,
    adaptiveThreshold: session.adaptiveThreshold,
    isCalibrated: session.isCalibrated,
    inCooldownLock: engine.inCooldownLock,
    isRecovering: engine.wasInCooldownLock,
    calmTimers: engine.calmTimers
  };

  setSessionCache(session.id, telemetryResult);

  return telemetryResult;
}

/**
 * Reset session stress
 */
function resetSession(sessionId) {
  const session = getSession(sessionId);
  session.stressEngine = new StressEngine();
  session.triggerAI = false;
  session.currentState = 'idle';
  session.deadZoneTriggered = false;
  session.stressHistory.push({ timestamp: Date.now(), score: 0, state: 'idle' });
  return session;
}

/**
 * Log an AI suggestion
 */
function logSuggestion(sessionId, { intent, suggestion, confidence, bugType }) {
  const session = getSession(sessionId);
  session.suggestionLog.push({ timestamp: Date.now(), intent, suggestion, confidence });
  session.aiTriggerCount += 1;
  if (bugType) {
    session.mistakeLog[bugType] = (session.mistakeLog[bugType] || 0) + 1;
  }
  recordAIIntervention(sessionId, Date.now(), intent, suggestion, confidence || 0.9);
}

/**
 * Log a detected bug
 */
function logBug(sessionId, bugs) {
  const session = getSession(sessionId);
  bugs.forEach(bug => {
    session.bugHistory.push({ timestamp: Date.now(), ...bug, fixed: false });
    recordBugLog(sessionId, Date.now(), bug.line || 0, bug.type || 'Error', bug.description || '', bug.severity || 'error');
  });
}

/**
 * Get top mistake
 */
function getTopMistake(sessionId) {
  const session = getSession(sessionId);
  const log = session.mistakeLog;
  const sorted = Object.entries(log).sort((a, b) => b[1] - a[1]);
  return sorted.length > 0 ? { type: sorted[0][0], count: sorted[0][1] } : null;
}

/**
 * Update typing activity
 */
function updateTypingActivity(sessionId) {
  const session = getSession(sessionId);
  session.lastTypingTimestamp = Date.now();
  session.deadZoneTriggered = false;
}

/**
 * Get full session data
 */
function getSessionReport(sessionId) {
  return sessions.get(sessionId) || null;
}

/**
 * Cleanup
 */
function cleanupOldSessions() {
  const TWO_HOURS = 2 * 60 * 60 * 1000;
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.lastActivity > TWO_HOURS) {
      sessions.delete(id);
    }
  }
}
setInterval(cleanupOldSessions, 30 * 60 * 1000);

// Global Engine Tick
setInterval(() => {
  for (const session of sessions.values()) {
    if (session.stressEngine) {
      session.stressEngine.tick();
    }
  }
}, 500);

module.exports = {
  StressEngine,
  getSession,
  processTelemetry,
  resetSession,
  logSuggestion,
  logBug,
  getTopMistake,
  updateTypingActivity,
  getSessionReport,
  serializeSession,
};

