# Alumni Fund frontend

Two React (Vite) apps that share one Express API and one Supabase project.
The Express server lives in its own repository.

| Folder | What | Dev address |
| --- | --- | --- |
| `web/` | Alumni and school screens | http://localhost:5173 |
| `admin/` | Platform admin screens, deployed as its own site and linked from nowhere | http://localhost:5174 |

## Running an app

```sh
cd web            # or admin
cp .env.example .env.local
npm install
npm run dev
```

With `VITE_USE_MOCKS=true` every API function returns mock data, so the
screens work before the backend exists. List a feature in
`VITE_LIVE_FEATURES` (for example `public,contributions`) to send it to the
real API at `VITE_API_BASE_URL`. Sign-in stays off until `.env.local` holds
the real `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Differences from the API document

[docs/api-document-changes.md](docs/api-document-changes.md) lists everything
the screens need that the API reference doesn't yet cover (new parameters,
extra fields, open questions), split into done, in progress and still to
build. Add to it whenever a screen needs something the document lacks.

## Rules

- Screens call only the functions in `src/api/index.ts`; they never read
  Supabase tables.
- `src/api/client.ts` and `src/lib/supabase.ts` are identical in both apps:
  change both copies together.
- The Supabase secret key never goes in either app, a `VITE_` variable or git.
