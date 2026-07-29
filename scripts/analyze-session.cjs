const fs = require('fs');
const path = require('path');

const LOGS_DIR = path.join(__dirname, '../logs');

function calculateMedian(numbers) {
  if (!numbers || numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }
  return sorted[middle];
}

function analyzeSession(logPath) {
  if (!fs.existsSync(logPath)) {
    console.error(`\n[ERROR] Log file not found: ${logPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(logPath, 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.error(`\n[ERROR] Failed to parse JSON log file: ${e.message}`);
    process.exit(1);
  }

  const { sessionId, startTime, endTime, stateTransitions = [], suggestionEvents = [], latencySamplesMs = [] } = data;
  const durationSec = Math.max(1, Math.round(((endTime || Date.now()) - startTime) / 1000));
  const minutes = Math.floor(durationSec / 60);
  const seconds = durationSec % 60;

  // Suggestion Metrics
  const shownEvents = suggestionEvents.filter(e => e.eventType === 'shown');
  const acceptedEvents = suggestionEvents.filter(e => e.eventType === 'accepted');
  const dismissedEvents = suggestionEvents.filter(e => e.eventType === 'dismissed');

  const totalShown = shownEvents.length;
  const totalAccepted = acceptedEvents.length;
  const totalDismissed = dismissedEvents.length;
  const acceptanceRate = totalShown > 0 ? ((totalAccepted / totalShown) * 100).toFixed(1) : '0.0';

  // Resolution Latency Math
  const resolutionTimesMs = suggestionEvents
    .filter(e => (e.eventType === 'accepted' || e.eventType === 'dismissed') && typeof e.timeToResolutionMs === 'number')
    .map(e => e.timeToResolutionMs);
  const medianResolutionSec = resolutionTimesMs.length > 0 ? (calculateMedian(resolutionTimesMs) / 1000).toFixed(2) : 'N/A';

  // Latency RTT Math
  const medianRttMs = latencySamplesMs.length > 0 ? calculateMedian(latencySamplesMs).toFixed(1) : 'N/A';
  const minRttMs = latencySamplesMs.length > 0 ? Math.min(...latencySamplesMs).toFixed(1) : 'N/A';
  const maxRttMs = latencySamplesMs.length > 0 ? Math.max(...latencySamplesMs).toFixed(1) : 'N/A';

  console.log('\n====================================================');
  console.log('   FLUX-STATE SESSION ANALYTICS SUMMARY');
  console.log('====================================================');
  console.log(`Session ID:       ${sessionId}`);
  console.log(`Session Duration: ${minutes}m ${seconds}s (${durationSec} seconds)`);
  console.log(`Log File:         ${path.basename(logPath)}`);
  console.log('----------------------------------------------------');
  console.log('1. TELEMETRY PIPELINE LATENCY (Socket.IO RTT)');
  console.log(`   - Total Samples:  ${latencySamplesMs.length}`);
  console.log(`   - Median Latency: ${medianRttMs} ms`);
  console.log(`   - Min / Max RTT:  ${minRttMs} ms / ${maxRttMs} ms`);
  console.log('----------------------------------------------------');
  console.log('2. COGNITIVE STATE TRANSITIONS');
  console.log(`   - Total State Changes: ${stateTransitions.length}`);
  const stateCounts = stateTransitions.reduce((acc, t) => {
    acc[t.toState] = (acc[t.toState] || 0) + 1;
    return acc;
  }, {});
  Object.entries(stateCounts).forEach(([st, count]) => {
    console.log(`   - Entering '${st}': ${count} time(s)`);
  });
  console.log('----------------------------------------------------');
  console.log('3. AI SUGGESTION & INTERVENTION PERFORMANCE');
  console.log(`   - Suggestions Shown:     ${totalShown}`);
  console.log(`   - Suggestions Accepted:  ${totalAccepted}`);
  console.log(`   - Suggestions Dismissed: ${totalDismissed}`);
  console.log(`   - Acceptance Rate:       ${acceptanceRate}%`);
  console.log(`   - Median Time to Resolve (Stuck -> Action): ${medianResolutionSec} sec`);
  console.log('====================================================\n');
}

// Command Line Invocation
const arg = process.argv[2];
let targetFile = arg;

if (!targetFile) {
  // Pick latest file from logs/ directory
  if (fs.existsSync(LOGS_DIR)) {
    const files = fs.readdirSync(LOGS_DIR).filter(f => f.startsWith('session_') && f.endsWith('.json'));
    if (files.length > 0) {
      files.sort((a, b) => {
        return fs.statSync(path.join(LOGS_DIR, b)).mtimeMs - fs.statSync(path.join(LOGS_DIR, a)).mtimeMs;
      });
      targetFile = path.join(LOGS_DIR, files[0]);
    }
  }
}

if (!targetFile) {
  console.error('\n[ERROR] No log file specified and no session logs found in logs/ directory.');
  console.error('Usage: node scripts/analyze-session.cjs <path_to_session_log.json>\n');
  process.exit(1);
}

analyzeSession(targetFile);
