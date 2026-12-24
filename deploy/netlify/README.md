# Netlify public address

Use this directory as the Netlify base directory with FOLIO_ORIGIN set in Netlify to your independent HTTPS worker origin. Never point it at the same Netlify site. Keep provider secrets on the worker.

The edge function forwards customer requests and session cookies to the worker. Platform administration is separate. The gallery's Sign in / Join link navigates to /signin if the modal script isn't available.

After deploying, test both the normal dialog and a gallery load with the first /signin.js request blocked. A click should still open the standalone sign-in page. Confirm /account redirects guests to /signin and signed-in accounts can save and reopen drafts. Sign out and verify that /api/session reports signedIn false.
