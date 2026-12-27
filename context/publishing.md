# Publish a project or studio update

Sign in at [Kamiyon Studio](https://kamiyonstudio.com/studio).
New fields appear after the hosted Studio is deployed.
Staging and production use the same published dataset.
Keep unreleased work in drafts and confidential files out of public media storage.

## For editors

1. Choose **Portfolio** for games, products and client work, or **Blog & news** for articles, events and devlogs.
   Generate a page address from the title once and keep it stable after publishing.
2. For a project, select the service, project type, status and client.
   Describe your contribution and use **Media** → **External links** → **Store** for a play or download button.
   The first Store link appears under the project introduction.
   Check all destinations signed out.
   The four original game records have [verified itch.io destinations](https://kamiyon-studio.itch.io/) until their links are supplied in Studio.
   Include the game link when adding a press kit or other links to those records.
   For a story, add a byline and body.
   Add a cover, useful image descriptions, a factual search title and a short summary.
   Check rights to the artwork and client names.
3. Set the publication time and leave sample mode off for real work.
   Dates display in Manila time.
   Search exclusion still allows direct visits and listing links.
   Publish at launch, then check the listing, detail page and [RSS feed](https://kamiyonstudio.com/feed.xml).
   Leave `coming-soon` and `studio-notes-july-update` reserved for the retired samples.
   To feature a project, add its reference to **Home Page** and publish that document too.
4. After connecting Buffer, check **Share on social channels** for an approved launch.
   For projects this is under **SEO**.
   You can check it on first publication or republish after verifying the link.
   Provide a caption up to 125 characters or use the title.
   The website adds the canonical URL.
   Use a current or past publication time.
   A future date alone cannot trigger a webhook.
5. Inspect the draft for each account in Buffer.
   Check the link preview, customize the copy and schedule it.
   In queue mode, approved items use the next available time on each channel.
   Edits and republishing do not recreate or change existing deliveries.
   To withdraw a release, unpublish it, remove references and cancel any scheduled posts in Buffer.
   Published Sanity content can be public, including captions.

## One-time setup

Connect the studio Facebook Page, X account and LinkedIn Page to one [Buffer Free account](https://buffer.com/pricing).
Confirm the free plan limits and generate a [Buffer API key](https://support.buffer.com/articles/using-buffers-api-GtIYIQilz5).
In Buffer’s API explorer, look up the organization and its [connected channels](https://developers.buffer.com/examples/get-filtered-channels.html).
Select only the studio’s accounts.

```graphql
query StudioAccount {
  account { organizations { id name } }
}
query StudioChannels {
  channels(input: { organizationId: "REPLACE_WITH_ORGANIZATION_ID", filter: { isLocked: false } }) {
    id displayName service isQueuePaused
  }
}
```

Set these as encrypted production Worker secrets.
Keep credentials out of chat, public variables, source control and Studio content.

| Secret | Value |
| --- | --- |
| `SOCIAL_WEBHOOK_SECRET` | New random secret of at least 32 bytes, separate from revalidation |
| `BUFFER_API_KEY` | Owner’s API key |
| `BUFFER_CHANNEL_IDS` | Start with one channel ID, then up to three comma-separated IDs |
| `BUFFER_MODE` | `draft` for review, `queue` for automatic scheduling after verification |

Check the existing cache webhook targets `https://kamiyonstudio.com/api/revalidate` on create, update and delete.
Send the document type and slug with its own `SANITY_REVALIDATE_SECRET` bearer credential.
Create a separate [Sanity webhook](https://www.sanity.io/docs/content-lake/webhooks) on dataset `kamiyon`.
POST to `https://kamiyonstudio.com/api/share` on create and update, leaving drafts and versions disabled.
Set the HTTP header `Authorization` to `Bearer <SOCIAL_WEBHOOK_SECRET>`.
Use projection `{_id}` and this filter.

```groq
_type in ["post", "portfolio"] && shareOnSocial == true && coalesce(before().shareOnSocial, false) == false
```

Verify in draft mode using a release approved for public use.
Check the delivery log and exactly one draft.
Add the remaining IDs, uncheck and republish, then recheck and republish.
Confirm only the missing channels receive drafts.
Switch to queue mode only for automatic scheduling of future opted-in items.
Existing drafts stay in Buffer.

## Recovery

- Disable the social webhook to stop new deliveries.
  Pause Buffer separately to stop scheduled posts.
  Website publishing remains available.
- A 204 means the current document is ineligible.
  Check the bearer credential for 401, the four settings and R2 binding for 503, and Buffer and the delivery log for 502.
- The private production R2 cache bucket stores receipts under `kamiyon-social/v1/<document-id>/<channel-id>`.
  Exclude that prefix from cache purges and lifecycle expiration.
  A `sent:` record covers a draft or a queued post.
  A definite Buffer mutation rejection releases only the affected channel for retry.
  A timeout or uncertain outcome leaves `pending` to prevent a duplicate.
  If the post exists, retain the record and reconcile it with its Buffer ID.
  Only after confirming absence should an operator clear that single pending record and redeliver the original event.
  Never clear the entire bucket to retry one channel.
  No automatic backfill occurs.
