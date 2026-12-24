import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";
// Written by `npm run gen` from openapi/openapi.yaml.
import reference from "./docs/reference/sidebar";

const sidebars: SidebarsConfig = {
  docs: [
    "intro",
    "quickstart",
    {
      type: "category",
      label: "Authentication",
      collapsed: false,
      items: [
        "authentication/api-keys",
        "authentication/oauth",
        "authentication/authorization-code",
        "authentication/device-flow",
        "authentication/tokens",
      ],
    },
    {
      type: "category",
      label: "Guides",
      collapsed: false,
      items: [
        "guides/ratings",
        "guides/comments",
        "guides/films",
        "guides/stremio-addon",
        "guides/browser-extension",
        "guides/website",
      ],
    },
    "rate-limits",
    "errors",
    "attribution",
    "changelog",
  ],
  reference,
};

export default sidebars;
