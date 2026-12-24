# Series Graph API documentation

The source of [docs.seriesgraph.com](https://docs.seriesgraph.com): guides and reference for the Series Graph and Films Graph API.

Built with [Docusaurus](https://docusaurus.io). The API reference is generated from [`openapi/openapi.yaml`](openapi/openapi.yaml), which you can also use to generate a client.

## Run it

Node 20 or newer.

```bash
npm install
npm start        # http://localhost:3000
```

## Check and build

```bash
npm run check    # the OpenAPI file is valid and the guides only mention endpoints that are in it
npm run build    # static site in build/; fails on any broken link
```

## Layout

| Path | What |
|---|---|
| `docs/` | The guides, in Markdown |
| `docs/reference/` | Generated from the OpenAPI file on every start and build; not committed |
| `openapi/openapi.yaml` | The description of every endpoint |
| `static/openapi.yaml` | Copied from the above at build time and served at `/openapi.yaml` |

## Found a mistake?

Open an issue or a pull request.
