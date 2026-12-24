---
title: Your first sign-in
---

# Your first sign-in

Five minutes, a terminal and your own Series Graph account. At the end you will have signed in through your own app, read your profile, rated an episode and removed the rating again.

This uses the [device flow](/authentication/device-flow) because it needs nothing but `curl`. A website or extension uses the [authorization code flow](/authentication/authorization-code) instead; the tokens and every request after sign-in are the same.

:::warning You are testing on your real account

There is no sandbox. A rating or comment you make while developing is a real one: it shows on your profile and counts towards community scores. Test on a show you have not rated, and remove what you made (step 5). Comments can be deleted the same way, with `DELETE /comments/{id}`.

:::

## 1. Create an app

At [seriesgraph.com/developers](https://seriesgraph.com/developers), create an app:

- **Type**: public.
- **TV code sign-in**: on.
- **Redirect URIs**: leave empty for now.

Copy its client id.

```bash
export CLIENT_ID=sgc_…
```

## 2. Ask for a code

```bash
curl https://api.seriesgraph.com/v1/oauth/device \
  -d client_id=$CLIENT_ID \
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

## 3. Allow your app

Open [seriesgraph.com/link](https://seriesgraph.com/link), enter the `user_code`, and click **Allow**. This is the screen your members will see.

Then collect the tokens:

```bash
curl https://api.seriesgraph.com/v1/oauth/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:device_code \
  -d client_id=$CLIENT_ID \
  -d device_code=DEVICE_CODE
```

```json
{
  "access_token": "sg_oat_…",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "sg_ort_…",
  "scope": "profile ratings:read ratings:write"
}
```

If you get `authorization_pending`, you have not clicked Allow yet.

```bash
export TOKEN=sg_oat_…
```

## 4. Who signed in?

```bash
curl https://api.seriesgraph.com/v1/me \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "id": "3f0c1a52-9d1e-4a6b-8a0e-2b7d5c1e9f44",
  "username": "ada",
  "name": "Ada",
  "avatar_url": "https://images.seriesgraph.com/avatars/…",
  "profile_url": "https://seriesgraph.com/u/ada",
  "sites": {
    "series_graph": { "username": "ada", "profile_url": "https://seriesgraph.com/u/ada" },
    "films_graph": { "username": "ada_films", "profile_url": "https://filmsgraph.com/u/ada_films" }
  },
  "scopes": ["profile", "ratings:read", "ratings:write"]
}
```

- `id` never changes. Store it as the member's identity; a `username` can change.
- `sites.films_graph` is `null` until the member has used Films Graph.
- There is no email, with any scope.

## 5. Rate an episode, then undo it

```bash
curl -X PUT https://api.seriesgraph.com/v1/me/ratings/shows/1396/seasons/1/episodes/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating": 9}'
```

The answer is your ratings for the whole show. Look at your profile on Series Graph: the rating is there.

```bash
curl -X DELETE https://api.seriesgraph.com/v1/me/ratings/shows/1396/seasons/1/episodes/1 \
  -H "Authorization: Bearer $TOKEN"
```

## What you have now

- An **access token** that works for an hour, and a **refresh token** to get the next one. See [Tokens](/authentication/tokens).
- Your app listed under **Authorized apps** in your Series Graph settings. Removing it there ends the tokens.

## Next

- A real sign-in for your kind of app: [authorization code](/authentication/authorization-code) or [device flow](/authentication/device-flow).
- [Ratings](/guides/ratings), [Comments](/guides/comments), [Films Graph](/guides/films).
- A guide for what you are building: [add-on](/guides/stremio-addon), [browser extension](/guides/browser-extension), [website](/guides/website).
