---
description: Cluster related instincts into higher-level skills, prompts, or agents.
---

# Evolve - Cluster Instincts into Skills/Prompts/Agents

Analyze all learned instincts and cluster related ones into higher-level structures that Copilot can use natively.

## Process

### 1. Load All Instincts

Read all instinct files from the learned directory:
- Windows: `%USERPROFILE%\.copilot\learned\instincts\personal\` and `inherited\`
- Unix/macOS: `~/.copilot/learned/instincts/personal/` and `inherited/`

Parse each `.yaml` file to extract id, trigger, confidence, domain, and content.

### 2. Group and Cluster

Group instincts by:
- **Domain similarity** (same domain tag)
- **Trigger pattern overlap** (similar trigger phrases)
- **Action sequence relationship** (instincts that form a workflow)

A cluster needs **3+ related instincts** to be considered for evolution.

### 3. Determine Evolution Type

For each cluster, determine the appropriate output type:

#### -> Prompt (User-Invoked Actions)
When instincts describe actions a user would explicitly request:
- Multiple instincts about "when user asks to..."
- Instincts with triggers like "when creating a new X"
- Instincts that follow a repeatable sequence

Example cluster: `new-table-migration`, `update-schema`, `regenerate-types`
Result: `/new-table` prompt

#### -> Skill (Auto-Triggered Behaviors)
When instincts describe behaviors that should happen automatically:
- Pattern-matching triggers
- Error handling responses
- Code style enforcement

Example cluster: `prefer-functional`, `use-immutable`, `avoid-classes`
Result: `functional-patterns` skill

#### -> Agent (Complex Multi-Step Processes)
When instincts describe complex processes that benefit from isolation:
- Debugging workflows
- Refactoring sequences
- Research tasks

Example cluster: `debug-check-logs`, `debug-isolate`, `debug-reproduce`, `debug-verify`
Result: `debugger` agent

### 4. Generate Output

Save evolved structures to the learned directory:

**Prompt** -> `~/.copilot/learned/evolved/prompts/<name>.prompt.md`:
```markdown
---
description: [Generated from clustered instincts]
evolved_from: [list of source instinct IDs]
---

# [Name]

[Generated content based on clustered instincts]
```

**Skill** -> `~/.copilot/learned/evolved/skills/<name>/SKILL.md`:
```markdown
---
name: [skill-name]
description: [Generated description]
evolved_from: [list of source instinct IDs]
---

# [Skill Name]

[Generated content based on clustered instincts]
```

**Agent** -> `~/.copilot/learned/evolved/agents/<name>.agent.md`:
```markdown
---
description: [Generated description]
evolved_from: [list of source instinct IDs]
---

# [Agent Name]

[Generated content based on clustered instincts]
```

### 5. Report Results

Display a summary:
```
Evolve Analysis
==================

Found N clusters ready for evolution:

## Cluster 1: [Name]
Instincts: [list]
Type: Prompt | Skill | Agent
Confidence: XX% (based on N observations)
Would create: [file path]

---
Confirm evolution? [list which to create]
```

## Options

- `--dry-run`: Preview clusters without creating files
- `--domain <name>`: Only evolve instincts in specified domain
- `--threshold <n>`: Minimum instincts required to form cluster (default: 3)

## Guidelines

- Only evolve clusters with average confidence >= 0.5
- Link evolved structures back to source instincts in frontmatter
- Create the output directories if they do not exist
- Ask user to confirm before creating files
