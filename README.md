# Dew Website

Serve `public/` as a static site with HTTP byte range support for the film.
For local review run `npx serve public -l tcp://127.0.0.1:4330` and open http://127.0.0.1:4330/.
Run `node --test` from this directory. No build step is required.

The browser preview and tasks are simulated. Setup and troubleshooting live at
`/#install` and `/#troubleshooting`. Both download buttons show availability
while `public/windows.mjs` exports `null`.

## Update the Windows download

Cloudflare Pages project `getdew` deploys `public/` and the root `functions/`
directory from `main`. The static preview above does not run Functions. Use a
Pages preview or `npx wrangler pages dev public` to exercise the download.

1. Enable GitHub Actions pull request creation in this repository before the
   first release. Dispatch `windows-download.yml` on `main` with input `tag`
   (for example `v0.3.12`) after publishing the tested release. Use the same
   input to retry. The workflow checks the public MSI against SHA256SUMS and
   proposes a change to one release record. No installer belongs in this repo.
2. Review the newest proposal. Check the asset ID, size, beta flag and SHA-256
   against the tested build. In the signed-out preview, use both buttons,
   compare the files with `Get-FileHash .\Dew-windows-x64.msi` and inspect
   browser requests. Only the Pages Function should contact the release host.
   Check that a different version returns local help, then merge and repeat on
   production. Close any superseded proposals.
3. If a download fails, restore a known good Pages deployment with local help.
   Revert the matching change on main, or restore `export default null` in
   `public/windows.mjs` to disable downloads. Verify both buttons again.
