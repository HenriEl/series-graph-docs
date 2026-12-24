---
title: Films Graph
---

# Films Graph

[Films Graph](https://filmsgraph.com) is the sister site for films. It uses the **same account, the same tokens and the same scopes** as Series Graph: a member who allowed `ratings:write` can rate films as well as episodes.

Films are addressed by **TMDB movie id**.

## Community score

```bash
curl https://api.seriesgraph.com/v1/films/603 -H "X-API-Key: $SERIES_GRAPH_KEY"
```

```json
{
  "tmdb_id": 603,
  "title": "The Matrix",
  "year": 1999,
  "url": "https://filmsgraph.com/film/603",
  "community": { "rating": 8.6, "votes": 1204 }
}
```

`community.rating` is `null` until members have rated the film. `GET /films?ids=603,604` takes up to 50 ids.

## A member's film ratings

| | Endpoint | Scope |
|---|---|---|
| List | `GET /me/ratings/films` | `ratings:read` |
| One film | `GET /me/ratings/films/{tmdb_id}` | `ratings:read` |
| Rate | `PUT /me/ratings/films/{tmdb_id}` | `ratings:write` |
| Unrate | `DELETE /me/ratings/films/{tmdb_id}` | `ratings:write` |

```bash
curl -X PUT https://api.seriesgraph.com/v1/me/ratings/films/603 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating": 9, "watched_on": "2026-12-20"}'
```

```json
{
  "film": { "tmdb_id": 603, "title": "The Matrix", "year": 1999, "url": "https://filmsgraph.com/film/603" },
  "rating": 9,
  "rated_at": "2026-12-24T10:02:11.000Z",
  "watch": { "count": 1, "last_watched_on": "2026-12-20" }
}
```

The scale is the same as for episodes: 1 to 10, one decimal.

### Rating a film logs a watch

On Films Graph a rating belongs in the member's diary, so the API behaves the same way:

- `PUT` with a rating logs a watch **dated today**, or on `watched_on` (a `YYYY-MM-DD` date, not in the future).
- Send `"keep_watches": true` to save the rating and leave the diary alone. Use this when you are correcting a rating, not recording a viewing.
- `DELETE` removes the rating **and the member's watches of that film**. A review they wrote stays.

### First use

A Series Graph member who has never opened Films Graph is joined to it the first time your app writes a film rating for them. Nothing else is needed from you.

Usernames are separate on the two sites. [`GET /me`](/reference/get-me) returns both:

```json
{
  "sites": {
    "series_graph": { "username": "heisenberg", "profile_url": "https://seriesgraph.com/u/heisenberg" },
    "films_graph": null
  }
}
```

`films_graph` is `null` until the member has used Films Graph, and its `username` is `null` until they have picked one there.

## Comments and reviews

| Thread | Path |
|---|---|
| A film | `/films/{tmdb_id}/comments` |
| A Films Graph list | `/film-lists/{list_id}/comments` |

They read and write like [Series Graph comments](/guides/comments), with these differences:

- **A Films Graph username is required to post.** Without one the answer is `403 username_required`; send the member to filmsgraph.com to choose one.
- **Reviews.** A member's first top-level comment on a film they have rated is stored as their review (`is_review: true`, with their `rating`). Send `"is_review": true` to insist on a review: it is refused with `400 rating_required` if they have not rated the film, or `409 review_exists` if they have already reviewed it.
- **Spoilers.** `"is_spoiler": true` marks a comment; hide its text until the reader asks for it.
- **Replies are flat.** One level under each top-level comment, oldest first. Pages hold 20 top-level comments.
- **Only the author can delete** a comment.

Editing, deleting, liking and reporting use the same `/comments/{id}` endpoints as everywhere else.
