"use client";

import { useEffect, useRef, useCallback, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useSessionStore } from "@/store/session-store";
import { useTranscriptStore } from "@/store/transcript-store";
import { useSummaryStore } from "@/store/summary-store";
import { CallControls } from "./call-controls";
import { TranscriptPanel } from "@/components/transcript/transcript-panel";
import { ProgressSidebar } from "./progress-sidebar";
import { NotesPanel } from "./notes-panel";
import { createLiveAdapter } from "@/lib/vapi";
import type { VapiAdapter } from "@/lib/vapi";
import type { TranscriptEntry } from "@/lib/schemas";
import {
  buildSectionKeywords,
  extractSectionsFromTranscript,
} from "@/lib/extract";

export function VoiceSessionView() {
  const {
    callStatus,
    setCallStatus,
    isMuted,
    toggleMute,
    config,
    meta,
    setStep,
    addEvent,
  } = useSessionStore();
  const { addEntry, entries } = useTranscriptStore();
  const { sections, setSections } = useSummaryStore();
  const adapterRef = useRef<VapiAdapter | null>(null);
  const [starting, setStarting] = useState(false);

  // Stable refs for callbacks to avoid re-creating the adapter
  const callbacksRef = useRef({ setCallStatus, addEvent, addEntry });
  callbacksRef.current = { setCallStatus, addEvent, addEntry };

  // Build keyword triggers from section definitions (stable across renders)
  const sectionKeywords = useMemo(
    () => buildSectionKeywords(sections),
    // Only recompute if section IDs change, not on every status update
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sections.map((s) => s.id).join(",")]
  );

  // Extract section content from transcript as it grows
  useEffect(() => {
    if (entries.length === 0 || sections.length === 0) return;

    const updated = extractSectionsFromTranscript(
      entries,
      sections,
      sectionKeywords
    );

    // Only update if something actually changed to avoid infinite loop
    const changed = updated.some(
      (u, i) =>
        u.status !== sections[i].status ||
        u.extractedContent !== sections[i].extractedContent
    );

    if (changed) {
      setSections(updated);
    }
  }, [entries, sectionKeywords]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      adapterRef.current?.destroy();
      adapterRef.current = null;
    };
  }, []);

  const getAdapter = useCallback(() => {
    if (adapterRef.current) return adapterRef.current;

    const vapiKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!vapiKey) throw new Error("NEXT_PUBLIC_VAPI_PUBLIC_KEY is not set");

    const adapter = createLiveAdapter(vapiKey);

    adapter.on("status-change", (status) => {
      callbacksRef.current.setCallStatus(status);
      callbacksRef.current.addEvent(`Call status: ${status}`);
    });

    adapter.on("transcript", (entry: TranscriptEntry) => {
      callbacksRef.current.addEntry(entry);
    });

    adapter.on("error", (err) => {
      callbacksRef.current.addEvent(`Error: ${err}`);
      callbacksRef.current.setCallStatus("failed");
    });

    adapterRef.current = adapter;
    return adapter;
  }, []);

  const handleStart = async () => {
    if (starting) return;
    setStarting(true);

    try {
      const adapter = getAdapter();
      const ready = await adapter.init();
      if (!ready) {
        addEvent("Vapi init failed");
        setCallStatus("failed");
        return;
      }
      setCallStatus("connecting");
      addEvent("Call status: connecting");
      const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
      await adapter.start(assistantId || undefined);
    } catch (e) {
      addEvent(`Start error: ${e instanceof Error ? e.message : String(e)}`);
      setCallStatus("failed");
    } finally {
      setStarting(false);
    }
  };

  const handleStop = async () => {
    await adapterRef.current?.stop();
  };

  const handleToggleMute = () => {
    const newMuted = !isMuted;
    toggleMute();
    adapterRef.current?.setMuted(newMuted);
    addEvent(`Microphone ${newMuted ? "muted" : "unmuted"}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Voice Session</h2>
          <p className="text-sm text-muted-foreground">
            {meta?.participantName} — {meta?.templateName}
          </p>
        </div>
        {callStatus === "ended" && (
          <Button onClick={() => setStep("review")}>
            Review Summary
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <CallControls
        onStart={handleStart}
        onStop={handleStop}
        onToggleMute={handleToggleMute}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <TranscriptPanel />
        </div>
        <div className="space-y-4">
          <ProgressSidebar />
          <NotesPanel />
        </div>
      </div>
    </div>
  );
}
