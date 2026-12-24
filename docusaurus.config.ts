import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import type * as OpenApiPlugin from "docusaurus-plugin-openapi-docs";

const config: Config = {
  title: "Series Graph API",
  tagline: "Ratings and comments from Series Graph and Films Graph, in your app",
  favicon: "img/series-graph-icon.png",
  url: "https://docs.seriesgraph.com",
  baseUrl: "/",
  trailingSlash: false,

  // A broken link fails the build.
  onBrokenLinks: "throw",
  onBrokenAnchors: "throw",
  markdown: {
    hooks: { onBrokenMarkdownLinks: "throw", onBrokenMarkdownImages: "throw" },
  },

  i18n: { defaultLocale: "en", locales: ["en"] },

  presets: [
    [
      "classic",
      {
        docs: {
          routeBasePath: "/",
          sidebarPath: "./sidebars.ts",
          docItemComponent: "@theme/ApiItem",
        },
        blog: false,
        theme: { customCss: "./src/css/custom.css" },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    "docusaurus-plugin-sass",
    [
      "docusaurus-plugin-openapi-docs",
      {
        id: "api",
        docsPluginId: "classic",
        config: {
          v1: {
            specPath: "openapi/openapi.yaml",
            outputDir: "docs/reference",
            // Reference only: requests are not sent from the docs, so nobody
            // pastes a key or a member's token into this site.
            hideSendButton: true,
            sidebarOptions: { groupPathsBy: "tag", categoryLinkSource: "tag" },
          } satisfies OpenApiPlugin.Options,
        },
      },
    ],
  ],
  themes: [
    "docusaurus-theme-openapi-docs",
    // Search that runs in the browser from an index built with the site: no
    // outside service, nothing to sign up for.
    ["@easyops-cn/docusaurus-search-local", { hashed: true, docsRouteBasePath: "/", indexBlog: false }],
  ],

  themeConfig: {
    colorMode: { defaultMode: "light", respectPrefersColorScheme: true },
    navbar: {
      title: "Series Graph API",
      logo: { alt: "Series Graph", src: "img/series-graph-icon.png", width: 28, height: 28 },
      items: [
        { type: "docSidebar", sidebarId: "docs", position: "left", label: "Docs" },
        { type: "docSidebar", sidebarId: "reference", position: "left", label: "API reference" },
        { href: "https://seriesgraph.com/developers", label: "Keys and apps", position: "right" },
      ],
    },
    footer: {
      links: [
        {
          title: "Docs",
          items: [
            { label: "Getting started", to: "/" },
            { label: "Sign in with Series Graph", to: "/authentication/oauth" },
            { label: "API reference", to: "/reference/series-graph-api" },
          ],
        },
        {
          title: "Build",
          items: [
            { label: "Keys and apps", href: "https://seriesgraph.com/developers" },
            { label: "Attribution", to: "/attribution" },
            { label: "Changelog", to: "/changelog" },
          ],
        },
        {
          title: "The sites",
          items: [
            { label: "Series Graph", href: "https://seriesgraph.com" },
            { label: "Films Graph", href: "https://filmsgraph.com" },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Series Graph`,
    },
    languageTabs: [
      { highlight: "bash", language: "curl", logoClass: "curl" },
      { highlight: "javascript", language: "nodejs", logoClass: "nodejs" },
      { highlight: "python", language: "python", logoClass: "python" },
      { highlight: "go", language: "go", logoClass: "go" },
    ],
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ["bash", "json", "http"],
    },
  } satisfies Preset.ThemeConfig & { languageTabs: unknown },
};

export default config;
