/**
 * Integration tests for continuous learning flow
 *
 * Tests the full round-trip: create -> status -> export -> import -> evolve
 *
 * Run with: node tests/copilot/learning-flow.test.js
 */

'use strict';

const assert = require('assert');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Set up isolated temp dir BEFORE requiring the module
const TEST_DIR = path.join(os.tmpdir(), `learning-flow-test-${Date.now()}`);
process.env.COPILOT_LEARNED_DIR = TEST_DIR;

const cli = require('../../scripts/copilot/instinct-cli');

// -----------------------------------------------
// Test helpers
// -----------------------------------------------

function test(name, fn) {
  try {
    fn();
    console.log(`  + ${name}`);
    return true;
  } catch (err) {
    console.log(`  x ${name}`);
    console.log(`    Error: ${err.message}`);
    return false;
  }
}

function setupTestDirs() {
  const p = cli.getPaths();
  cli.ensureDir(p.PERSONAL_DIR);
  cli.ensureDir(p.INHERITED_DIR);
  cli.ensureDir(p.EVOLVED_SKILLS_DIR);
  cli.ensureDir(p.EVOLVED_PROMPTS_DIR);
  cli.ensureDir(p.EVOLVED_AGENTS_DIR);
}

function cleanTestDirs() {
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
}

function createInstinctYaml(id, domain, confidence, observations) {
  return [
    '---',
    `id: ${id}`,
    `trigger: "when ${id} applies"`,
    `confidence: ${confidence}`,
    `domain: "${domain}"`,
    `source: "session-observation"`,
    `created: "2025-01-15"`,
    `last_validated: "2025-01-20"`,
    `observations: ${observations || 1}`,
    '---',
    '',
    `# ${id.replace(/-/g, ' ')}`,
    '',
    '## Action',
    `Apply the ${id} pattern consistently.`,
    '',
    '## Evidence',
    `- Observed ${observations || 1} times in sessions`,
    `- Domain: ${domain}`,
    ''
  ].join('\n');
}

function captureConsole(fn) {
  const logs = [];
  const original = console.log;
  console.log = (...args) => logs.push(args.join(' '));
  try {
    fn();
  } finally {
    console.log = original;
  }
  return logs.join('\n');
}

// -----------------------------------------------
// Integration Tests
// -----------------------------------------------

