# ShopIt API backend

This folder contains the Express API, Mongoose models, authentication middleware, and backend validation tests.

## Configuration

The API reads the project-root `.env` via `dotenv/config`. Create it by copying `.env.example` and set:

- `MONGODB_URI`: a MongoDB connection string
- `JWT_SECRET`: a random secret with at least 32 characters
- `ADMIN_EMAIL`: the administrator email (defaults in the example file)
- `ADMIN_PASSWORD`: the administrator password; it is hashed before it is stored
- `PORT`: optional API port (defaults to `3001`)
- `UPTIME_TRACKER_API_KEY`, `UPTIME_TRACKER_PROJECT_ID`, and `UPTIME_TRACKER_URL`: optional server-side SDK settings. Set all three to report unexpected API errors; leave all three unset to disable SDK reporting. Do not expose the API key to the browser.
- `NODE_ENV`: optional event environment label (defaults to `development`)

Keep `.env` private and never commit credentials or database connection strings.

## Uptime checks

- `GET /api/health/live` returns `200` while the API process is serving requests.
- `GET /api/health/ready` and the backwards-compatible `GET /api/health` return `200` when MongoDB is connected, or `503` otherwise.
- Unexpected API errors are sent to UpTimeTracker when configured. Expected client errors (4xx) are not reported.
- DNS resolution, public port availability, and HTTP(S) reachability must be checked externally against the deployed hostname. In production, normally expose `443` (and optionally `80` for an HTTP-to-HTTPS redirect); keep the API's `3001` port private behind the proxy unless it is intentionally public.

## Run and verify

From the project root:

```sh
npm run dev:api
npm test
```

For Vercel, the root `api/[...path].js` entry exposes the Express API as a serverless function; it does not start a persistent listener. Add `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` to the Vercel project's server-side environment variables. `MONGODB_URI` must point to a database reachable from Vercel, such as MongoDB Atlas, not `127.0.0.1`. Add all three UpTimeTracker variables there as well if SDK reporting is enabled.

On the first API request in each function instance, the API connects to MongoDB, creates the configured admin if absent, and seeds the starter product catalog once. API routes are registered in `index.js`; MongoDB models are in `models.js`; session cookies and role checks are in `auth.js`.
