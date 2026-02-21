---
description: Fix Go build errors, go vet warnings, and linter issues incrementally with minimal changes.
agent: agent
tools: ['codebase', 'search', 'editFiles', 'runInTerminal']
---

# Go Build and Fix

Incrementally fix Go build errors with minimal changes.

## Steps

1. **Run Diagnostics**: Execute `go build ./...`, `go vet ./...`, `staticcheck ./...`
2. **Parse Errors**: Group by file and sort by severity
3. **Fix Incrementally**: One error at a time
4. **Verify Each Fix**: Re-run build after each change
5. **Report Summary**: Show what was fixed and what remains

## Diagnostic Commands

```bash
go build ./...
go vet ./...
staticcheck ./...
golangci-lint run
go mod verify
go mod tidy -v
```
