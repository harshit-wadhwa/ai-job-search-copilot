"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ResumeUpload } from "@/components/resume-upload";
import { ProfileCard } from "@/components/profile-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useProfile } from "@/components/profile-context";
import { Trash2, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProfilesPage() {
  const queryClient = useQueryClient();
  const { profiles, activeProfileId, setActiveProfileId, refreshProfiles } = useProfile();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: resumeMap } = useQuery({
    queryKey: ["profiles-detail", profiles.map((p) => p.id)],
    queryFn: async () => {
      const entries = await Promise.all(
        profiles.map(async (p) => {
          const resume = await api.getResume(p.id);
          return [p.id, resume] as const;
        })
      );
      return Object.fromEntries(entries);
    },
    enabled: profiles.length > 0,
  });

  const handleSaveLabel = async (profileId: string) => {
    if (!editLabel.trim()) return;
    await api.updateProfileLabel(profileId, editLabel.trim());
    setEditingId(null);
    refreshProfiles();
  };

  const handleDelete = async (profileId: string) => {
    if (!confirm("Delete this profile and all its job matches?")) return;
    setDeletingId(profileId);
    try {
      await api.deleteProfile(profileId);
      refreshProfiles();
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
      if (activeProfileId === profileId && profiles.length > 1) {
        const remaining = profiles.find((p) => p.id !== profileId);
        if (remaining) setActiveProfileId(remaining.id);
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Resume Profiles</h1>
        <p className="mt-2 text-muted-foreground">
          Upload different resumes for different career paths. Each profile has its own job matches.
        </p>
      </div>

      <ResumeUpload
        onUploaded={() => {
          refreshProfiles();
          queryClient.invalidateQueries({ queryKey: ["profiles-detail"] });
        }}
      />

      {profiles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No profiles yet. Upload your first resume above.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {profiles.map((p) => {
            const resume = resumeMap?.[p.id];
            const isActive = p.id === activeProfileId;

            return (
              <Card key={p.id} className={cn(isActive && "border-primary/50")}>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      {editingId === p.id ? (
                        <div className="flex gap-2">
                          <Input
                            value={editLabel}
                            onChange={(e) => setEditLabel(e.target.value)}
                            className="h-8"
                          />
                          <Button size="sm" onClick={() => handleSaveLabel(p.id)}>
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setEditingId(p.id); setEditLabel(p.label); }}
                          className="font-semibold hover:text-primary text-left"
                        >
                          {p.label}
                        </button>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">{p.filename}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isActive && <Badge variant="default">Active</Badge>}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(p.id)}
                        disabled={deletingId === p.id}
                      >
                        {deletingId === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-danger" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {resume?.profile && <ProfileCard profile={resume.profile} />}

                  {!isActive && (
                    <Button variant="outline" size="sm" onClick={() => setActiveProfileId(p.id)}>
                      Set as active
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
