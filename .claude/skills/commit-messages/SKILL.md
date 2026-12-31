---
name: commit-messages
description: How to write commit messages in this project. Use whenever you create a commit or draft a commit message here.
---

# Commit messages

Commits in this project are written in English.

Format:

1. **Title** (first line): a short message about what was done, for example `Continue setup` or `Add negotiation list page`. No trailing period.
2. A blank line.
3. **Body**: a bullet list (`- `), one bullet per change that was made, each starting with a verb (`Add`, `Fix`, `Remove`, `Rename`, `Update`...).

Example:

```
Add PostgreSQL connection

- Add DatabaseModule with a pg pool configured from .env
- Add DatabaseService with query() and transaction() helpers
- Check the connection on startup and close the pool on shutdown
```

Rules:

- Describe what changed and, where it is not obvious, why; do not list file names only.
- Never commit `.env`, build output (`dist/`) or other ignored files.
