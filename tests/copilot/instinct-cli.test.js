/**
 * Unit tests for scripts/copilot/instinct-cli.js
 *
 * Run with: node tests/copilot/instinct-cli.test.js
 */

'use strict';

const assert = require('assert');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Set up isolated temp dir BEFORE requiring the module
const TEST_DIR = path.join(os.tmpdir(), `instinct-cli-test-${Date.now()}`);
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

function writeInstinctFile(dir, filename, content) {
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, content, 'utf-8');
  return filePath;
}

function createSampleInstinct(id, domain, confidence) {
  return [
    '---',
    `id: ${id}`,
    `trigger: "when testing ${id}"`,
    `confidence: ${confidence}`,
    `domain: "${domain}"`,
    `source: "session-observation"`,
    `created: "2025-01-01"`,
    `observations: 3`,
    '---',
    '',
    `# ${id}`,
    '',
    '## Action',
    `Apply ${id} pattern.`,
    '',
    '## Evidence',
    `- Test evidence for ${id}`,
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
// Tests
// -----------------------------------------------

function runTests() {
  console.log('\n=== Testing instinct-cli.js ===\n');

  let passed = 0;
  let failed = 0;

  // --- parseInstinctContent ---
  console.log('parseInstinctContent:');

  if (test('parses valid YAML frontmatter + markdown content', () => {
    const content = createSampleInstinct('test-parse', 'code-style', 0.7);
    const result = cli.parseInstinctContent(content);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].id, 'test-parse');
    assert.strictEqual(result[0].domain, 'code-style');
    assert.strictEqual(result[0].trigger, 'when testing test-parse');
    assert.ok(result[0].content.includes('## Action'));
  })) passed++; else failed++;

  if (test('handles multiple instincts in one file', () => {
    const content =
      createSampleInstinct('multi-1', 'testing', 0.5) +
      '\n' +
      createSampleInstinct('multi-2', 'debugging', 0.8);
    const result = cli.parseInstinctContent(content);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].id, 'multi-1');
    assert.strictEqual(result[1].id, 'multi-2');
  })) passed++; else failed++;

  if (test('returns empty array for empty input', () => {
    const result = cli.parseInstinctContent('');
    assert.strictEqual(result.length, 0);
  })) passed++; else failed++;

  if (test('returns empty array for invalid input', () => {
    const result = cli.parseInstinctContent('just some random text\nwithout frontmatter');
    // Should have no instincts with id
    const withId = result.filter(r => r.id);
    assert.strictEqual(withId.length, 0);
  })) passed++; else failed++;

  if (test('handles Windows CRLF line endings (regression)', () => {
    // Files created by Copilot CLI on Windows use \r\n - parser must normalize
    const lf = createSampleInstinct('crlf-test', 'debugging', 0.7);
    const crlf = lf.replace(/\n/g, '\r\n');
    const result = cli.parseInstinctContent(crlf);
    assert.strictEqual(result.length, 1, 'Should parse CRLF file as 1 instinct');
    assert.strictEqual(result[0].id, 'crlf-test');
    assert.strictEqual(result[0].confidence, 0.7);
  })) passed++; else failed++;

  if (test('correctly parses confidence as number', () => {
    const content = createSampleInstinct('conf-test', 'testing', 0.85);
    const result = cli.parseInstinctContent(content);
    assert.strictEqual(typeof result[0].confidence, 'number');
    assert.strictEqual(result[0].confidence, 0.85);
  })) passed++; else failed++;

  if (test('correctly parses observations as number', () => {
    const content = createSampleInstinct('obs-test', 'testing', 0.5);
    const result = cli.parseInstinctContent(content);
    assert.strictEqual(typeof result[0].observations, 'number');
    assert.strictEqual(result[0].observations, 3);
  })) passed++; else failed++;

  // --- loadAllInstincts ---
  console.log('\nloadAllInstincts:');

  if (test('returns empty when dirs are empty', () => {
    cleanTestDirs();
    setupTestDirs();
    const result = cli.loadAllInstincts();
    assert.strictEqual(result.length, 0);
  })) passed++; else failed++;

  if (test('loads from personal and inherited dirs', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'a.yaml', createSampleInstinct('personal-a', 'testing', 0.7));
    writeInstinctFile(p.INHERITED_DIR, 'b.yaml', createSampleInstinct('inherited-b', 'debugging', 0.6));
    const result = cli.loadAllInstincts();
    assert.strictEqual(result.length, 2);
    const ids = result.map(r => r.id).sort();
    assert.deepStrictEqual(ids, ['inherited-b', 'personal-a']);
    const personalItem = result.find(r => r.id === 'personal-a');
    assert.strictEqual(personalItem._source_type, 'personal');
    const inheritedItem = result.find(r => r.id === 'inherited-b');
    assert.strictEqual(inheritedItem._source_type, 'inherited');
  })) passed++; else failed++;

  // --- cmdStatus ---
  console.log('\ncmdStatus:');

  if (test('outputs nothing-found message for empty state', () => {
    cleanTestDirs();
    setupTestDirs();
    const output = captureConsole(() => cli.cmdStatus({}));
    assert.ok(output.includes('No instincts found'), `Expected "No instincts found" in: ${output}`);
  })) passed++; else failed++;

  if (test('displays instincts grouped by domain', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'a.yaml', createSampleInstinct('style-a', 'code-style', 0.7));
    writeInstinctFile(p.PERSONAL_DIR, 'b.yaml', createSampleInstinct('test-b', 'testing', 0.8));
    const output = captureConsole(() => cli.cmdStatus({}));
    assert.ok(output.includes('CODE-STYLE'), `Expected CODE-STYLE in output`);
    assert.ok(output.includes('TESTING'), `Expected TESTING in output`);
    assert.ok(output.includes('style-a'), `Expected style-a in output`);
    assert.ok(output.includes('test-b'), `Expected test-b in output`);
  })) passed++; else failed++;

  if (test('filters by --domain flag', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'a.yaml', createSampleInstinct('style-a', 'code-style', 0.7));
    writeInstinctFile(p.PERSONAL_DIR, 'b.yaml', createSampleInstinct('test-b', 'testing', 0.8));
    const output = captureConsole(() => cli.cmdStatus({ domain: 'testing' }));
    assert.ok(output.includes('test-b'), `Expected test-b in filtered output`);
    assert.ok(!output.includes('style-a'), `Should NOT contain style-a in filtered output`);
  })) passed++; else failed++;

  // --- cmdImport ---
  console.log('\ncmdImport:');

  if (test('adds new instincts to inherited dir', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    const sourceFile = path.join(TEST_DIR, 'import-source.yaml');
    fs.writeFileSync(sourceFile, createSampleInstinct('new-import', 'testing', 0.6));
    captureConsole(() => cli.cmdImport({ source: sourceFile }));
    const imported = path.join(p.INHERITED_DIR, 'new-import.yaml');
    assert.ok(fs.existsSync(imported), `Expected file: ${imported}`);
    const content = fs.readFileSync(imported, 'utf-8');
    assert.ok(content.includes('id: new-import'));
  })) passed++; else failed++;

  if (test('skips duplicates with lower confidence', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'dup.yaml', createSampleInstinct('dup-test', 'testing', 0.8));
    const sourceFile = path.join(TEST_DIR, 'import-dup.yaml');
    fs.writeFileSync(sourceFile, createSampleInstinct('dup-test', 'testing', 0.5));
    const output = captureConsole(() => cli.cmdImport({ source: sourceFile }));
    assert.ok(output.includes('SKIP') || output.includes('Nothing to import'), `Expected skip message`);
  })) passed++; else failed++;

  if (test('updates duplicates with higher confidence', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'upd.yaml', createSampleInstinct('upd-test', 'testing', 0.5));
    const sourceFile = path.join(TEST_DIR, 'import-upd.yaml');
    fs.writeFileSync(sourceFile, createSampleInstinct('upd-test', 'testing', 0.9));
    const output = captureConsole(() => cli.cmdImport({ source: sourceFile }));
    assert.ok(output.includes('UPDATE'), `Expected UPDATE message in: ${output}`);
    const updated = path.join(p.INHERITED_DIR, 'upd-test.yaml');
    assert.ok(fs.existsSync(updated), `Expected updated file`);
  })) passed++; else failed++;

  if (test('dry-run makes no file changes', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    const sourceFile = path.join(TEST_DIR, 'import-dry.yaml');
    fs.writeFileSync(sourceFile, createSampleInstinct('dry-test', 'testing', 0.6));
    captureConsole(() => cli.cmdImport({ source: sourceFile, dryRun: true }));
    const files = fs.readdirSync(p.INHERITED_DIR);
    assert.strictEqual(files.filter(f => f.includes('dry-test')).length, 0, 'dry-run should not create files');
  })) passed++; else failed++;

  // --- cmdExport ---
  console.log('\ncmdExport:');

  if (test('writes valid export file', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'exp.yaml', createSampleInstinct('export-test', 'testing', 0.7));
    const outputFile = path.join(TEST_DIR, 'export-output.yaml');
    captureConsole(() => cli.cmdExport({ output: outputFile }));
    assert.ok(fs.existsSync(outputFile), 'Export file should exist');
    const content = fs.readFileSync(outputFile, 'utf-8');
    assert.ok(content.includes('export-test'), 'Export should contain instinct id');
    assert.ok(content.includes('confidence: 0.7'), 'Export should contain confidence');
  })) passed++; else failed++;

  if (test('filters by domain', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'a.yaml', createSampleInstinct('dom-a', 'testing', 0.7));
    writeInstinctFile(p.PERSONAL_DIR, 'b.yaml', createSampleInstinct('dom-b', 'code-style', 0.8));
    const outputFile = path.join(TEST_DIR, 'export-domain.yaml');
    captureConsole(() => cli.cmdExport({ output: outputFile, domain: 'testing' }));
    const content = fs.readFileSync(outputFile, 'utf-8');
    assert.ok(content.includes('dom-a'), 'Should include testing domain');
    assert.ok(!content.includes('dom-b'), 'Should NOT include code-style domain');
  })) passed++; else failed++;

  if (test('filters by min-confidence', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'low.yaml', createSampleInstinct('low-conf', 'testing', 0.3));
    writeInstinctFile(p.PERSONAL_DIR, 'high.yaml', createSampleInstinct('high-conf', 'testing', 0.9));
    const outputFile = path.join(TEST_DIR, 'export-conf.yaml');
    captureConsole(() => cli.cmdExport({ output: outputFile, minConfidence: 0.7 }));
    const content = fs.readFileSync(outputFile, 'utf-8');
    assert.ok(content.includes('high-conf'), 'Should include high confidence');
    assert.ok(!content.includes('low-conf'), 'Should NOT include low confidence');
  })) passed++; else failed++;

  // --- cmdEvolve ---
  console.log('\ncmdEvolve:');

  if (test('requires minimum 3 instincts', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'a.yaml', createSampleInstinct('evo-a', 'testing', 0.7));
    // cmdEvolve calls process.exit(1) when < 3 instincts, so we need to handle that
    let exitCalled = false;
    const originalExit = process.exit;
    process.exit = (code) => { exitCalled = true; };
    try {
      captureConsole(() => cli.cmdEvolve({}));
      assert.ok(exitCalled, 'Should call process.exit for < 3 instincts');
    } finally {
      process.exit = originalExit;
    }
  })) passed++; else failed++;

  if (test('identifies domain clusters with 3+ instincts', () => {
    cleanTestDirs();
    setupTestDirs();
    const p = cli.getPaths();
    writeInstinctFile(p.PERSONAL_DIR, 'a.yaml', createSampleInstinct('cluster-a', 'testing', 0.7));
    writeInstinctFile(p.PERSONAL_DIR, 'b.yaml', createSampleInstinct('cluster-b', 'testing', 0.8));
    writeInstinctFile(p.PERSONAL_DIR, 'c.yaml', createSampleInstinct('cluster-c', 'testing', 0.6));
    const output = captureConsole(() => cli.cmdEvolve({}));
    assert.ok(output.includes('SKILL CANDIDATES'), `Expected SKILL CANDIDATES in: ${output}`);
    assert.ok(output.includes('testing'), `Expected testing cluster`);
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
