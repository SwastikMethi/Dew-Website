# Dew Website

Serve `public/` as a static site with HTTP byte range support for the film.
For local review run `npx serve public -l tcp://127.0.0.1:4330` and open http://127.0.0.1:4330/.
With Node 24 (as in CI), run `node --test` from this directory. No build step is required.

The browser preview and tasks are simulated. Setup and troubleshooting live at
`/#install` and `/#troubleshooting`. Both download buttons show availability
while `public/windows.mjs` exports `null`.

## Download and setup counts

Apply [0003_metrics.sql](migrations/0003_metrics.sql) in the D1 console for
`dew-feedback-preview` first. Verify both buttons on the preview and check
the query below. Apply the same SQL to `dew-feedback` before merging.
Both environments reuse their own `FEEDBACK_DB` binding. The change is additive.
The current release starts counting clicks as soon as the site deploys.
Install counts start with interactive 0.3.16 installers.

```sql
SELECT day, version, event, button, total
FROM daily_metrics
ORDER BY day DESC, version, event, button;
```

Each POST to `/metrics` increments one UTC bucket. A blank button denotes
an installer report. No identifiers connect clicks and installs. Direct
downloads can bypass the site. Blocked, offline or fabricated requests
affect these estimates. Use Cloudflare rate limiting on this public route
if needed. Roll back Pages to stop collection without dropping data.

## Update the Windows download

Cloudflare Pages project `getdew` deploys `public/` and the root `functions/`
directory from `main`. Both buttons link directly to GitHub. The Pages Function redirects
old `/download/windows/<tag>` links for the approved version only.

1. Enable GitHub Actions pull request creation in this repository before the
   first release. Dispatch `windows-download.yml` on `main` with input `tag`
   (for example `v0.3.12`) after publishing the tested release. Use the same
   input to retry. The workflow checks the public MSI against SHA256SUMS and
   proposes a change to one release record. No installer belongs in this repo.
2. Review the newest proposal. Check the asset ID, size, beta flag and SHA-256
   against the tested build. In the signed-out preview, use both buttons,
   compare the files with `Get-FileHash .\Dew-windows-x64.msi` and inspect
   browser requests. Confirm both links use the verified GitHub URL.
   Check that a different version returns local help, then merge and repeat on
   production. Close any superseded proposals.
3. If a download fails, restore a known good Pages deployment with local help.
   Revert the matching change on main, or restore `export default null` in
   `public/windows.mjs` to disable downloads. Verify both buttons again.
## Feedback setup

The form at `/#feedback` posts to the Pages Function at `/feedback`. A static server alone cannot save messages. With Node 24 (as in CI), run `node --test` before deployment.

1. Create two D1 databases, `dew-feedback-preview` and `dew-feedback`. Run [the schema](migrations/0001_feedback.sql) once in each D1 console. In the getdew Pages project, bind `FEEDBACK_DB` to the preview database for Preview and to the other database for Production. Keep preview isolated from production data and credentials.
2. Create a Google Apps Script project for each environment using [feedback.gs](scripts/feedback.gs). In Project Settings → Script Properties set `ALERT_TO` to the owner’s approved inbox and `ALERT_SECRET` to a different random secret of at least 32 bytes for each environment. Deploy as a web app running as the owner, accessible to anyone. Authorize MailApp privately. Only a matching secret triggers the fixed email.
3. In the corresponding Pages environment, add encrypted secrets `ALERT_URL` (the web app’s HTTPS /exec URL) and `ALERT_SECRET`. Keep these out of source and build output. Redeploy after changes. Limit preview secrets to trusted code.
4. Test a preview on mobile and desktop. With permission, send one marked message. Check the inbox for a generic notification and run `SELECT * FROM feedback ORDER BY id DESC LIMIT 10` in the preview D1 console. Treat the values as untrusted plain text. Confirm both download buttons and the simulated app still work.
5. After review, merge to main for the production Pages deployment. Repeat with permission at https://getdew.pages.dev/#feedback using the production database. Roll back the Pages deployment if submissions or downloads fail. Keep the D1 databases.

A single atomic insert caps the beta at ten saved messages per rolling minute across the site. A burst can temporarily block other users. Mail quotas can be reached independently. An alert failure logs only the row ID and leaves the saved message intact. Check D1 directly if alerts stop. Remove `ALERT_URL` and redeploy to suspend alerts.

Apply migrations/0002_feedback_logs.sql to preview and production D1 before deploying this update. The optional website log is previewed and masked before submission. The unsigned beta can also post a limited report to /app-feedback with only version, operation, error code and a random incident ID. App reports have a separate limit and retries reuse the ID. Verify both routes on preview before releasing the installer.

For local development, run `npx wrangler pages dev public --d1 FEEDBACK_DB=local-feedback` with no alert secrets. Apply the schema to the isolated local binding before submitting test data. Never use production secrets locally.
