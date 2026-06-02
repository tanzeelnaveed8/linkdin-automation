"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, CheckCircle, AlertCircle, Users, UserPlus } from "lucide-react";
import Link from "next/link";

interface ImportResult {
  importId: string;
  totalRows: number;
  newConnections: number;
  duplicates: number;
  errors: string[];
}

export default function ImportPage() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setError("Please upload a CSV file. Download it from LinkedIn → Settings → Data Privacy → Get a copy of your data.");
      return;
    }

    setUploading(true);
    setProgress(10);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      setProgress(40);
      const res = await fetch("/api/connections/import", {
        method: "POST",
        body: formData,
      });

      setProgress(80);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Import failed");
        return;
      }

      setProgress(100);
      setResult(data);
      toast.success(`Import complete! ${data.newConnections} new connections added.`);
      router.refresh();
    } catch {
      setError("Failed to upload file. Please try again.");
    } finally {
      setUploading(false);
    }
  }, [router]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }, [handleFile]);

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Import Connections"
        description="Import your LinkedIn connections from a CSV export"
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">How to export from LinkedIn</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. Go to LinkedIn → <strong>Me → Settings & Privacy</strong></p>
          <p>2. Navigate to <strong>Data Privacy → Get a copy of your data</strong></p>
          <p>3. Select <strong>Connections</strong> and request the archive</p>
          <p>4. Download <strong>Connections.csv</strong> from the email you receive</p>
          <p>5. Upload it below</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          {!result ? (
            <>
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                  isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/30 hover:border-primary/50"
                }`}
              >
                {uploading ? (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <div className="animate-pulse rounded-full bg-primary/10 p-4">
                        <Upload className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                    <p className="text-sm font-medium">Processing your connections...</p>
                    <Progress value={progress} className="w-48 mx-auto" />
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center mb-4">
                      <div className="rounded-full bg-muted p-4">
                        <FileText className="h-8 w-8 text-muted-foreground" />
                      </div>
                    </div>
                    <p className="text-lg font-medium mb-1">Drop your CSV here</p>
                    <p className="text-sm text-muted-foreground mb-6">or click to browse</p>
                    <label className="cursor-pointer">
                      <Button asChild>
                        <span>
                          <Upload className="h-4 w-4" />
                          Choose File
                        </span>
                      </Button>
                      <input
                        type="file"
                        accept=".csv"
                        className="hidden"
                        onChange={onFileInput}
                      />
                    </label>
                  </>
                )}
              </div>

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  {error}
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-6 py-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-green-100 dark:bg-green-900/20 p-4">
                  <CheckCircle className="h-10 w-10 text-green-600" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">Import Successful!</h3>
                <p className="text-muted-foreground text-sm">Your connections have been imported</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-muted p-4">
                  <div className="flex justify-center mb-2">
                    <Users className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-bold">{result.totalRows}</div>
                  <div className="text-xs text-muted-foreground">Total Rows</div>
                </div>
                <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-4">
                  <div className="flex justify-center mb-2">
                    <UserPlus className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-600">{result.newConnections}</div>
                  <div className="text-xs text-muted-foreground">New Connections</div>
                </div>
                <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 p-4">
                  <div className="flex justify-center mb-2">
                    <FileText className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div className="text-2xl font-bold text-yellow-600">{result.duplicates}</div>
                  <div className="text-xs text-muted-foreground">Duplicates</div>
                </div>
              </div>

              {result.errors.length > 0 && (
                <div className="text-left rounded-lg border bg-muted p-4">
                  <p className="text-sm font-medium mb-2">Warnings ({result.errors.length})</p>
                  <ul className="text-xs text-muted-foreground space-y-1 max-h-24 overflow-y-auto">
                    {result.errors.map((e, i) => <li key={i}>• {e}</li>)}
                  </ul>
                </div>
              )}

              <div className="flex gap-3 justify-center">
                <Link href="/connections">
                  <Button>View All Connections</Button>
                </Link>
                <Link href="/new-connections">
                  <Button variant="outline">See New Connections</Button>
                </Link>
                <Button variant="ghost" onClick={() => setResult(null)}>Import Another</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
