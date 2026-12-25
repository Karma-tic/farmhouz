# Security Policy

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities.

Instead, email **sujeetsingh@karmatix.in** with:
- A clear description of the issue and potential impact
- Steps to reproduce or a minimal proof of concept
- Any affected routes or components

I will acknowledge receipt within 48 hours and coordinate a fix before public disclosure.

## Scope

Security notes specific to this repository:
- Exact property addresses and owner phone numbers are stored server-side (`src/content/owners.server.ts`) and never sent to the browser before a booking is confirmed.
- Admin routes require configured server environment credentials (`ADMIN_PASSWORD` / session secret).
- Never commit `.env` files, database URLs, or real customer payment references.
