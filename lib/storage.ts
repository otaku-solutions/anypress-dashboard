import type { StoreStorage } from "@/lib/api/types";
import { formatBytes, formatDateTime } from "@/lib/format";

/** The store page's storage row: the size, History's disk use, when it was checked, and what needs a look. */
export function storageLines(storage: StoreStorage): { size: string; checked: string; problems: string[] } {
  const size = storage.bytes === null ? "Not measured yet" : formatBytes(storage.bytes);
  const history = storage.doltBytes === null ? "" : ` · History ${formatBytes(storage.doltBytes)} on disk`;
  const problems = storage.flags.map((f) => f.text.charAt(0).toUpperCase() + f.text.slice(1));
  // The reason behind a failed measurement, when the API has one.
  const reason = storage.error ?? storage.selfMeasureError;
  if (reason && problems.length) problems.push(reason);
  return { size: size + history, checked: `Checked ${formatDateTime(storage.checkedAt)}`, problems };
}
