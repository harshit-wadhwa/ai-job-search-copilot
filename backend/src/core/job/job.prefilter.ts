import { JobData, JobMatchResult, ResumeProfileData } from "../../types";
import { JobSearchPreferences } from "../../types/job-search";

/** Weighted keywords used for fast rule-based scoring. */
const PRIORITY_SKILLS: Record<string, number> = {
  "node.js": 15,
  nodejs: 15,
  node: 8,
  react: 15,
  typescript: 15,
  ts: 8,
  aws: 10,
  postgresql: 10,
  postgres: 10,
};

const SENIORITY_KEYWORDS: Record<string, string[]> = {
  Junior: ["junior", "entry", "graduate", "intern"],
  Mid: ["mid", "intermediate", "ii", "2"],
  Senior: ["senior", "sr", "iii", "3", "lead"],
  Lead: ["lead", "staff", "principal", "architect"],
  Principal: ["principal", "staff", "distinguished", "fellow"],
};

function scoreLocation(job: JobData, preferences?: JobSearchPreferences): number {
  const jobLoc = (job.location ?? "").toLowerCase();
  const isRemoteJob = jobLoc.includes("remote") || (job.description ?? "").toLowerCase().includes("remote");

  if (preferences?.remote && isRemoteJob) return 100;
  if (preferences?.remote && !preferences.location) return isRemoteJob ? 100 : 40;

  if (preferences?.location) {
    const pref = preferences.location.toLowerCase();
    const prefParts = pref.split(/[,\s]+/).filter((p) => p.length > 2);
    const hits = prefParts.filter((p) => jobLoc.includes(p)).length;
    if (hits > 0) return Math.min(100, 70 + hits * 15);
    if (preferences.remote && isRemoteJob) return 85;
    return 30;
  }

  return isRemoteJob ? 80 : 60;
}

function recommendationFromScore(score: number): string {
  if (score >= 80) return "Highly Recommended";
  if (score >= 65) return "Recommended";
  if (score >= 45) return "Consider";
  return "Not Recommended";
}

/**
 * Rule-based score incorporating profile, skills, and user preferences.
 */
export function scoreJobForProfile(
  job: JobData,
  profile: ResumeProfileData,
  preferences?: JobSearchPreferences
): number {
  const text = `${job.title} ${job.description ?? ""} ${job.location ?? ""}`.toLowerCase();
  let score = 0;

  for (const skill of profile.skills) {
    if (text.includes(skill.toLowerCase())) score += 10;
  }

  for (const [key, weight] of Object.entries(PRIORITY_SKILLS)) {
    if (text.includes(key)) score += weight;
  }

  const roleTerms = [profile.primaryRole, ...profile.secondaryRoles, preferences?.role]
    .filter(Boolean)
    .map((r) => r!.toLowerCase());

  for (const role of roleTerms) {
    const tokens = role.split(/\s+/).filter((t) => t.length > 3);
    score += tokens.filter((t) => text.includes(t)).length * 5;
  }

  if (preferences?.query) {
    const qTokens = preferences.query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
    score += qTokens.filter((t) => text.includes(t)).length * 8;
  }

  const seniorityTerms = SENIORITY_KEYWORDS[profile.seniority] ?? [];
  if (seniorityTerms.some((t) => text.includes(t))) score += 12;

  const expPattern = /(\d+)\+?\s*(years?|yrs?)/i;
  const expMatch = text.match(expPattern);
  if (expMatch) {
    const requiredYears = parseInt(expMatch[1], 10);
    if (profile.experience >= requiredYears) score += 15;
    else if (profile.experience >= requiredYears - 1) score += 8;
  } else {
    score += 5;
  }

  score += Math.round(scoreLocation(job, preferences) / 10);

  for (const domain of profile.domains) {
    if (text.includes(domain.toLowerCase())) score += 5;
  }

  return score;
}

/** Converts a rule-based score into a full JobMatchResult (no LLM). */
export function buildRuleBasedMatch(
  job: JobData,
  profile: ResumeProfileData,
  rawScore: number,
  preferences?: JobSearchPreferences
): JobMatchResult {
  const text = `${job.title} ${job.description ?? ""}`.toLowerCase();
  const matchedSkills = profile.skills.filter((s) => text.includes(s.toLowerCase()));
  const missingSkills = profile.skills.filter((s) => !text.includes(s.toLowerCase())).slice(0, 5);

  const locationMatch = scoreLocation(job, preferences);
  const skillMatch = Math.min(100, matchedSkills.length * 12);
  const roleMatch = text.includes(profile.primaryRole.toLowerCase()) ? 85 : 55;
  const experienceMatch = Math.min(100, 50 + profile.experience * 5);
  const overallMatch = Math.min(100, Math.round((rawScore / 130) * 100));

  return {
    overallMatch,
    skillMatch,
    experienceMatch,
    roleMatch,
    locationMatch,
    recommendation: recommendationFromScore(overallMatch),
    missingSkills: missingSkills.slice(0, 5),
    strengths: matchedSkills.slice(0, 3).map((s) => `Strong ${s} alignment`),
    weaknesses: missingSkills.length > 0 ? [`May need ${missingSkills[0]}`] : [],
  };
}

export function prefilterJobs(
  jobs: JobData[],
  profile: ResumeProfileData,
  preferences?: JobSearchPreferences,
  limit?: number
): { job: JobData; score: number }[] {
  const maxJobs = limit ?? parseInt(process.env.APIFY_MAX_MATCHING_JOBS ?? "20", 10);

  const ranked = jobs
    .map((job) => ({ job, score: scoreJobForProfile(job, profile, preferences) }))
    .sort((a, b) => b.score - a.score);

  const top = ranked.slice(0, maxJobs);
  console.log(`[PreFilter] ${jobs.length} jobs → top ${top.length} (limit: ${maxJobs})`);
  return top;
}
