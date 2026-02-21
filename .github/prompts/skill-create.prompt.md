---
description: Analyze local git history to extract coding patterns and generate SKILL.md files.
agent: agent
tools: ['codebase', 'search', 'editFiles', 'runInTerminal']
---

# Skill Create - Local Skill Generation

Analyze your repository's git history to extract coding patterns and generate SKILL.md files.

## Steps

### Step 1: Gather Git Data

```bash
# Get recent commits with file changes
git log --oneline -n 200 --name-only --pretty=format:"%H|%s|%ad" --date=short

# Get commit frequency by file
git log --oneline -n 200 --name-only | grep -v "^$" | sort | uniq -c | sort -rn | head -20

# Get commit message patterns
git log --oneline -n 200 | head -50
```

### Step 2: Detect Patterns

| Pattern | Detection Method |
|---------|-----------------|
| Commit conventions | Regex on commit messages |
| File co-changes | Files that always change together |
| Workflow sequences | Repeated file change patterns |
| Architecture | Folder structure and naming |
| Testing patterns | Test file locations, naming, coverage |

### Step 3: Generate SKILL.md

```markdown
---
name: {repo-name}-patterns
description: Coding patterns extracted from {repo-name}
---

# {Repo Name} Patterns

## Commit Conventions
## Code Architecture
## Workflows
## Testing Patterns
```

## Task: ${input:options}
