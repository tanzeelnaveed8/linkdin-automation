import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getConnections } from "@/services/connection.service";
import { getTags } from "@/services/tag.service";
import { PageHeader } from "@/components/shared/PageHeader";
import { ConnectionsTable } from "@/components/connections/ConnectionsTable";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Upload } from "lucide-react";

interface SearchParams {
  search?: string;
  status?: string;
  tagId?: string;
  page?: string;
  isNew?: string;
}

export default async function ConnectionsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");

  const sp = await searchParams;

  const [{ connections, total, pages }, tags] = await Promise.all([
    getConnections(user.id, {
      search: sp.search,
      status: sp.status as never,
      tagId: sp.tagId,
      isNew: sp.isNew === "true" ? true : undefined,
      page: sp.page ? parseInt(sp.page) : 1,
      limit: 25,
      sortBy: "createdAt",
      sortOrder: "desc",
    }),
    getTags(user.id),
  ]);

  return (
    <div>
      <PageHeader
        title="Connections"
        description={`${total.toLocaleString()} connections`}
        action={
          <Link href="/connections/import">
            <Button>
              <Upload className="h-4 w-4" />
              Import CSV
            </Button>
          </Link>
        }
      />

      <ConnectionsTable
        connections={connections as never}
        tags={tags}
        total={total}
        pages={pages}
        currentPage={sp.page ? parseInt(sp.page) : 1}
      />
    </div>
  );
}
