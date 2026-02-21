# Project Instructions

## Language

- Always respond in zhTW

## Core Philosophy

1. **Plan Before Execute**: Use planning mode for complex operations
2. **Test-Driven**: Write tests before implementation
3. **Security-First**: Never compromise on security

## Critical Rules

### Code Organization

- Many small files over few large files
- High cohesion, low coupling
- 200-400 lines typical, 800 max per file
- Organize by feature/domain, not by type

### Code Style

- No emojis in code, comments, or documentation
- Immutability always - never mutate objects or arrays
- No console.log/print in production code
- Proper error handling with try/catch
- Input validation at system boundaries

### Immutability (CRITICAL)

ALWAYS create new objects, NEVER mutate existing ones:

```
WRONG:  modify(original, field, value) -> changes original in-place
CORRECT: update(original, field, value) -> returns new copy with change
```

### File Quality Checklist

Before marking work complete:
- Code is readable and well-named
- Functions are small (<50 lines)
- Files are focused (<800 lines)
- No deep nesting (>4 levels)
- Proper error handling
- No hardcoded values (use constants or config)
- No mutation (immutable patterns used)

### Testing

- TDD: Write tests first
- 80% minimum coverage
- Unit tests for utilities
- Integration tests for APIs
- E2E tests for critical flows

#### TDD Workflow

1. Write test first (RED)
2. Run test - it should FAIL
3. Write minimal implementation (GREEN)
4. Run test - it should PASS
5. Refactor (IMPROVE)
6. Verify coverage (80%+)

### Security

- No hardcoded secrets (API keys, passwords, tokens)
- Environment variables for sensitive data
- Validate all user inputs
- Parameterized queries only (no string concatenation for SQL)
- CSRF protection enabled
- XSS prevention (sanitize HTML)
- Rate limiting on all endpoints
- Error messages don't leak sensitive data
- If security issue found: STOP immediately and fix before continuing

### Git Workflow

- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`, `perf:`, `ci:`
- Never commit to main directly
- PRs require review
- All tests must pass before merge

#### Feature Implementation Workflow

1. **Plan First** - Create implementation plan, identify risks
2. **TDD Approach** - Write tests first, implement to pass, refactor
3. **Code Review** - Review for CRITICAL/HIGH issues
4. **Commit & Push** - Conventional commits, detailed messages

### Error Handling

- Handle errors explicitly at every level
- Provide user-friendly error messages in UI-facing code
- Log detailed error context on the server side
- Never silently swallow errors

### Input Validation

- Validate all user input before processing
- Use schema-based validation where available
- Fail fast with clear error messages
- Never trust external data

## Patterns & Performance

- Extract shared logic into utilities
- Use proper data structures for the use case
- Implement caching at API boundaries
- Profile before optimizing
- Database queries should be specific (no SELECT *)
- Implement pagination for list endpoints

## Language-Specific Rules

### TypeScript / JavaScript (.ts, .tsx, .js, .jsx)

- Use spread operator for immutable updates (`{ ...obj }`, `[...arr]`)
- Use async/await with try-catch (never raw promises)
- Use Zod for input validation schemas
- Use Playwright for E2E tests
- No `console.log` in production — use proper logging
- Validate env vars at startup: `if (!process.env.KEY) throw new Error(...)`
- API responses: `{ success, data?, error?, meta? }`
- Detailed skill: `.agents/skills/coding-standards/SKILL.md`

### Python (.py)

- Follow PEP 8, use type annotations on all function signatures
- Use `@dataclass(frozen=True)` or `NamedTuple` for immutable data
- Formatting: **black** + **isort** + **ruff**
- Testing: **pytest** + fixtures + parametrize
- Never use bare `except:` — always specify exception type
- No mutable default arguments
- Detailed skills: `.agents/skills/python-patterns/SKILL.md`, `.agents/skills/python-testing/SKILL.md`

### Go (.go)

- `gofmt` and `goimports` are mandatory
- Accept interfaces, return structs
- Keep interfaces small (1-3 methods)
- Always wrap errors with context: `fmt.Errorf("context: %w", err)`
- Use table-driven tests
- Run `go vet`, `staticcheck`, `golangci-lint` before commit
- Detailed skills: `.agents/skills/golang-patterns/SKILL.md`, `.agents/skills/golang-testing/SKILL.md`

### Java (Spring Boot)

- Detailed skills: `.agents/skills/java-coding-standards/SKILL.md`, `.agents/skills/springboot-patterns/SKILL.md`

### Django

- Detailed skills: `.agents/skills/django-patterns/SKILL.md`, `.agents/skills/django-security/SKILL.md`

## Success Metrics

Work is successful when:
- All tests pass (80%+ coverage)
- No security vulnerabilities
- Code is readable and maintainable
- User requirements are met
