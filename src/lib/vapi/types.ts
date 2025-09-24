import type { CallStatus, TranscriptEntry } from "@/lib/schemas";

export interface VapiAdapter {
  /** Initialize the Vapi client. Returns true if ready. */
  init(): Promise<boolean>;
  /** Start a voice session */
  start(assistantId?: string): Promise<void>;
  /** Stop the active session */
  stop(): Promise<void>;
  /** Mute/unmute the microphone */
  setMuted(muted: boolean): void;
  /** Subscribe to events */
  on(event: "status-change", cb: (status: CallStatus) => void): void;
  on(event: "transcript", cb: (entry: TranscriptEntry) => void): void;
  on(event: "error", cb: (error: string) => void): void;
  /** Unsubscribe all */
  destroy(): void;
}
