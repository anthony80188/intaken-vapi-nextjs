"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";
import { useSummaryStore } from "@/store/summary-store";
import { motion, AnimatePresence } from "framer-motion";

export function NotesPanel() {
  const { sections } = useSummaryStore();
  const activeSections = sections.filter(
    (s) => s.extractedContent || s.notes
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Live Notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeSections.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Extracted notes will appear here as the conversation progresses.
          </p>
        ) : (
          <AnimatePresence initial={false}>
            {activeSections.map((section) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.3 }}
                className="border rounded-md p-3 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{section.label}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {section.status}
                  </Badge>
                </div>
                {section.extractedContent && (
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {section.extractedContent}
                  </p>
                )}
                {section.notes && (
                  <p className="text-xs text-muted-foreground italic">
                    Note: {section.notes}
                  </p>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
