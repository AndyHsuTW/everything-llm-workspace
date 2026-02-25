/**
 * E2E Red-Green test for continuous learning flow
 *
 * Simulates a real user scenario:
 *   A developer repeatedly uses immutable patterns during a session.
 *   After the session, they run /continuous-learning -> learn.
 *   The agent creates an instinct. On subsequent sessions, the instinct
 *   is loaded and applied. Over time, confidence grows.
 *
 * Run: node tests/copilot/e2e-learning.test.js
 *
 * Test flow:
 *   RED   - No instincts exist, status shows nothing
 *   GREEN - After "learn", instinct is created and visible
 *   GROW  - Repeated observations increase confidence
 *   SHARE - Export -> Import round-trip works across users
 *   EVOLVE- 3+ instincts in same domain trigger skill candidate
 */

'use strict';

const assert = require('assert');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execSync } = require('child_process');

// -----------------------------------------------
// Config
// -----------------------------------------------

const TEST_DIR = path.join(os.tmpdir(), `e2e-learning-${Date.now()}`);
const CLI_PATH = path.join(__dirname, '..', '..', 'scripts', 'copilot', 'instinct-cli.js');

function runCli(command) {
  const fullCmd = `node "${CLI_PATH}" ${command}`;
  try {
    return {
      success: true,
      output: execSync(fullCmd, {
        encoding: 'utf-8',
        env: { ...process.env, COPILOT_LEARNED_DIR: TEST_DIR },
        stdio: ['pipe', 'pipe', 'pipe']
      })
    };
  } catch (err) {
    return {
      success: false,
      output: (err.stdout || '') + (err.stderr || ''),
      code: err.status
    };
  }
}

function writeInstinct(subdir, id, domain, confidence, observations, extraEvidence) {
  const dir = path.join(TEST_DIR, 'instincts', subdir);
  fs.mkdirSync(dir, { recursive: true });
  const today = new Date().toISOString().substring(0, 10);
  const content = [
    '---',
    `id: ${id}`,
    `trigger: "when writing ${domain} code"`,
    `confidence: ${confidence}`,
    `domain: "${domain}"`,
    `source: "session-observation"`,
    `created: "${today}"`,
    `last_validated: "${today}"`,
    `observations: ${observations}`,
    '---',
    '',
    `# ${id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}`,
    '',
    '## Action',
    `Always apply ${id} pattern.`,
    '',
    '## Evidence',
    `- Observed ${observations} times`,
    extraEvidence ? `- ${extraEvidence}` : '',
    ''
  ].filter(Boolean).join('\n');

  fs.writeFileSync(path.join(dir, `${id}.yaml`), content);
}

function cleanup() {
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
}

// -----------------------------------------------
// Test helpers
// -----------------------------------------------

let passed = 0;
let failed = 0;

function test(phase, name, fn) {
  try {
    fn();
    console.log(`  [${phase}] + ${name}`);
    passed++;
  } catch (err) {
    console.log(`  [${phase}] x ${name}`);
    console.log(`         Error: ${err.message}`);
    failed++;
  }
}

// -----------------------------------------------
// Scenario: Developer learns immutable patterns
// -----------------------------------------------

