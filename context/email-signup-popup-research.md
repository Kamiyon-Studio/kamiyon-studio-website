# Email signup popup for Kamiyon Studio

## Managing the signup

The [studio's Kit form](https://kamiyon-studio.kit.com/e34fadb1bb) asks for an email address.
On 28 December 2026, the [published embed](https://kamiyon-studio.kit.com/e34fadb1bb/index.js) specified a five-second delay on all devices and a 15-day interval between appearances.
Edit the existing form under **Landing Pages & Forms** in Kit and choose **Save & Publish**.
The [JavaScript embed](https://help.kit.com/en/articles/4009572-form-embedding-basics) picks up changes automatically.

Use [form settings](https://help.kit.com/en/articles/4229058-troubleshooting-forms-not-displaying-modals-slide-ins-and-sticky-bars) to change the delay or frequency.
To suppress the form for recognized subscribers, select [Hide the Form](https://help.kit.com/en/articles/2502640-the-kit-form-builder) under **Advanced**.
To require [email confirmation](https://help.kit.com/en/articles/2971364-the-all-important-double-opt-in), enable **Send confirmation email** and disable **Auto-confirm new subscribers**.
Confirmation settings and email delivery must be verified in Kit separately from the success message.

## Website integration

The [public layout](../app/(frontend)/layout.tsx) loads [KitNewsletter](../components/layout/KitNewsletter.tsx) once across routes via [`next/script`](https://nextjs.org/docs/app/guides/scripts).
Kit handles submissions directly, independently of the [Resend contact endpoint](../app/api/contact/route.ts).
The [privacy notice](../components/layout/LegalNotice.tsx) includes the signup disclosure alongside the Sanity content.
The [browser tests](../e2e/fixtures.ts) stub Kit to avoid recording visits or sending addresses.

To check the real popup, open the site in a fresh private window and wait five seconds after the script loads.
Check keyboard dismissal, mobile sizing and the menu interaction after a template change.
If replacing the form, update the form ID in the component and [browser test](../e2e/accessibility.spec.ts) and review the [report-only security policy](../next.config.ts).

## Why Kit

[Kit Free](https://kit.com/pricing) includes up to 10,000 subscribers, unlimited forms and unlimited email broadcasts.
Kit supplies the [popup and subscriber list](https://help.kit.com/en/articles/2502640-the-kit-form-builder), including CSV export.
The free form keeps a [Built With Kit badge](https://help.kit.com/en/articles/4375211-the-built-with-kit-badge).

## Alternatives

- [EmailOctopus Starter](https://emailoctopus.com/pricing) offers one form, 2,500 subscribers and 10,000 emails per month with branding on emails.
  It supports a [timed popup](https://help.emailoctopus.com/article/250-how-to-create-a-pop-up-form), [one JavaScript embed](https://help.emailoctopus.com/article/251-how-to-add-the-form-code-to-my-website) and [contact exports](https://help.emailoctopus.com/article/116-exporting-contacts-from-a-list).
- [Mautic](https://github.com/mautic/mautic) is the open-source option with a [built-in modal](https://docs.mautic.org/en/7.2/channels/focus_items.html).
  Create a form, choose **Focus Items → Collect Data → Modal**, allow the website domain in Mautic and copy its snippet.
  [Self-hosting](https://docs.mautic.org/en/7.2/getting_started/how_to_install_mautic.html) requires a web server and database.
- [listmonk](https://listmonk.app/docs/) is open source and requires hosting and PostgreSQL.
  Choose it for control over subscriber storage if the team wants to build a modal around its [public signup API](https://listmonk.app/docs/apis/subscribers/#post-apipublicsubscription).
