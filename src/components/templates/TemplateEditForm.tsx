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
import { ArrowLeft, Trash2 } from "lucide-react";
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

interface Template {
  id: string;
  name: string;
  content: string;
  category: string;
  description?: string | null;
}

export function TemplateEditForm({ template }: { template: Template }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    name: template.name,
    content: template.content,
    category: template.category,
    description: template.description ?? "",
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
    const newContent = form.content.slice(0, start) + variable + form.content.slice(start);
    setForm((f) => ({ ...f, content: newContent }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/templates/${template.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("Template saved!");
      router.push("/templates");
    } catch {
      toast.error("Failed to save template");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this template? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await fetch(`/api/templates/${template.id}`, { method: "DELETE" });
      toast.success("Template deleted");
      router.push("/templates");
    } catch {
      toast.error("Failed to delete template");
    } finally {
      setDeleting(false);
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
        <PageHeader title="Edit Template" className="mb-0 flex-1" />
        <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
          <Trash2 className="h-4 w-4" />
          {deleting ? "Deleting..." : "Delete"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="content">Content</Label>
              <div className="flex flex-wrap gap-1 mt-1.5 mb-2">
                {VARIABLES.map((v) => (
                  <button key={v} type="button" onClick={() => insertVariable(v)} className="text-xs rounded-md bg-primary/10 text-primary px-2 py-1 hover:bg-primary/20 font-mono">
                    {v}
                  </button>
                ))}
              </div>
              <Textarea id="content" value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={8} />
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>

        <Card className="sticky top-6">
          <CardContent className="p-6">
            <h3 className="font-medium text-sm mb-3">Preview</h3>
            <div className="rounded-lg bg-muted p-4 text-sm whitespace-pre-wrap">{preview || "—"}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
