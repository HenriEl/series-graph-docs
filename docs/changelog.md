---
title: Changelog
---

# Changelog

Changes to the API that an integration could notice. We add fields and endpoints without notice. Removing or renaming one inside `/v1` is rare and is announced here first.

## 26 December 2026

- **Commercial use**: the API may be used in free and paid products without asking first. The other rules are unchanged: [attribution](/attribution), no reselling, no bulk copies.

## 24 December 2026

- **Sign in with Series Graph**: OAuth 2.0 with PKCE, a device flow for TVs, rotating refresh tokens and revocation.
- **Member ratings**: read, save and remove show and episode ratings.
- **Comments**: read and post on shows, episodes and lists; edit, delete, like and report.
- **Films Graph**: community scores, member film ratings, and film and film-list comments, with the same tokens.
- **Tokens on read endpoints**: an access token is accepted wherever an API key is.
- **Removed: the `attribution` object** on show and episode responses. The [attribution rule](/attribution) is unchanged; link to `show.url` and use the badge files listed there.

## 6 December 2026

- First release: community ratings for shows and episodes, with API keys.
