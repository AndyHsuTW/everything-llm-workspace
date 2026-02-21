---
description: Manage eval-driven development workflow. Define, check, and report on feature evals.
agent: agent
tools: ['codebase', 'search', 'editFiles', 'runInTerminal']
---

# Eval Command

Manage eval-driven development workflow.

## Actions

### Define Evals
Create a new eval definition with capability evals, regression evals, and success criteria.

### Check Evals
Run evals for a feature:
1. Attempt to verify each criterion
2. Record PASS/FAIL
3. Report current status

### Report Evals
Generate comprehensive eval report with pass rates and recommendations.

## Eval Template

```markdown
## EVAL: feature-name

### Capability Evals
- [ ] [Description of capability 1]
- [ ] [Description of capability 2]

### Regression Evals
- [ ] [Existing behavior 1 still works]
- [ ] [Existing behavior 2 still works]

### Success Criteria
- pass@3 > 90% for capability evals
- pass^3 = 100% for regression evals
```

## Action: ${input:action_and_feature}

Options: `define <feature>`, `check <feature>`, `report <feature>`, `list`
