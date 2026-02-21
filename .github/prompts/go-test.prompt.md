---
description: Enforce TDD workflow for Go. Write table-driven tests first, then implement. Verify 80%+ coverage.
agent: agent
tools: ['codebase', 'search', 'editFiles', 'runInTerminal']
---

# Go TDD Command

Enforce test-driven development methodology for Go code.

## TDD Cycle

```
RED     -> Write failing table-driven test
GREEN   -> Implement minimal code to pass
REFACTOR -> Improve code, tests stay green
REPEAT  -> Next test case
```

## Steps

1. **Define Types/Interfaces**: Scaffold function signatures first
2. **Write Table-Driven Tests**: Create comprehensive test cases (RED)
3. **Run Tests**: Verify tests fail for the right reason
4. **Implement Code**: Write minimal code to pass (GREEN)
5. **Refactor**: Improve while keeping tests green
6. **Check Coverage**: Ensure 80%+ coverage

## Commands

```bash
go test -v ./...           # Run tests
go test -race ./...        # Race detection
go test -cover ./...       # Coverage
go test -coverprofile=coverage.out ./... && go tool cover -html=coverage.out  # Visual coverage
```

## Task: ${input:description}
