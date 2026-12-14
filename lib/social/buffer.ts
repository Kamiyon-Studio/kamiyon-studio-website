import type { Portfolio, Post } from "@/lib/cms/types";
import { publicationUrl } from "@/lib/cms/publication";

const mutation = `mutation Share($input: CreatePostInput!) {
  createPost(input: $input) {
    ... on PostActionSuccess { post { id } }
    ... on MutationError { message }
  }
}`;

type Delivery = {
  key: string;
  channelId: string;
  draft: boolean;
  document: Portfolio | Post;
};

/** A receipt is per document and channel, independent of revisions, mode and slug. */
export async function shareOnce(bucket: R2Bucket, { key, channelId, draft, document }: Delivery) {
  const url = publicationUrl(document);
  const caption = document.socialCaption?.trim() || document.title;
  const receipt = `kamiyon-social/v1/${document._id}/${channelId}`;
  const claim = await bucket.put(receipt, "pending", {
    onlyIf: new Headers({ "If-None-Match": "*" }),
  });
  if (!claim) {
    const previous = await bucket.get(receipt);
    return (await previous?.text())?.startsWith("sent:") === true;
  }

  // A timeout can mean Buffer accepted a post. Keep the claim for manual
  // reconciliation instead of sending again on a retry.
  try {
    const response = await fetch("https://api.buffer.com", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        query: mutation,
        variables: {
          input: {
            channelId, text: `${caption}\n\n${url}`, schedulingType: "automatic",
            mode: "addToQueue", saveToDraft: draft,
          },
        },
      }),
    });
    if (!response.ok) return false;
    const result = await response.json() as {
      data?: { createPost?: { post?: { id?: string }; message?: string } };
    };
    const action = result.data?.createPost;
    const postId = action?.post?.id;
    if (!postId) {
      // A MutationError explicitly rejected this channel. Leave successful
      // channels untouched, and retain claims on ambiguous responses.
      if (action?.message) await bucket.delete(receipt);
      return false;
    }
    await bucket.put(receipt, `sent:${postId}`);
    return true;
  } catch {
    return false;
  }
}
