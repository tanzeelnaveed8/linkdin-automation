"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ConnectionDetailSheet } from "./ConnectionDetailSheet";
import { Search, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { getInitials, formatDate, parseContactStatus } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { useEffect } from "react";

const STATUS_COLORS: Record<string, "default" | "success" | "warning" | "destructive" | "secondary" | "outline"> = {
  NOT_CONTACTED: "secondary",
  CONTACTED: "success",
  REPLIED: "default",
  FOLLOW_UP_NEEDED: "warning",
  CONVERTED: "success",
  ARCHIVED: "outline",
};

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
  contactStatus: string;
  isNew: boolean;
  connectedOn?: string | null;
  tags: Array<{ tag: Tag }>;
}

interface ConnectionsTableProps {
  connections: Connection[];
  tags: Tag[];
  total: number;
  pages: number;
  currentPage: number;
}

export function ConnectionsTable({ connections, tags, total, pages, currentPage }: ConnectionsTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const debouncedSearch = useDebounce(search, 400);
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (debouncedSearch) params.set("search", debouncedSearch);
    else params.delete("search");
    params.set("page", "1");
    router.push(`${pathname}?${params}`);
  }, [debouncedSearch]);

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams);
    if (value === "all" || !value) params.delete(key);
    else params.set(key, value);
    params.set("page", "1");
    router.push(`${pathname}?${params}`);
  }

  function setPage(page: number) {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page));
    router.push(`${pathname}?${params}`);
  }

  return (
    <>
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, company, title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select
          value={searchParams.get("status") ?? "all"}
          onValueChange={(v) => setFilter("status", v)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="NOT_CONTACTED">Not Contacted</SelectItem>
            <SelectItem value="CONTACTED">Contacted</SelectItem>
            <SelectItem value="REPLIED">Replied</SelectItem>
            <SelectItem value="FOLLOW_UP_NEEDED">Follow-up Needed</SelectItem>
            <SelectItem value="CONVERTED">Converted</SelectItem>
            <SelectItem value="ARCHIVED">Archived</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={searchParams.get("tagId") ?? "all"}
          onValueChange={(v) => setFilter("tagId", v)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filter by tag" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tags</SelectItem>
            {tags.map((tag) => (
              <SelectItem key={tag.id} value={tag.id}>
                {tag.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Connection</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead>Connected</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {connections.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  No connections found. Try adjusting your filters or import a CSV.
                </TableCell>
              </TableRow>
            ) : (
              connections.map((conn) => (
                <TableRow
                  key={conn.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedConnection(conn)}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(conn.firstName, conn.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-1.5 font-medium text-sm">
                          {conn.firstName} {conn.lastName}
                          {conn.isNew && (
                            <Badge variant="default" className="h-4 text-[10px] px-1.5">New</Badge>
                          )}
                        </div>
                        {conn.position && (
                          <div className="text-xs text-muted-foreground">{conn.position}</div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{conn.company ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_COLORS[conn.contactStatus] ?? "secondary"}>
                      {parseContactStatus(conn.contactStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {conn.tags.slice(0, 3).map(({ tag }) => (
                        <Badge
                          key={tag.id}
                          variant="outline"
                          className="text-xs"
                          style={{ borderColor: tag.color, color: tag.color }}
                        >
                          {tag.name}
                        </Badge>
                      ))}
                      {conn.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">+{conn.tags.length - 3}</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {conn.connectedOn ? formatDate(conn.connectedOn) : "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {((currentPage - 1) * 25) + 1}–{Math.min(currentPage * 25, total)} of {total}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm">
              Page {currentPage} of {pages}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= pages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {selectedConnection && (
        <ConnectionDetailSheet
          connection={selectedConnection as never}
          tags={tags}
          open={!!selectedConnection}
          onClose={() => setSelectedConnection(null)}
        />
      )}
    </>
  );
}
