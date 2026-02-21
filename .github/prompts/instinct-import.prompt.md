---
description: Import instincts from teammates, exports, or other sources.
---

# Instinct Import - Learn from Others

Import instincts from:
- Teammate exports
- Previous machine backups
- Community collections
- Claude Code instinct exports (cross-compatible)

## Usage

Provide the path to a YAML instinct export file:
```
/instinct-import path/to/instincts-export.yaml
```

## Process

### 1. Read Source File

Parse the YAML instinct file. Validate it has the expected format with `version` and `instincts` array.

### 2. Load Existing Instincts

Read current instincts from:
- Windows: `%USERPROFILE%\.copilot\learned\instincts\`
- Unix/macOS: `~/.copilot/learned/instincts/`

Build a map of existing instinct IDs.

### 3. Categorize Imports

For each instinct in the import file, categorize as:

**New** -- instinct ID does not exist locally:
- Will be added to `inherited/` directory

**Duplicate** -- instinct ID exists with equal or higher confidence:
- Will be skipped (keep local version)

**Update** -- instinct ID exists but import has higher confidence:
- Will update local version (merge evidence, take higher confidence)

**Conflict** -- instinct contradicts an existing instinct:
- Will be flagged for manual resolution

### 4. Display Summary

```
Importing instincts from: team-instincts.yaml
================================================

Found N instincts to import.

## New Instincts (X)
  + use-zod-validation (confidence: 0.7)
  + prefer-named-exports (confidence: 0.65)

## Duplicate Instincts (Y) -- will skip
  - prefer-functional-style (local: 0.8, import: 0.7)

## Update Instincts (Z) -- import has higher confidence
  ~ test-first-workflow (local: 0.75, import: 0.9)

## Conflicts (W) -- needs manual resolution
  ! use-classes-for-services conflicts with avoid-classes

---
Import X new, update Z, skip Y?
```

### 5. Execute Import

After user confirmation:
- Save new instincts to `inherited/<id>.yaml`
- Update existing instincts in place
- Skip duplicates and conflicts
- Mark imported instincts with `source: "inherited"` and `imported_from: "<filename>"`

### 6. Report

```
Import complete!

Added: X instincts
Updated: Z instincts
Skipped: Y instincts

Run /instinct-status to see all instincts.
```

## Merge Strategy

- **Higher confidence wins** for duplicates
- **Evidence is merged** (combine observation counts)
- **Timestamps updated** to mark as recently validated
- **Conflicts are skipped** by default (user must manually resolve)

## Options

- `--dry-run`: Preview without importing
- `--force`: Import even if conflicts exist
- `--min-confidence <n>`: Only import instincts above threshold
