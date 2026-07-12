"use client";

import Link from "next/link";
import { JobMatch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, MatchScore } from "@/components/ui/badge";
import { MapPin, Building2, ExternalLink } from "lucide-react";

interface JobCardProps {
  match: JobMatch;
}

export function JobCard({ match }: JobCardProps) {
  const { job } = match;
  const recVariant =
    match.recommendation === "Highly Recommended" ? "success" :
    match.recommendation === "Recommended" ? "default" :
    match.recommendation === "Consider" ? "warning" : "danger";

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{job.title}</h3>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{job.company}</span>
                {job.location && (
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant={recVariant}>{match.recommendation}</Badge>
                {job.source && <Badge variant="outline">{job.source}</Badge>}
              </div>
              {match.strengths.length > 0 && (
                <p className="mt-2 text-xs text-muted-foreground line-clamp-1">
                  Strengths: {match.strengths.slice(0, 3).join(", ")}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <MatchScore score={match.overallMatch} label="Match" />
              {job.url && (
                <a href={job.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-muted-foreground hover:text-primary">
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function JobListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="glass rounded-xl p-4 animate-pulse">
          <div className="h-5 bg-muted rounded w-1/3 mb-2" />
          <div className="h-4 bg-muted rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}
