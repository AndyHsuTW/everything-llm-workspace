---
applyTo: "**/*.go"
---

# Go Testing

Extends [common testing](../common/testing.instructions.md) with Go specifics.

## Framework

Use the standard `go test` with **table-driven tests**.

## Race Detection

Always run with the `-race` flag:

```bash
go test -race ./...
```

## Coverage

```bash
go test -cover ./...
```

## Reference

See skill: `golang-testing` for detailed Go testing patterns and helpers.
