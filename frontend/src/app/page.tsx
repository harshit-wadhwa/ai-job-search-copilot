"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, JobSearchPreferences } from "@/lib/api";
import { ResumeUpload } from "@/components/resume-upload";
import { ProfileCard } from "@/components/profile-card";
import { JobCard, JobListSkeleton } from "@/components/job-card";
import { JobSearchForm } from "@/components/job-search-form";
import { ApplicationsWidget } from "@/components/applications-widget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, TrendingUp, AlertCircle } from "lucide-react";
import { useState } from "react";
import { useProfile } from "@/components/profile-context";

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { activeProfileId, profiles, isLoading: profilesLoading } = useProfile();
  const [searching, setSearching] = useState(false);

  const { data: resume, isLoading: resumeLoading } = useQuery({
    queryKey: ["resume", activeProfileId],
    queryFn: () => api.getResume(activeProfileId ?? undefined),
    enabled: !!activeProfileId,
  });

  const { data: matches, isLoading: matchesLoading } = useQuery({
    queryKey: ["job-matches", activeProfileId],
    queryFn: () => api.getJobMatches(activeProfileId ?? undefined),
    enabled: !!activeProfileId,
  });

  const { data: applications } = useQuery({
    queryKey: ["applications", activeProfileId],
    queryFn: () => api.getApplications(activeProfileId ?? undefined),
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

  const topMatches = matches?.slice(0, 5) ?? [];
  const allMissingSkills = [...new Set(matches?.flatMap((m) => m.missingSkills) ?? [])].slice(0, 8);
  const avgMatch = matches?.length
    ? Math.round(matches.reduce((s, m) => s + m.overallMatch, 0) / matches.length)
    : 0;

  const hasProfiles = profiles.length > 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Career Copilot Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Manage multiple resume profiles — each with its own job recommendations.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {(!hasProfiles && !profilesLoading) && (
            <ResumeUpload onUploaded={() => queryClient.invalidateQueries({ queryKey: ["profiles"] })} />
          )}

          {hasProfiles && resume?.profile && (
            <>
              <JobSearchForm
                onSearch={handleSearch}
                searching={searching}
                defaultRole={resume.profile.primaryRole}
              />

              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Top Matching Jobs
              </h2>

              {matchesLoading || searching ? (
                <JobListSkeleton />
              ) : topMatches.length > 0 ? (
                <div className="space-y-3">
                  {topMatches.map((match) => (
                    <JobCard key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    <Target className="h-8 w-8 mx-auto mb-3 opacity-50" />
                    <p>Use the search form above to discover AI-ranked opportunities.</p>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>

        <div className="space-y-6">
          {resume?.profile && <ProfileCard profile={resume.profile} />}

          {matches && matches.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Resume Strength
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <span className="text-4xl font-bold text-primary">{avgMatch}%</span>
                  <p className="text-sm text-muted-foreground mt-1">Average match score</p>
                </div>
              </CardContent>
            </Card>
          )}

          {allMissingSkills.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertCircle className="h-4 w-4 text-warning" />
                  Missing Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {allMissingSkills.map((skill) => (
                    <Badge key={skill} variant="warning">{skill}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <ApplicationsWidget applications={applications ?? []} />
        </div>
      </div>
    </div>
  );
}
