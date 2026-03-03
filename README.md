# TerraCasa Admin

Separate React admin panel for TerraCasa. Uses the same theme (colors, buttons, gradients) as the main TerraCasa frontend.

## Features

- **Admin login** – Sign in with an admin account (email + password).
- **Partners dashboard** – View all partners who signed up, with signup date and status.
- **Verify partner** – Mark a partner as verified (one-click).
- **Block / Unblock partner** – Block or unblock a partner from the app and web.

## Setup

1. **Environment**

   Copy `.env.example` to `.env` and set the backend API URL:

   ```bash
   cp .env.example .env
   # Edit .env: VITE_API_URL=http://localhost:5002
   ```

2. **Create an admin user (backend)**

   In the TerraCasa Backend project, set a user as admin by email (user must already exist, e.g. registered via the main app or created in DB):

   ```bash
   cd path/to/TerraCasa_Backend
   npm run admin:set -- admin@example.com
   ```

   Then use that email and the user’s password to log in to the admin panel.

3. **Install and run**

   ```bash
   npm install
   npm run dev
   ```

   Open the URL shown (e.g. http://localhost:5173). Log in at `/login`; after login you are redirected to the dashboard.

## Build

```bash
npm run build
```

Output is in `dist/`. Serve with any static host or `npm run preview`.

## API (Backend)

The admin app uses these TerraCasa Backend endpoints:

- `POST /api/admin/login` – Admin login (body: `{ email, password }`).
- `GET /api/admin/partners` – List all partners (requires admin token).
- `PATCH /api/admin/partners/:id/verify` – Verify a partner.
- `PATCH /api/admin/partners/:id/block` – Block or unblock (body: `{ blocked: true|false }`).

All admin routes (except login) require `Authorization: Bearer <token>` with a token issued by admin login.
