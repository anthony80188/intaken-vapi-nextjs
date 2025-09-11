import { create } from "zustand";
import type { IntakeSection } from "@/lib/schemas";

interface SummaryState {
  sections: IntakeSection[];
  setSections: (sections: IntakeSection[]) => void;
  updateSection: (id: string, patch: Partial<IntakeSection>) => void;
  clear: () => void;
}

export const useSummaryStore = create<SummaryState>((set) => ({
  sections: [],
  setSections: (sections) => set({ sections }),
  updateSection: (id, patch) =>
    set((s) => ({
      sections: s.sections.map((sec) =>
        sec.id === id ? { ...sec, ...patch } : sec
      ),
    })),
  clear: () => set({ sections: [] }),
}));
