import type { TranscriptEntry } from "./schemas";

/** Format ms timestamp to mm:ss */
export function formatTimestamp(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

/** Generate a unique transcript entry id */
export function makeTranscriptId(): string {
  return `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Search transcript entries by text */
export function searchTranscript(
  entries: TranscriptEntry[],
  query: string
): TranscriptEntry[] {
  if (!query.trim()) return entries;
  const q = query.toLowerCase();
  return entries.filter((e) => e.text.toLowerCase().includes(q));
}

/** Get full transcript as plain text */
export function transcriptToPlainText(entries: TranscriptEntry[]): string {
  return entries
    .map(
      (e) =>
        `[${formatTimestamp(e.timestamp)}] ${e.role === "assistant" ? "Assistant" : "User"}: ${e.text}`
    )
    .join("\n\n");
}
