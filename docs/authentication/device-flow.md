---
title: Device flow
---

# Device flow

For TVs, add-ons, consoles and command-line tools: anything where typing a password or receiving a redirect is impractical. Your app shows a short code; the member types it on their phone or computer.

## Before you start

[Your first sign-in](/quickstart) walks through this flow once with `curl`.

Turn on **TV code sign-in** for your app at [seriesgraph.com/developers](https://seriesgraph.com/developers). It is off by default, and a request for a code from an app without it answers `400 unauthorized_client`.

## 1. Ask for a code

```bash
curl https://api.seriesgraph.com/v1/oauth/device \
  -d client_id=sgc_AbCdEfGhIjKlMnOpQrStUvWx \
  -d "scope=profile ratings:read ratings:write"
```

```json
{
  "device_code": "…",
  "user_code": "BCDF-GHJK",
  "verification_uri": "https://seriesgraph.com/link",
  "verification_uri_complete": "https://seriesgraph.com/link?code=BCDF-GHJK",
  "expires_in": 900,
  "interval": 5
}
```

## 2. Show it

Show the member `verification_uri` and `user_code`:

> Go to **seriesgraph.com/link** and enter **BCDF-GHJK**

If you can draw a QR code, encode `verification_uri_complete` so the code is already filled in. The member is still asked to check it against your screen and press Continue, so **keep the code visible** until sign-in finishes.

The code is good for 15 minutes.

## 3. Poll for the tokens

Every `interval` seconds:

```bash
curl https://api.seriesgraph.com/v1/oauth/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:device_code \
  -d client_id=sgc_AbCdEfGhIjKlMnOpQrStUvWx \
  -d device_code=DEVICE_CODE
```

Until the member has finished you get `400` with one of these:

| `error` | Do this |
|---|---|
| `authorization_pending` | Keep polling |
| `slow_down` | You are polling too fast. Wait the full `interval` between requests |
| `access_denied` | The member declined. Stop |
| `expired_token` | The code expired. Start again from step 1 |

When they have allowed your app, the same request answers `200` with the tokens, exactly as in the [authorization code flow](/authentication/authorization-code#3-exchange-the-code). The device code then stops working.

```js
async function waitForTokens({ device_code, interval, expires_in }) {
  const deadline = Date.now() + expires_in * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, interval * 1000));
    const res = await fetch("https://api.seriesgraph.com/v1/oauth/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        client_id: CLIENT_ID,
        device_code,
      }),
    });
    const body = await res.json();
    if (res.ok) return body;
    if (body.error === "slow_down") interval += 5;
    else if (body.error !== "authorization_pending") throw new Error(body.error);
  }
  throw new Error("expired_token");
}
```

Next: [Tokens](/authentication/tokens).
