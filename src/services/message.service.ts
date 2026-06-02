import { prisma } from "@/lib/prisma";
import { renderTemplate } from "@/lib/template-renderer";
import { incrementTemplateUsage } from "./template.service";
import { logAction } from "./audit.service";

export async function generateMessage(
  userId: string,
  connectionId: string,
  templateId: string,
  aiGenerated = false
) {
  const [connection, template] = await Promise.all([
    prisma.connection.findFirst({ where: { id: connectionId, userId } }),
    prisma.template.findFirst({ where: { id: templateId, userId } }),
  ]);

  if (!connection || !template) throw new Error("Connection or template not found");

  const message = renderTemplate(template.content, {
    first_name: connection.firstName,
    last_name: connection.lastName,
    company: connection.company ?? undefined,
    job_title: connection.position ?? undefined,
  });

  const history = await prisma.messageHistory.create({
    data: {
      userId,
      connectionId,
      templateId,
      content: message,
      aiGenerated,
    },
  });

  await incrementTemplateUsage(templateId);

  logAction({
    userId,
    action: "message.generate",
    entityType: "MessageHistory",
    entityId: history.id,
    metadata: { connectionId, templateId, aiGenerated },
  });

  return { message, historyId: history.id };
}

export async function generateBulkMessages(
  userId: string,
  connectionIds: string[],
  templateId: string
) {
  const [connections, template] = await Promise.all([
    prisma.connection.findMany({ where: { id: { in: connectionIds }, userId } }),
    prisma.template.findFirst({ where: { id: templateId, userId } }),
  ]);

  if (!template) throw new Error("Template not found");

  const results = connections.map((connection) => ({
    connectionId: connection.id,
    name: `${connection.firstName} ${connection.lastName}`,
    company: connection.company ?? "",
    message: renderTemplate(template.content, {
      first_name: connection.firstName,
      last_name: connection.lastName,
      company: connection.company ?? undefined,
      job_title: connection.position ?? undefined,
    }),
  }));

  await incrementTemplateUsage(templateId);

  return results;
}
