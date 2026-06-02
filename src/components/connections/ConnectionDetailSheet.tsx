"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Building2, Briefcase, Link as LinkIcon, Calendar, MessageSquare, X, Check, ExternalLink,
} from "lucide-react";
import { getInitials, formatDate, parseContactStatus } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface Tag {
  id: string;
  name: string;
  color: string;
}

interface Connection {
  id: string;
  firstName: string;
  lastName: string;
  company?: string | null;
  position?: string | null;
  emailAddress?: string | null;
  linkedinUrl?: string | null;
  contactStatus: string;
  notes?: string | null;
  connectedOn?: string | null;
  tags: Array<{ tag: Tag }>;
}

interface ConnectionDetailSheetProps {
  connection: Connection;
  tags: Tag[];
  open: boolean;
  onClose: () => void;
}

const CONTACT_STATUSES = [
  "NOT_CONTACTED", "CONTACTED", "REPLIED", "FOLLOW_UP_NEEDED", "CONVERTED", "ARCHIVED",
];

export function ConnectionDetailSheet({ connection, tags, open, onClose }: ConnectionDetailSheetProps) {
  const router = useRouter();
  const [notes, setNotes] = useState(connection.notes ?? "");
  const [status, setStatus] = useState(connection.contactStatus);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await fetch(`/api/connections/${connection.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, contactStatus: status }),
      });
      toast.success("Connection updated");
      router.refresh();
      onClose();
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  async function handleTagToggle(tagId: string, hasTag: boolean) {
    try {
      await fetch(`/api/tags/${tagId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId: connection.id, action: hasTag ? "remove" : "add" }),
      });
      router.refresh();
    } catch {
      toast.error("Failed to update tag");
    }
  }

  if (!open) return null;

  const assignedTagIds = new Set(connection.tags.map(({ tag }) => tag.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-background border-l shadow-xl w-full max-w-md h-full overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="font-semibold text-lg">Connection Details</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 p-6 space-y-6">
          <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback>
                {getInitials(connection.firstName, connection.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-xl">
                {connection.firstName} {connection.lastName}
              </h3>
              {connection.position && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                  <Briefcase className="h-3 w-3" />
                  {connection.position}
                </p>
              )}
              {connection.company && (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  {connection.company}
                </p>
              )}
              {connection.linkedinUrl && (
                <a
                  href={connection.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary flex items-center gap-1 mt-1 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  View LinkedIn Profile
                </a>
              )}
            </div>
          </div>

          {connection.connectedOn && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              Connected on {formatDate(connection.connectedOn)}
            </div>
          )}

          <Separator />

          <div>
            <label className="text-sm font-medium mb-2 block">Contact Status</label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONTACT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>{parseContactStatus(s)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Tags</label>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const hasTag = assignedTagIds.has(tag.id);
                return (
                  <button
                    key={tag.id}
                    onClick={() => handleTagToggle(tag.id, hasTag)}
                    className="flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all"
                    style={{
                      borderColor: tag.color,
                      color: hasTag ? "white" : tag.color,
                      backgroundColor: hasTag ? tag.color : "transparent",
                    }}
                  >
                    {hasTag && <Check className="h-3 w-3" />}
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              Notes
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this connection..."
              rows={4}
            />
          </div>
        </div>

        <div className="border-t p-6 flex gap-3">
          <Button onClick={handleSave} disabled={saving} className="flex-1">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
