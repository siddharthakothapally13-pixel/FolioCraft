# FolioCraft

A portfolio studio with a public theme gallery, customer accounts, private drafts and individually published portfolio links.

## Preview on your computer

Install Node.js 24, extract the ZIP and open a terminal in the folder containing package.json. No dependency installation is needed.

```sh
npm test
npm start
```

Open http://127.0.0.1:4173/ for the gallery and /signin for the account page. Press Ctrl+C to stop. The local preview is read-only. Sign-in, registration and saving require a configured server. Tests use simulated services and accounts.

## Editing and building

- Edit the gallery in src/index.html, src/app.js and src/style.css.
- Change portfolio rendering and interactions in src/common.js, src/folio.css and src/effects.css.
- The editor lives in src/manage.js. Account screens use src/signin.html and src/signin.js.
- The worker combines src/server.js and src/identity.js with the assets at build time. Run `npm run build` to regenerate worker/index.js.
- The bundled QR library retains its license in scripts/QR-LICENSE.

## Hosting a separate instance

Use an HTTPS worker runtime with a private R2 bucket bound as BUCKET. Deploy the generated worker/index.js as an ES module at the site root. A static host alone cannot run the account or publishing APIs.

1. Configure Supabase Auth for password sign-in. Disable direct public signup to route account creation through the registration function.
2. Deploy supabase/functions/folio-register with the supplied function configuration. It checks a shared gate before using the server's Supabase admin credentials. Supply SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY only in the function environment.
3. Generate a fresh random 64-character hexadecimal string. Store it as FC_AUTH_GATE in the worker and set FC_AUTH_GATE_SHA256 in the function to the lowercase SHA-256 hex digest of that exact string without a trailing newline.
4. Set FC_AUTH_URL to the Supabase project URL, FC_AUTH_KEY to its publishable key and FC_PUBLIC_ORIGIN to the HTTPS site origin without a trailing slash. Use runtime bindings. The example file is a checklist and is never loaded automatically.
5. Leave FC_TRUST_PLATFORM_IDENTITY false and FC_OWNER_EMAIL empty on independent hosts. The optional legacy admin integration requires a trusted platform that strips all incoming identity headers and sets verified identities itself.
6. Test registration, sign-in, draft isolation, publishing and logout with separate test accounts before accepting customers.

This source snapshot excludes production credentials, customer data and deployment history. Pushing changes to this repository does not automatically update a running site.
