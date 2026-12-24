---
title: Browser extensions
---

# Browser extensions

An extension can put Series Graph ratings and comments next to the player on a streaming site.

## Do not ship an API key

Everything in an extension can be read by its users. Register a **public** app and have people sign in; their token reads the community endpoints too, so you need no key at all.

If you want ratings to appear before sign-in, proxy those requests through a small server of your own that holds the key.

## Sign in

Use the [authorization code flow](/authentication/authorization-code) with the browser's identity API.

Register the redirect URI your browser gives you:

| Browser | Redirect URI |
|---|---|
| Chrome, Edge | `https://<extension-id>.chromiumapp.org/` |
| Firefox | the value of `browser.identity.getRedirectURL()` |

```js
const redirectUri = chrome.identity.getRedirectURL();
const url = new URL("https://seriesgraph.com/oauth/authorize");
url.search = new URLSearchParams({
  response_type: "code",
  client_id: CLIENT_ID,
  redirect_uri: redirectUri,
  scope: "profile ratings:read ratings:write",
  state,
  code_challenge: challenge,
  code_challenge_method: "S256",
});

const back = await chrome.identity.launchWebAuthFlow({ url: url.href, interactive: true });
const params = new URL(back).searchParams;
if (params.get("state") !== state) throw new Error("state mismatch");
if (params.get("error")) throw new Error(params.get("error"));
// exchange params.get("code") at /v1/oauth/token
```

## Where the code runs

- Call the API from the **background service worker**, not from a content script. The API allows requests from any origin, but a content script shares the page with the site you are decorating, and tokens do not belong there.
- Keep tokens in `chrome.storage.local`.
- Refresh in one place. Service workers can run in parallel with each other; guard the refresh so the [rotating refresh token](/authentication/tokens#refreshing) is used once.

## Working out what is playing

The API needs a TMDB id plus season and episode numbers in TMDB's numbering. Streaming sites rarely expose those, so plan how you will map their titles before building the UI. When you are unsure of a match, show nothing instead of rating the wrong episode: a member's ratings are public.

## Checklist

- [ ] No API key or client secret in the package
- [ ] PKCE and `state` checked
- [ ] API calls and tokens in the service worker only
- [ ] One refresh at a time
- [ ] Attribution shown next to community ratings
- [ ] A report button next to comments you display
