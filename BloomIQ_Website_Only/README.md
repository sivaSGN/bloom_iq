# BloomIQ Website Frontend

This package contains only the website frontend: HTML, CSS, and plain JavaScript modules. It does not include backend services, AI models, API implementations, or automated test files.

## Run locally

1. Open this folder in VS Code.
2. Run `npm.cmd install`.
3. Run `npm.cmd start`.
4. Open http://127.0.0.1:4173.

## Files

- `index.html` — application shell
- `styles.css` — website styling
- `js/router.js` — hash routing and page rendering
- `js/pages.js` — page definitions and role configuration
- `js/components.js` — shared UI components
- `js/utils.js` — shared utilities

Backend integration is intentionally left to the backend team.


## Temporary local access (remove after review)

This standalone frontend includes a temporary client-side login block in `js/router.js` so the pages can be inspected without the original backend:

- Email: `admin@bloomiq.com`
- Password: `Password@123`

The temporary account opens the Dashboard in **Website Preview** mode. Preview mode exposes all 28 page routes so you can inspect every screen without a backend. It is intentionally **not a real Administrator account**, and there is **no role selector on the sign-in page**. In the connected application, the backend must identify the authenticated user's role from its account data and return it as part of the authentication response; the frontend should then display the appropriate dashboard. The backend must enforce permissions for every protected API and page. Preview mode is only for this local UI review and must never be carried into the production authentication flow. Do not trust a role sent by the browser.

The temporary credentials are embedded in browser JavaScript and are not secure. Remove the marked `TEMPORARY DEMO LOGIN BLOCK` in `js/router.js` and replace the temporary sign-in handler with the real authentication API before deployment. Do not use this preview login with real user data.