function runTests() {
  console.log('\n=== Testing learning-flow (integration) ===\n');

  let passed = 0;
  let failed = 0;

  // --- Round-trip test ---
  console.log('Round-trip flow:');

  if (test('create -> status -> export -> import -> verify', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();

    // Step 1: Create instinct files (simulating what /learn would do)
    const instinct1 = createInstinctYaml('use-spread-operator', 'code-style', 0.7, 4);
    const instinct2 = createInstinctYaml('test-first-tdd', 'testing', 0.9, 8);
    fs.writeFileSync(path.join(p.PERSONAL_DIR, 'use-spread-operator.yaml'), instinct1);
    fs.writeFileSync(path.join(p.PERSONAL_DIR, 'test-first-tdd.yaml'), instinct2);

    // Step 2: Verify status shows them
    const statusOutput = captureConsole(() => cli.cmdStatus({}));
    assert.ok(statusOutput.includes('use-spread-operator'), 'Status should show instinct 1');
    assert.ok(statusOutput.includes('test-first-tdd'), 'Status should show instinct 2');
    assert.ok(statusOutput.includes('2 total'), 'Status should show 2 total');

    // Step 3: Export to a separate location that won't be cleaned
    const exportDir = path.join(os.tmpdir(), `learning-flow-export-${Date.now()}`);
    fs.mkdirSync(exportDir, { recursive: true });
    const exportFile = path.join(exportDir, 'roundtrip-export.yaml');
    captureConsole(() => cli.cmdExport({ output: exportFile }));
    assert.ok(fs.existsSync(exportFile), 'Export file should exist');
    const exportContent = fs.readFileSync(exportFile, 'utf-8');
    assert.ok(exportContent.includes('use-spread-operator'), 'Export should contain instinct 1');
    assert.ok(exportContent.includes('test-first-tdd'), 'Export should contain instinct 2');

    // Step 4: Import to a fresh directory
    cleanTestDirs();
    setupTestDirs();
    captureConsole(() => cli.cmdImport({ source: exportFile }));

    // Step 5: Verify imported instincts
    const imported = cli.loadAllInstincts();
    assert.strictEqual(imported.length, 2, `Expected 2 imported, got ${imported.length}`);
    const ids = imported.map(i => i.id).sort();
    assert.deepStrictEqual(ids, ['test-first-tdd', 'use-spread-operator']);

    // Cleanup export dir
    fs.rmSync(exportDir, { recursive: true, force: true });
  })) passed++; else failed++;

  // --- Confidence update test ---
  console.log('\nConfidence update:');

  if (test('higher confidence import updates existing instinct', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();

    // Create initial instinct with low confidence
    const initial = createInstinctYaml('evolving-pattern', 'workflow', 0.4, 2);
    fs.writeFileSync(path.join(p.PERSONAL_DIR, 'evolving-pattern.yaml'), initial);

    // Verify initial state
    let instincts = cli.loadAllInstincts();
    const initialInst = instincts.find(i => i.id === 'evolving-pattern');
    assert.strictEqual(initialInst.confidence, 0.4, 'Initial confidence should be 0.4');

    // Import updated version with higher confidence
    const updated = createInstinctYaml('evolving-pattern', 'workflow', 0.85, 7);
    const importFile = path.join(TEST_DIR, 'update-import.yaml');
    fs.writeFileSync(importFile, updated);
    captureConsole(() => cli.cmdImport({ source: importFile }));

    // Verify the imported version exists with higher confidence
    instincts = cli.loadAllInstincts();
    const updatedInstincts = instincts.filter(i => i.id === 'evolving-pattern');
    // Should have 2 copies: personal (0.4) + inherited (0.85)
    const highConf = updatedInstincts.find(i => i.confidence >= 0.8);
    assert.ok(highConf, 'Should have a high-confidence version after import');
    assert.strictEqual(highConf.confidence, 0.85, 'Updated confidence should be 0.85');
  })) passed++; else failed++;

  // --- Multi-domain evolve test ---
  console.log('\nMulti-domain evolve:');

  if (test('creates clusters from 3+ domains with 3+ instincts each', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();

    // Create 3 instincts per domain across 3 domains
    const domains = ['code-style', 'testing', 'debugging'];
    for (const domain of domains) {
      for (let i = 1; i <= 3; i++) {
        const id = `${domain}-pattern-${i}`;
        const yaml = createInstinctYaml(id, domain, 0.5 + (i * 0.1), i * 2);
        fs.writeFileSync(path.join(p.PERSONAL_DIR, `${id}.yaml`), yaml);
      }
    }

    // Verify evolve finds clusters
    const output = captureConsole(() => cli.cmdEvolve({}));
    assert.ok(output.includes('9 instincts'), `Expected 9 instincts in: ${output}`);
    assert.ok(output.includes('SKILL CANDIDATES'), 'Should find skill candidates');

    // Each domain should be identified as a cluster
    for (const domain of domains) {
      assert.ok(output.includes(domain), `Should identify ${domain} cluster`);
    }
  })) passed++; else failed++;

  // --- Export/import field preservation ---
  console.log('\nField preservation:');

  if (test('export/import preserves id, trigger, confidence, domain, observations', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();

    // Create instinct with specific fields
    const original = createInstinctYaml('field-preserve', 'api-design', 0.73, 5);
    fs.writeFileSync(path.join(p.PERSONAL_DIR, 'field-preserve.yaml'), original);

    // Export
    const exportDir2 = path.join(os.tmpdir(), `learning-flow-field-${Date.now()}`);
    fs.mkdirSync(exportDir2, { recursive: true });
    const exportFile = path.join(exportDir2, 'field-export.yaml');
    captureConsole(() => cli.cmdExport({ output: exportFile }));

    // Parse exported content
    const exportContent = fs.readFileSync(exportFile, 'utf-8');
    const exported = cli.parseInstinctContent(exportContent);
    assert.strictEqual(exported.length, 1, 'Should export 1 instinct');

    const exp = exported[0];
    assert.strictEqual(exp.id, 'field-preserve', 'id preserved');
    assert.strictEqual(exp.trigger, 'when field-preserve applies', 'trigger preserved');
    assert.strictEqual(exp.confidence, 0.73, 'confidence preserved');
    assert.strictEqual(exp.domain, 'api-design', 'domain preserved');
    assert.strictEqual(exp.observations, 5, 'observations preserved');

    // Import to fresh dir and verify again
    cleanTestDirs();
    setupTestDirs();
    captureConsole(() => cli.cmdImport({ source: exportFile }));

    const imported = cli.loadAllInstincts();
    assert.strictEqual(imported.length, 1, 'Should import 1 instinct');

    const imp = imported[0];
    assert.strictEqual(imp.id, 'field-preserve', 'id preserved after import');
    assert.strictEqual(imp.confidence, 0.73, 'confidence preserved after import');
    assert.strictEqual(imp.domain, 'api-design', 'domain preserved after import');

    // Cleanup export dir
    fs.rmSync(exportDir2, { recursive: true, force: true });
  })) passed++; else failed++;

  // --- Cleanup ---
  cleanTestDirs();

  // Summary
  console.log('\n=== Test Results ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}\n`);

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
