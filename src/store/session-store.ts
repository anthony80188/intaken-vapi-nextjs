import { create } from "zustand";
import type { CallStatus, SessionConfig, SessionMeta } from "@/lib/schemas";

export type AppStep = "setup" | "voice" | "review" | "export";

interface SessionState {
  step: AppStep;
  callStatus: CallStatus;
  isMuted: boolean;
  config: SessionConfig | null;
  meta: SessionMeta | null;
  micPermission: "unknown" | "granted" | "denied" | "prompt";
  vapiReady: boolean;
  eventLog: string[];

  setStep: (step: AppStep) => void;
  setCallStatus: (status: CallStatus) => void;
  toggleMute: () => void;
  setConfig: (config: SessionConfig) => void;
  setMeta: (meta: SessionMeta) => void;
  setMicPermission: (p: SessionState["micPermission"]) => void;
  setVapiReady: (v: boolean) => void;
  addEvent: (msg: string) => void;
  reset: () => void;
}

const initialState = {
  step: "setup" as AppStep,
  callStatus: "idle" as CallStatus,
  isMuted: false,
  config: null,
  meta: null,
  micPermission: "unknown" as const,
  vapiReady: false,
  eventLog: [],
};

export const useSessionStore = create<SessionState>((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),
  setCallStatus: (callStatus) =>
    set((s) => ({
      callStatus,
      eventLog: [...s.eventLog, `[${new Date().toLocaleTimeString()}] Call status → ${callStatus}`],
    })),
  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),
  setConfig: (config) => set({ config }),
  setMeta: (meta) => set({ meta }),
  setMicPermission: (micPermission) => set({ micPermission }),
  setVapiReady: (vapiReady) => set({ vapiReady }),
  addEvent: (msg) =>
    set((s) => ({
      eventLog: [...s.eventLog, `[${new Date().toLocaleTimeString()}] ${msg}`],
    })),
  reset: () => set(initialState),
}));
