import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getTemplates } from "@/services/template.service";
import { getConnections } from "@/services/connection.service";
import { MessageGenerator } from "@/components/messages/MessageGenerator";
import { PageHeader } from "@/components/shared/PageHeader";

export default async function MessagesPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");

  const [templates, { connections }] = await Promise.all([
    getTemplates(user.id),
    getConnections(user.id, { page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" }),
  ]);

  return (
    <div>
      <PageHeader
        title="Message Generator"
        description="Generate personalized messages from your templates"
      />
      <MessageGenerator templates={templates as never} connections={connections as never} />
    </div>
  );
}
