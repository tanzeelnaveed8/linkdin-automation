import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getTemplateById } from "@/services/template.service";
import { TemplateEditForm } from "@/components/templates/TemplateEditForm";

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");

  const { id } = await params;
  const template = await getTemplateById(user.id, id);
  if (!template) notFound();

  return <TemplateEditForm template={template as never} />;
}
