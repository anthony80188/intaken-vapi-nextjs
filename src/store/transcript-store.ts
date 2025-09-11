import { create } from "zustand";
import type { TranscriptEntry } from "@/lib/schemas";

interface TranscriptState {
  entries: TranscriptEntry[];
  addEntry: (entry: TranscriptEntry) => void;
  setEntries: (entries: TranscriptEntry[]) => void;
  clear: () => void;
}

export const useTranscriptStore = create<TranscriptState>((set) => ({
  entries: [],
  addEntry: (entry) =>
    set((s) => ({ entries: [...s.entries, entry] })),
  setEntries: (entries) => set({ entries }),
  clear: () => set({ entries: [] }),
}));
