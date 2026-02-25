#!/usr/bin/env node
/**
 * Instinct CLI for Copilot Continuous Learning
 *
 * Cross-platform Node.js port of the Python instinct-cli.py.
 *
 * Commands:
 *   status   - Show all instincts and their status
 *   import   - Import instincts from file
 *   export   - Export instincts to file
 *   evolve   - Cluster instincts into skills/prompts/agents
 *
 * Usage:
 *   node instinct-cli.js status
 *   node instinct-cli.js import <file>
 *   node instinct-cli.js export [--output <file>] [--domain <name>]
 *   node instinct-cli.js evolve [--generate]
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

// -----------------------------------------------
// Configuration (override via COPILOT_LEARNED_DIR env var for testing)
// -----------------------------------------------

function getLearnedDir() {
  return process.env.COPILOT_LEARNED_DIR || path.join(os.homedir(), '.copilot', 'learned');
}

function getPaths() {
  const learnedDir = getLearnedDir();
  const instinctsDir = path.join(learnedDir, 'instincts');
  return {
    LEARNED_DIR: learnedDir,
    INSTINCTS_DIR: instinctsDir,
    PERSONAL_DIR: path.join(instinctsDir, 'personal'),
    INHERITED_DIR: path.join(instinctsDir, 'inherited'),
    EVOLVED_DIR: path.join(learnedDir, 'evolved'),
    EVOLVED_SKILLS_DIR: path.join(learnedDir, 'evolved', 'skills'),
    EVOLVED_PROMPTS_DIR: path.join(learnedDir, 'evolved', 'prompts'),
    EVOLVED_AGENTS_DIR: path.join(learnedDir, 'evolved', 'agents'),
  };
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function ensureAllDirs() {
  const p = getPaths();
  for (const dir of [p.PERSONAL_DIR, p.INHERITED_DIR, p.EVOLVED_SKILLS_DIR, p.EVOLVED_PROMPTS_DIR, p.EVOLVED_AGENTS_DIR]) {
    ensureDir(dir);
  }
}

// -----------------------------------------------
// YAML-like Instinct Parser
// -----------------------------------------------

function parseInstinctContent(content) {
  const instincts = [];
  // Normalize CRLF to LF so the parser works on Windows-created files
  const blocks = content.replace(/\r\n/g, '\n').split(/\n---\n/);

  let i = 0;
  while (i < blocks.length) {
    const block = blocks[i].trim();
    if (!block) { i++; continue; }

    // Check if this block looks like frontmatter (has key: value lines)
    const lines = block.split('\n');
    const meta = {};
    let isFrontmatter = false;

    for (const line of lines) {
      const match = line.match(/^(\w[\w_-]*)\s*:\s*(.+)$/);
      if (match) {
        isFrontmatter = true;
        const key = match[1].trim();
        let value = match[2].trim().replace(/^["']|["']$/g, '');
        if (key === 'confidence' || key === 'observations') {
          value = parseFloat(value);
        }
        meta[key] = value;
      }
    }

    if (isFrontmatter && meta.id) {
      // Next block is content
      const contentBlock = (i + 1 < blocks.length) ? blocks[i + 1].trim() : '';
      meta.content = contentBlock;
      instincts.push(meta);
      i += 2;
    } else {
      // Not frontmatter, might be content of previous or standalone
      if (instincts.length > 0 && !instincts[instincts.length - 1].content) {
        instincts[instincts.length - 1].content = block;
      }
      i++;
    }
  }

  return instincts;
}

function parseInstinctFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return parseInstinctContent(content);
  } catch {
    return [];
  }
}

function loadAllInstincts() {
  const instincts = [];
  const p = getPaths();

  for (const [dir, sourceType] of [[p.PERSONAL_DIR, 'personal'], [p.INHERITED_DIR, 'inherited']]) {
    if (!fs.existsSync(dir)) continue;

    const files = fs.readdirSync(dir).filter(f => f.endsWith('.yaml') || f.endsWith('.yml'));
    for (const file of files) {
      const filePath = path.join(dir, file);
      const parsed = parseInstinctFile(filePath);
      for (const inst of parsed) {
        inst._source_file = filePath;
        inst._source_type = sourceType;
      }
      instincts.push(...parsed);
    }
  }

  return instincts;
}

// -----------------------------------------------
// Status Command
// -----------------------------------------------

function cmdStatus(args) {
  const instincts = loadAllInstincts();
  const p = getPaths();

  if (instincts.length === 0) {
    console.log('No instincts found.\n');
    console.log('To start learning, run /continuous-learning and select "learn".\n');
    console.log('Instinct directories:');
    console.log(`  Personal:  ${p.PERSONAL_DIR}`);
    console.log(`  Inherited: ${p.INHERITED_DIR}`);
    return;
  }

  // Filter by domain if specified
  const domainFilter = args.domain;
  const filtered = domainFilter
    ? instincts.filter(i => (i.domain || 'general') === domainFilter)
    : instincts;

  // Group by domain
  const byDomain = {};
  for (const inst of filtered) {
    const domain = inst.domain || 'general';
    if (!byDomain[domain]) byDomain[domain] = [];
    byDomain[domain].push(inst);
  }

  const personal = filtered.filter(i => i._source_type === 'personal');
  const inherited = filtered.filter(i => i._source_type === 'inherited');

  console.log(`\n${'='.repeat(60)}`);
  console.log(`  INSTINCT STATUS - ${filtered.length} total`);
  console.log(`${'='.repeat(60)}\n`);
  console.log(`  Personal:  ${personal.length}`);
  console.log(`  Inherited: ${inherited.length}\n`);

  const domains = Object.keys(byDomain).sort();
  for (const domain of domains) {
    const domainInstincts = byDomain[domain];
    domainInstincts.sort((a, b) => (b.confidence || 0.5) - (a.confidence || 0.5));

    console.log(`## ${domain.toUpperCase()} (${domainInstincts.length})\n`);

    for (const inst of domainInstincts) {
      const conf = inst.confidence || 0.5;
      const filled = Math.round(conf * 10);
      const bar = '\u2588'.repeat(filled) + '\u2591'.repeat(10 - filled);
      const pct = Math.round(conf * 100);

      console.log(`  ${bar} ${String(pct).padStart(3)}%  ${inst.id || 'unnamed'}`);
      console.log(`              trigger: ${inst.trigger || 'unknown'}`);

      // Extract action from content
      const content = inst.content || '';
      const actionMatch = content.match(/## Action\s*\n\s*(.+?)(?:\n\n|\n##|$)/s);
      if (actionMatch) {
        const action = actionMatch[1].trim().split('\n')[0];
        const truncated = action.length > 60 ? action.substring(0, 60) + '...' : action;
        console.log(`              action: ${truncated}`);
      }

      console.log();
    }
  }

  // Check evolved structures
  const evolvedCounts = { skills: 0, prompts: 0, agents: 0 };
  for (const [dir, key] of [[p.EVOLVED_SKILLS_DIR, 'skills'], [p.EVOLVED_PROMPTS_DIR, 'prompts'], [p.EVOLVED_AGENTS_DIR, 'agents']]) {
    if (fs.existsSync(dir)) {
      evolvedCounts[key] = fs.readdirSync(dir).filter(f => !f.startsWith('.')).length;
    }
  }

  const totalEvolved = evolvedCounts.skills + evolvedCounts.prompts + evolvedCounts.agents;
  if (totalEvolved > 0) {
    console.log('## EVOLVED STRUCTURES\n');
    console.log(`  Skills:  ${evolvedCounts.skills}`);
    console.log(`  Prompts: ${evolvedCounts.prompts}`);
    console.log(`  Agents:  ${evolvedCounts.agents}`);
  }

  console.log(`\n${'='.repeat(60)}\n`);
}

// -----------------------------------------------
// Import Command
// -----------------------------------------------

function cmdImport(args) {
  const source = args.source;
  if (!source) {
    console.error('Error: source file path required');
    console.error('Usage: node instinct-cli.js import <file>');
    process.exit(1);
  }

  const sourcePath = path.resolve(source);
  if (!fs.existsSync(sourcePath)) {
    console.error(`File not found: ${sourcePath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(sourcePath, 'utf-8');
  const newInstincts = parseInstinctContent(content);

  if (newInstincts.length === 0) {
    console.log('No valid instincts found in source.');
    process.exit(1);
  }

  console.log(`\nFound ${newInstincts.length} instincts to import.\n`);

  const existing = loadAllInstincts();
  const existingIds = new Set(existing.map(i => i.id));

  const toAdd = [];
  const toUpdate = [];
  const duplicates = [];

  const minConf = args.minConfidence || 0;

  for (const inst of newInstincts) {
    if ((inst.confidence || 0.5) < minConf) continue;

    if (existingIds.has(inst.id)) {
      const existingInst = existing.find(e => e.id === inst.id);
      if (existingInst && (inst.confidence || 0) > (existingInst.confidence || 0)) {
        toUpdate.push(inst);
      } else {
        duplicates.push(inst);
      }
    } else {
      toAdd.push(inst);
    }
  }

  if (toAdd.length > 0) {
    console.log(`NEW (${toAdd.length}):`);
    for (const inst of toAdd) {
      console.log(`  + ${inst.id} (confidence: ${(inst.confidence || 0.5).toFixed(2)})`);
    }
  }

  if (toUpdate.length > 0) {
    console.log(`\nUPDATE (${toUpdate.length}):`);
    for (const inst of toUpdate) {
      console.log(`  ~ ${inst.id} (confidence: ${(inst.confidence || 0.5).toFixed(2)})`);
    }
  }

  if (duplicates.length > 0) {
    console.log(`\nSKIP (${duplicates.length}):`);
    for (const inst of duplicates.slice(0, 5)) {
      console.log(`  - ${inst.id}`);
    }
    if (duplicates.length > 5) {
      console.log(`  ... and ${duplicates.length - 5} more`);
    }
  }

  if (args.dryRun) {
    console.log('\n[DRY RUN] No changes made.');
    return;
  }

  if (toAdd.length === 0 && toUpdate.length === 0) {
    console.log('\nNothing to import.');
    return;
  }

  // Write imports
  const p = getPaths();
  ensureDir(p.INHERITED_DIR);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
  const sourceName = path.basename(source, path.extname(source));

  for (const inst of [...toAdd, ...toUpdate]) {
    const outputFile = path.join(p.INHERITED_DIR, `${inst.id}.yaml`);
    const today = new Date().toISOString().substring(0, 10);

    let output = '---\n';
    output += `id: ${inst.id}\n`;
    output += `trigger: "${inst.trigger || 'unknown'}"\n`;
    output += `confidence: ${inst.confidence || 0.5}\n`;
    output += `domain: ${inst.domain || 'general'}\n`;
    output += `source: inherited\n`;
    output += `imported_from: "${source}"\n`;
    output += `imported_at: "${new Date().toISOString()}"\n`;
    output += `observations: ${inst.observations || 1}\n`;
    output += '---\n\n';
    output += (inst.content || `# ${inst.id}\n\n## Action\n${inst.action || 'Unknown action'}`) + '\n';

    fs.writeFileSync(outputFile, output);
  }

  console.log(`\nImport complete!`);
  console.log(`  Added: ${toAdd.length}`);
  console.log(`  Updated: ${toUpdate.length}`);
  console.log(`  Skipped: ${duplicates.length}`);
  console.log(`  Saved to: ${p.INHERITED_DIR}`);
}

// -----------------------------------------------
// Export Command
// -----------------------------------------------

function cmdExport(args) {
  let instincts = loadAllInstincts();

  if (instincts.length === 0) {
    console.log('No instincts to export.');
    process.exit(1);
  }

  if (args.domain) {
    instincts = instincts.filter(i => (i.domain || 'general') === args.domain);
  }

  if (args.minConfidence) {
    instincts = instincts.filter(i => (i.confidence || 0.5) >= args.minConfidence);
  }

  if (instincts.length === 0) {
    console.log('No instincts match the criteria.');
    process.exit(1);
  }

  const today = new Date().toISOString().substring(0, 10);
  let output = `# Instincts Export\n`;
  output += `# Generated: ${today}\n`;
  output += `# Total: ${instincts.length}\n\n`;
  output += `version: "2.0"\n`;
  output += `exported_by: "copilot-continuous-learning"\n`;
  output += `export_date: "${new Date().toISOString()}"\n\n`;

  for (const inst of instincts) {
    output += '---\n';
    output += `id: ${inst.id}\n`;
    if (inst.trigger) output += `trigger: "${inst.trigger}"\n`;
    output += `confidence: ${inst.confidence || 0.5}\n`;
    output += `domain: ${inst.domain || 'general'}\n`;
    if (inst.observations) output += `observations: ${inst.observations}\n`;
    output += '---\n\n';
    output += (inst.content || '') + '\n\n';
  }

  if (args.output) {
    fs.writeFileSync(args.output, output);
    console.log(`Exported ${instincts.length} instincts to ${args.output}`);
  } else {
    const defaultFile = `instincts-export-${today.replace(/-/g, '')}.yaml`;
    fs.writeFileSync(defaultFile, output);
    console.log(`Exported ${instincts.length} instincts to ${defaultFile}`);
  }
}

// -----------------------------------------------
// Evolve Command
// -----------------------------------------------

function cmdEvolve(args) {
  const instincts = loadAllInstincts();

  if (instincts.length < 3) {
    console.log(`Need at least 3 instincts to analyze patterns.`);
    console.log(`Currently have: ${instincts.length}`);
    process.exit(1);
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log(`  EVOLVE ANALYSIS - ${instincts.length} instincts`);
  console.log(`${'='.repeat(60)}\n`);

  // Group by domain
  const byDomain = {};
  for (const inst of instincts) {
    const domain = inst.domain || 'general';
    if (!byDomain[domain]) byDomain[domain] = [];
    byDomain[domain].push(inst);
  }

  // Find clusters by domain
  const clusters = [];
  for (const [domain, domainInstincts] of Object.entries(byDomain)) {
    if (domainInstincts.length >= 3) {
      const avgConf = domainInstincts.reduce((sum, i) => sum + (i.confidence || 0.5), 0) / domainInstincts.length;
      clusters.push({
        name: domain,
        instincts: domainInstincts,
        avgConfidence: avgConf,
        domain
      });
    }
  }

  // High-confidence instincts
  const highConf = instincts.filter(i => (i.confidence || 0) >= 0.8);
  console.log(`High confidence instincts (>=80%): ${highConf.length}`);
  console.log(`Potential clusters found: ${clusters.length}\n`);

  if (clusters.length > 0) {
    console.log('## SKILL CANDIDATES\n');
    clusters.sort((a, b) => b.instincts.length - a.instincts.length || b.avgConfidence - a.avgConfidence);

    for (let i = 0; i < Math.min(clusters.length, 5); i++) {
      const c = clusters[i];
      console.log(`${i + 1}. Cluster: "${c.name}"`);
      console.log(`   Instincts: ${c.instincts.length}`);
      console.log(`   Avg confidence: ${Math.round(c.avgConfidence * 100)}%`);
      console.log('   Members:');
      for (const inst of c.instincts.slice(0, 5)) {
        console.log(`     - ${inst.id}`);
      }
      console.log();
    }
  }

  // Workflow instincts as command candidates
  const workflowInstincts = instincts.filter(i => i.domain === 'workflow' && (i.confidence || 0) >= 0.7);
  if (workflowInstincts.length > 0) {
    console.log(`## PROMPT CANDIDATES (${workflowInstincts.length})\n`);
    for (const inst of workflowInstincts.slice(0, 5)) {
      const trigger = inst.trigger || 'unknown';
      const promptName = trigger.replace(/^when\s+/i, '').replace(/\s+/g, '-').substring(0, 20);
      console.log(`  /${promptName}`);
      console.log(`    From: ${inst.id}`);
      console.log(`    Confidence: ${Math.round((inst.confidence || 0.5) * 100)}%`);
      console.log();
    }
  }

  if (args.generate) {
    const p = getPaths();
    console.log('[Would generate evolved structures here]');
    console.log(`  Skills:  ${p.EVOLVED_SKILLS_DIR}`);
    console.log(`  Prompts: ${p.EVOLVED_PROMPTS_DIR}`);
    console.log(`  Agents:  ${p.EVOLVED_AGENTS_DIR}`);
  }

  console.log(`\n${'='.repeat(60)}\n`);
}

// -----------------------------------------------
// Argument Parsing
// -----------------------------------------------

function parseArgs() {
  const rawArgs = process.argv.slice(2);
  const command = rawArgs[0];
  const args = { command };

  for (let i = 1; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (arg === '--dry-run') {
      args.dryRun = true;
    } else if (arg === '--force') {
      args.force = true;
    } else if (arg === '--generate') {
      args.generate = true;
    } else if (arg === '--output' || arg === '-o') {
      args.output = rawArgs[++i];
    } else if (arg === '--domain') {
      args.domain = rawArgs[++i];
    } else if (arg === '--min-confidence') {
      args.minConfidence = parseFloat(rawArgs[++i]);
    } else if (!arg.startsWith('-')) {
      if (!args.source) args.source = arg;
    }
  }

  return args;
}

// -----------------------------------------------
// Main / Exports
// -----------------------------------------------

if (require.main === module) {
  ensureAllDirs();

  const args = parseArgs();

  switch (args.command) {
    case 'status':
      cmdStatus(args);
      break;
    case 'import':
      cmdImport(args);
      break;
    case 'export':
      cmdExport(args);
      break;
    case 'evolve':
      cmdEvolve(args);
      break;
    default:
      console.log('Instinct CLI for Copilot Continuous Learning\n');
      console.log('Commands:');
      console.log('  status                      Show all instincts');
      console.log('  import <file> [--dry-run]    Import instincts from file');
      console.log('  export [--output <file>]     Export instincts');
      console.log('  evolve [--generate]          Analyze and cluster instincts');
      console.log('\nOptions:');
      console.log('  --domain <name>              Filter by domain');
      console.log('  --min-confidence <n>         Minimum confidence threshold');
      console.log('  --dry-run                    Preview without changes');
      console.log('  --output, -o <file>          Output file path');
      process.exit(1);
  }
} else {
  module.exports = {
    getPaths,
    ensureDir,
    ensureAllDirs,
    parseInstinctContent,
    parseInstinctFile,
    loadAllInstincts,
    cmdStatus,
    cmdImport,
    cmdExport,
    cmdEvolve,
    parseArgs,
  };
}
