---
title: Websites
---

# Websites

For a site with its own server, such as a streaming or tracking site that wants ratings and discussion on its show pages.

## Ratings on your pages

Fetch on your server with an [API key](/authentication/api-keys), cache, and render:

```js
// Up to 50 shows in one request: enough for a whole catalogue row.
const res = await fetch("https://api.seriesgraph.com/v1/shows?ids=1396,1399,60059", {
  headers: { "X-API-Key": process.env.SERIES_GRAPH_KEY },
});
const { data, not_found } = await res.json();
```

`not_found` lists the ids nobody has rated yet. Remember them for a while too, so you do not ask again on every page view.

## "Sign in with Series Graph"

Register a **confidential** app and run the [authorization code flow](/authentication/authorization-code) on your server:

1. Your `/connect` route creates `state` and a PKCE verifier, stores both in the visitor's session, and redirects to the permission screen.
2. Your callback route checks `state`, exchanges the code using your client secret, and stores the tokens against your own user record.
3. Your pages call your server; your server calls the API with the member's token.

Tokens never reach the browser this way.

A single-page site without a server can register a **public** app and do the same flow in the browser. Keep the tokens in memory where you can, and never in a URL.

## A comment section

- Read threads with your key (or the member's token, so `liked` is filled in).
- Post with the member's token and `comments:write`.
- Render `content` as **text**, never as HTML.
- Show `author.name`, link `author.profile_url`, and give every comment a report button that calls [`POST /comments/{id}/report`](/guides/comments#edit-delete-like-report).
- Hide `is_spoiler` comments from Films Graph until the reader asks.

## Checklist

- [ ] Key and client secret only on the server
- [ ] Community data cached, including "not found"
- [ ] `state` and PKCE verified in the callback
- [ ] Refresh guarded so two requests for one member cannot refresh together
- [ ] Attribution shown
- [ ] A "disconnect" button that calls [revoke](/authentication/tokens#revoking)
