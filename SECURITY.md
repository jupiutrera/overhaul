# Security policy

## Supported versions

overhaul is before 1.0. Only the latest release and `main` receive fixes.

| Version | Supported |
| --- | --- |
| 0.1.x | yes |
| older | no |

## Reporting a vulnerability

Report it privately through GitHub: on the repository's **Security** tab, choose **Report a vulnerability**. Do not open a public issue, a discussion or a pull request for it.

Include what an attacker could do, the steps to reproduce it, the version or commit, and your operating system. You will get an answer within seven days. Once the problem is confirmed, the fix is prepared in a private advisory, released, and the advisory published with credit to you unless you ask otherwise.

## What a run does on your machine

These are the parts of a run that touch the system and are worth reading before you report or audit:

- **It starts your app** with the command that setup finds or that you give it, and drives it in a local Chromium through Playwright.
- **It may install `@playwright/test`** as a dev dependency of the audited project, after saying so.
- **It runs `npx` for the platform guides** (`modern-web-guidance`), with the package's telemetry switched off. Without network access the run continues on the built-in practices.
- **It serves the findings report on `127.0.0.1`** while it waits for your choice of direction (`skills/overhaul/scripts/decide.mjs`). Only this machine can reach the server, every address it answers carries a random token, and it serves only the folders the report links to: never `auth.json` or `state.json`.
- **It keeps a browser session in `.overhaul/auth.json`** when the audited app needs a login. `.overhaul/` is added to the project's `.gitignore`; do not commit it or share it.
- **Agents edit code** on a branch `overhaul/<date>` and never merge or push.

A finding in any of these, such as the report server answering from another host, a file outside the state folder being served, or a command built from text in the audited project, is a vulnerability. Report it as above.

## Out of scope

- Flaws in the fixtures under `fixtures/`. They are broken on purpose; `EXPECTED-FINDINGS.json` lists them.
- What Claude Code itself does with tool permissions. Report those to Anthropic.