function runTests() {
  console.log('\n=== E2E: Continuous Learning Flow ===');
  console.log(`    Test dir: ${TEST_DIR}\n`);

  // =============================================
  // PHASE 1: RED - Nothing exists yet
  // =============================================
  console.log('-- Phase 1: RED (no instincts) --\n');

  cleanup();

  test('RED', 'status shows "No instincts found"', () => {
    const result = runCli('status');
    assert.ok(result.success, 'status command should succeed');
    assert.ok(result.output.includes('No instincts found'),
      `Expected "No instincts found", got: ${result.output.substring(0, 200)}`);
  });

  test('RED', 'export fails with no instincts', () => {
    const result = runCli('export');
    assert.ok(!result.success, 'export should fail with no instincts');
  });

  test('RED', 'evolve fails with < 3 instincts', () => {
    const result = runCli('evolve');
    assert.ok(!result.success, 'evolve should fail with 0 instincts');
  });

  // =============================================
  // PHASE 2: GREEN - First instinct created
  // =============================================
  console.log('\n-- Phase 2: GREEN (first instinct) --\n');

  // Simulate: agent creates instinct after /continuous-learning -> learn
  writeInstinct('personal', 'prefer-spread-operator', 'code-style', 0.3, 1,
    'User used spread operator instead of Object.assign');

  test('GREEN', 'status now shows 1 instinct', () => {
    const result = runCli('status');
    assert.ok(result.success);
    assert.ok(result.output.includes('prefer-spread-operator'),
      'Should show the new instinct');
    assert.ok(result.output.includes('1 total') || result.output.includes('CODE-STYLE'),
      'Should show domain grouping');
  });

  test('GREEN', 'instinct has tentative confidence (30%)', () => {
    const result = runCli('status');
    assert.ok(result.output.includes('30%'),
      'First observation should be 30% confidence');
  });

  test('GREEN', 'export succeeds with 1 instinct', () => {
    const exportFile = path.join(TEST_DIR, 'first-export.yaml');
    const result = runCli(`export --output "${exportFile}"`);
    assert.ok(result.success, 'export should succeed');
    assert.ok(fs.existsSync(exportFile), 'export file should exist');
    const content = fs.readFileSync(exportFile, 'utf-8');
    assert.ok(content.includes('prefer-spread-operator'));
  });

  // =============================================
  // PHASE 3: GROW - Confidence increases
  // =============================================
  console.log('\n-- Phase 3: GROW (confidence increases) --\n');

  // Simulate: pattern observed 5 more times across sessions
  // Agent updates the instinct file (overwrite with higher confidence)
  writeInstinct('personal', 'prefer-spread-operator', 'code-style', 0.7, 6,
    'Consistently uses spread operator in all sessions');

  test('GROW', 'confidence increased to 70%', () => {
    const result = runCli('status');
    assert.ok(result.output.includes('70%'),
      `Expected 70% confidence, got: ${result.output.substring(0, 300)}`);
  });

  // Add a second instinct from same domain
  writeInstinct('personal', 'use-frozen-objects', 'code-style', 0.5, 3,
    'User prefers Object.freeze for constants');

  test('GROW', 'status shows 2 instincts in same domain', () => {
    const result = runCli('status');
    assert.ok(result.output.includes('prefer-spread-operator'));
    assert.ok(result.output.includes('use-frozen-objects'));
    assert.ok(result.output.includes('CODE-STYLE'));
  });

  test('GROW', 'domain filter works', () => {
    // Add an instinct in different domain
    writeInstinct('personal', 'test-first-always', 'testing', 0.8, 10);
    const result = runCli('status --domain code-style');
    assert.ok(result.output.includes('prefer-spread-operator'),
      'Should show code-style instincts');
    assert.ok(!result.output.includes('test-first-always'),
      'Should NOT show testing instincts');
  });

  // =============================================
  // PHASE 4: SHARE - Export/Import between users
  // =============================================
  console.log('\n-- Phase 4: SHARE (export/import) --\n');

  // Export high-confidence instincts only
  const shareFile = path.join(TEST_DIR, 'team-share.yaml');

  test('SHARE', 'export filters by min-confidence', () => {
    const result = runCli(`export --output "${shareFile}" --min-confidence 0.7`);
    assert.ok(result.success);
    const content = fs.readFileSync(shareFile, 'utf-8');
    assert.ok(content.includes('prefer-spread-operator'), 'Should include 0.7 instinct');
    assert.ok(content.includes('test-first-always'), 'Should include 0.8 instinct');
    assert.ok(!content.includes('use-frozen-objects'), 'Should NOT include 0.5 instinct');
  });

  // Simulate: teammate imports on a fresh machine
  const TEAMMATE_DIR = path.join(os.tmpdir(), `e2e-teammate-${Date.now()}`);

  test('SHARE', 'teammate can import instincts (dry-run)', () => {
    const result = execSync(
      `node "${CLI_PATH}" import "${shareFile}" --dry-run`,
      {
        encoding: 'utf-8',
        env: { ...process.env, COPILOT_LEARNED_DIR: TEAMMATE_DIR },
        stdio: ['pipe', 'pipe', 'pipe']
      }
    );
    assert.ok(result.includes('NEW') || result.includes('DRY RUN'),
      `Dry run should show preview: ${result.substring(0, 200)}`);
    // Verify no files were created
    const inheritedDir = path.join(TEAMMATE_DIR, 'instincts', 'inherited');
    const hasFiles = fs.existsSync(inheritedDir) &&
      fs.readdirSync(inheritedDir).filter(f => f.endsWith('.yaml')).length > 0;
    assert.ok(!hasFiles, 'Dry run should NOT create files');
  });

  test('SHARE', 'teammate can import instincts (real)', () => {
    const result = execSync(
      `node "${CLI_PATH}" import "${shareFile}"`,
      {
        encoding: 'utf-8',
        env: { ...process.env, COPILOT_LEARNED_DIR: TEAMMATE_DIR },
        stdio: ['pipe', 'pipe', 'pipe']
      }
    );
    assert.ok(result.includes('Import complete') || result.includes('Added'),
      `Should show import success: ${result.substring(0, 200)}`);

    // Verify files exist
    const statusResult = execSync(
      `node "${CLI_PATH}" status`,
      {
        encoding: 'utf-8',
        env: { ...process.env, COPILOT_LEARNED_DIR: TEAMMATE_DIR },
        stdio: ['pipe', 'pipe', 'pipe']
      }
    );
    assert.ok(statusResult.includes('prefer-spread-operator'),
      'Teammate should see imported instincts');
  });

  // Cleanup teammate dir
  fs.rmSync(TEAMMATE_DIR, { recursive: true, force: true });

  // =============================================
  // PHASE 5: EVOLVE - Cluster into skill
  // =============================================
  console.log('\n-- Phase 5: EVOLVE (cluster into skill) --\n');

  // We need 3+ instincts in same domain for evolve to find clusters
  // We already have 2 in code-style, add a 3rd
  writeInstinct('personal', 'avoid-mutation', 'code-style', 0.85, 12,
    'User always corrects mutating code to immutable');

  test('EVOLVE', 'evolve identifies code-style cluster with 3 instincts', () => {
    const result = runCli('evolve');
    assert.ok(result.success, 'evolve should succeed with 4 instincts');
    assert.ok(result.output.includes('SKILL CANDIDATES'),
      `Should find skill candidates: ${result.output.substring(0, 300)}`);
    assert.ok(result.output.includes('code-style'),
      'Should identify code-style as a cluster');
  });

  test('EVOLVE', 'evolve shows cluster member count', () => {
    const result = runCli('evolve');
    // code-style has 3 instincts
    assert.ok(result.output.includes('3') || result.output.includes('Instincts:'),
      'Should show instinct count in cluster');
  });

  // =============================================
  // FINAL: Cleanup
  // =============================================
  cleanup();

  // Summary
  console.log(`\n${'='.repeat(50)}`);
  console.log('=== Test Results ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}\n`);

  if (failed === 0) {
    console.log('All phases passed:');
    console.log('  RED   -> No instincts = empty state');
    console.log('  GREEN -> First instinct created and visible');
    console.log('  GROW  -> Confidence increases with observations');
    console.log('  SHARE -> Export/import works between users');
    console.log('  EVOLVE-> 3+ same-domain instincts = skill candidate');
    console.log();
  }

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
