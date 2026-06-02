"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Copy, Wand2, RefreshCw, MessageSquare } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import Link from "next/link";

interface Template {
  id: string;
  name: string;
  content: string;
  category: string;
}

interface Connection {
  id: string;
  firstName: string;
  lastName: string;
  company?: string | null;
  position?: string | null;
}

interface MessageGeneratorProps {
  templates: Template[];
  connections: Connection[];
}

export function MessageGenerator({ templates, connections }: MessageGeneratorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [selectedConnection, setSelectedConnection] = useState("");
  const [generatedMessage, setGeneratedMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiTone, setAiTone] = useState<"professional" | "friendly" | "casual">("professional");

  async function handleGenerate() {
    if (!selectedTemplate || !selectedConnection) {
      toast.error("Please select a template and a connection");
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch("/api/messages/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId: selectedConnection, templateId: selectedTemplate }),
      });
      const data = await res.json();
      setGeneratedMessage(data.message);
    } catch {
      toast.error("Failed to generate message");
    } finally {
      setGenerating(false);
    }
  }

  async function handleAiGenerate() {
    if (!selectedTemplate || !selectedConnection) {
      toast.error("Please select a template and a connection");
      return;
    }

    const template = templates.find((t) => t.id === selectedTemplate);
    if (!template) return;

    setAiGenerating(true);
    try {
      const res = await fetch("/api/ai/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "personalize",
          connectionId: selectedConnection,
          templateContent: template.content,
          tone: aiTone,
        }),
      });
      const data = await res.json();
      setGeneratedMessage(data.result);
    } catch {
      toast.error("AI generation failed");
    } finally {
      setAiGenerating(false);
    }
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(generatedMessage);
    toast.success("Copied to clipboard!");
  }

  if (templates.length === 0 || connections.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="You need templates and connections"
        description="Import your connections and create at least one template to start generating messages."
        action={
          <div className="flex gap-3">
            <Link href="/connections/import"><Button>Import Connections</Button></Link>
            <Link href="/templates/new"><Button variant="outline">Create Template</Button></Link>
          </div>
        }
      />
    );
  }

  const selectedConn = connections.find((c) => c.id === selectedConnection);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1. Select Connection</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedConnection} onValueChange={setSelectedConnection}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a connection..." />
              </SelectTrigger>
              <SelectContent>
                {connections.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}
                    {c.company ? ` — ${c.company}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedConn && (
              <div className="mt-3 rounded-lg bg-muted p-3 text-sm">
                <p className="font-medium">{selectedConn.firstName} {selectedConn.lastName}</p>
                {selectedConn.position && <p className="text-muted-foreground text-xs">{selectedConn.position}</p>}
                {selectedConn.company && <p className="text-muted-foreground text-xs">{selectedConn.company}</p>}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Select Template</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a template..." />
              </SelectTrigger>
              <SelectContent>
                {templates.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">3. Generate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={handleGenerate} disabled={generating} className="w-full">
              <RefreshCw className={`h-4 w-4 ${generating ? "animate-spin" : ""}`} />
              {generating ? "Generating..." : "Generate Message"}
            </Button>

            <div className="flex gap-2">
              <Select value={aiTone} onValueChange={(v) => setAiTone(v as never)}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleAiGenerate}
                disabled={aiGenerating}
                variant="outline"
                className="flex-shrink-0"
              >
                <Wand2 className="h-4 w-4" />
                {aiGenerating ? "AI..." : "AI Enhance"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              AI Enhance uses GPT-4o-mini to personalize the message further (20 requests/hour).
            </p>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Generated Message</CardTitle>
              {generatedMessage && (
                <Button variant="outline" size="sm" onClick={copyToClipboard}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {generatedMessage ? (
              <>
                <Textarea
                  value={generatedMessage}
                  onChange={(e) => setGeneratedMessage(e.target.value)}
                  rows={10}
                  className="font-sans"
                />
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-muted-foreground">
                    {generatedMessage.length} characters
                    {generatedMessage.length > 300 && (
                      <span className="text-yellow-600 ml-1">• LinkedIn limit is 300 chars for connection requests</span>
                    )}
                  </p>
                  <Button size="sm" onClick={copyToClipboard}>
                    <Copy className="h-3.5 w-3.5" />
                    Copy to Clipboard
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <MessageSquare className="h-8 w-8 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  Select a connection and template, then click Generate
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
