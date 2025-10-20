"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, PhoneOff, Mic, MicOff } from "lucide-react";
import { useSessionStore } from "@/store/session-store";
import { motion, AnimatePresence } from "framer-motion";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  idle: { label: "Ready", variant: "secondary" },
  connecting: { label: "Connecting…", variant: "outline" },
  active: { label: "In Progress", variant: "default" },
  ended: { label: "Session Ended", variant: "secondary" },
  failed: { label: "Failed", variant: "destructive" },
};

export function CallControls({
  onStart,
  onStop,
  onToggleMute,
}: {
  onStart: () => void;
  onStop: () => void;
  onToggleMute: () => void;
}) {
  const { callStatus, isMuted } = useSessionStore();
  const cfg = statusConfig[callStatus] ?? statusConfig.idle;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={callStatus}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Badge variant={cfg.variant} className="text-sm px-3 py-1">
                  {callStatus === "active" && (
                    <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse" />
                  )}
                  {callStatus === "connecting" && (
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse" />
                  )}
                  {cfg.label}
                </Badge>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2">
            {callStatus === "active" && (
              <Button
                variant="outline"
                size="icon"
                onClick={onToggleMute}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </Button>
            )}

            {(callStatus === "idle" || callStatus === "failed") && (
              <Button onClick={onStart}>
                <Phone className="mr-2 h-4 w-4" />
                Start Call
              </Button>
            )}

            {(callStatus === "active" || callStatus === "connecting") && (
              <Button variant="destructive" onClick={onStop}>
                <PhoneOff className="mr-2 h-4 w-4" />
                End Call
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
