---
title: Sign in with Series Graph
---

# Sign in with Series Graph

To rate or comment as a member, your app needs that member's permission. Series Graph uses standard **OAuth 2.0**, so any OAuth library works.

In short:

1. [Register an app](#register-an-app) to get a client id. Once.
2. Send each member through a [sign-in flow](#pick-a-flow). They click Allow.
3. Your app gets an **access token for that member** and sends it with each request.

The member sees a screen with your app's name, who registered it and what it is asking for. If they allow it, your app receives tokens for that one member. One sign-in covers both Series Graph and Films Graph.

## Register an app

At [seriesgraph.com/developers](https://seriesgraph.com/developers), create an app. You can have up to 5, and register up to 5 in any 24 hours (deleted apps count, so edit an app instead of deleting and recreating it). Your account needs a username first: the permission screen shows it as the app's maker.

| Field | Notes |
|---|---|
| **Name** | Shown to members on the permission screen. It cannot contain "Series Graph" or "Films Graph", mix alphabets, or use invisible characters. The description cannot call the app official or verified |
| **Type** | *Public* or *confidential*, see below |
| **Redirect URIs** | Up to 10. Where members are sent back to after allowing your app |
| **TV code sign-in** | Off by default. Turn it on only if you use the [device flow](/authentication/device-flow) |

You get a **client id** (`sgc_…`). A confidential app also gets a **client secret** (`sgs_…`), shown once.

### Public or confidential?

| Type | For | Secret |
|---|---|---|
| **Public** | Anything that runs on the member's device: browser extensions, mobile and desktop apps, TV apps, single-page sites | None. Never ship a secret in an app |
| **Confidential** | A server you run, which can keep a secret | Sent with every token request |

### Redirect URIs

- `https://…` anywhere.
- `http://127.0.0.1/…` or `http://localhost/…` for apps that listen on the member's own machine. Any port matches.
- Your app's own scheme, written as `myapp://callback` or reverse-domain (`com.example.app:/oauth`). Schemes that belong to the system or to other well-known apps (`tel:`, `mailto:`, `ms-…`, `vscode:` and the like) are refused.

Apart from the loopback port, a redirect URI must match one you registered exactly, character for character.

## Scopes

Ask only for what you use; members see the list.

| Scope | Lets your app |
|---|---|
| `profile` | See the member's username, name and profile picture. Never their email |
| `ratings:read` | See their show, episode and film ratings |
| `ratings:write` | Rate shows, episodes and films, and change or remove ratings |
| `comments:write` | Post, edit, delete, like and report comments as them |

Reading public comment threads needs no scope.

## Pick a flow

| Your app | Use |
|---|---|
| Can open a browser and receive a redirect (web, extension, mobile, desktop) | [Authorization code with PKCE](/authentication/authorization-code) |
| Has no browser or no keyboard (TV, add-on, console, CLI) | [Device flow](/authentication/device-flow) |

Then read [Tokens](/authentication/tokens) for refreshing and revoking.

## Endpoints

| | |
|---|---|
| Permission screen | `https://seriesgraph.com/oauth/authorize` |
| Token | `https://api.seriesgraph.com/v1/oauth/token` |
| Device codes | `https://api.seriesgraph.com/v1/oauth/device` |
| Revoke | `https://api.seriesgraph.com/v1/oauth/revoke` |
| Where members enter a device code | `https://seriesgraph.com/link` |

## What members can do

A member can see every app they have allowed and remove any of them in their Series Graph settings, under **Authorized apps**. Removing an app ends its tokens within 30 seconds; your app then gets `401` and should send the member through sign-in again.
