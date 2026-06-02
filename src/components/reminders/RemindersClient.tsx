"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Bell, Check, Trash2, AlertCircle } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";

interface Reminder {
  id: string;
  title: string;
  note?: string | null;
  dueAt: string;
  status: string;
  connection: {
    id: string;
    firstName: string;
    lastName: string;
    company?: string | null;
  };
}

interface RemindersClientProps {
  pending: Reminder[];
  completed: Reminder[];
}

export function RemindersClient({ pending, completed }: RemindersClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleAction(id: string, status: "COMPLETED" | "DISMISSED") {
    setLoading(id);
    try {
      await fetch(`/api/reminders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
      toast.success(status === "COMPLETED" ? "Reminder marked as done" : "Reminder dismissed");
    } catch {
      toast.error("Failed to update reminder");
    } finally {
      setLoading(null);
    }
  }

  async function handleDelete(id: string) {
    setLoading(id);
    try {
      await fetch(`/api/reminders/${id}`, { method: "DELETE" });
      router.refresh();
      toast.success("Reminder deleted");
    } catch {
      toast.error("Failed to delete reminder");
    } finally {
      setLoading(null);
    }
  }

  function ReminderCard({ reminder }: { reminder: Reminder }) {
    const isOverdue = new Date(reminder.dueAt) < new Date() && reminder.status === "PENDING";

    return (
      <Card className={cn("transition-all", isOverdue && "border-red-300 dark:border-red-800")}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-medium text-sm">{reminder.title}</h4>
                {isOverdue && (
                  <Badge variant="destructive" className="text-xs">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Overdue
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {reminder.connection.firstName} {reminder.connection.lastName}
                {reminder.connection.company ? ` — ${reminder.connection.company}` : ""}
              </p>
              {reminder.note && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{reminder.note}</p>
              )}
              <p className={cn("text-xs mt-2", isOverdue ? "text-red-600" : "text-muted-foreground")}>
                Due: {formatDate(reminder.dueAt)}
              </p>
            </div>
            <div className="flex gap-1 flex-shrink-0">
              {reminder.status === "PENDING" && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50"
                  onClick={() => handleAction(reminder.id, "COMPLETED")}
                  disabled={loading === reminder.id}
                >
                  <Check className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={() => handleDelete(reminder.id)}
                disabled={loading === reminder.id}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Tabs defaultValue="pending">
      <TabsList>
        <TabsTrigger value="pending">
          Pending
          {pending.length > 0 && (
            <Badge variant="secondary" className="ml-2 h-5 text-xs">{pending.length}</Badge>
          )}
        </TabsTrigger>
        <TabsTrigger value="completed">Completed</TabsTrigger>
      </TabsList>

      <TabsContent value="pending" className="mt-4">
        {pending.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No pending reminders"
            description="Add follow-up reminders from the connection detail view."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((r) => <ReminderCard key={r.id} reminder={r} />)}
          </div>
        )}
      </TabsContent>

      <TabsContent value="completed" className="mt-4">
        {completed.length === 0 ? (
          <EmptyState icon={Check} title="No completed reminders" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {completed.map((r) => <ReminderCard key={r.id} reminder={r} />)}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
