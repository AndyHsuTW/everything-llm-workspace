---
description: Export instincts to a shareable YAML format for teammates or backup.
---

# Instinct Export - Share Learned Patterns

Export instincts to a shareable format for:
- Sharing with teammates
- Transferring to a new machine
- Contributing to project conventions
- Backing up learned patterns

## Process

### 1. Load Instincts

Read instincts from the learned directory:
- Windows: `%USERPROFILE%\.copilot\learned\instincts\personal\`
- Unix/macOS: `~/.copilot/learned/instincts/personal/`

### 2. Filter (Optional)

Apply filters based on user request:
- `--domain <name>`: Only export specified domain
- `--min-confidence <n>`: Only export instincts above threshold (default: 0.3)

### 3. Strip Sensitive Information

Before exporting, remove:
- Session IDs
- Absolute file paths (keep only patterns)
- Any code snippets from evidence

### 4. Generate Export File

Create a YAML export file with this format:

```yaml
# Instincts Export
# Generated: 2025-01-22
# Source: personal
# Count: N instincts

version: "2.0"
exported_by: "copilot-continuous-learning"
export_date: "2025-01-22T10:30:00Z"

instincts:
  - id: prefer-functional-style
    trigger: "when writing new functions"
    action: "Use functional patterns over classes"
    confidence: 0.8
    domain: code-style
    observations: 8

  - id: test-first-workflow
    trigger: "when adding new functionality"
    action: "Write test first, then implementation"
    confidence: 0.9
    domain: testing
    observations: 12
```

### 5. Save or Display

- If `--output <file>` is specified, save to that path
- Otherwise, save to `instincts-export-YYYYMMDD.yaml` in the current directory
- Display summary of what was exported

## Privacy

Exports include:
- Trigger patterns
- Actions
- Confidence scores
- Domains
- Observation counts

Exports do NOT include:
- Actual code snippets
- File paths
- Session transcripts
- Personal identifiers

## Options

- `--domain <name>`: Export only specified domain
- `--min-confidence <n>`: Minimum confidence threshold (default: 0.3)
- `--output <file>`: Output file path
