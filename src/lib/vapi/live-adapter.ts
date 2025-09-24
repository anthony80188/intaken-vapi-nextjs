import Vapi from "@vapi-ai/web";
import type { VapiAdapter } from "./types";
import type { CallStatus, TranscriptEntry } from "@/lib/schemas";
import { makeTranscriptId } from "@/lib/transcript-utils";

type Listener = (...args: never[]) => void;

/**
 * Live Vapi adapter — wraps the real @vapi-ai/web SDK.
 */
export function createLiveAdapter(publicKey: string): VapiAdapter {
  let vapi: Vapi | null = null;
  const pendingListeners: { event: string; cb: Listener }[] = [];
  let sessionStart = 0;
  let destroyed = false;

  function attachListener(v: Vapi, event: string, cb: Listener) {
    if (event === "status-change") {
      v.on("call-start", () => {
        if (!destroyed) (cb as (s: CallStatus) => void)("active");
      });
      v.on("call-end", () => {
        if (!destroyed) (cb as (s: CallStatus) => void)("ended");
      });
    }

    if (event === "transcript") {
      v.on("message", (msg: Record<string, unknown>) => {
        if (destroyed) return;
        if (msg.type === "transcript" && msg.transcriptType === "final") {
          const entry: TranscriptEntry = {
            id: makeTranscriptId(),
            role: msg.role === "assistant" ? "assistant" : "user",
            text: String(msg.transcript ?? ""),
            timestamp: Date.now() - sessionStart,
            isFinal: true,
          };
          (cb as (e: TranscriptEntry) => void)(entry);
        }
      });
    }

    if (event === "error") {
      v.on("error", (e: unknown) => {
        if (!destroyed) {
          (cb as (s: string) => void)(
            e instanceof Error ? e.message : String(e)
          );
        }
      });
    }
  }

  const adapter: VapiAdapter = {
    async init() {
      if (destroyed) return false;
      try {
        if (!vapi) {
          vapi = new Vapi(publicKey);
          // Attach any listeners that were registered before init
          for (const { event, cb } of pendingListeners) {
            attachListener(vapi, event, cb);
          }
          pendingListeners.length = 0;
        }
        return true;
      } catch (e) {
        console.error("Vapi init failed:", e);
        return false;
      }
    },

    async start(assistantId?: string) {
      if (!vapi) throw new Error("Vapi not initialized — call init() first");
      if (destroyed) return;

      sessionStart = Date.now();

      try {
        if (assistantId) {
          await vapi.start(assistantId);
        } else {
          await vapi.start({
            model: {
              provider: "openai",
              model: "gpt-4o-mini",
              messages: [
                {
                  role: "system",
                  content:
                    "You are a friendly intake assistant. Ask questions one at a time and listen carefully.",
                },
              ],
            },
            voice: {
              provider: "11labs",
              voiceId: "21m00Tcm4TlvDq8ikWAM",
            },
            firstMessage:
              "Hello! I'll be conducting your intake today. Let's get started.",
          } as Parameters<typeof vapi.start>[0]);
        }
      } catch (e) {
        console.error("Vapi start failed:", e);
        // These are direct listener calls, not vapi SDK events
        pendingListeners
          .concat()
          .filter((l) => l.event === "error")
          .forEach((l) =>
            (l.cb as (s: string) => void)(
              e instanceof Error ? e.message : String(e)
            )
          );
      }
    },

    async stop() {
      try {
        vapi?.stop();
      } catch {
        // ignore stop errors
      }
    },

    setMuted(muted: boolean) {
      vapi?.setMuted(muted);
    },

    on(event: string, cb: Listener) {
      if (vapi) {
        // Vapi already exists — attach directly
        attachListener(vapi, event, cb);
      } else {
        // Queue for when init() creates the instance
        pendingListeners.push({ event, cb });
      }
    },

    destroy() {
      destroyed = true;
      try {
        vapi?.stop();
      } catch {
        // ignore
      }
      vapi = null;
      pendingListeners.length = 0;
    },
  };

  return adapter;
}
