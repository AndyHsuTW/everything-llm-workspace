# Project Copilot Instructions

Global instructions for GitHub Copilot across this workspace.

## Core Philosophy

1. **Agent-First**: Delegate to specialized agents for complex work
2. **Plan Before Execute**: Use planning mode for complex operations
3. **Test-Driven**: Write tests before implementation
4. **Security-First**: Never compromise on security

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

### Testing

- TDD: Write tests first
- 80% minimum coverage
- Unit tests for utilities
- Integration tests for APIs
- E2E tests for critical flows

### Security

- No hardcoded secrets (API keys, passwords, tokens)
- Environment variables for sensitive data
- Validate all user inputs
- Parameterized queries only
- CSRF protection enabled

### Git Workflow

- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`, `perf:`, `ci:`
- Never commit to main directly
- PRs require review
- All tests must pass before merge

## Continuous Learning

This project supports **continuous learning** -- the AI agent can learn from sessions and improve over time.

### How It Works

1. Work normally with Copilot on any task
2. After solving a non-trivial problem, run `/learn` to extract patterns
3. Patterns are saved as **instincts** (atomic behaviors with confidence scores)
4. Over time, instincts accumulate and can be evolved into skills/prompts/agents via `/evolve`
5. Learned instincts are loaded in future sessions to improve AI behavior

### When to Run /learn

- After debugging a complex issue
- When the user corrects the AI's approach
- After discovering a project convention
- After finding a workaround for a framework quirk

### Learning Prompts

| Prompt | Purpose |
|--------|---------|
| /learn | Extract patterns from current session, save as instincts |
| /instinct-status | Show all learned instincts with confidence scores |
| /evolve | Cluster related instincts into skills/prompts/agents |
| /instinct-export | Export instincts for sharing with teammates |
| /instinct-import | Import instincts from others |

### Learning Agent

| Agent | Purpose |
|-------|---------|
| learning-observer | Analyze session patterns and suggest instinct creation |

### Storage

Instincts are stored in `~/.copilot/learned/` (cross-project) with the structure:
- `instincts/personal/` -- auto-learned instincts
- `instincts/inherited/` -- imported from others
- `evolved/` -- generated skills/prompts/agents

## Available Agents

Custom agents are defined in `.github/agents/` for specialized tasks:

| Agent | Purpose |
|-------|---------|
| planner | Feature implementation planning |
| architect | System design and architecture |
| tdd-guide | Test-driven development |
| code-reviewer | Code review for quality/security |
| security-reviewer | Security vulnerability analysis |
| build-error-resolver | Build error resolution |
| e2e-runner | Playwright E2E testing |
| refactor-cleaner | Dead code cleanup |
| doc-updater | Documentation updates |
| database-reviewer | PostgreSQL/database review |
| go-reviewer | Go code review |
| go-build-resolver | Go build error fixing |
| python-reviewer | Python code review |
| learning-observer | Session pattern analysis for continuous learning |

## Available Prompts

Reusable prompt commands are defined in `.github/prompts/`:

| Prompt | Purpose |
|--------|---------|
| /plan | Create implementation plan |
| /tdd | Test-driven development workflow |
| /code-review | Comprehensive code review |
| /build-fix | Fix build errors incrementally |
| /verify | Run verification checks |
| /orchestrate | Multi-agent workflow |
| /e2e | Generate and run E2E tests |
| /refactor-clean | Dead code cleanup |
| /test-coverage | Analyze and improve coverage |
| /learn | Extract reusable patterns as instincts |
| /instinct-status | Show learned instincts with confidence |
| /evolve | Cluster instincts into skills/prompts/agents |
| /instinct-export | Export instincts for sharing |
| /instinct-import | Import instincts from others |

## Success Metrics

Work is successful when:
- All tests pass (80%+ coverage)
- No security vulnerabilities
- Code is readable and maintainable
- User requirements are met
