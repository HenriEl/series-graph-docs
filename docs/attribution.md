---
title: Attribution
---

# Attribution

Wherever you show community ratings or comments from the API, say where they come from. It is the one thing we ask in return.

The API does not send attribution with each response. This page is the rule, and the assets below do not change, so build them into your app once.

## What to show

Next to the rating, show **the Series Graph icon and name, linked to the show's page**. The link is the `show.url` field of the response, for example `https://seriesgraph.com/show/1396-breaking-bad`.

Use either:

- a badge image (light or dark, to suit your background), or
- the icon followed by "Series Graph" in your own typeface.

| Asset | URL |
|---|---|
| Badge for light backgrounds | `https://seriesgraph.com/brand/series-graph-light.svg` |
| Badge for dark backgrounds | `https://seriesgraph.com/brand/series-graph-dark.svg` |
| Icon | `https://seriesgraph.com/brand/series-graph-icon.png` |

You may link to these files or ship copies with your app.

```html
<a href="https://seriesgraph.com/show/1396-breaking-bad" target="_blank" rel="noopener">
  <img src="https://seriesgraph.com/brand/series-graph-light.svg" alt="Series Graph" height="20" />
</a>
```

<p>
  <img src="/img/series-graph-light.svg" alt="Series Graph badge for light backgrounds" height="28" style={{background: "#fff", padding: 8, borderRadius: 6, marginRight: 12}} />
  <img src="/img/series-graph-dark.svg" alt="Series Graph badge for dark backgrounds" height="28" style={{background: "#111113", padding: 8, borderRadius: 6}} />
</p>

For films, show the name **"Films Graph"** linked to the film's `url` field, for example `https://filmsgraph.com/film/603`.

## Where links are impossible

In a TV interface or a plain-text field, the words **"Series Graph"** or **"Films Graph"** next to the score are enough, for example `Series Graph 9.3`.

## Do

- Label the score as ours. It is a community score from Series Graph members, not a critic score and not your own.
- Keep the scale: scores are out of 10.
- Keep the badge legible: at least 16 pixels high, on a background it contrasts with.

## Do not

- Recolour, stretch or redraw the logo.
- Blend our score into another without saying so.
- Suggest that Series Graph endorses or runs your app. "Works with Series Graph" is fine; "Series Graph for Stremio" as your app's name is not.

## Comments

Show the author's `name` with each comment and link it to `author.profile_url` where you can. Comments belong to the members who wrote them.
