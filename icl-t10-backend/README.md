# ICL T10 Backend (Phase 1)

Fastify + TypeScript + MongoDB. API base: `http://localhost:4000/api/v1`.

## Run locally

```bash
cd icl-t10-backend
npm install
npm run dev        # starts a real local MongoDB (data kept in .data/mongo) and the API on :4000
npm test           # runs all tests against throwaway in-memory databases
```

On the very first `npm run dev` the console prints the first **Main Admin** (`admin@icl.local`, password from `.env` or `ChangeMe!12345`) and a one-time MFA secret. Add that secret to an authenticator app. To start over, stop the server and delete `.data/`.

Copy `.env.example` to `.env` to change settings. Local OTP codes are printed in the server console (`[OTP] ...`), never returned by the API.

The website talks to this API automatically in `npm run dev` of the web project (falls back to `http://localhost:4000/api/v1`; override with `VITE_API_BASE_URL`).

## Endpoints

Public: `POST /enquiries`, `POST /auth/otp/request`, `POST /auth/otp/verify`, `POST /auth/refresh`, `POST /auth/logout`, `GET /me`
Player: `GET|PUT /players/me`, `POST /players/me/documents?kind=`, `POST /players/me/submit`
Admin auth: `POST /admin/auth/login`, `POST /admin/auth/mfa`
Admin (by role): `/admin/users` and `/admin/audit` (main admin), `/admin/enquiries` (franchise, sponsorship, support admins, each sees own queue), `/admin/players` (player ops)

## Layout

`src/modules/<feature>/{routes,service,schema}.ts`, shared plugins in `src/plugins` (auth, rbac, audit), database in `src/db`.
