---
title: Tokens
---

# Tokens

| Token | Looks like | Lasts |
|---|---|---|
| Access token | `sg_oat_` + 40 characters | 1 hour |
| Refresh token | `sg_ort_` + 40 characters | 180 days from its last use |

Tokens are opaque. Do not try to decode them; ask [`GET /me`](/reference/get-me) who they belong to.

## Using an access token

```bash
curl https://api.seriesgraph.com/v1/me/ratings \
  -H "Authorization: Bearer sg_oat_…"
```

## Refreshing

When a request answers `401`, or shortly before `expires_in` runs out, trade the refresh token for a new pair:

```bash
curl https://api.seriesgraph.com/v1/oauth/token \
  -d grant_type=refresh_token \
  -d client_id=sgc_AbCdEfGhIjKlMnOpQrStUvWx \
  -d refresh_token=sg_ort_…
```

A confidential app sends its secret as well.

:::warning Refresh tokens rotate

Every refresh returns a **new refresh token** and retires the old one. Save the new one before you use the new access token.

If a retired refresh token is used again more than 30 seconds later, we treat it as stolen and end the whole sign-in: both tokens stop working and the member has to sign in again. The 30 seconds exist so that a retry after a lost response is safe.

:::

Practical consequences:

- Refresh from **one place at a time**. If several tabs, workers or devices share a sign-in, put a lock around the refresh.
- If the refresh answers `invalid_grant`, the sign-in is over. Forget the tokens and send the member through sign-in again.

## Revoking

When a member signs out of your app, revoke the tokens:

```bash
curl https://api.seriesgraph.com/v1/oauth/revoke \
  -d client_id=sgc_AbCdEfGhIjKlMnOpQrStUvWx \
  -d token=sg_ort_…
```

Either token can be sent; the whole sign-in ends, with every token it produced. The answer is `200` whether or not the token existed. An access token can keep working for up to 30 seconds after that.

## When a token stops working

Besides expiry and revocation, tokens end when:

- the member removes your app under **Authorized apps** in their settings,
- the member's account is deleted or banned,
- your app is suspended or you delete it.

In all of these the API answers `401`, within 30 seconds. Treat `401` after a failed refresh as "signed out".

## Storing tokens

- Browser extension: `chrome.storage.local` / `browser.storage.local`, not a content script's page.
- Mobile and desktop: the platform keychain or keystore.
- Server: encrypted at rest, tied to your own user's session.

Never put a token in a URL, a log line or an analytics event.
