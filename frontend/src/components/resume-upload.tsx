"use client";

import { useCallback, useState } from "react";
import { Upload, FileText, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useProfile } from "@/components/profile-context";
import { cn } from "@/lib/utils";

interface ResumeUploadProps {
  onUploaded: (profileId?: string) => void;
  showLabel?: boolean;
}

export function ResumeUpload({ onUploaded, showLabel = true }: ResumeUploadProps) {
  const { setActiveProfileId, refreshProfiles } = useProfile();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [label, setLabel] = useState("");

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setWarning(null);
      setUploading(true);
      try {
        const result = await api.uploadResume(file, label.trim() || undefined);
        await refreshProfiles();
        if (result.profile?.id) {
          setActiveProfileId(result.profile.id);
          onUploaded(result.profile.id);
        } else {
          onUploaded();
        }
        if (result.profileSource === "fallback") {
          setWarning(
            "Profile created with basic parsing (AI quota unavailable). Job matching may be less accurate until Gemini is available."
          );
        }
        setLabel("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [label, onUploaded, refreshProfiles, setActiveProfileId]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Upload Resume
        </CardTitle>
        <CardDescription>
          Each upload creates a new profile. Switch between profiles from the navbar.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {showLabel && (
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Profile name (optional)</label>
            <Input
              placeholder="e.g. Backend Resume, Frontend Resume"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              disabled={uploading}
            />
          </div>
        )}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors",
            dragging ? "border-primary bg-primary/5" : "border-border"
          )}
        >
          {uploading ? (
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
          ) : (
            <Upload className="h-10 w-10 text-muted-foreground mb-4" />
          )}
          <p className="text-sm text-muted-foreground mb-4">
            {uploading ? "Processing with AI agents..." : "Drag & drop your resume here"}
          </p>
          <label className="cursor-pointer">
            <input
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            <span className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-transparent px-3 text-xs font-medium hover:bg-secondary">
              Browse Files
            </span>
          </label>
        </div>
        {warning && <p className="text-sm text-amber-600 dark:text-amber-400">{warning}</p>}
        {error && <p className="text-sm text-danger">{error}</p>}
      </CardContent>
    </Card>
  );
}
