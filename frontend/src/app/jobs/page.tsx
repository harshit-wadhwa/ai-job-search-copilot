"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, JobSearchPreferences } from "@/lib/api";
import { JobCard, JobListSkeleton } from "@/components/job-card";
import { JobSearchForm } from "@/components/job-search-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Link as LinkIcon } from "lucide-react";
import { useState } from "react";
import { useProfile } from "@/components/profile-context";

export default function JobsPage() {
  const queryClient = useQueryClient();
  const { activeProfileId } = useProfile();
  const [searching, setSearching] = useState(false);
  const [importUrl, setImportUrl] = useState("");
  const [importing, setImporting] = useState(false);

  const { data: resume } = useQuery({
    queryKey: ["resume", activeProfileId],
    queryFn: () => api.getResume(activeProfileId ?? undefined),
    enabled: !!activeProfileId,
  });

  const { data: matches, isLoading } = useQuery({
    queryKey: ["job-matches", activeProfileId],
    queryFn: () => api.getJobMatches(activeProfileId ?? undefined),
    enabled: !!activeProfileId,
  });

  const handleSearch = async (prefs: JobSearchPreferences) => {
    setSearching(true);
    try {
      await api.searchJobs({ ...prefs, profileId: activeProfileId ?? undefined });
      queryClient.invalidateQueries({ queryKey: ["job-matches", activeProfileId] });
    } finally {
      setSearching(false);
    }
  };

  const handleImport = async () => {
    if (!importUrl) return;
    setImporting(true);
    try {
      await api.importJob({ url: importUrl });
      setImportUrl("");
      queryClient.invalidateQueries({ queryKey: ["job-matches", activeProfileId] });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Job Discovery</h1>
        <p className="mt-2 text-muted-foreground">
          Search jobs for the active profile via Apify with your preferences.
        </p>
      </div>

      <JobSearchForm
        onSearch={handleSearch}
        searching={searching}
        defaultRole={resume?.profile?.primaryRole}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <LinkIcon className="h-4 w-4" /> Import Job URL
          </CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Input
            placeholder="https://..."
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleImport()}
          />
          <Button variant="secondary" onClick={handleImport} disabled={importing}>
            {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Import"}
          </Button>
        </CardContent>
      </Card>

      {isLoading || searching ? (
        <JobListSkeleton />
      ) : matches && matches.length > 0 ? (
        <div className="space-y-3">
          {matches.map((match) => (
            <JobCard key={match.id} match={match} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No jobs found for this profile. Upload a resume and run a search.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
