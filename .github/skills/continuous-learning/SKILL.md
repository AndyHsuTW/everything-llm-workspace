---
name: continuous-learning
description: Prompt-driven learning system that extracts reusable patterns from Copilot CLI sessions, creates atomic instincts with confidence scoring, and evolves them into skills/prompts/agents.
version: 2.0.0
---

# Continuous Learning for GitHub Copilot CLI

A learning system that turns your Copilot CLI sessions into reusable knowledge through atomic "instincts" -- small learned behaviors with confidence scoring.

## How It Works

Unlike Claude Code (which uses hooks for automatic observation), Copilot CLI uses a **prompt-driven** approach:

```
Session Activity
      |
      | User runs /learn (or agent suggests it)
      v
+---------------------------------------------+
|         PATTERN DETECTION                    |
|   - User corrections -> instinct             |
|   - Error resolutions -> instinct            |
|   - Repeated workflows -> instinct           |
|   - Project conventions -> instinct          |
+---------------------------------------------+
      |
      | Creates/updates
      v
+---------------------------------------------+
|         instincts/personal/                  |
|   - prefer-functional.yaml (0.7)            |
|   - always-test-first.yaml (0.9)            |
|   - use-zod-validation.yaml (0.6)           |
+---------------------------------------------+
      |
      | /evolve clusters
      v
+---------------------------------------------+
|              evolved/                        |
|   - prompts/new-feature.prompt.md            |
|   - skills/testing-workflow/SKILL.md         |
|   - agents/refactor-specialist.agent.md      |
+---------------------------------------------+
```

## The Instinct Model

An instinct is a small learned behavior:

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
- User corrected class-based approach to functional on 2025-01-15
```

**Properties:**
- **Atomic** -- one trigger, one action
- **Confidence-weighted** -- 0.3 = tentative, 0.9 = near certain
- **Domain-tagged** -- code-style, testing, git, debugging, workflow, api-design, etc.
- **Evidence-backed** -- tracks what observations created it

## Storage Location

Instincts are stored in the user's home directory for cross-project persistence:

```
Windows: %USERPROFILE%\.copilot\learned\
Unix:    ~/.copilot/learned/

~/.copilot/learned/
  instincts/
    personal/           # Auto-learned instincts
    inherited/          # Imported from others
  evolved/
    agents/             # Generated specialist agents (.agent.md)
    skills/             # Generated skills (SKILL.md)
    prompts/            # Generated prompts (.prompt.md)
```

## Available Prompts

| Prompt | Description |
|--------|-------------|
| `/learn` | Analyze session, extract patterns, create instincts |
| `/instinct-status` | Show all instincts with confidence scores |
| `/evolve` | Cluster related instincts into skills/prompts/agents |
| `/instinct-export` | Export instincts for sharing |
| `/instinct-import` | Import instincts from others |

## When to Use /learn

Run `/learn` after:
- Solving a non-trivial bug (especially if it took multiple attempts)
- Discovering a project convention or pattern
- Being corrected by the user on coding style or approach
- Finding a workaround for a library/framework quirk
- Completing a complex multi-step workflow

Do NOT run `/learn` for:
- Simple typo fixes
- One-time API outages or transient issues
- Trivial syntax errors

## Confidence Scoring

| Score | Meaning | Behavior |
|-------|---------|----------|
| 0.3 | Tentative | Noted but not actively applied |
| 0.5 | Moderate | Applied when clearly relevant |
| 0.7 | Strong | Proactively applied |
| 0.9 | Near-certain | Core behavior, always applied |

**Confidence increases** when:
- Pattern is repeatedly observed across sessions
- User does not correct the suggested behavior
- Similar instincts from imported sources agree

**Confidence decreases** when:
- User explicitly corrects the behavior
- Pattern is not observed for extended periods
- Contradicting evidence appears

## Pattern Types

| Pattern | Description |
|---------|-------------|
| `error_resolution` | How specific errors were resolved |
| `user_corrections` | Patterns from user corrections to AI behavior |
| `workarounds` | Solutions to framework/library quirks |
| `debugging_techniques` | Effective debugging approaches |
| `project_specific` | Project-specific conventions |
| `tool_preferences` | Preferred tools/workflows |
| `repeated_workflows` | Common multi-step sequences |

## Integration with Copilot CLI

### Loading Instincts at Session Start

The agent should check for existing instincts when starting complex work:

```
1. Read instincts from ~/.copilot/learned/instincts/
2. Filter by domain relevant to current task
3. Apply high-confidence instincts (>=0.7) automatically
4. Note moderate-confidence instincts (0.5-0.7) as suggestions
```

### Cross-Platform Script

A Node.js CLI tool is available at `scripts/copilot/instinct-cli.js` for:
- Listing instincts (`node instinct-cli.js status`)
- Importing instincts (`node instinct-cli.js import <file>`)
- Exporting instincts (`node instinct-cli.js export`)
- Analyzing clusters (`node instinct-cli.js evolve`)

## Compatibility

Instincts use the same YAML format as the Claude Code version, enabling:
- Sharing instincts between Claude Code and Copilot users
- Importing instincts generated by Claude Code's hook-based system
- Exporting Copilot-learned instincts for Claude Code users

## Privacy

- Instincts stay **local** on your machine
- Only **patterns** (not code) can be exported
- No actual code or conversation content is shared
- You control what gets exported via `/instinct-export`
