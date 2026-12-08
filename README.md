# ShopIt

ShopIt is a React/Vite storefront backed by an Express API and MongoDB. Authentication, catalog updates, and orders are stored server-side. Zod validation runs in the browser for immediate feedback and again on the API before data is saved.

## Requirements

- Node.js 20.19+ (or 22.12+)
- MongoDB locally or a MongoDB Atlas connection string

## Configure and run

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`) and configure `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Use a long random JWT secret and keep `.env` private; it is ignored by Git. Backend-specific setup is documented in [backend/README.md](./backend/README.md).

   To send unexpected API errors to UpTimeTracker, also set `UPTIME_TRACKER_API_KEY`, `UPTIME_TRACKER_PROJECT_ID`, and `UPTIME_TRACKER_URL` in the server environment. For scheduled heartbeat monitoring, create an SDK/Push monitor and also set `UPTIME_TRACKER_HEARTBEAT_URL` and `CRON_SECRET`. Leave these variables unset to disable the related monitoring feature. Never put monitoring secrets in frontend code.

   The configured administrator is created on the first API start. The admin email defaults to `nziza031@gmail.com`; set `ADMIN_PASSWORD` to the password you want to use. The API hashes the password before saving it. Customer registration cannot create admin accounts.

3. Start the API and frontend in separate terminals:

   ```sh
   npm run dev:api
   npm run dev
   ```

   The API implementation is in `backend/`; locally it listens on `PORT` (3001 by default). Vite's `/api` proxy is for local development only and its target is configured in `vite.config.js`.

For Vercel, `vercel.json` routes all `/api/*` requests through `api/dispatch.js` to the Express API serverless function alongside the Vite frontend. It also schedules a daily authenticated heartbeat check. Configure `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the Vercel project's environment settings. Use a remotely reachable MongoDB connection string (for example, MongoDB Atlas), not the local `127.0.0.1` value from `.env.example`. Set the UpTimeTracker and cron secrets there if you use those features.

The first API start imports the starter catalog into MongoDB once. After that, the database is the source of truth; product creation, edits, and deletions in the admin panel do not modify the starter catalog.

## Shop behavior

- Guests can browse products and add them to the session cart. Guests cannot open checkout or create orders; they are directed to log in first.
- Customers can register, log in, place orders, and see their own order history at `/orders`. New orders start with `pending` status.
- Customers and administrators sign in at `/login` against the same users collection. The stored role determines access; administrators are redirected to the admin panel and can create, update, and delete products and set each order to `pending`, `paid`, `failed`, `processing`, or `completed`.
- Authentication uses an HTTP-only cookie. The API enforces access to orders and admin operations; route guards in React are only an additional user-interface layer.
- Checkout records delivery details and does not process card payments.

## Verify

```sh
npm run lint
npm run build
```
