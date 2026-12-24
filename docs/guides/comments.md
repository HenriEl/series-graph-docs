---
title: Comments
---

# Comments

Comment threads live on four kinds of thing:

| Thread | Path |
|---|---|
| A show | `/shows/{tmdb_id}/comments` |
| An episode | `/shows/{tmdb_id}/seasons/{s}/episodes/{e}/comments` |
| A Series Graph list | `/lists/{list_id}/comments` |
| A film, a Films Graph list | see [Films Graph](/guides/films#comments-and-reviews) |

`GET` on a thread path reads it and needs only an API key or any token. `POST` on the same path writes to it and needs a token with `comments:write`.

Comments posted through the API are the member's real comments. They appear on the site under the member's name, and other members are notified as usual.

## Read a thread

```bash
curl "https://api.seriesgraph.com/v1/shows/1396/seasons/5/episodes/14/comments?sort=best" \
  -H "X-API-Key: $SERIES_GRAPH_KEY"
```

```json
{
  "thread": { "type": "episode", "tmdb_id": 1396, "season": 5, "episode": 14 },
  "data": [
    {
      "id": "0b9f6c1e-…",
      "parent_id": null,
      "depth": 0,
      "content": "The best hour of television I have seen.",
      "like_count": 412,
      "liked": false,
      "is_edited": false,
      "is_deleted": false,
      "is_review": true,
      "rating": 10,
      "created_at": "2026-09-14T21:10:00.000Z",
      "author": {
        "id": "5c1d…",
        "username": "heisenberg",
        "name": "Walter",
        "avatar_url": "https://…",
        "profile_url": "https://seriesgraph.com/u/heisenberg",
        "source": null
      },
      "replies": []
    }
  ],
  "pagination": { "page": 1, "limit": 20, "sort": "best", "total": 57, "total_comments": 131, "has_more": true }
}
```

- `sort` is `best` (most liked), `newest` or `oldest`. `limit` is up to 50 top-level comments.
- Replies come nested inside their parent, up to three levels deep.
- `liked` is whether the token's member liked it. It is filled in only for a token with `comments:write`; with an API key or any other token it is always `false`.
- A deleted comment that still has replies stays as a placeholder: `is_deleted: true`, `content: null`, `author: null`.
- `content` is plain text. A mention is written `@[user-id:Name]`; show it as `@Name`.

`GET /comments/{comment_id}` returns the whole conversation a comment belongs to, for deep links.

## Post

```bash
curl -X POST https://api.seriesgraph.com/v1/shows/1396/comments \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content": "Rewatching this for the third time."}'
```

To reply, add `"parent_id"` with the id of the comment being replied to. It must be in the same thread.

The answer is `201` with the new comment in the shape above.

### Episode reviews

On an episode thread, `"is_review": true` posts the comment as the member's review of that episode. A member has one review per episode; a second one is `409 review_exists`.

## Edit, delete, like, report

| | Endpoint | Who |
|---|---|---|
| Edit | `PATCH /comments/{id}` with `{"content": "…"}` | The author |
| Delete | `DELETE /comments/{id}` | The author, or the owner of the list it is on |
| Like | `PUT /comments/{id}/like` | Any member |
| Unlike | `DELETE /comments/{id}/like` | |
| Report | `POST /comments/{id}/report` with `{"reason": "spam"}` | Once per member per comment |

Like and unlike are "set" operations: repeating one changes nothing and is not an error.

Report reasons: `spam`, `harassment`, `inappropriate_content`, `misinformation`, `off_limits_topic`, `other`. An optional `description` (500 characters) goes to the moderators. **Please give your users a report button** wherever you show comments.

These four work on any comment id, whichever site or thread it belongs to.

## Lists

A list has an owner, and the owner decides:

- **who can see it**: comments on a list the caller cannot see answer `404`, the same as a list that does not exist. Only a token with `comments:write` reads as its member; an API key or a token without that scope sees public lists only;
- **who can comment**: everyone, only the owner's followers, or nobody. A refused comment is `403 forbidden` with the reason in `message`.

Members who have blocked each other cannot comment on each other's lists or reply to each other.

## Rules for posting

| Status | `error.code` | When |
|---|---|---|
| 400 | `invalid_request` | `content` is empty or longer than 2,000 characters. `message` says which |
| 400 | `invalid_parent` | `parent_id` is not a comment in this thread |
| 400 | `too_many_mentions` | More than 5 mentions |
| 403 | `forbidden` | The member may not comment here |
| 404 | `show_not_found`, `episode_not_found`, `list_not_found`, `comment_not_found` | |
| 409 | `review_exists`, `already_reported` | |
| 429 | `rate_limited` | See [Rate limits](/rate-limits) |

The [community guidelines](https://seriesgraph.com/community-guidelines) apply to everything posted through the API. Post only what the member typed and chose to post: no automatic comments, no promotional text added to their words.
