/**
 * @type {import('next').NextConfig}
 *
 * Local dev / `next start` (default): normal server mode, no basePath, so the
 * local preview stays at http://127.0.0.1:3000 and /api/* routes work.
 *
 * GitHub Pages build (PAGES_BUILD=1, see scripts/build-pages.mjs): static
 * export (`out/`) under basePath /my-launchpad for the project site
 * https://goresalink.github.io/my-launchpad/. trailingSlash emits
 * /route/index.html so GitHub Pages serves every route.
 */
const isPages = process.env.PAGES_BUILD === "1";

const nextConfig = {
  reactStrictMode: true,
  ...(isPages
    ? {
        output: "export",
        basePath: "/my-launchpad",
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
