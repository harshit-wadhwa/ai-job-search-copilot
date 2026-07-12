"use client";

import { ResumeProfile } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Briefcase, Award } from "lucide-react";

interface ProfileCardProps {
  profile: ResumeProfile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Resume Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Briefcase className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="font-medium">{profile.primaryRole}</p>
            <p className="text-xs text-muted-foreground">{profile.seniority} · {profile.experience} years</p>
          </div>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-2">Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {profile.skills.slice(0, 12).map((skill) => (
              <Badge key={skill} variant="outline">{skill}</Badge>
            ))}
          </div>
        </div>
        {profile.domains.length > 0 && (
          <div>
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Award className="h-3 w-3" /> Domains
            </p>
            <div className="flex flex-wrap gap-1.5">
              {profile.domains.map((d) => (
                <Badge key={d} variant="default">{d}</Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
