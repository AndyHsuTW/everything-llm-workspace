---
description: Comprehensive Go code review for idiomatic patterns, concurrency safety, error handling, and security.
agent: agent
tools: ['codebase', 'search', 'runInTerminal']
---

# Go Code Review

Comprehensive Go-specific code review.

## Steps

1. **Identify Go Changes**: Find modified `.go` files via `git diff`
2. **Run Static Analysis**: Execute `go vet`, `staticcheck`, and `golangci-lint`
3. **Security Scan**: Check for SQL injection, command injection, race conditions
4. **Concurrency Review**: Analyze goroutine safety, channel usage, mutex patterns
5. **Idiomatic Go Check**: Verify code follows Go conventions and best practices
6. **Generate Report**: Categorize issues by severity

## Automated Checks

```bash
go vet ./...
staticcheck ./...
golangci-lint run
go build -race ./...
govulncheck ./...
```

## Review Categories

- **CRITICAL**: Injection, race conditions, goroutine leaks, hardcoded credentials
- **HIGH**: Missing error wrapping, panic instead of error, context not propagated
- **MEDIUM**: Non-idiomatic code, missing godoc, inefficient string operations
