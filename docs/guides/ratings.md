---
title: Ratings
---

# Ratings

A member's Series Graph ratings: one for a show as a whole, and one per episode. Ratings saved through the API are the member's real ratings. They appear on their profile and count towards community scores exactly like ratings made on the site.

All of these need a member's [access token](/authentication/oauth).

| | Endpoint | Scope |
|---|---|---|
| List rated shows | `GET /me/ratings` | `ratings:read` |
| One show | `GET /me/ratings/shows/{tmdb_id}` | `ratings:read` |
| Rate a show | `PUT /me/ratings/shows/{tmdb_id}` | `ratings:write` |
| Unrate a show | `DELETE /me/ratings/shows/{tmdb_id}` | `ratings:write` |
| Rate one episode | `PUT /me/ratings/shows/{tmdb_id}/seasons/{s}/episodes/{e}` | `ratings:write` |
| Unrate one episode | `DELETE /me/ratings/shows/{tmdb_id}/seasons/{s}/episodes/{e}` | `ratings:write` |
| Rate many episodes | `PUT /me/ratings/shows/{tmdb_id}/episodes` | `ratings:write` |

## The scale

A rating is a number from **1 to 10** with at most **one decimal**: `8`, `8.5`, `9.7`. Anything else is `400 invalid_rating`.

## Read

```bash
curl https://api.seriesgraph.com/v1/me/ratings/shows/1396 \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "show": { "tmdb_id": 1396, "name": "Breaking Bad", "url": "https://seriesgraph.com/show/1396-breaking-bad" },
  "rating": 10,
  "rated_at": "2026-11-02T19:14:03.000Z",
  "episodes": [
    { "season": 1, "episode": 1, "rating": 9, "rated_at": "2026-10-30T20:01:44.000Z" },
    { "season": 1, "episode": 2, "rating": 8.5, "rated_at": "2026-10-30T21:02:10.000Z" }
  ]
}
```

A show the member has never rated answers `200` with `"rating": null` and an empty `episodes` list. A TMDB id that is not a show we know answers `404`.

`GET /me/ratings` lists the shows the member has rated, most recently changed first, `?page=` and `?limit=` (up to 100).

## Rate an episode

```bash
curl -X PUT https://api.seriesgraph.com/v1/me/ratings/shows/1396/seasons/5/episodes/14 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating": 10}'
```

Every write answers with the member's ratings for the whole show as they now stand, in the same shape as the read above, so you can update your screen from the response.

`PUT` is "set": sending it twice is the same as sending it once. `DELETE` on a rating that is not there is not an error.

## Rate many episodes at once

For syncing a watch history, send a map. `null` removes a rating.

```bash
curl -X PUT https://api.seriesgraph.com/v1/me/ratings/shows/1396/episodes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ratings": {"S1E1": 9, "S1E2": 8.5, "S1E3": null}}'
```

- Keys are `S{season}E{episode}` with no leading zeros.
- Up to 500 episodes per request.
- A large batch uses more of the member's [hourly budget](/rate-limits#per-hour-per-member): one unit for the request and one more for every further 25 episodes in it.
- **All or nothing.** If any entry is refused, nothing is saved.

## Rules

| Status | `error.code` | When |
|---|---|---|
| 404 | `show_not_found` | We do not know this TMDB id as a show |
| 422 | `episode_not_found` | The show has no such episode |
| 422 | `episode_not_aired` | The episode airs more than 2 days from now. The error lists the episodes and when they air |
| 400 | `invalid_rating` | Not a number from 1 to 10 with one decimal |
| 429 | `rate_limited` | See [Rate limits](/rate-limits) |

Season and episode numbers follow **TMDB**. If your source numbers episodes differently (absolute numbering for anime, or TVDB ordering), convert first.

## Showing a member's rating next to the community's

Fetch both and draw them side by side:

```js
const [mine, community] = await Promise.all([
  api(`/me/ratings/shows/${id}`),
  api(`/shows/${id}/episodes`),
]);
```

A token can read the community endpoints too, so a signed-in app needs no API key.
