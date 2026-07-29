const fs = require('fs');
const path = require('path');

const LOGS_DIR = path.join(__dirname, '../../logs');

if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

// In-memory store for active session analytics
const sessionAnalyticsMap = new Map();

function getSessionAnalytics(sessionId) {
  if (!sessionAnalyticsMap.has(sessionId)) {
    sessionAnalyticsMap.set(sessionId, {
      sessionId,
      startTime: Date.now(),
      endTime: Date.now(),
      lastStuckTime: null,
      stateTransitions: [],
      suggestionEvents: [],
      latencySamplesMs: [],
      summary: {
        totalSuggestionsShown: 0,
        totalSuggestionsAccepted: 0,
        totalSuggestionsDismissed: 0,
      }
    });
  }
  return sessionAnalyticsMap.get(sessionId);
}

function logStateTransition(sessionId, fromState, toState, stressLevel) {
  if (!sessionId || fromState === toState) return;
  const analytics = getSessionAnalytics(sessionId);
  const now = Date.now();
  
  analytics.stateTransitions.push({
    timestamp: now,
    fromState,
    toState,
    stressLevel
  });

  const isStuck = ['warning', 'crisis', 'meltdown', 'dead_zone'].includes(toState);
  if (isStuck && !analytics.lastStuckTime) {
    analytics.lastStuckTime = now;
  } else if (!isStuck) {
    analytics.lastStuckTime = null;
  }

  saveSessionLog(sessionId);
}

function logTelemetryLatency(sessionId, rttMs) {
  if (!sessionId || typeof rttMs !== 'number') return;
  const analytics = getSessionAnalytics(sessionId);
  analytics.latencySamplesMs.push(Math.round(rttMs * 10) / 10);
  if (analytics.latencySamplesMs.length > 500) {
    analytics.latencySamplesMs.shift();
  }
  saveSessionLog(sessionId);
}

function logSuggestionEvent(sessionId, eventType, data = {}) {
  if (!sessionId) return;
  const analytics = getSessionAnalytics(sessionId);
  const now = Date.now();
  
  let timeToResolutionMs = null;
  if ((eventType === 'accepted' || eventType === 'dismissed') && analytics.lastStuckTime) {
    timeToResolutionMs = now - analytics.lastStuckTime;
  }

  const record = {
    timestamp: now,
    eventType, // 'shown' | 'accepted' | 'dismissed'
    intent: data.intent || null,
    triggerReason: data.triggerReason || null,
    timeToResolutionMs,
    ...data
  };

  analytics.suggestionEvents.push(record);

  if (eventType === 'shown') {
    analytics.summary.totalSuggestionsShown++;
  } else if (eventType === 'accepted') {
    analytics.summary.totalSuggestionsAccepted++;
  } else if (eventType === 'dismissed') {
    analytics.summary.totalSuggestionsDismissed++;
  }

  saveSessionLog(sessionId);
}

function saveSessionLog(sessionId) {
  const analytics = getSessionAnalytics(sessionId);
  analytics.endTime = Date.now();
  const filePath = path.join(LOGS_DIR, `session_${sessionId}.json`);
  try {
    fs.writeFileSync(filePath, JSON.stringify(analytics, null, 2));
  } catch (err) {
    console.error(`[Analytics] Failed to write log for ${sessionId}:`, err);
  }
}

module.exports = {
  getSessionAnalytics,
  logStateTransition,
  logTelemetryLatency,
  logSuggestionEvent,
  saveSessionLog
};
