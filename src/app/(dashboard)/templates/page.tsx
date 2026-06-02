import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getTemplates } from "@/services/template.service";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import Link from "next/link";
import { FileText, Plus, Copy, Edit, Hash } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  CONNECTION_REQUEST: "Connection Request",
  FOLLOW_UP: "Follow-up",
  INTRODUCTION: "Introduction",
  JOB_INQUIRY: "Job Inquiry",
  COLLABORATION: "Collaboration",
  THANK_YOU: "Thank You",
  CUSTOM: "Custom",
};

export default async function TemplatesPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");

  const templates = await getTemplates(user.id);

  return (
    <div>
      <PageHeader
        title="Message Templates"
        description="Create reusable templates with variable placeholders"
        action={
          <Link href="/templates/new">
            <Button>
              <Plus className="h-4 w-4" />
              New Template
            </Button>
          </Link>
        }
      />

      {templates.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No templates yet"
          description="Create your first message template to start reaching out to connections."
          action={
            <Link href="/templates/new">
              <Button>
                <Plus className="h-4 w-4" />
                Create Template
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((template) => (
            <Card key={template.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-tight">{template.name}</CardTitle>
                  <Badge variant="secondary" className="flex-shrink-0 text-xs">
                    {CATEGORY_LABELS[template.category]}
                  </Badge>
                </div>
                {template.description && (
                  <CardDescription className="text-xs">{template.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3 bg-muted rounded-md p-3 font-mono text-xs">
                  {template.content}
                </p>
                <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
                  <Hash className="h-3 w-3" />
                  Used {template.usageCount} times
                </div>
              </CardContent>
              <CardFooter className="flex gap-2 pt-0">
                <Link href={`/templates/${template.id}/edit`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </Link>
                <DuplicateButton templateId={template.id} />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function DuplicateButton({ templateId }: { templateId: string }) {
  return (
    <form action={async () => {
      "use server";
      const { auth } = await import("@clerk/nextjs/server");
      const { duplicateTemplate } = await import("@/services/template.service");
      const { prisma } = await import("@/lib/prisma");
      const { userId: clerkId } = await auth();
      if (!clerkId) return;
      const user = await prisma.user.findUnique({ where: { clerkId } });
      if (!user) return;
      await duplicateTemplate(user.id, templateId);
    }}>
      <Button type="submit" variant="outline" size="sm">
        <Copy className="h-3.5 w-3.5" />
      </Button>
    </form>
  );
}
