# Kamiyon Studio homepage link preview

## What production served on 27 December 2026 (UTC)

The [homepage](https://kamiyonstudio.com/) returned the same `og:image` and `twitter:image` URL for an ordinary request and a request using the `LinkedInBot/1.0` user agent.
That URL, [https://kamiyonstudio.com/social-image](https://kamiyonstudio.com/social-image), returned a 1200 × 630 PNG with a black K inside a pink circle, the studio name and the motto on a dark background.
The artwork matches the supplied screenshot.

[Open Graph](https://ogp.me/#metadata) defines `og:image` as the image representing a page, and [LinkedIn documents](https://www.linkedin.com/help/linkedin/answer/a525063) using Open Graph or oEmbed for shared links.
The matching image strongly suggests the dialog used the site's preview, though the screenshot alone cannot establish which tag the dialog read or whether it used a cached copy.

## Where the image comes from

1. The [homepage](../app/(frontend)/page.tsx) supplies `home.seo.ogImage` when building metadata.
   To override the image for the homepage alone, use [Home Page → SEO](../sanity/schemaTypes/documents/homePage.ts) → [Open Graph image](../sanity/schemaTypes/objects/seoMetadata.ts) in Sanity.
2. At commit `0a8f6cc`, the [helper](https://github.com/Kamiyon-Studio/kamiyon-studio-website/blob/0a8f6cc4ddf5b172e3517a3b7b614ad212f7251e/lib/seo/metadata.ts) used `/social-image` for both tags when the [CMS image resolver](../lib/cms/image.ts) found no usable URL.
   [Next.js gives explicit page image URLs precedence](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image#precedence-with-metadata-exports) over colocated `opengraph-image` and `twitter-image` files.
3. The [static route](https://github.com/Kamiyon-Studio/kamiyon-studio-website/blob/0a8f6cc4ddf5b172e3517a3b7b614ad212f7251e/app/(frontend)/social-image/route.ts) called [renderDefaultOgImage()](https://github.com/Kamiyon-Studio/kamiyon-studio-website/blob/0a8f6cc4ddf5b172e3517a3b7b614ad212f7251e/lib/seo/og-image.tsx).
   That function drew the K and text with `next/og`.

## Artwork and verification

The [new PNG](../lib/seo/kamiyon-studio.png) uses the [production logo](https://kamiyonstudio.com/logo.svg) and [Kami-chan](https://kamiyonstudio.com/assets/characters/kami-chan.webp).
The [generator](../scripts/media/social-image.mjs) combines them with the [homepage garden illustrations](../components/sections/HeroBrand.tsx).
The [updated image helper](../lib/seo/og-image.ts) serves this PNG through the [static route](../app/(frontend)/social-image/route.ts).
The local [site settings helper](../lib/site-settings/metadata.ts) checks the page image, then the [site's default sharing image](../sanity/schemaTypes/documents/siteSettings.ts), before the [metadata helper](../lib/seo/metadata.ts) falls back to the PNG.

The artwork was checked at full size and at the screenshot's 200 × 105 preview size.
[LinkedIn's sharing guidelines](https://www.linkedin.com/help/linkedin/answer/a521928) specify at least 1200 × 627 pixels, a recommended 1.91:1 ratio and a 5 MB limit.

After deployment, check both image tags in the [homepage HTML](https://kamiyonstudio.com/) and open the advertised URL to verify the artwork.
If LinkedIn still shows the old image, inspect the homepage URL in [Post Inspector](https://www.linkedin.com/post-inspector/).
[LinkedIn's refresh instructions](https://www.linkedin.com/help/linkedin/answer/a6233775) cover new posts and say existing posts retain their previews.
Recheck the original link dialog separately.
