const http = require('http');
const { app, io } = require('../server/server.js');
const { StressEngine, getSession, resetSession } = require('../server/store/sessions.js');
const ioClient = require('socket.io-client');

let serverInstance;
let PORT = 3099;
let serverUrl = `http://localhost:${PORT}`;

async function runSuite() {
  console.log('\n===========================================================');
  console.log('   FLUX-STATE 360° BACKEND & CORE ENGINE TEST SUITE');
  console.log('===========================================================\n');

  let passed = 0;
  let failed = 0;
  const testResults = [];

  function assert(condition, testName, details = '') {
    if (condition) {
      passed++;
      console.log(`  ✓ PASS: ${testName}`);
      testResults.push({ name: testName, status: 'PASS', details });
    } else {
      failed++;
      console.error(`  ✗ FAIL: ${testName} — ${details}`);
      testResults.push({ name: testName, status: 'FAIL', details });
    }
  }

  // Helper for HTTP requests
  function makeRequest(method, path, body = null) {
    return new Promise((resolve, reject) => {
      const url = new URL(path, serverUrl);
      const options = {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method: method.toUpperCase(),
        headers: {
          'Content-Type': 'application/json',
        },
      };

      const req = http.request(options, (res) => {
        let responseText = '';
        res.on('data', (chunk) => (responseText += chunk));
        res.on('end', () => {
          let data;
          try {
            data = JSON.parse(responseText);
          } catch {
            data = responseText;
          }
          resolve({ status: res.statusCode, headers: res.headers, data });
        });
      });

      req.on('error', (err) => reject(err));
      if (body) req.write(JSON.stringify(body));
      req.end();
    });
  }

  try {
    // Start temporary test server instance
    await new Promise((resolve) => {
      serverInstance = http.createServer(app);
      io.attach(serverInstance);
      serverInstance.listen(PORT, () => resolve());
    });

    console.log(`[Suite] Test server active on ${serverUrl}\n`);

    // -----------------------------------------------------------------
    // MODULE 1: Health & Infrastructure
    // -----------------------------------------------------------------
    console.log('--- Module 1: Infrastructure & Health Check ---');
    try {
      const res = await makeRequest('GET', '/health');
      assert(res.status === 200, 'GET /health returns HTTP 200', `Status: ${res.status}`);
      assert(res.data.status === 'ok', 'Health status equals "ok"', `Got: ${res.data.status}`);
      assert(!!res.data.timestamp, 'Health endpoint includes valid timestamp');

      const dbStatsRes = await makeRequest('GET', '/api/db/stats');
      assert(dbStatsRes.status === 200, 'GET /api/db/stats returns HTTP 200');
      assert(!!dbStatsRes.data.sqlDatabase.schema, 'Diagnostics returns 4 relational SQL DDL schemas');
      assert(!!dbStatsRes.data.redisCache.status, 'Diagnostics returns active Redis caching status');
    } catch (err) {
      assert(false, 'GET /health exception', err.message);
    }

    // -----------------------------------------------------------------
    // MODULE 2: StressEngine Unit Dynamics
    // -----------------------------------------------------------------
    console.log('\n--- Module 2: StressEngine Unit & Hysteresis Logic ---');
    try {
      const engine = new StressEngine(0);
      assert(engine.score === 0 && engine.state === 'calm', 'Initial StressEngine state is calm with 0 score');

      // Test point accumulation
      engine.addSignal('mouse', true);     // +5
      engine.addSignal('backspace', true); // +6
      engine.addSignal('face', true);      // +8
      assert(engine.score === 19, 'Signal accumulation adds exact weights (5+6+8 = 19)', `Score: ${engine.score}`);

      // Push score over 70 to trigger Cooldown Lock & Critical state
      for (let i = 0; i < 11; i++) engine.addSignal('face', true); // 19 + 88 = 107 -> capped at 100
      engine.tick();
      assert(engine.score === 100, 'Stress score caps at 100 max', `Score: ${engine.score}`);
      assert(engine.state === 'critical', 'Score >= 70 puts state into "critical"');
      assert(engine.inCooldownLock === true, 'Critical state engages Cooldown Lock');

      // Test decay behavior during Cooldown Lock
      const preDecayScore = engine.score;
      engine.tick(); // During Cooldown Lock, score decay is frozen
      assert(engine.score === preDecayScore, 'Score decay is frozen while in Cooldown Lock');
    } catch (err) {
      assert(false, 'StressEngine Unit Logic exception', err.message);
    }

    // -----------------------------------------------------------------
    // MODULE 3: Telemetry API (REST)
    // -----------------------------------------------------------------
    console.log('\n--- Module 3: Telemetry REST API ---');
    const testSessionId = 'suite-session-360';
    try {
      const res = await makeRequest('POST', '/api/telemetry', {
        sessionId: testSessionId,
        mouseVelocity: 120,
        backspaceCount: 15,
        pauseDurationMs: 4000,
        language: 'javascript',
      });
      assert(res.status === 200, 'POST /api/telemetry returns HTTP 200', `Status: ${res.status}`);
      assert(typeof res.data.stressLevel === 'number', 'Telemetry response includes numeric stressLevel');
      assert(!!res.data.state, 'Telemetry response includes state classification');
      assert(!!res.data.message, 'Telemetry response includes human-readable message');

      // Reset telemetry
      const resetRes = await makeRequest('POST', '/api/telemetry/reset', { sessionId: testSessionId });
      assert(resetRes.status === 200 && resetRes.data.success === true, 'POST /api/telemetry/reset successfully resets session');
    } catch (err) {
      assert(false, 'Telemetry REST API exception', err.message);
    }

    // -----------------------------------------------------------------
    // MODULE 4: Session Analytics & Report Generation
    // -----------------------------------------------------------------
    console.log('\n--- Module 4: Session Analytics & Report API ---');
    try {
      // Test demo session fallback
      const demoRes = await makeRequest('GET', '/api/session/test');
      assert(demoRes.status === 200, 'GET /api/session/test returns HTTP 200 for mock demo data');
      assert(demoRes.data.stressTimeline.length === 300, 'Demo session generates 300 timeline data points');
      assert(typeof demoRes.data.averageStress === 'number', 'Report calculates average stress score');
      assert(!!demoRes.data.stateBreakdown, 'Report computes state breakdown percentages');

      // Test 404 for non-existent session
      const invalidRes = await makeRequest('GET', '/api/session/non-existent-id-999');
      assert(invalidRes.status === 404, 'GET /api/session/:id returns HTTP 404 for unknown sessions');
    } catch (err) {
      assert(false, 'Session Analytics API exception', err.message);
    }

    // -----------------------------------------------------------------
    // MODULE 5: Code Execution Sandbox (Wandbox / JDoodle)
    // -----------------------------------------------------------------
    console.log('\n--- Module 5: Code Execution Sandbox API ---');
    try {
      // Test 1: JavaScript code execution
      const jsRun = await makeRequest('POST', '/api/run', {
        language: 'javascript',
        files: [{ name: 'main.js', content: 'console.log("Flux-State Engine 360 Test");' }],
      });
      assert(jsRun.status === 200, 'POST /api/run JavaScript returns HTTP 200');
      assert(jsRun.data.run.stdout.includes('Flux-State Engine 360 Test'), 'JS execution stdout contains expected string', `Stdout: ${jsRun.data.run.stdout ? jsRun.data.run.stdout.trim() : jsRun.data.message}`);
      assert(!!jsRun.data.provider, 'Execution payload identifies backend provider');

      // Test 2: Python code execution
      const pyRun = await makeRequest('POST', '/api/run', {
        language: 'python',
        files: [{ name: 'main.py', content: 'print(40 + 2)' }],
      });
      assert(pyRun.status === 200, 'POST /api/run Python returns HTTP 200');
      assert(pyRun.data.run.stdout.trim() === '42', 'Python execution stdout equals "42"', `Got: ${pyRun.data.run.stdout ? pyRun.data.run.stdout.trim() : pyRun.data.message}`);

      // Test 3: Error handling - Unsupported language
      const badLang = await makeRequest('POST', '/api/run', {
        language: 'cobol',
        files: [{ content: 'DISPLAY "Hello"' }],
      });
      assert(badLang.status === 400, 'Unsupported language returns HTTP 400 error', `Status: ${badLang.status}`);

      // Test 4: Error handling - Missing required fields
      const badReq = await makeRequest('POST', '/api/run', {});
      assert(badReq.status === 400, 'Missing files/language returns HTTP 400 error');
    } catch (err) {
      assert(false, 'Code Execution Sandbox exception', err.message);
    }

    // -----------------------------------------------------------------
    // MODULE 6: AI Intent Prediction & Rate Limiting
    // -----------------------------------------------------------------
    console.log('\n--- Module 6: Predict Intent API & Rate Limiting ---');
    const aiSessionId = 'ai-rate-limit-session';
    try {
      // First request
      const aiRes1 = await makeRequest('POST', '/api/predict-intent', {
        sessionId: aiSessionId,
        currentCode: 'function add(a, b) { return a + b }',
        language: 'javascript',
      });
      assert(aiRes1.status === 200, 'First POST /api/predict-intent call succeeds with HTTP 200');
      assert(!!aiRes1.data.intent, 'Prediction response includes intent property');
      assert(!!aiRes1.data.suggestion, 'Prediction response includes suggestion property');

      // Second immediate request (should trigger 15-second rate limit HTTP 429)
      const aiRes2 = await makeRequest('POST', '/api/predict-intent', {
        sessionId: aiSessionId,
        currentCode: 'function add(a, b) { return a + b }',
        language: 'javascript',
      });
      assert(aiRes2.status === 429, 'Immediate second AI request triggers HTTP 429 Rate Limit', `Status: ${aiRes2.status}`);
      assert(aiRes2.data.error === 'Rate limit exceeded.', 'Rate limit error message matches contract');

      // Missing sessionId validation
      const missingSession = await makeRequest('POST', '/api/predict-intent', { currentCode: 'let x = 1;' });
      assert(missingSession.status === 400, 'Missing sessionId in predict-intent returns HTTP 400');
    } catch (err) {
      assert(false, 'Predict Intent API exception', err.message);
    }

    // -----------------------------------------------------------------
    // MODULE 7: Bug Scanner & Q&A Assistant APIs
    // -----------------------------------------------------------------
    console.log('\n--- Module 7: Bug Scanner & AI Q&A Assistant ---');
    try {
      // Bug checker
      const bugRes = await makeRequest('POST', '/api/check-bugs', {
        sessionId: 'bug-session-01',
        code: 'function calc() {\n  let x = 10;\n  for(let i=0; i<10; i++) {\n    console.log(i);\n  }\n}',
        language: 'javascript',
      });
      assert(bugRes.status === 200, 'POST /api/check-bugs returns HTTP 200');
      assert(typeof bugRes.data.complexityScore === 'number', 'Bug checker computes numeric code complexityScore');

      // AI Q&A Assistant
      const askRes = await makeRequest('POST', '/api/ask', {
        sessionId: 'ask-session-01',
        code: 'const nums = [1, 2, 3];',
        question: 'How do I double all elements in this array?',
        language: 'javascript',
      });
      assert(askRes.status === 200, 'POST /api/ask returns HTTP 200');
      assert(!!askRes.data.answer, 'AI Assistant returns text answer');
    } catch (err) {
      assert(false, 'Bug Scanner & AI Q&A Assistant exception', err.message);
    }

    // -----------------------------------------------------------------
    // MODULE 8: WebSocket Real-Time Telemetry
    // -----------------------------------------------------------------
    console.log('\n--- Module 8: Socket.IO Real-time WebSocket Stream ---');
    try {
      await new Promise((resolve, reject) => {
        const clientSocket = ioClient(serverUrl, { reconnection: false });

        clientSocket.on('connect', () => {
          assert(clientSocket.connected === true, 'Socket.IO client establishes WebSocket connection');

          // Send telemetry over socket
          clientSocket.emit('telemetry', {
            sessionId: 'ws-test-session',
            language: 'typescript',
            clientTimestamp: 1700000000000,
            clientRttMs: 12,
            mouseVelocity: 85,
          });
        });

        clientSocket.on('telemetry_result', (data) => {
          assert(data.clientTimestamp === 1700000000000, 'WebSocket echoes clientTimestamp for latency RTT calculation');
          assert(typeof data.stressLevel === 'number', 'WebSocket returns calculated stressLevel payload');

          // Clean disconnect
          clientSocket.disconnect();
          resolve();
        });

        clientSocket.on('connect_error', (err) => reject(err));
        setTimeout(() => reject(new Error('WebSocket telemetry_result timeout (3s)')), 3000);
      });
    } catch (err) {
      assert(false, 'WebSocket Real-time Stream exception', err.message);
    }

  } finally {
    if (serverInstance) {
      await new Promise((resolve) => serverInstance.close(resolve));
    }
  }

  console.log('\n===========================================================');
  console.log(`   SUITE SUMMARY: ${passed} PASSED | ${failed} FAILED | ${passed + failed} TOTAL`);
  console.log('===========================================================\n');

  return { passed, failed, total: passed + failed, testResults };
}

if (require.main === module) {
  runSuite().catch(console.error);
}

module.exports = { runSuite };
