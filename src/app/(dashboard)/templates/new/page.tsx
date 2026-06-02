"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { renderTemplate } from "@/lib/template-renderer";

const CATEGORIES = [
  { value: "CONNECTION_REQUEST", label: "Connection Request" },
  { value: "FOLLOW_UP", label: "Follow-up" },
  { value: "INTRODUCTION", label: "Introduction" },
  { value: "JOB_INQUIRY", label: "Job Inquiry" },
  { value: "COLLABORATION", label: "Collaboration" },
  { value: "THANK_YOU", label: "Thank You" },
  { value: "CUSTOM", label: "Custom" },
];

const VARIABLES = ["{{first_name}}", "{{last_name}}", "{{company}}", "{{job_title}}"];

export default function NewTemplatePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    content: "",
    category: "CUSTOM",
    description: "",
  });

  const preview = renderTemplate(form.content, {
    first_name: "Sarah",
    last_name: "Johnson",
    company: "Acme Corp",
    job_title: "VP Engineering",
  });

  function insertVariable(variable: string) {
    const textarea = document.getElementById("content") as HTMLTextAreaElement;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newContent = form.content.slice(0, start) + variable + form.content.slice(end);
    setForm((f) => ({ ...f, content: newContent }));
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + variable.length, start + variable.length);
    }, 0);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.content) {
      toast.error("Name and content are required");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error();

      toast.success("Template created!");
      router.push("/templates");
    } catch {
      toast.error("Failed to create template");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/templates">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader title="New Template" className="mb-0" />
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label htmlFor="name">Template Name</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g., Connection Request - SaaS Founders"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description (optional)</Label>
                  <Input
                    id="description"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="When to use this template..."
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="content">Message Content</Label>
                  <div className="flex flex-wrap gap-1 mt-1.5 mb-2">
                    {VARIABLES.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => insertVariable(v)}
                        className="text-xs rounded-md bg-primary/10 text-primary px-2 py-1 hover:bg-primary/20 transition-colors font-mono"
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  <Textarea
                    id="content"
                    value={form.content}
                    onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                    placeholder="Hi {{first_name}}, I noticed you're the {{job_title}} at {{company}}..."
                    rows={8}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {form.content.length} characters
                  </p>
                </div>
              </CardContent>
            </Card>

            <Button type="submit" disabled={saving} className="w-full">
              {saving ? "Creating..." : "Create Template"}
            </Button>
          </div>

          <div>
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h3 className="font-medium text-sm mb-3">Preview</h3>
                <p className="text-xs text-muted-foreground mb-1">Sample: Sarah Johnson, VP Engineering at Acme Corp</p>
                <div className="rounded-lg bg-muted p-4 text-sm whitespace-pre-wrap min-h-[120px]">
                  {preview || <span className="text-muted-foreground">Start typing your template...</span>}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
