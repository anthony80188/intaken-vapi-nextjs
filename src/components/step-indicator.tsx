"use client";

import { cn } from "@/lib/utils";
import { useSessionStore, type AppStep } from "@/store/session-store";
import { Settings, Mic, FileSearch, Download } from "lucide-react";

const steps: { key: AppStep; label: string; icon: React.ReactNode }[] = [
  { key: "setup", label: "Setup", icon: <Settings className="h-4 w-4" /> },
  { key: "voice", label: "Session", icon: <Mic className="h-4 w-4" /> },
  { key: "review", label: "Review", icon: <FileSearch className="h-4 w-4" /> },
  { key: "export", label: "Export", icon: <Download className="h-4 w-4" /> },
];

const stepOrder: AppStep[] = ["setup", "voice", "review", "export"];

export function StepIndicator() {
  const { step } = useSessionStore();
  const currentIdx = stepOrder.indexOf(step);

  return (
    <div className="flex items-center gap-1">
      {steps.map((s, i) => {
        const isActive = s.key === step;
        const isPast = i < currentIdx;

        return (
          <div key={s.key} className="flex items-center">
            <div
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-colors",
                isActive && "bg-primary text-primary-foreground",
                isPast && "text-muted-foreground",
                !isActive && !isPast && "text-muted-foreground/50"
              )}
            >
              {s.icon}
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "w-6 h-px mx-1",
                  i < currentIdx ? "bg-primary" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
