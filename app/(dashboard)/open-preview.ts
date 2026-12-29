import { toast } from "sonner";

import type { ActionResult } from "./actions";

/**
 * Opens a Playground preview in a new tab: the tab opens at once, while the click still lets the browser open one,
 * then goes to the link once the API answers. Answers the preview, or null after toasting why it didn't open.
 */
export async function openPreview<T extends { url: string }>(load: () => Promise<ActionResult<T>>): Promise<T | null> {
  const tab = window.open("", "_blank");
  const result = await load().catch((): ActionResult<T> => ({ ok: false, error: "The dashboard lost its connection. Try again." }));
  if (!result.ok) {
    tab?.close();
    toast.error(result.error);
    return null;
  }
  if (tab) tab.location.href = result.data.url;
  else window.location.href = result.data.url;
  return result.data;
}
