---
description: Extract reusable patterns from current session and save as instincts with confidence scoring.
---

# Learn - Extract Reusable Patterns as Instincts

Analyze the current session and extract patterns worth saving as **instincts** -- atomic learned behaviors with confidence scoring.

## What to Extract

Look for these pattern types in the current session:

1. **Error Resolution** (`error_resolution`) - What error occurred? Root cause? Fix? Reusable?
2. **User Corrections** (`user_corrections`) - Did the user correct AI behavior? What was the preferred approach?
3. **Debugging Techniques** (`debugging_techniques`) - Non-obvious steps, tool combinations that worked
4. **Workarounds** (`workarounds`) - Library quirks, API limitations, version-specific fixes
5. **Project-Specific Patterns** (`project_specific`) - Codebase conventions, architecture decisions
6. **Tool Preferences** (`tool_preferences`) - Preferred tools, search-before-edit workflows
7. **Repeated Workflows** (`repeated_workflows`) - Multi-step sequences used multiple times

## Process

1. Review the current session conversation for extractable patterns
2. For each pattern found, determine:
   - **id**: kebab-case identifier (e.g., `prefer-functional-style`)
   - **trigger**: When this pattern applies (e.g., "when writing new functions")
   - **action**: What to do (e.g., "Use functional patterns over classes")
   - **confidence**: Initial score based on strength of evidence (0.3-0.9)
   - **domain**: Category tag (code-style, testing, git, debugging, workflow, api-design, security, etc.)
3. Check if similar instincts already exist in the learned directory
4. Create or update the instinct file
5. Confirm with the user before saving

## Confidence Assignment

- 1 observation: 0.3 (tentative)
- 2-3 observations: 0.5 (moderate)
- User explicitly stated preference: 0.7 (strong)
- Repeated pattern across session: 0.7 (strong)
- Multiple confirming observations: 0.85 (very strong)

## Instinct File Format

Save instincts as YAML files in the learned directory.

Determine the storage path:
- Windows: `%USERPROFILE%\.copilot\learned\instincts\personal\`
- Unix/macOS: `~/.copilot/learned/instincts/personal/`

Create the directory if it does not exist, then save each instinct as `<id>.yaml`:

```yaml
---
id: prefer-functional-style
trigger: "when writing new functions"
confidence: 0.7
domain: "code-style"
source: "session-observation"
created: "2025-01-22"
last_validated: "2025-01-22"
observations: 5
---

# Prefer Functional Style

## Action
Use functional patterns over classes when appropriate.

## Evidence
- Observed 5 instances of functional pattern preference
- User corrected class-based approach to functional on 2025-01-22

## When to Apply
When creating new modules or refactoring existing ones, prefer
function-based patterns with closures over class-based designs.
```

## Update Rules

If an instinct with the same `id` already exists:
- Increment `observations` count
- Update `last_validated` to today
- Increase `confidence` by 0.05 (cap at 0.95)
- Append new evidence

## Guidelines

- Do NOT extract trivial fixes (typos, simple syntax errors)
- Do NOT extract one-time issues (specific API outages, etc.)
- Focus on patterns that will save time in future sessions
- Keep instincts atomic -- one trigger, one action per instinct
- Include enough context in evidence for future understanding
- Ask the user to confirm before saving each instinct
