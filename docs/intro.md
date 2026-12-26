---
id: intro
slug: /
title: Getting started
sidebar_position: 1
---

# Series Graph API

One API for two sites that share one account:

- **[Series Graph](https://seriesgraph.com)**: TV shows and episodes.
- **[Films Graph](https://filmsgraph.com)**: films.

With it you can:

- **Show community ratings** for a show, each of its episodes, or a film.
- **Let people sign in with their Series Graph account** and then rate, change and remove their ratings from your app.
- **Read and join the comment threads** on shows, episodes, films and lists.

## The base URL

```
https://api.seriesgraph.com/v1
```

Everything is JSON over HTTPS. Shows are addressed by their **TMDB TV id** and films by their **TMDB movie id**.

## How it works

There are two ways to use the API. Which one you need depends on whose data you want.

### A. Your app acts for a member (most apps)

To read a member's ratings, rate for them or comment as them, you need **an app** and **that member's permission**:

1. **You create an app** at [seriesgraph.com/developers](https://seriesgraph.com/developers). You do this once. It gives you a **client id**, which identifies your app.
2. **Each member signs in and allows your app.** Your app sends them to a Series Graph page that shows your app's name and what it is asking for. This step is OAuth.
3. **Your app receives an access token for that member.** One token per member. It is what you send with every request made for them.
4. **You call the API with that token.** It works for that member's data, and for public data too.

```
You, once:            create an app            →  client id
Each member, once:    signs in, clicks Allow   →  access token for that member
Every request:        Authorization: Bearer <that member's access token>
```

The client id is not a password and gives no access by itself. Access only ever comes from a member clicking Allow.

Start here: [Your first sign-in](/quickstart), a five-minute walkthrough with `curl`. Then [Sign in with Series Graph](/authentication/oauth) for the details.

### B. You only show public community ratings

If you only display scores (no sign-in, nothing personal), you do not need an app or OAuth. Create an **API key** on the same page and send it as `X-API-Key`.

Start here: [API keys](/authentication/api-keys).

### Side by side

| | App + member sign-in (A) | API key (B) |
|---|---|---|
| You create | An app, giving a client id | A key |
| Members do | Sign in and click Allow | Nothing |
| You send | `Authorization: Bearer` + the member's access token | `X-API-Key` + your key |
| Community ratings and public comments | Yes | Yes |
| A member's own ratings | Yes | No |
| Rate, comment, like as a member | Yes | No |

Both are self-serve: there is no review and no limit on how many members can use your app. An app that has members sign in does not need an API key as well.

## Your first request

To sign a member in and rate something, follow [Your first sign-in](/quickstart).

To read a public rating, all you need is an API key:

```bash
curl https://api.seriesgraph.com/v1/shows/1396 \
  -H "X-API-Key: $SERIES_GRAPH_KEY"
```

```json
{
  "show": {
    "tmdb_id": 1396,
    "name": "Breaking Bad",
    "seasons": 5,
    "url": "https://seriesgraph.com/show/1396-breaking-bad"
  },
  "community": {
    "rating": 9.31,
    "votes": 18204,
    "scale": 10,
    "last_updated": "2026-12-24T08:00:12.000Z"
  }
}
```

Every episode of the show, in one call:

```bash
curl "https://api.seriesgraph.com/v1/shows/1396/episodes?season=5" \
  -H "X-API-Key: $SERIES_GRAPH_KEY"
```

## Where to go next

- Showing ratings only: [API keys](/authentication/api-keys), then [Attribution](/attribution).
- Letting people rate and comment: [Your first sign-in](/quickstart), [Sign in with Series Graph](/authentication/oauth), then [Ratings](/guides/ratings) and [Comments](/guides/comments).
- Films: [Films Graph](/guides/films).
- Every endpoint, field by field: the [API reference](/reference/series-graph-api). The same description is available as an [OpenAPI file](pathname:///openapi.yaml) for generating a client.

## Ground rules

- Free and paid products are both welcome. You do not need to ask first.
- Show the [attribution](/attribution) wherever you show our data.
- Do not resell the data, offer it as your own API, or copy it in bulk. Passing it from your own server to your own app is fine, as long as nobody else can call it.
- Cache community ratings for at least an hour and at most 12 hours. They are recalculated twice a day.
- A member's token is theirs. Use it only for what they asked your app to do, and never share it between members.
- Stay within the [rate limits](/rate-limits).
