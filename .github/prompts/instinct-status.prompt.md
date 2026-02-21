---
description: Show all learned instincts with confidence scores, grouped by domain.
---

# Instinct Status - View Learned Instincts

Display all learned instincts with their confidence scores, grouped by domain.

## Process

### 1. Locate Instinct Directory

Determine the storage path:
- Windows: `%USERPROFILE%\.copilot\learned\instincts\`
- Unix/macOS: `~/.copilot/learned/instincts/`

### 2. Read All Instincts

Read all `.yaml` files from both:
- `personal/` -- auto-learned instincts
- `inherited/` -- imported from others

Parse each file to extract: id, trigger, confidence, domain, source, observations, last_validated, and Action section.

### 3. Display Status

Group by domain and sort by confidence (highest first). Display in this format:

```
============================================================
  INSTINCT STATUS - N total
============================================================

  Personal:  X
  Inherited: Y

## CODE-STYLE (N instincts)

  ████████░░  80%  prefer-functional-style
              trigger: when writing new functions
              action: Use functional patterns over classes

  ██████░░░░  60%  use-path-aliases
              trigger: when importing modules
              action: Use @/ path aliases instead of relative imports

## TESTING (N instincts)

  █████████░  90%  test-first-workflow
              trigger: when adding new functionality
              action: Write test first, then implementation

---
Observations: N events logged
============================================================
```

### 4. Evolved Structures

Also check for evolved structures in:
- `evolved/skills/`
- `evolved/prompts/`
- `evolved/agents/`

If any exist, append:
```
## EVOLVED STRUCTURES

  Skills:  N
  Prompts: N
  Agents:  N
```

## Options

- `--domain <name>`: Filter by domain (code-style, testing, git, debugging, workflow, etc.)
- `--low-confidence`: Show only instincts with confidence < 0.5
- `--high-confidence`: Show only instincts with confidence >= 0.7

## If No Instincts Found

Display:
```
No instincts found.

To start learning, run /learn after solving a non-trivial problem.

Instinct directories:
  Personal:  [path]/instincts/personal/
  Inherited: [path]/instincts/inherited/
```
