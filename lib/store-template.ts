/**
 * A storefront's own store template (the API's docs/template-content.md): the look and starter pages each site type's
 * new stores get. Sellers make and use it with their AI tool through the AnyPress connector; the dashboard shows it.
 */

/** The site types a template can be made for, in the order the dashboard lists them. Back-office sites have none. */
export const TEMPLATE_SITE_TYPES: { key: string; label: string; highlevelOnly?: boolean }[] = [
  { key: "website", label: "Website" },
  { key: "bookings", label: "Bookings" },
  { key: "online-store", label: "Online Store" },
  { key: "community", label: "Community & Courses" },
  { key: "everything", label: "Everything" },
  { key: "highlevel", label: "HighLevel", highlevelOnly: true }
];

/** The prompt that starts a template in the seller's AI tool; `ask` names how that app reaches AnyPress. */
export const templatePrompt = (ask: string) => `${ask} make my store template for [site type] stores.

My business: [what you sell and who to]
Look: [colours, fonts, a site you like, or "pick a kit that fits"]
Pages every new store starts with: [home, about, services, contact]
Plugins to add: [or "none"]

Build it from the AnyPress theme's kits and sections, then send me the preview link. Don't use it for my stores until I say so.`;
