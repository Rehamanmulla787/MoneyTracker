# Money Tracker — Vercel authentication setup

This project uses the **existing** Firebase project `moneytracker-19e42`. Do not create a new Firebase project or change its API configuration unless you intend to move your data. Existing records stay at `users/{uid}/entries/{id}`; existing Google accounts keep their UID.

## 1. Deploy the updated files
Upload all files in this directory to the root of your GitHub repository connected to Vercel (or deploy this directory with the Vercel CLI).

- Framework Preset: **Other**
- Root Directory: the folder containing `index.html` and `vercel.json`
- Build Command: none
- Output Directory: leave default (project root)
- No environment variables are needed for this existing Firebase public web configuration.

Redeploy. Use the **stable production domain**, not the changing preview URL. Your exact production domain is available on the Vercel project overview.

## 2. Enable both sign-in methods
Open the [Firebase console](https://console.firebase.google.com/project/moneytracker-19e42/authentication/providers).

1. In Authentication → Sign-in method, enable **Google**. If asked, select your project support email and save.
2. Enable **Email/Password** (not just Email link), then save.
3. Authentication → Settings → Authorized domains: add your exact Vercel production hostname (for example, `moneytracker.vercel.app`), without `https://`, a path, or slash.
4. Repeat for any custom domain you actually use.

## 3. Authorize the same-domain OAuth callback (required for the Google fix)
The app now uses the website's own HTTPS hostname as Firebase's `authDomain`. The included Vercel rewrites proxy Firebase's helper routes transparently to the existing Firebase host. This is the recommended reverse-proxy solution for browsers blocking third-party storage.

1. Open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials?project=moneytracker-19e42), selecting the same Firebase project.
2. Open the web OAuth client used by Firebase Google Authentication. The automatically generated client is often named **Web client (auto created for Google Sign-in)**. Check the Google provider in Firebase Authentication to identify the correct client if there are several.
3. Under **Authorized redirect URIs**, add:
   `https://YOUR-EXACT-VERCEL-DOMAIN/__/auth/handler`
   Example: `https://moneytracker.vercel.app/__/auth/handler`
4. Keep the existing Firebase callback URI; do not delete it.
5. Save. Changes may take a few minutes to propagate.

If the OAuth consent screen is in testing mode, add your Google account as a test user, or configure publishing as appropriate. If using a custom OAuth client, ensure that the same client is selected in Firebase's Google provider.

### Check the rewrite
Open `https://YOUR-EXACT-VERCEL-DOMAIN/__/auth/handler` in a normal browser tab. It should be served by Firebase's auth helper (an error about missing parameters when opened directly is normal). It should not show a Vercel 404 or your Money Tracker login page. Check `/__/auth/iframe` similarly. A redirect back to the firebaseapp.com domain is not the same as a transparent rewrite.

If Vercel Deployment Protection blocks these requests, use your public production domain and adjust the deployment's access settings appropriately.

## 4. Enable Firestore and publish rules
1. Open [Cloud Firestore](https://console.firebase.google.com/project/moneytracker-19e42/firestore).
2. Create the default database if it does not exist.
3. In the **Rules** tab, review and publish the contents of `firestore.rules`.
   - The included rules allow authenticated accounts to read and write **only their own UID's entries**.
   - Registration is open to users who can access the website, but one user's records are private from other users. If you want to restrict access to only your personal email, use an additional server-enforced allowlist/verification condition instead.
   - These rules deny other paths by default. If your database is shared with another app, merge them into the existing rules after reviewing the other collections rather than overwriting unrelated rules.

Optional CLI deployment: `firebase deploy --only firestore:rules --project moneytracker-19e42`, after signing into Firebase CLI.

## 5. Test the app
1. Open the stable Vercel URL in a regular browser and hard refresh.
2. Click **Continue with Google**. Choose your account. You should return to the dashboard.
3. Refresh and confirm you remain signed in. Add a test entry, edit it, delete it, and sign out.
4. To use the existing Google account with a password too, sign in with Google first, tap the profile icon in the top-right corner, select **Add a password**, and set a password. You can then use either method without changing your UID or losing your records.
5. Use **Create an account** for a separate email/password account, or sign in to an existing one. Test **Forgot password** with its email.
6. Sign in with two separate accounts and verify they cannot see each other's records.

## Troubleshooting
- `auth/unauthorized-domain`: add the website's exact hostname in Firebase authorized domains.
- Google `redirect_uri_mismatch`: authorize the exact `https://HOST/__/auth/handler` address in the correct Google OAuth client.
- If Google returns to the same page, confirm the rewrite, callback URI, production hostname, and latest deployment. The app shows an error if it detects a return with no session.
- If a Google popup is blocked, use the main full-page Google button. The popup is an optional alternative.
- `auth/operation-not-allowed`: enable the relevant sign-in method.
- Database permission error: review and publish Firestore rules.
- For local development, serve over localhost (e.g. `python -m http.server 8000`) and authorize localhost in Firebase. Google uses a popup there. Do not open `index.html` directly as a file.

Firebase docs: https://firebase.google.com/docs/auth/web/redirect-best-practices#proxy-requests
Vercel docs: https://vercel.com/docs/routing/rewrites
