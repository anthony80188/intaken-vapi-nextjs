"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, Loader2, AlertTriangle } from "lucide-react";
import { useSummaryStore } from "@/store/summary-store";
import { getCompletionPercent } from "@/lib/summary-mapper";
import type { SectionStatus } from "@/lib/schemas";

const statusIcons: Record<SectionStatus, React.ReactNode> = {
  pending: <Circle className="h-3.5 w-3.5 text-muted-foreground" />,
  "in-progress": <Loader2 className="h-3.5 w-3.5 text-blue-500 animate-spin" />,
  complete: <CheckCircle className="h-3.5 w-3.5 text-green-500" />,
  incomplete: <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />,
  "needs-review": <AlertTriangle className="h-3.5 w-3.5 text-orange-500" />,
};

const statusBadgeVariant: Record<SectionStatus, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  "in-progress": "outline",
  complete: "default",
  incomplete: "destructive",
  "needs-review": "outline",
};

export function ProgressSidebar() {
  const { sections } = useSummaryStore();
  const percent = getCompletionPercent(sections);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Session Progress</CardTitle>
        <div className="flex items-center gap-2 mt-2">
          <Progress value={percent} className="flex-1 h-2" />
          <span className="text-xs text-muted-foreground font-medium">
            {percent}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        {sections.map((section) => (
          <div
            key={section.id}
            className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 transition-colors"
          >
            {statusIcons[section.status]}
            <span className="text-sm flex-1 truncate">{section.label}</span>
            <Badge
              variant={statusBadgeVariant[section.status]}
              className="text-[10px] px-1.5"
            >
              {section.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
