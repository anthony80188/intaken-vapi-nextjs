"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, XCircle, AlertCircle, Play } from "lucide-react";
import { useSessionStore } from "@/store/session-store";
import { useSummaryStore } from "@/store/summary-store";
import { useTranscriptStore } from "@/store/transcript-store";
import { templates, getTemplate } from "@/lib/templates";
import { SessionConfig } from "@/lib/schemas";
import type { IntakeSection } from "@/lib/schemas";

const languages = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "pt", label: "Portuguese" },
];

export function SetupForm() {
  const {
    setStep,
    setConfig,
    setMeta,
    micPermission,
    setMicPermission,
  } = useSessionStore();
  const { setSections } = useSummaryStore();
  const { clear: clearTranscript } = useTranscriptStore();

  const [name, setName] = useState("");
  const [language, setLanguage] = useState("en");
  const [templateId, setTemplateId] = useState(templates[0].id);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [error, setError] = useState("");

  // Check Vapi config
  const vapiKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
  const isConfigured = !!vapiKey;

  // Check mic permission
  const checkMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicPermission("denied");
      setError("Microphone API is unavailable in this browser/environment.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicPermission("granted");
      setError("");
    } catch {
      setMicPermission("denied");
      setError("Microphone access was denied. Please allow microphone permission and try again.");
    }
  };

  const handleStart = () => {
    if (!isConfigured) {
      setError("Vapi public key is not configured. Add NEXT_PUBLIC_VAPI_PUBLIC_KEY to your .env.local file.");
      return;
    }

    const parsed = SessionConfig.safeParse({
      participantName: name,
      language,
      templateId,
      appointmentDate: appointmentDate || undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setError("");
    setConfig(parsed.data);

    const template = getTemplate(templateId)!;
    const sessionId = `sess-${Date.now().toString(36)}`;

    setMeta({
      sessionId,
      language,
      participantName: name,
      templateId,
      templateName: template.name,
    });

    // Initialize sections from template
    const sections: IntakeSection[] = template.sections.map((s) => ({
      ...s,
      status: "pending",
      notes: "",
      extractedContent: "",
    }));
    setSections(sections);
    clearTranscript();

    setStep("voice");
  };

  const selectedTemplate = getTemplate(templateId);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Unified Voice Intake</h1>
        <p className="text-muted-foreground">
          Set up your session details, then start the voice-guided intake.
        </p>
      </div>

      {/* Missing env var warning */}
      {!isConfigured && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-800 dark:text-amber-200">
              Vapi Not Configured
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-amber-700 dark:text-amber-300 space-y-2">
            <p>
              To connect to Vapi, create a <code className="bg-amber-100 dark:bg-amber-900 px-1 rounded">.env.local</code> file
              in the project root with:
            </p>
            <pre className="bg-amber-100 dark:bg-amber-900 p-3 rounded-md text-xs font-mono">
{`NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_public_key
NEXT_PUBLIC_VAPI_ASSISTANT_ID=your_assistant_id`}
            </pre>
            <p>Then restart the dev server.</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Session Setup</CardTitle>
          <CardDescription>
            Configure the intake session before starting the call.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Participant Name</Label>
            <Input
              id="name"
              placeholder="Enter name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Select value={language} onValueChange={(v) => v && setLanguage(v)}>
              <SelectTrigger id="language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((l) => (
                  <SelectItem key={l.value} value={l.value}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="template">Intake Template</Label>
            <Select value={templateId} onValueChange={(v) => v && setTemplateId(v)}>
              <SelectTrigger id="template">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {templates.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedTemplate && (
              <p className="text-sm text-muted-foreground">
                {selectedTemplate.description}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Appointment Date (optional)</Label>
            <Input
              id="date"
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button
            onClick={handleStart}
            size="lg"
            className="w-full"
            disabled={!name.trim() || !isConfigured}
          >
            <Play className="mr-2 h-4 w-4" />
            Start Unified Intake
          </Button>
        </CardContent>
      </Card>

      {/* Status Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">System Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatusItem
              label="Vapi"
              status={isConfigured ? "ready" : "error"}
              detail={isConfigured ? "Connected" : "API key missing"}
            />
            <StatusItem
              label="Microphone"
              status={
                micPermission === "granted"
                  ? "ready"
                  : micPermission === "denied"
                    ? "error"
                    : "unknown"
              }
              detail={
                micPermission === "granted"
                  ? "Access granted"
                  : micPermission === "denied"
                    ? "Access denied"
                    : "Not checked yet"
              }
              action={
                micPermission !== "granted" ? (
                  <Button variant="ghost" size="sm" onClick={checkMic}>
                    Check
                  </Button>
                ) : undefined
              }
            />
            <StatusItem
              label="Template"
              status={selectedTemplate ? "ready" : "unknown"}
              detail={
                selectedTemplate
                  ? `${selectedTemplate.sections.length} sections`
                  : "None selected"
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusItem({
  label,
  status,
  detail,
  action,
}: {
  label: string;
  status: "ready" | "error" | "unknown";
  detail: string;
  action?: React.ReactNode;
}) {
  const icon = {
    ready: <CheckCircle className="h-4 w-4 text-green-500" />,
    error: <XCircle className="h-4 w-4 text-destructive" />,
    unknown: <AlertCircle className="h-4 w-4 text-muted-foreground" />,
  }[status];

  return (
    <div className="flex items-start gap-2 p-2 rounded-md bg-muted/50">
      {icon}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground truncate">{detail}</p>
      </div>
      {action}
    </div>
  );
}
