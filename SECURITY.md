# Security policy

## Supported versions

Only the latest release receives fixes.

## Reporting a vulnerability

Do not open a public issue. Use GitHub's private vulnerability reporting on this repository (Security tab, "Report a vulnerability"), or email work@designedbysaf.site.

Include the version, platform, steps to reproduce and the impact. You can expect an acknowledgement within 7 days.

## Scope

In scope: the web app, the desktop shell (`desktop/`), the CLI and the local MCP server (`scripts/agent/`), and `.icon` parsing. Malformed `.icon` or image files that crash the app, read or write files outside the user's choice, or execute code are security issues.
