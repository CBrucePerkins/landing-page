import createMDX from "@next/mdx";
import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: false,
  // Serves at musios.io root — Traefik has nothing else claiming `/`
  // (`/api` and `/app` are PathPrefix-routed to the api/frontend services),
  // so no basePath here.
  allowedDevOrigins: [
    "192.168.2.196",
    "172.20.10.9",
  ],
  // optional: enable image domains, etc.
};

// Blog posts are .mdx files in content/blog/ (see content/blog/README.md).
// Plugins are named as strings so they work with Turbopack.
//   remark-frontmatter: strips the --- details block at the top of a post
//                       (lib/blog.ts reads it separately with gray-matter)
//   remark-gfm:         tables, ~~strikethrough~~, task lists, bare links
//   rehype-slug:        gives every heading an id, so sections can be linked
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", "remark-gfm"],
    rehypePlugins: ["rehype-slug"],
  },
});

// Translations: i18n/request.ts picks messages/<locale>.json per request.
const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

export default withNextIntl(withMDX(nextConfig));
