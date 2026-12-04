# Pinterest portfolio publishing

The owner can publish a consented portfolio photo from `/pinterest` while logged in to Payload CMS.
This is a manual action: saving a portfolio piece does not automatically publish it.

## Setup

1. In the Pinterest developer app, register the exact redirect URI for the production
   `NEXT_PUBLIC_SITE_URL`. Production currently uses
   `https://www.londoninktattoo.com/api/pinterest/callback` (the non-www variant is registered too).
2. In the Vercel Production environment, set `PINTEREST_APP_SECRET` (server-side only).
   The code defaults to this app's public ID `1648900`; `PINTEREST_APP_ID` can override it.
   Confirm `NEXT_PUBLIC_SITE_URL` matches the intended www or non-www domain and
   `PAYLOAD_SECRET` is set. Redeploy.
3. Log in to the CMS in the browser you will use for publishing. Open `/pinterest`, choose
   **Connect Pinterest**, and grant board read/write and Pin read/write access to the business account.
4. Choose a portfolio piece, its photo, and a Pinterest board; select **Publish selected photo**.
   The Pin links to that piece's page. Only pieces with `clientConsent` are offered.

The OAuth access and refresh tokens are encrypted in an HttpOnly, SameSite cookie in the browser
that connected. No new database table or CMS schema migration is needed. Another browser or
editor needs to connect their Pinterest account separately. The connection is refreshed when the
dashboard loads boards or publishes a Pin; if it is unused beyond the refresh-token window,
reconnect. **Disconnect this browser** removes the local connection; revoke the app in Pinterest
account settings if you need to invalidate the Pinterest authorization itself.

The Pinterest app currently has Trial access. For a test, choose **Connect Sandbox for Trial test**,
authorize the same scopes, create a Sandbox portfolio board, and publish an approved photo to it.
Sandbox uses a separate OAuth token and endpoint, and its Pins are visible only to the creator.
Switch back to production and reconnect after Standard access is granted. To request Standard,
record a demo of OAuth and Sandbox publishing, then submit it in the developer dashboard.
Do not use the app page's read-only production-limited token for publishing.
