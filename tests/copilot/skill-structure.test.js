/**
 * Tests for .github/skills/continuous-learning/SKILL.md structure
 *
 * Validates the SKILL.md has all required sections for Copilot CLI.
 *
 * Run with: node tests/copilot/skill-structure.test.js
 */

'use strict';

const assert = require('assert');
const path = require('path');
const fs = require('fs');

const SKILL_PATH = path.join(__dirname, '..', '..', '.github', 'skills', 'continuous-learning', 'SKILL.md');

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

// -----------------------------------------------
// Tests
// -----------------------------------------------

function runTests() {
  console.log('\n=== Testing SKILL.md structure ===\n');

  let passed = 0;
  let failed = 0;

  const content = fs.readFileSync(SKILL_PATH, 'utf-8');

  // --- Frontmatter ---
  console.log('Frontmatter:');

  if (test('SKILL.md exists', () => {
    assert.ok(fs.existsSync(SKILL_PATH), `File not found: ${SKILL_PATH}`);
  })) passed++; else failed++;

  if (test('has valid frontmatter with name', () => {
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(match, 'Should have YAML frontmatter');
    assert.ok(match[1].includes('name:'), 'Frontmatter should contain name');
  })) passed++; else failed++;

  if (test('has valid frontmatter with description', () => {
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(match, 'Should have YAML frontmatter');
    assert.ok(match[1].includes('description:'), 'Frontmatter should contain description');
  })) passed++; else failed++;

  // --- Action sections ---
  console.log('\nAction sections:');

  const requiredActions = ['learn', 'status', 'evolve', 'export', 'import'];

  for (const action of requiredActions) {
    if (test(`contains "Action: ${action}" section`, () => {
      const pattern = new RegExp(`## Action: ${action}`, 'i');
      assert.ok(pattern.test(content), `Missing "## Action: ${action}" section`);
    })) passed++; else failed++;
  }

  // --- CLI commands ---
  console.log('\nCLI commands:');

  if (test('learn action has execution steps', () => {
    const learnSection = content.match(/## Action: learn([\s\S]*?)(?=\n## Action:|$)/i);
    assert.ok(learnSection, 'Should have learn section');
    assert.ok(learnSection[1].includes('Execution Steps') || learnSection[1].includes('### Execution'),
      'Learn section should have execution steps');
  })) passed++; else failed++;

  if (test('status action references CLI tool', () => {
    const statusSection = content.match(/## Action: status([\s\S]*?)(?=\n## Action:|$)/i);
    assert.ok(statusSection, 'Should have status section');
    assert.ok(statusSection[1].includes('instinct-cli.js status'),
      'Status section should reference instinct-cli.js status');
  })) passed++; else failed++;

  if (test('evolve action references CLI tool', () => {
    const evolveSection = content.match(/## Action: evolve([\s\S]*?)(?=\n## Action:|$)/i);
    assert.ok(evolveSection, 'Should have evolve section');
    assert.ok(evolveSection[1].includes('instinct-cli.js evolve'),
      'Evolve section should reference instinct-cli.js evolve');
  })) passed++; else failed++;

  if (test('export action references CLI tool', () => {
    const exportSection = content.match(/## Action: export([\s\S]*?)(?=\n## Action:|$)/i);
    assert.ok(exportSection, 'Should have export section');
    assert.ok(exportSection[1].includes('instinct-cli.js export'),
      'Export section should reference instinct-cli.js export');
  })) passed++; else failed++;

  if (test('import action references CLI tool', () => {
    const importSection = content.match(/## Action: import([\s\S]*?)(?=\n## Action:|$)/i);
    assert.ok(importSection, 'Should have import section');
    assert.ok(importSection[1].includes('instinct-cli.js import'),
      'Import section should reference instinct-cli.js import');
  })) passed++; else failed++;

  // --- YAML format spec ---
  console.log('\nFormat specification:');

  if (test('learn action contains YAML example with frontmatter', () => {
    const learnSection = content.match(/## Action: learn([\s\S]*?)(?=\n## Action:|$)/i);
    assert.ok(learnSection, 'Should have learn section');
    assert.ok(learnSection[1].includes('```yaml'), 'Should contain YAML code block');
    assert.ok(learnSection[1].includes('id:'), 'YAML example should have id field');
    assert.ok(learnSection[1].includes('confidence:'), 'YAML example should have confidence field');
    assert.ok(learnSection[1].includes('domain:'), 'YAML example should have domain field');
  })) passed++; else failed++;

  if (test('learn action contains storage path info', () => {
    const learnSection = content.match(/## Action: learn([\s\S]*?)(?=\n## Action:|$)/i);
    assert.ok(learnSection, 'Should have learn section');
    assert.ok(learnSection[1].includes('Storage path') || learnSection[1].includes('personal'),
      'Learn section should reference storage path');
  })) passed++; else failed++;

  // --- Confidence scoring ---
  console.log('\nConfidence scoring:');

  if (test('has confidence scoring table', () => {
    assert.ok(content.includes('Confidence Scoring'), 'Should have Confidence Scoring section');
    assert.ok(content.includes('0.3'), 'Should mention 0.3 threshold');
    assert.ok(content.includes('0.5'), 'Should mention 0.5 threshold');
    assert.ok(content.includes('0.7'), 'Should mention 0.7 threshold');
    assert.ok(content.includes('0.9'), 'Should mention 0.9 threshold');
  })) passed++; else failed++;

  if (test('has action menu table at top', () => {
    // Verify the skill starts with an action selection table
    const tableMatch = content.match(/\| Action \| Description \|/);
    assert.ok(tableMatch, 'Should have action menu table');
    for (const action of requiredActions) {
      assert.ok(content.includes(`**${action}**`), `Table should list ${action} action`);
    }
  })) passed++; else failed++;

  // --- Cleanup ---

  // Summary
  console.log('\n=== Test Results ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}\n`);

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
