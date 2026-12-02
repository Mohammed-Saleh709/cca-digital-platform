## Local development

Run these commands from the repository root:

```bashff
npm ci
npm run dev --workspace=apps/web
```

The web app runs at <http://localhost:3000>.

## Required environment variables

Copy `.env.example` to `.env.local` in this directory and configure:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` (optional)
- `GEMINI_API_KEY` (server-side AI endpoints)
- `FIREBASE_SERVICE_ACCOUNT_KEY` (server-side Firebase Admin access)

Never commit `.env.local`, a Firebase service-account key file, or secret values.
The `NEXT_PUBLIC_` Firebase settings are used by the browser; the Gemini API key
and service-account JSON must remain server-side.

## Deploy to Vercel

Use the existing Vercel project linked to this repository. Set its Root
Directory to `apps/web`, keep the Next.js framework preset and default
`npm run build` build command, and configure the environment variables above
for Production before deploying. Set `GEMINI_API_KEY` and
`FIREBASE_SERVICE_ACCOUNT_KEY` as encrypted server-side variables; do not
prefix them with `NEXT_PUBLIC_`.

Set the same variables for Preview deployments if previews need access to
Firebase and Gemini. Restrict Firebase Authentication's authorized domains to
the production domain and any explicitly trusted preview domains.

Publish the Firestore rules in the root `firestore.rules` file in Firebase
Console before enabling public use. They allow public academic-content reads,
restrict content management to administrators, and prevent users from changing
their own role.

Run the production build and linter from the repository root:

```bash
npm run build
npm run lint
```
