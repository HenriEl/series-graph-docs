---
title: API keys
---

# API keys

An API key identifies **you**. It reads community data and nothing else: it cannot see or change anything that belongs to a member.

## Get a key

1. Sign in at [seriesgraph.com/developers](https://seriesgraph.com/developers).
2. Create a key and copy it. It is shown once.

## Send it

```bash
curl https://api.seriesgraph.com/v1/shows/1396 \
  -H "X-API-Key: $SERIES_GRAPH_KEY"
```

## What a key can read

| Endpoint | Returns |
|---|---|
| `GET /shows/{tmdb_id}` | A show's community rating |
| `GET /shows?ids=1396,1399` | Up to 50 shows at once |
| `GET /shows/{tmdb_id}/episodes` | Every episode's community rating (`?season=` for one season) |
| `GET /films/{tmdb_id}`, `GET /films?ids=` | A film's Films Graph score |
| `GET …/comments` | Public comment threads, see [Comments](/guides/comments) |

A key sees what a signed-out visitor sees: comments on private lists are not available to it.

## Keep it out of public code

A key in a browser extension, a web page or a mobile app can be copied by anyone. If your app runs on other people's devices, either:

- call the API from your own server and keep the key there, or
- have people [sign in](/authentication/oauth) and use their token, which reads everything a key can.

If a key leaks, delete it on the developers page and create a new one.

## Errors

| Status | `error.code` | Meaning |
|---|---|---|
| 401 | `missing_api_key` | No key and no token was sent |
| 401 | `invalid_api_key` | The key is wrong or has been revoked |
| 429 | `rate_limited` | See [Rate limits](/rate-limits) |
| 429 | `too_many_invalid_keys` | Too many wrong keys from your address; wait a minute |
