---
title: Errors
---

# Errors

## The shape

```json
{
  "error": {
    "code": "episode_not_aired",
    "message": "S3E9 has not aired yet."
  }
}
```

Branch on `code`; it is stable. `message` is written for developers and may change. Some errors add fields next to those two, which the endpoint's documentation describes.

The OAuth endpoints (`/oauth/token`, `/oauth/device`, `/oauth/revoke`) are the one exception. They use the shape OAuth libraries expect:

```json
{ "error": "invalid_grant", "error_description": "The refresh token is invalid." }
```

## Status codes

| Status | Meaning | Retry? |
|---|---|---|
| 400 | The request is malformed | No. Fix the request |
| 401 | No credential, or it is invalid, expired or revoked | After refreshing the token |
| 403 | The credential is fine but this is not allowed | No |
| 404 | No such show, film, episode, list or comment | No |
| 405 | That method is not available with an API key | No |
| 409 | It has already been done | No |
| 422 | Understood, but refused by a rule | No |
| 429 | Too many requests | Yes, after `Retry-After` |
| 500, 503 | Our fault | Yes, with increasing delays |

## Codes

### Credentials

| Code | Status | |
|---|---|---|
| `missing_api_key` | 401 | Nothing was sent |
| `invalid_api_key` | 401 | Wrong or revoked key |
| `missing_token` | 401 | The endpoint needs a member's token |
| `invalid_token` | 401 | Wrong, expired or revoked, or the app or the member's account is suspended. `message` says which. [Refresh](/authentication/tokens#refreshing) |
| `insufficient_scope` | 403 | The member has not granted the scope this endpoint needs |
| `too_many_invalid_keys`, `too_many_invalid_tokens` | 429 | See [Rate limits](/rate-limits#wrong-credentials) |

### Requests

| Code | Status | |
|---|---|---|
| `invalid_id` | 400 | Not a TMDB id |
| `invalid_season`, `invalid_episode` | 400 | Not numbers |
| `missing_ids`, `too_many_ids` | 400 | `ids` is empty, or has more than 50 |
| `invalid_request` | 400 | The body is missing, unreadable or has a field of the wrong type; or a comment is empty or over 2,000 characters |
| `method_not_allowed` | 405 | That method needs a member's token, not an API key |
| `invalid_ratings`, `too_many_ratings` | 400 | The episode map is missing or empty, or has more than 500 entries |
| `invalid_rating` | 400 | Not a number from 1 to 10 with one decimal |
| `invalid_parent` | 400 | `parent_id` is not a comment in this thread |
| `invalid_reason` | 400 | Not one of the report reasons |
| `too_many_mentions` | 400 | More than 5 mentions in one comment |
| `rating_required` | 400 | A film review needs a rating first |

### Things that are not there

| Code | Status | |
|---|---|---|
| `not_found` | 404 | No community ratings for this show yet, or an unknown endpoint |
| `show_not_found`, `film_not_found` | 404 | Not in our catalogue |
| `list_not_found` | 404 | No such list, or the caller may not see it |
| `comment_not_found` | 404 | No such comment, or it was deleted |
| `episode_not_found` | 404 or 422 | The show has no such episode |

### Rules

The OAuth endpoints add `unauthorized_client` (400): the app has not turned on the device flow.

| Code | Status | |
|---|---|---|
| `episode_not_aired` | 422 | Episodes can be rated from 2 days before they air |
| `forbidden` | 403 | Not the author, or the list's owner does not allow it. `message` says which |
| `username_required` | 403 | Posting on Films Graph needs a Films Graph username |
| `review_exists` | 409 | One review per member per episode or film |
| `already_reported` | 409 | One report per member per comment |
| `conflict` | 409 | Changed while saving. Try once more |
| `rate_limited` | 429 | See [Rate limits](/rate-limits) |

### Ours

| Code | Status | |
|---|---|---|
| `unavailable` | 503 | Try again shortly |
| `server_error` | 500 | Try again; tell us if it persists |
