"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal } from "lucide-react";
import { useSessionStore } from "@/store/session-store";

export function EventLogDrawer() {
  const { eventLog } = useSessionStore();

  return (
    <Sheet>
      <SheetTrigger className="inline-flex items-center justify-center h-9 w-9 rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground" title="Event Log">
        <Terminal className="h-4 w-4" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Event Log</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-100px)] mt-4">
          {eventLog.length === 0 ? (
            <p className="text-sm text-muted-foreground">No events yet.</p>
          ) : (
            <div className="space-y-1 font-mono text-xs">
              {eventLog.map((entry, i) => (
                <p key={i} className="text-muted-foreground">
                  {entry}
                </p>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
