/** A single path segment, shared by Studio, site links, feeds and the sitemap. */
export function isPublicSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,95}$/i.test(value);
}
