/** Destinations editors can safely use in website links. */
export function editorLink(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const href = value.trim();
  if (!href || /[\\\s]/.test(href) || /%0[ad]/i.test(href)) return fallback;
  if (href.startsWith("#")) return href;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (/^mailto:[^@?]+@[^@?]+(?:\?.*)?$/i.test(href)) return href;
  if (!/^https:\/\/[^/]/i.test(href)) return fallback;
  try {
    const url = new URL(href);
    return url.protocol === "https:" && !url.username && !url.password ? href : fallback;
  } catch {
    return fallback;
  }
}

export function externalTarget(href: string) {
  return /^https:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
