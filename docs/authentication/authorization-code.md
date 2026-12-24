---
title: Authorization code with PKCE
---

# Authorization code with PKCE

For apps that can open a browser. PKCE is **required for every app**, public or confidential, and only `S256` is accepted.

New here? Do [Your first sign-in](/quickstart) once to see the tokens and the permission screen, then come back.

## Before you start

Register the address your app will be sent back to as a **redirect URI** on your app at [seriesgraph.com/developers](https://seriesgraph.com/developers). For local development add `http://localhost:3000/callback` (any path; any port matches) next to your production address.

## 1. Make a verifier and a challenge

```js
const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
const challenge = base64url(new Uint8Array(digest));

function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
```

On a server:

```js
// Node
import { randomBytes, createHash } from "node:crypto";
const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
const state = randomBytes(16).toString("base64url");
```

```python
# Python
import base64, hashlib, secrets
verifier = secrets.token_urlsafe(32)
challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
state = secrets.token_urlsafe(16)
```

Keep `verifier` until step 3. Also generate a random `state` and keep it. Store both where only this visitor's session can read them.

## 2. Send the member to the permission screen

```
https://seriesgraph.com/oauth/authorize
  ?response_type=code
  &client_id=sgc_AbCdEfGhIjKlMnOpQrStUvWx
  &redirect_uri=https%3A%2F%2Fexample.com%2Fcallback
  &scope=profile%20ratings%3Aread%20ratings%3Awrite
  &state=RANDOM_STATE
  &code_challenge=CHALLENGE
  &code_challenge_method=S256
```

Open it in the system browser or a browser tab, not in an embedded web view. The page refuses to load inside a frame.

If the member is signed out, they sign in first and then land on the permission screen.

**They allow it.** They are sent to your redirect URI:

```
https://example.com/callback?code=CODE&state=RANDOM_STATE
```

:::warning Check `state` first

Before you do anything with the answer, compare `state` with the one you generated in step 1. If it differs or is missing, stop: the answer did not come from a sign-in your app started.

:::

**They decline.** They are sent to your redirect URI with an error:

```
https://example.com/callback?error=access_denied&error_description=…&state=RANDOM_STATE
```

**The request is wrong.** The member sees an error page on Series Graph and is **not** sent anywhere. Nothing but the member's own Allow or Cancel leaves the page. This covers:

- an unknown `client_id`, or a suspended app;
- a `redirect_uri` that is not one you registered;
- an unknown or missing `scope`;
- a missing `code_challenge`, or a method other than `S256`;
- a `response_type` other than `code`.

The page says which, so open your authorize link yourself while developing.

## 3. Exchange the code

The code works once and for 5 minutes. A failed exchange (a wrong verifier, for example) uses it up too: start the sign-in again.

```bash
curl https://api.seriesgraph.com/v1/oauth/token \
  -d grant_type=authorization_code \
  -d client_id=sgc_AbCdEfGhIjKlMnOpQrStUvWx \
  -d code=CODE \
  -d redirect_uri=https://example.com/callback \
  -d code_verifier=VERIFIER
```

A confidential app adds its secret, either as `-u "$CLIENT_ID:$CLIENT_SECRET"` (HTTP Basic) or as `-d client_secret=…`.

```json
{
  "access_token": "sg_oat_…",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "sg_ort_…",
  "scope": "profile ratings:read ratings:write"
}
```

## 4. Call the API

```bash
curl https://api.seriesgraph.com/v1/me \
  -H "Authorization: Bearer sg_oat_…"
```

Next: [Tokens](/authentication/tokens).

## Token errors

Token endpoint errors use the OAuth shape, not the API's usual one:

```json
{ "error": "invalid_grant", "error_description": "The code is invalid, expired or already used." }
```

| Status | `error` | Meaning |
|---|---|---|
| 400 | `invalid_request` | A parameter is missing |
| 400 | `invalid_grant` | The code is wrong, expired or used; the `redirect_uri` differs from step 2; or the verifier does not match the challenge |
| 400 | `unsupported_grant_type` | Unknown `grant_type` |
| 401 | `invalid_client` | Unknown `client_id`, wrong or missing secret, or a suspended app |
| 429 | `slow_down` | More than 60 token requests a minute from one address |
