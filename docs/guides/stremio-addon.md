---
title: Stremio and Nuvio add-ons
---

# Stremio and Nuvio add-ons

Two things an add-on can do: show the community's episode ratings, and let the viewer rate what they just watched.

## Ids: always TMDB

This API identifies a show by its **TMDB TV id** and nothing else. Season and episode numbers follow TMDB too.

If the player hands your add-on a different kind of id (Stremio's default catalogue sends `tt0903747` for a series and `tt0903747:5:14` for an episode), convert it to a TMDB id before calling us:

- Use TMDB's [find by external id](https://developer.themoviedb.org/reference/find-by-id) endpoint. It needs a TMDB API key, which is free.
- Convert once per show and cache the answer; the mapping does not change.
- If your add-on already works with TMDB ids, there is nothing to convert.

Episode numbering can differ from the player's for anime and for shows with specials. When a rating answers `422 episode_not_found`, the numbering is the usual reason.

## Showing ratings (no sign-in)

Your add-on runs on your server, so keep an [API key](/authentication/api-keys) there.

```js
async function episodeRatings(tmdbId) {
  const res = await fetch(`https://api.seriesgraph.com/v1/shows/${tmdbId}/episodes`, {
    headers: { "X-API-Key": process.env.SERIES_GRAPH_KEY },
  });
  if (res.status === 404) return null; // nobody has rated this show yet
  if (!res.ok) throw new Error(`Series Graph ${res.status}`);
  return res.json();
}
```

Cache community ratings for at least an hour and at most 12 hours. They are recalculated twice a day.

Put the score where the add-on format lets you, for example in a stream's description, and include the [attribution](/attribution): the text "Series Graph" and, where links are possible, a link to `show.url`.

## Letting viewers rate (sign-in)

A TV has no keyboard, so use the [device flow](/authentication/device-flow):

1. Register a **public** app and turn on **TV code sign-in** for it.
2. On your add-on's configure page, request a device code and show *"Go to seriesgraph.com/link and enter BCDF-GHJK"* with a QR code of `verification_uri_complete`.
3. Poll until you have tokens, then store them **on your server**, keyed by an id you put in the viewer's add-on URL. Do not put the tokens themselves in the URL: add-on URLs get shared and logged.
4. When the viewer rates an episode, call:

```js
await fetch(`https://api.seriesgraph.com/v1/me/ratings/shows/${tmdbId}/seasons/${s}/episodes/${e}`, {
  method: "PUT",
  headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
  body: JSON.stringify({ rating: 9 }),
});
```

[Refresh](/authentication/tokens#refreshing) with a lock per viewer: two requests for the same viewer must not refresh at the same time.

## Checklist

- [ ] Id to TMDB id mapping cached
- [ ] Ratings cached for at least an hour, at most 12
- [ ] `404` handled as "no ratings yet", not as an error
- [ ] Attribution shown
- [ ] Tokens stored server-side, never in the add-on URL
- [ ] A way for the viewer to sign out, which calls [revoke](/authentication/tokens#revoking)
