# Security Policy

Family Health Companion is a local-first app by Tech-X-Ventures: family
health data stays on the user's own device/browser (or their own computer,
for the localhost version). Because it handles health data, security
reports are taken seriously.

## Supported versions

Only the latest release / latest `main` is supported with security fixes.
Please update to the latest version before reporting an issue.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for a security vulnerability.

Email **TechXventures@outlook.com** with:

- what the issue is and where it is (file, page, or feature),
- steps to reproduce it, and
- what an attacker could do with it (for example, read or change another
  family's health data).

If you can, include a small proof of concept. Please do not include real
health data, photos, or backup files in your report.

This is a small project, so there is no bug bounty. Reports are usually
acknowledged within a week, and confirmed issues are fixed in a new
release as quickly as possible. Credit is given in the release notes if
you would like it.

## Good to know

- Backup files exported by the app are **not encrypted** — they contain
  health data and photos in plain text. Keep them private and do not
  share them.
- The localhost server has no login by design; it only listens on
  `127.0.0.1` (your own computer). Do not expose it to a network.
