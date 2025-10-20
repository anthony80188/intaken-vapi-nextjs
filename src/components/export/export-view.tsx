"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Copy,
  Download,
  Check,
  Mail,
  Clock,
  FileText,
  Code,
  RotateCcw,
} from "lucide-react";
import { useSessionStore } from "@/store/session-store";
import { useSummaryStore } from "@/store/summary-store";
import { useTranscriptStore } from "@/store/transcript-store";
import {
  buildExportMeta,
  sectionsToPlainText,
} from "@/lib/summary-mapper";
import { motion } from "framer-motion";

export function ExportView() {
  const { setStep, meta, reset } = useSessionStore();
  const { sections, clear: clearSummary } = useSummaryStore();
  const { entries, clear: clearTranscript } = useTranscriptStore();
  const [copied, setCopied] = useState(false);
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "sending" | "sent" | "failed"
  >("idle");

  const exportMeta = useMemo(
    () => (meta ? buildExportMeta(meta) : null),
    [meta]
  );

  const plainText = useMemo(
    () =>
      exportMeta ? sectionsToPlainText(sections, exportMeta, entries) : "",
    [sections, exportMeta, entries]
  );

  const jsonOutput = useMemo(
    () =>
      JSON.stringify(
        {
          meta: exportMeta,
          sections: sections.map((s) => ({
            id: s.id,
            label: s.label,
            status: s.status,
            extractedContent: s.extractedContent,
            notes: s.notes,
          })),
        },
        null,
        2
      ),
    [exportMeta, sections]
  );

  const handleCopy = async () => {
    await navigator.clipboard.writeText(plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([plainText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `intake-${exportMeta?.sessionId ?? "export"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEmailPlaceholder = () => {
    setEmailStatus("sending");
    setTimeout(() => setEmailStatus("sent"), 2000);
  };

  const handleNewSession = () => {
    reset();
    clearSummary();
    clearTranscript();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Export & Handoff</h2>
          <p className="text-sm text-muted-foreground">
            Download, copy, or deliver the completed intake summary.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setStep("review")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Review
          </Button>
          <Button variant="outline" onClick={handleNewSession}>
            <RotateCcw className="mr-2 h-4 w-4" />
            New Session
          </Button>
        </div>
      </div>

      {/* Metadata */}
      {exportMeta && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Session Metadata
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Session ID</p>
                <p className="font-mono text-xs">{exportMeta.sessionId}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Language</p>
                <p>{exportMeta.language}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Generated</p>
                <p className="text-xs">
                  {new Date(exportMeta.generatedAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Participant</p>
                <p>{exportMeta.participantName}</p>
              </div>
            </div>
            <Separator className="my-3" />
            <p className="text-xs text-muted-foreground italic">
              {exportMeta.aiDraftNotice}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleCopy} variant="outline">
          {copied ? (
            <Check className="mr-2 h-4 w-4 text-green-500" />
          ) : (
            <Copy className="mr-2 h-4 w-4" />
          )}
          {copied ? "Copied!" : "Copy to Clipboard"}
        </Button>
        <Button onClick={handleDownload} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download .txt
        </Button>
      </div>

      {/* Content tabs */}
      <Tabs defaultValue="formatted" className="w-full">
        <TabsList>
          <TabsTrigger value="formatted" className="gap-1">
            <FileText className="h-3 w-3" />
            Formatted
          </TabsTrigger>
          <TabsTrigger value="json" className="gap-1">
            <Code className="h-3 w-3" />
            JSON
          </TabsTrigger>
        </TabsList>
        <TabsContent value="formatted">
          <Card>
            <CardContent className="pt-6">
              <pre className="whitespace-pre-wrap text-sm font-mono bg-muted p-4 rounded-md overflow-auto max-h-[500px]">
                {plainText}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="json">
          <Card>
            <CardContent className="pt-6">
              <pre className="whitespace-pre-wrap text-sm font-mono bg-muted p-4 rounded-md overflow-auto max-h-[500px]">
                {jsonOutput}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Email delivery placeholder */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Delivery
          </CardTitle>
          <CardDescription>
            Wire up your email service here to send summaries to recipients.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Button
              onClick={handleEmailPlaceholder}
              disabled={emailStatus === "sending" || emailStatus === "sent"}
              size="sm"
            >
              {emailStatus === "sending" && (
                <Clock className="mr-2 h-3 w-3 animate-spin" />
              )}
              {emailStatus === "sent" && (
                <Check className="mr-2 h-3 w-3 text-green-500" />
              )}
              {emailStatus === "idle" && <Mail className="mr-2 h-3 w-3" />}
              {emailStatus === "idle"
                ? "Send via Email"
                : emailStatus === "sending"
                  ? "Sending…"
                  : "Sent!"}
            </Button>
            {emailStatus === "sent" && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-muted-foreground"
              >
                Placeholder — connect your email API to enable real delivery.
              </motion.p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
