# Portfolio implementation checklist

## Completed

- [x] React/Vite public portfolio and responsive navigation.
- [x] Human-crafted visual system using the established palette and typography.
- [x] Public content loaded from the Worker/D1 API with static fallback.
- [x] Contact messages and project enquiries stored in D1.
- [x] Server-side validation, normalization, duplicate detection, rate limiting, and spam honeypot.
- [x] Initial administrator setup with server-side setup token.
- [x] PBKDF2 password hashing, HTTP-only cookies, session expiry, and CSRF protection.
- [x] Secure login, logout, account settings, and password changes.
- [x] Authenticated owner access choice for public website or dashboard.
- [x] Dashboard overview with real D1 totals, recent activity, and submission trend.
- [x] Message search, read/archive/delete actions, and optional email replies.
- [x] Project enquiry read/archive/delete actions.
- [x] Website content editing with D1 persistence.
- [x] Dedicated project editor with add/edit/remove and publish/unpublish controls.
- [x] R2-backed project image upload and public image serving.
- [x] Local D1 migration, lint, build, setup/login, content API, and image upload smoke tests.

## External configuration still required

- [ ] Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.jsonc`.
- [ ] Create the `portfolio-project-images` R2 bucket in the deployment account.
- [ ] Configure `ADMIN_SETUP_TOKEN` in the deployment environment.
- [ ] Configure optional Resend credentials for email notifications and replies.
- [ ] Apply migrations to the remote D1 database.
- [ ] Verify the actual deployed public URL and production administrator routes.

## Known production boundary

The repository does not contain deployment credentials or a real Cloudflare database ID. These values must be supplied by the deployment owner. No successful remote deployment or remote database test is claimed.
