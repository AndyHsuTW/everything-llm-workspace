---
description: Create or verify a checkpoint in your workflow using git.
agent: agent
tools: ['runInTerminal', 'codebase']
---

# Checkpoint Command

Create or verify a checkpoint in your workflow.

## Actions

### Create Checkpoint
1. Run verification to ensure current state is clean
2. Create a git stash or commit with checkpoint name
3. Report checkpoint created

### Verify Checkpoint
1. Compare current state to checkpoint
2. Report: files changed, test pass rate, coverage, build status

### List Checkpoints
Show all checkpoints with name, timestamp, git SHA, status

## Typical Workflow

```
[Start] --> checkpoint create "feature-start"
[Implement] --> checkpoint create "core-done"
[Test] --> checkpoint verify "core-done"
[Refactor] --> checkpoint create "refactor-done"
[PR] --> checkpoint verify "feature-start"
```

## Action: ${input:action}

Options: `create <name>`, `verify <name>`, `list`, `clear`
