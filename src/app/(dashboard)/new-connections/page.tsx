import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getNewConnections } from "@/services/connection.service";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { UserPlus, Building2, Briefcase } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getInitials, formatDate } from "@/lib/utils";

export default async function NewConnectionsPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");

  const newConnections = await getNewConnections(user.id);

  return (
    <div>
      <PageHeader
        title="New Connections"
        description={`${newConnections.length} new connections from your latest import`}
        action={
          <Link href="/connections/import">
            <Button variant="outline">
              <UserPlus className="h-4 w-4" />
              Import Again
            </Button>
          </Link>
        }
      />

      {newConnections.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No new connections"
          description="Import your LinkedIn connections CSV to detect new connections."
          action={
            <Link href="/connections/import">
              <Button><UserPlus className="h-4 w-4" />Import Connections</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {newConnections.map((conn) => (
            <Card key={conn.id} className="relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-blue-500" />
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="text-sm">
                      {getInitials(conn.firstName, conn.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {conn.firstName} {conn.lastName}
                    </p>
                    {conn.position && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                        <Briefcase className="h-2.5 w-2.5 flex-shrink-0" />
                        {conn.position}
                      </p>
                    )}
                    {conn.company && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                        <Building2 className="h-2.5 w-2.5 flex-shrink-0" />
                        {conn.company}
                      </p>
                    )}
                  </div>
                </div>

                {conn.connectedOn && (
                  <p className="text-xs text-muted-foreground mt-3">
                    Connected {formatDate(conn.connectedOn)}
                  </p>
                )}

                {conn.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {conn.tags.slice(0, 2).map(({ tag }) => (
                      <Badge
                        key={tag.id}
                        variant="outline"
                        className="text-[10px] px-1.5 py-0"
                        style={{ borderColor: tag.color, color: tag.color }}
                      >
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
