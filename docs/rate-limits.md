---
title: Rate limits
---

# Rate limits

## Per second

| Credential | Limit |
|---|---|
| API key | 5 requests a second, counted per account and per IP address |
| Access token | 5 requests a second, counted per member and per IP address |

Every response carries:

```
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 3
```

Over the limit you get `429` with `error.code` `rate_limited` and a `Retry-After` header in seconds.

Use the batch endpoints instead of loops: `GET /shows?ids=` and `GET /films?ids=` take 50 ids, `GET /shows/{id}/episodes` returns a whole show, and `PUT /me/ratings/shows/{id}/episodes` saves 500 episodes.

## Per hour, per member

Writes made for one member, across all apps:

| Action | An hour | Accounts under 7 days old |
|---|---|---|
| Saving ratings (a request counts once, plus once more for every further 25 episodes in a batch) | 600 | 200 |
| Posting, editing and reporting comments | 60 | 20 |
| Likes | shared with the member's limit on the site | |

Over these you also get `429 rate_limited`; `message` says which limit.

## Sign-in endpoints

`/oauth/token`, `/oauth/device` and `/oauth/revoke` together allow 60 requests a minute from one IP address. Polling a device code every 5 seconds uses 12.

## Wrong credentials

Thirty requests in a minute with an invalid key or token from one address, and further ones are refused for the rest of that minute (`too_many_invalid_keys`, `too_many_invalid_tokens`). If you see this, you are probably retrying a `401` in a loop.

## Being a good client

- **Cache community data.** Cache community ratings for at least an hour and at most 12 hours. They are recalculated twice a day.
- **Back off on `429` and `5xx`.** Wait for `Retry-After`, then retry with increasing delays.
- **Do not retry `4xx`** other than `429`. The answer will not change.
- **Need more?** Write to us through the developers page and tell us what you are building.
