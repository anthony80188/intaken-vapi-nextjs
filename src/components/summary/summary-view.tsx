"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Edit3,
  Save,
} from "lucide-react";
import { useSessionStore } from "@/store/session-store";
import { useSummaryStore } from "@/store/summary-store";
import { getMissingSections } from "@/lib/summary-mapper";
import type { SectionStatus } from "@/lib/schemas";
import { motion } from "framer-motion";

const statusConfig: Record<
  SectionStatus,
  { icon: React.ReactNode; variant: "default" | "secondary" | "destructive" | "outline"; label: string }
> = {
  pending: {
    icon: <XCircle className="h-3.5 w-3.5" />,
    variant: "secondary",
    label: "Pending",
  },
  "in-progress": {
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    variant: "outline",
    label: "In Progress",
  },
  complete: {
    icon: <CheckCircle className="h-3.5 w-3.5" />,
    variant: "default",
    label: "Complete",
  },
  incomplete: {
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    variant: "destructive",
    label: "Incomplete",
  },
  "needs-review": {
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    variant: "outline",
    label: "Needs Review",
  },
};

export function SummaryView() {
  const { setStep } = useSessionStore();
  const { sections, updateSection } = useSummaryStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const missing = getMissingSections(sections);

  const startEdit = (id: string, content: string) => {
    setEditingId(id);
    setEditValue(content);
  };

  const saveEdit = (id: string) => {
    updateSection(id, { extractedContent: editValue });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Review Summary</h2>
          <p className="text-sm text-muted-foreground">
            Review and edit the structured intake summary before exporting.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setStep("voice")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Session
          </Button>
          <Button onClick={() => setStep("export")}>
            Export
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {missing.length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-800 dark:text-amber-200">
              Missing Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
              {missing.map((s) => (
                <li key={s.id} className="flex items-center gap-2">
                  <AlertTriangle className="h-3 w-3" />
                  {s.label} — {s.required ? "Required" : "Optional"}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {sections.map((section, i) => {
          const cfg = statusConfig[section.status];
          const isEditing = editingId === section.id;

          return (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">
                        {section.label}
                      </CardTitle>
                      <Badge variant={cfg.variant} className="gap-1 text-xs">
                        {cfg.icon}
                        {cfg.label}
                      </Badge>
                      {section.required && (
                        <Badge variant="secondary" className="text-[10px]">
                          Required
                        </Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        isEditing
                          ? saveEdit(section.id)
                          : startEdit(section.id, section.extractedContent)
                      }
                    >
                      {isEditing ? (
                        <>
                          <Save className="mr-1 h-3 w-3" /> Save
                        </>
                      ) : (
                        <>
                          <Edit3 className="mr-1 h-3 w-3" /> Edit
                        </>
                      )}
                    </Button>
                  </div>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="min-h-[100px] font-mono text-sm"
                      autoFocus
                    />
                  ) : (
                    <div className="text-sm whitespace-pre-line">
                      {section.extractedContent || (
                        <span className="text-muted-foreground italic">
                          No content captured for this section.
                        </span>
                      )}
                    </div>
                  )}
                  {section.notes && !isEditing && (
                    <>
                      <Separator className="my-3" />
                      <p className="text-xs text-muted-foreground italic">
                        📝 {section.notes}
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
