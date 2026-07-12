"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, MatchScore } from "@/components/ui/badge";
import {
  Loader2, Building2, MapPin, ExternalLink, BarChart3, FileSearch,
  Sparkles, Mail, CheckCircle,
} from "lucide-react";
import Link from "next/link";
import { useProfile } from "@/components/profile-context";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { activeProfileId } = useProfile();

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", id],
    queryFn: () => api.getJob(id),
  });

  const analyzeMutation = useMutation({
    mutationFn: () => api.analyzeJob(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["job", id] }),
  });

  const atsMutation = useMutation({
    mutationFn: () => api.scoreAts(id, activeProfileId ?? undefined),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["job", id] }),
  });

  const optimizeMutation = useMutation({
    mutationFn: () => api.optimizeResume(id, activeProfileId ?? undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", id] });
      queryClient.invalidateQueries({ queryKey: ["resume", activeProfileId] });
    },
  });

  const applyMutation = useMutation({
    mutationFn: (status: string) => api.createApplication(id, status, activeProfileId ?? undefined),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications", activeProfileId] }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!job) {
    return <p className="text-center text-muted-foreground py-20">Job not found.</p>;
  }

  const analysis = job.analysis;
  const latestAts = job.atsScores?.[0];
  const application = job.applications?.find(
    (a: { profileId?: string }) => !activeProfileId || a.profileId === activeProfileId
  ) ?? job.applications?.[0];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/jobs" className="text-sm text-muted-foreground hover:text-primary mb-2 inline-block">
            ← Back to Jobs
          </Link>
          <h1 className="text-3xl font-bold">{job.title}</h1>
          <div className="flex items-center gap-4 mt-2 text-muted-foreground">
            <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{job.company}</span>
            {job.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{job.location}</span>}
            {job.url && (
              <a href={job.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                <ExternalLink className="h-4 w-4" /> View Posting
              </a>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {!application && (
            <Button onClick={() => applyMutation.mutate("saved")} disabled={applyMutation.isPending}>
              {applyMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Track Application
            </Button>
          )}
          {application && (
            <Badge variant="success" className="text-sm px-3 py-1">
              <CheckCircle className="h-3.5 w-3.5 mr-1" /> {application.status}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Button variant="outline" onClick={() => analyzeMutation.mutate()} disabled={analyzeMutation.isPending}>
          {analyzeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileSearch className="h-4 w-4 mr-2" />}
          Analyze JD
        </Button>
        <Button variant="outline" onClick={() => atsMutation.mutate()} disabled={atsMutation.isPending}>
          {atsMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <BarChart3 className="h-4 w-4 mr-2" />}
          ATS Score
        </Button>
        <Button onClick={() => optimizeMutation.mutate()} disabled={optimizeMutation.isPending}>
          {optimizeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
          Optimize Resume
        </Button>
        <Button variant="secondary" onClick={() => applyMutation.mutate("applied")} disabled={applyMutation.isPending}>
          <Mail className="h-4 w-4 mr-2" /> Mark Applied
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {analysis && (
          <Card>
            <CardHeader>
              <CardTitle>JD Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">{analysis.summary}</p>
              {analysis.skills.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Required Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.skills.map((s) => <Badge key={s} variant="default">{s}</Badge>)}
                  </div>
                </div>
              )}
              {analysis.pros.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pros</p>
                  <ul className="text-sm space-y-1">
                    {analysis.pros.map((p) => <li key={p} className="text-success">+ {p}</li>)}
                  </ul>
                </div>
              )}
              {analysis.redFlags.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Red Flags</p>
                  <ul className="text-sm space-y-1">
                    {analysis.redFlags.map((f) => <li key={f} className="text-danger">! {f}</li>)}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {latestAts && (
          <Card>
            <CardHeader>
              <CardTitle>ATS Score</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <MatchScore score={latestAts.score} label="ATS Compatibility" />
              </div>
              {latestAts.missingKeywords.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Missing Keywords</p>
                  <div className="flex flex-wrap gap-1.5">
                    {latestAts.missingKeywords.map((k) => <Badge key={k} variant="warning">{k}</Badge>)}
                  </div>
                </div>
              )}
              {latestAts.suggestions.length > 0 && (
                <ul className="text-sm space-y-1 text-muted-foreground">
                  {latestAts.suggestions.map((s) => <li key={s}>• {s}</li>)}
                </ul>
              )}
            </CardContent>
          </Card>
        )}

        {optimizeMutation.data && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Optimized Resume (v{optimizeMutation.data.version})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {optimizeMutation.data.optimizedSummary && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Summary</p>
                  <p className="text-sm">{optimizeMutation.data.optimizedSummary}</p>
                </div>
              )}
              {optimizeMutation.data.updatedBullets && optimizeMutation.data.updatedBullets.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Updated Bullets</p>
                  <ul className="text-sm space-y-1">
                    {optimizeMutation.data.updatedBullets.map((b, i) => <li key={i}>• {b}</li>)}
                  </ul>
                </div>
              )}
              {optimizeMutation.data.coverLetter && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Cover Letter</p>
                  <p className="text-sm whitespace-pre-wrap">{optimizeMutation.data.coverLetter}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {job.description && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground max-h-96 overflow-y-auto whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: job.description.slice(0, 5000) }} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
