# Gruuve

Workout timer: build interval workouts on the web, run them on your phone, computer or Roku TV.

Hosted on Cloudflare Pages at https://gruuveworkout.com. The React client lives in `client/`, the API runs as Pages Functions (`functions/` → `server/`) on a D1 database (`migrations/`), and the Roku channel is in `roku/`.

## Local development

1. Create `.dev.vars` with the Google OAuth client:

   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```

   Add `http://localhost:8788/authorize` as an authorized redirect URI on the OAuth client.

2. Install and run:

   ```bash
   npm install && npm --prefix client install
   npm run dev
   ```

   This builds the client, applies migrations to a local D1 database and serves everything at http://localhost:8788. For hot reload, also run `npm --prefix client run dev` and use the Vite URL; it proxies the API to port 8788.

### In a Docker sandbox

`sbx env run` creates the `web-workout` sandbox from `sbxenv.yaml` on first use and attaches Claude. The agent works on its own clone of the last commit (Node and dependencies installed by `scripts/sandbox-setup.sh`) and pushes to GitHub as you; `git fetch sandbox-web-workout` pulls in commits it hasn't pushed. Ports 8788 and 5173 are published to the same ports on the Mac. `.dev.vars` isn't in the clone, so copy it in for sign-in: `sbx exec -i web-workout sh -c 'cat > .dev.vars' < .dev.vars`. `sbx env rm` deletes the sandbox.

Claude runs on your personal subscription with the settings, `CLAUDE.md`, plugins and memory from `~/.claude-personal` (`~/.claude-personal/sandbox-sync.sh SANDBOX` copies them in; rerun it after changing them). Once per Mac, make the token it uses: run `CLAUDE_CONFIG_DIR=~/.claude-personal claude setup-token`, then `security add-generic-password -U -a "$USER" -s claude-sandbox-token -T /usr/bin/security -w` and paste the token.

## Testing

`npm run build && npm test` runs the API end-to-end against a throwaway local D1 database. CI runs it on every PR.

## Deploying

Pushes to `main` deploy through GitHub Actions, which needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. To deploy by hand: `npm run deploy`.

Production secrets are set on the Pages project:

```bash
npx wrangler pages secret put GOOGLE_CLIENT_ID --project-name=gruuve
npx wrangler pages secret put GOOGLE_CLIENT_SECRET --project-name=gruuve
```
