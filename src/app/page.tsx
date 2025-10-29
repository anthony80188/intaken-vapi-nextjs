"use client";

import { useSessionStore } from "@/store/session-store";
import { SetupForm } from "@/components/setup/setup-form";
import { VoiceSessionView } from "@/components/voice-session/voice-session-view";
import { SummaryView } from "@/components/summary/summary-view";
import { ExportView } from "@/components/export/export-view";
import { StepIndicator } from "@/components/step-indicator";
import { EventLogDrawer } from "@/components/event-log";
import { AnimatePresence, motion } from "framer-motion";

export default function Home() {
  const { step } = useSessionStore();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold text-sm">Unified Voice Intake</h1>
            <StepIndicator />
          </div>
          <EventLogDrawer />
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {step === "setup" && <SetupForm />}
            {step === "voice" && <VoiceSessionView />}
            {step === "review" && <SummaryView />}
            {step === "export" && <ExportView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
