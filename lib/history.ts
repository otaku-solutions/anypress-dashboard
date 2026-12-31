/** Site types whose stores can have History: the API's HISTORY_SITE_TYPES (website and Headless stores). */
const HISTORY_SITE_TYPES = ["website", "headless"];

/** Whether a store of these site types can have History: it has at least one, and every one allows it. */
export function historyFits(siteTypes: string[]): boolean {
  return siteTypes.length > 0 && siteTypes.every((type) => HISTORY_SITE_TYPES.includes(type));
}
