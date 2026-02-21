---
description: Run comprehensive verification on current codebase state.
agent: agent
tools: ['codebase', 'search', 'runInTerminal']
---

# Verification Command

Run comprehensive verification on current codebase state.

## Execute verification in this exact order:

1. **Build Check** - Run the build command. If it fails, report errors and STOP.
2. **Type Check** - Run TypeScript/type checker. Report all errors with file:line.
3. **Lint Check** - Run linter. Report warnings and errors.
4. **Test Suite** - Run all tests. Report pass/fail count and coverage percentage.
5. **Console.log Audit** - Search for console.log in source files. Report locations.
6. **Git Status** - Show uncommitted changes and files modified since last commit.

## Output

```
VERIFICATION: [PASS/FAIL]

Build:    [OK/FAIL]
Types:    [OK/X errors]
Lint:     [OK/X issues]
Tests:    [X/Y passed, Z% coverage]
Secrets:  [OK/X found]
Logs:     [OK/X console.logs]

Ready for PR: [YES/NO]
```

If any critical issues, list them with fix suggestions.

## Scope: ${input:scope}

Options: `quick` (build + types only), `full` (all checks, default), `pre-commit`, `pre-pr` (full + security scan)
