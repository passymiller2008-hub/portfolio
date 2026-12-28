# Portfolio

A React/Vite portfolio with a Cloudflare Worker API, D1 database, R2 project-image storage, and a private administrator dashboard.

## URLs

- Public website: the deployed site URL supplied by the Cloudflare Pages/Workers deployment.
- Administrator login: `/admin/login`
- First-time administrator setup: `/admin/setup`
- Private dashboard: `/admin/dashboard`

The public website remains accessible to everyone. Administrator routes and APIs require a valid server-side session.

## Administrator setup

1. Configure the `ADMIN_SETUP_TOKEN` Cloudflare secret.
2. Open `/admin/setup`.
3. Enter the setup token and choose your own password.
4. The designated account email is `passymiller2008@gmail.com`.
5. After setup, open `/admin/login` and sign in.
6. The authenticated owner can choose between the public website and private dashboard.

Public setup is disabled after the first administrator account exists.

## Local development

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run d1:migrate
npm.cmd run dev:worker
```

Run the Vite development server and Worker in separate terminals. The frontend uses same-origin `/api/*` requests.

## Cloudflare configuration

The Worker entry point is `src/worker.js`.

- Worker name: `portfolio`
- D1 binding: `DB`
- D1 database name: `portfolio`
- R2 binding: `PROJECT_IMAGES`
- R2 bucket name: `portfolio-project-images`
- Static assets binding: `ASSETS`
- Static asset directory: `dist`

`wrangler.jsonc` currently contains `REPLACE_WITH_YOUR_D1_DATABASE_ID`. Replace it with the database ID returned by `wrangler d1 create portfolio` before remote deployment.

Create the R2 bucket before remote deployment:

```powershell
npx.cmd wrangler r2 bucket create portfolio-project-images
```

## Required secrets

Set these with `wrangler secret put`:

- `ADMIN_SETUP_TOKEN`: one-time setup token; remove or rotate it after the administrator account is created.
- `RESEND_API_KEY`: optional Resend API key for email notifications and administrator replies.
- `NOTIFICATION_EMAIL`: optional recipient for new contact messages and project enquiries.
- `EMAIL_FROM`: optional verified Resend sender address.

Without Resend credentials, submissions still persist in D1, but email notifications and reply delivery are unavailable.

## Database migrations

Local:

```powershell
npm.cmd run d1:migrate
```

Remote:

```powershell
npm.cmd run d1:migrate:remote
```

Migration files are versioned under `migrations/`.

## Backup and recovery

Export the remote database:

```powershell
npx.cmd wrangler d1 export portfolio --remote --output=portfolio-backup.sql
```

Restore a backup to the remote database:

```powershell
npx.cmd wrangler d1 execute portfolio --remote --file=portfolio-backup.sql
```

Test restoration on a separate database before restoring production data.

## Deployment

```powershell
npm.cmd run build
npx.cmd wrangler deploy
```

Before deployment:

1. Replace the D1 database ID.
2. Create the R2 bucket.
3. Apply remote migrations.
4. Configure the required secrets.
5. Verify the deployed public and administrator URLs.

## Validation

The repository's current validation commands are:

```powershell
npm.cmd run lint
npm.cmd run build
```
