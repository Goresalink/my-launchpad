// Build-time flag for the GitHub Pages static export.
// Set by scripts/build-pages.mjs (NEXT_PUBLIC_STATIC_EXPORT=1). Local dev and
// `next start` never set it, so local behavior (working /api/* routes) is
// unchanged. UI code must use this flag to degrade gracefully where the
// static build has no server: image upload and server metadata are not
// available on the public preview — drafts and previews stay browser-local.
export const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
