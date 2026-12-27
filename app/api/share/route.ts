import { timingSafeEqual, createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAnnouncement } from "@/lib/cms/queries";
import { readBoundedBody } from "@/lib/http/read-bounded-body";
import { isProductionCanonicalSiteUrl } from "@/lib/seo/site-url";
import { shareOnce } from "@/lib/social/buffer";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Separate from cache invalidation. Only a document ID is accepted from the webhook. */
export async function POST(request: Request) {
  if (process.env.APP_ENV !== "production" ||
      !isProductionCanonicalSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || "")) {
    return new Response(null, { status: 404 });
  }
  const secret = process.env.SOCIAL_WEBHOOK_SECRET?.trim();
  const key = process.env.BUFFER_API_KEY?.trim();
  const channels = [...new Set(process.env.BUFFER_CHANNEL_IDS?.split(",").map((id) => id.trim()))];
  const mode = process.env.BUFFER_MODE;
  if (!secret || !key || !channels.length || channels.length > 3 ||
      channels.some((id) => !/^[\w-]+$/.test(id)) || (mode !== "draft" && mode !== "queue")) {
    return new Response(null, { status: 503 });
  }
  const auth = request.headers.get("authorization") ?? "";
  if (!timingSafeEqual(digest(auth), digest(`Bearer ${secret}`))) {
    return new Response(null, { status: 401 });
  }
  let id: unknown;
  try {
    const bytes = await readBoundedBody(request, 4096);
    id = JSON.parse(new TextDecoder().decode(bytes))._id;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof id !== "string" || !/^[\w-][\w.-]{0,127}$/.test(id) || /^(drafts|versions)\./.test(id)) {
    return new Response(null, { status: 400 });
  }
  const document = await getAnnouncement(id);
  if (!document || document._id !== id || document.shareOnSocial !== true ||
      document.seo.noIndex || !document.publishedAt ||
      !(Date.parse(document.publishedAt) <= Date.now()) ||
      (document._type === "portfolio" && document.isPlaceholder)) {
    return new Response(null, { status: 204 });
  }
  const { env } = getCloudflareContext();
  const bucket = env.NEXT_INC_CACHE_R2_BUCKET;
  if (!bucket) return new Response(null, { status: 503 });
  const delivered = await Promise.all(channels.map((channelId) =>
    shareOnce(bucket, { key, channelId, draft: mode === "draft", document }),
  ));
  if (!delivered.every(Boolean)) {
    console.error("[social] Check Buffer and pending receipts before retrying", { id });
    return new Response(null, { status: 502 });
  }
  return Response.json({ success: true });
}
