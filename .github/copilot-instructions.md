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
2. After complex work, invoke `/continuous-learning` skill and select **learn** action
3. Patterns are saved as **instincts** (atomic behaviors with confidence scores) to `~/.copilot/learned/`
4. Over time, instincts accumulate and can be evolved into skills/prompts/agents via the **evolve** action
5. Evolved skills/instructions are placed in `.github/skills/` or `.github/copilot-instructions.md` to take effect in future sessions

### Important: How Instincts Take Effect

Copilot CLI does **not** automatically load files from `~/.copilot/learned/`. That directory is an intermediate storage for raw instincts. To make learned patterns permanently affect Copilot behavior:

- **High-confidence instincts** should be evolved (via the **evolve** action) into `.github/skills/` or appended to `.github/copilot-instructions.md` -- these are loaded automatically every session
- **Before evolving**, use `/continuous-learning` -> **status** to review accumulated instincts and verify their quality

### Quick Reference

All learning actions are accessed via the `/continuous-learning` skill:

| Action | Description |
|--------|-------------|
| learn | Analyze session, extract patterns, save as instincts |
| status | Show all learned instincts with confidence scores |
| evolve | Cluster related instincts into skills/prompts/agents |
| export | Export instincts for sharing with teammates |
| import | Import instincts from others |

Users can also use natural language (e.g., "extract patterns from this session", "show my instincts").

### When to Suggest Learning

After completing complex tasks, proactively suggest: "This session had interesting patterns. Want me to run `/continuous-learning` to save them?"

### Learning Agent

| Agent | Purpose |
|-------|---------|
| learning-observer | Analyze session patterns and suggest instinct creation |

### Storage

Instincts are stored in `~/.copilot/learned/` (cross-project) as intermediate storage:
- `instincts/personal/` -- auto-learned instincts
- `instincts/inherited/` -- imported from others
- `evolved/` -- generated skills/prompts/agents (copy to `.github/` to activate)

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

### Available Skills

| Skill | Purpose |
|-------|---------|
| /continuous-learning | Continuous learning: learn, status, evolve, export, import |

## Success Metrics

Work is successful when:
- All tests pass (80%+ coverage)
- No security vulnerabilities
- Code is readable and maintainable
- User requirements are met
