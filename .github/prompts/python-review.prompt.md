---
description: Comprehensive Python code review for PEP 8 compliance, type hints, security, and Pythonic idioms.
agent: agent
tools: ['codebase', 'search', 'runInTerminal']
---

# Python Code Review

Comprehensive Python-specific code review.

## Steps

1. **Identify Python Changes**: Find modified `.py` files via `git diff`
2. **Run Static Analysis**: Execute `ruff`, `mypy`, `pylint`, `black --check`
3. **Security Scan**: Check for SQL injection, command injection, unsafe deserialization
4. **Type Safety Review**: Analyze type hints and mypy errors
5. **Pythonic Code Check**: Verify code follows PEP 8 and Python best practices
6. **Generate Report**: Categorize issues by severity

## Automated Checks

```bash
mypy .
ruff check .
black --check .
isort --check-only .
bandit -r .
pip-audit
pytest --cov=app --cov-report=term-missing
```

## Review Categories

- **CRITICAL**: Injection, eval/exec, unsafe deserialization, hardcoded secrets
- **HIGH**: Missing type hints, bare except, mutable defaults, swallowed exceptions
- **MEDIUM**: PEP 8 violations, missing docstrings, print instead of logging
