---
description: Sequential agent workflow for complex tasks. Chains multiple agents (planner -> tdd-guide -> code-reviewer -> security-reviewer).
agent: agent
tools: ['codebase', 'search', 'editFiles', 'runInTerminal']
---

# Orchestrate Command

Sequential agent workflow for complex tasks.

## Workflow Types

### feature
Full feature implementation:
```
planner -> tdd-guide -> code-reviewer -> security-reviewer
```

### bugfix
Bug investigation and fix:
```
investigation -> tdd-guide -> code-reviewer
```

### refactor
Safe refactoring:
```
architect -> code-reviewer -> tdd-guide
```

### security
Security-focused review:
```
security-reviewer -> code-reviewer -> architect
```

## Execution Pattern

For each step in the workflow:
1. Perform the agent's task with context from previous step
2. Collect output as structured handoff document
3. Pass context to next step in chain
4. Aggregate results into final report

## Handoff Document Format

```markdown
## HANDOFF: [previous-step] -> [next-step]

### Context
[Summary of what was done]

### Findings
[Key discoveries or decisions]

### Files Modified
[List of files touched]

### Open Questions
[Unresolved items for next step]
```

## Task: ${input:workflow_and_description}

Specify workflow type and task description (e.g., "feature Add user authentication")
