# MemoryLane

MemoryLane is a React/Vite application with an Express API, Better Auth, Prisma, and Neon PostgreSQL.

## Local setup

Requirements: Node.js 22 or newer and npm.

1. Install frontend and backend dependencies from the repository root:

   ```powershell
   npm.cmd install
   npm.cmd install --prefix backend
   ```

2. Copy the environment templates:

   ```powershell
   Copy-Item .env.example .env
   Copy-Item backend\.env.example backend\.env
   ```

3. Configure `backend/.env`:
   - `DATABASE_URL`: Neon pooled PostgreSQL connection string.
   - `DIRECT_URL`: Neon direct (unpooled) connection string, used by Prisma migrations.
   - `BETTER_AUTH_SECRET`: a private random secret of at least 32 characters. Generate one with:

     ```powershell
     node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
     ```

   - `BETTER_AUTH_URL=http://localhost:3001`
   - `FRONTEND_ORIGIN=http://localhost:5173`
   - Google credentials are optional for email/password sign-in. Leave both blank to keep Google sign-in disabled.
   - `GEMINI_API_KEY` is optional; when blank, AI book generation is unavailable and manual books remain available. The configured default is `GEMINI_MODEL=gemini-3.5-flash-lite`.

4. Configure the root `.env`:

   ```dotenv
   VITE_API_BASE_URL=http://localhost:3001
   ```

5. Generate Prisma Client and create/apply the initial schema migration:

   ```powershell
   npm.cmd run prisma:generate --prefix backend
   npm.cmd run prisma:migrate --prefix backend
   ```

   These commands require valid Neon connection strings. Migrations use `DIRECT_URL`; the running API uses `DATABASE_URL`. Do not run migration commands against a database you do not intend to modify.

6. Start the API and frontend in separate terminals:

   ```powershell
   npm.cmd run dev --prefix backend
   ```

   ```powershell
   npm.cmd run dev
   ```

   The API health check is `http://localhost:3001/api/health`. It reports a database error until Neon is configured and reachable.

## Google OAuth

Create a Google Cloud OAuth 2.0 **Web application** client. Configure:

- Authorized JavaScript origin: `http://localhost:5173`
- Authorized redirect URI: `http://localhost:3001/api/auth/callback/google`

Set the resulting client ID and client secret as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `backend/.env` only. Both are required together. For deployment, use the deployed frontend origin and the exact callback URL based on the deployed `BETTER_AUTH_URL`. Never put the client secret, database URL, or Better Auth secret in frontend variables or source.

## Gemini preparation

The backend accepts `GEMINI_API_KEY`, `GEMINI_MODEL`, and `GEMINI_DATA_MODE`. Generation stays disabled by default; only `GEMINI_DATA_MODE=demo` enables the synthetic/demo workflow. To try it locally, place a Gemini API key in `backend/.env`, set `GEMINI_DATA_MODE=demo`, and restart the API. The server exposes booleans for configuration status—never the key. The server-side Gemini client is lazy, so a missing key does not prevent the API or manual book creation from starting.

The current official Gemini documentation lists `gemini-3.5-flash-lite` as a stable model with image input and structured output, and lists free-tier input/output pricing. However, Google's [Gemini API Additional Terms](https://aistudio.google.com/docs/terms) state that unpaid-service inputs and outputs may be used to improve Google products, may be reviewed by humans, and instruct developers not to submit personal information. **MemoryLane's real photos and personal notes must not be sent using the unpaid tier.** The `demo` mode is only for synthetic/fictional test content, requires an explicit confirmation, and must not be used with real memories. Real user memories require a paid Gemini API project.

The Memory Books page's AI draft flow requires an explicit synthetic-content confirmation, accepts up to eight JPEG/PNG/WebP photos (5 MB each, 15 MB total), and returns the generated page structure directly as an unsaved draft. Gemini chooses the page count, sequence, and supported layouts; the app adds no fixed intro, highlights, or closing pages. It does not create a database book until the user clicks **Save Memory Book**. The app cannot independently verify whether a selected photo or note is synthetic; use only a dedicated test account containing fictional data. The confirmation is an attestation, not a content detector. For actual personal memories, keep demo mode disabled until a paid provider/data-use review is implemented.

Model documentation: [model capabilities](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite), [image understanding](https://aistudio.google.com/docs/image-understanding), [pricing](https://aistudio.google.com/docs/pricing), and [rate limits](https://aistudio.google.com/docs/rate-limits). Rate limits are project/tier dependent and can change; check the AI Studio rate-limit page for the active project. Do not treat free-tier access as guaranteed.

## Data and storage

- Each API request requires a Better Auth session. Memory, media, Memory Book, and collection queries are scoped to the authenticated user; ownership is never taken from a frontend-supplied user ID.
- A new account starts with zero memories, adventures, books, gallery items, and collections. Bundled sample memories are available only in the development-only `/preview?demo=1` route.
- Original uploads are stored in the backend's local `backend/uploads` directory for development; Neon stores media metadata and Memory Book pages reference gallery media instead of duplicating files. Use private object storage and configure its access policy before production deployment.
- The `.env` files are ignored by Git. Keep real credentials out of commits.

## Current integration limits

The application code, schema, and initial Prisma migration are prepared, but this repository does not contain Neon or Google credentials. Database migrations, live database persistence, and real OAuth cannot be confirmed until you provide valid environment values and run the commands above. Email/password Better Auth routes are implemented; email verification and password-recovery delivery need an email provider before production use.

To check the code locally:

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run prisma:validate --prefix backend
```
