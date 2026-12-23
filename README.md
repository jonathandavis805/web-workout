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

## Testing

`npm run build && npm test` runs the API end-to-end against a throwaway local D1 database. CI runs it on every PR.

## Deploying

Pushes to `main` deploy through GitHub Actions, which needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. To deploy by hand: `npm run deploy`.

Production secrets are set on the Pages project:

```bash
npx wrangler pages secret put GOOGLE_CLIENT_ID --project-name=gruuve
npx wrangler pages secret put GOOGLE_CLIENT_SECRET --project-name=gruuve
```

### Web exercise library and camera

Apply the D1 migrations before using the editor. Migration 0002 keeps existing rows timed. A positive `reps` target takes precedence over `duration` in the web player. Older clients including Roku still use the duration (default 30 seconds). Web completions report elapsed active seconds excluding pauses and breaks.

Choose a suggested exercise or enter a custom name for manual tracking. Use the indicated view, fit your whole body in frame, and start in the first position. Enable Camera coach on localhost or HTTPS and press Start. Pausing, restarting or leaving the exercise releases the camera. Camera frames and scores stay in the browser. The app stores completion time, not scores.

The model tracks one projected joint angle on the more visible side. Two frames near start, two at or beyond 55% of the expected excursion and a return near start count as one rep. The score is the peak fraction of the expected range, capped at 100%. Camera perspective, movement speed and occlusion affect estimates. It cannot assess overall form, load, balance or safety.

The client serves [MediaPipe Pose Landmarker Lite, float16 v1](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) from `client/public/pose.task` with the WebAssembly runtime from tasks-vision. Run `npm --prefix client test` with Node 22.18+ for search, pose and session tests. Run `npm test` after building to exercise the API with local D1.
