const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export interface ResumeProfile {
  id: string;
  primaryRole: string;
  secondaryRoles: string[];
  experience: number;
  skills: string[];
  domains: string[];
  seniority: string;
}

export interface ProfileSummary {
  id: string;
  resumeId: string;
  label: string;
  filename: string;
  primaryRole: string;
  seniority: string;
  experience: number;
  skills: string[];
  domains: string[];
  createdAt: string;
}

export interface Resume {
  id: string;
  filename: string;
  label?: string;
  rawText?: string;
  parsedData?: Record<string, unknown>;
  profile?: ResumeProfile;
  versions?: ResumeVersion[];
}

export interface ResumeVersion {
  id: string;
  version: number;
  optimizedSummary?: string;
  coverLetter?: string;
  updatedBullets?: string[];
  job?: Job;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location?: string;
  description?: string;
  url?: string;
  salary?: string;
  source?: string;
}

export interface JobMatch {
  id: string;
  overallMatch: number;
  skillMatch: number;
  experienceMatch: number;
  roleMatch: number;
  locationMatch: number;
  recommendation: string;
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  job: Job;
}

export interface JobAnalysis {
  company: string;
  role: string;
  salary?: string;
  responsibilities: string[];
  skills: string[];
  niceToHave: string[];
  summary: string;
  pros: string[];
  cons: string[];
  redFlags: string[];
}

export interface AtsScore {
  score: number;
  missingKeywords: string[];
  keywordDensity: Record<string, number>;
  suggestions: string[];
}

export interface Application {
  id: string;
  jobId: string;
  profileId?: string;
  status: string;
  notes?: string;
  hrEmail?: string;
  job: Job;
}

export interface JobSearchPreferences {
  profileId?: string;
  query?: string;
  role?: string;
  location?: string;
  remote?: boolean;
}

function appendProfileId(params: URLSearchParams, profileId?: string) {
  if (profileId) params.set("profileId", profileId);
}

function buildSearchParams(prefs?: JobSearchPreferences): string {
  const params = new URLSearchParams();
  if (prefs?.profileId) params.set("profileId", prefs.profileId);
  if (prefs?.query) params.set("q", prefs.query);
  if (prefs?.role) params.set("role", prefs.role);
  if (prefs?.location) params.set("location", prefs.location);
  if (prefs?.remote) params.set("remote", "true");
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function profileQuery(profileId?: string): string {
  return profileId ? `?profileId=${encodeURIComponent(profileId)}` : "";
}

export const api = {
  uploadResume: async (file: File, label?: string) => {
    const form = new FormData();
    form.append("resume", file);
    if (label) form.append("label", label);
    const res = await fetch(`${API_URL}/resume/upload`, { method: "POST", body: form });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? "Upload failed");
    }
    return res.json() as Promise<{
      profile?: ResumeProfile;
      profileSource?: "ai" | "fallback";
      profileError?: string;
      parseError?: string;
    }>;
  },

  getProfiles: () => request<ProfileSummary[]>("/profiles"),

  updateProfileLabel: (profileId: string, label: string) =>
    request<ProfileSummary>(`/profiles/${profileId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label }),
    }),

  deleteProfile: (profileId: string) =>
    request<{ success: boolean }>(`/profiles/${profileId}`, { method: "DELETE" }),

  getResume: (profileId?: string) => request<Resume>(`/resume${profileQuery(profileId)}`),

  searchJobs: (prefs?: JobSearchPreferences) =>
    request<JobMatch[]>(`/jobs/search${buildSearchParams(prefs)}`),

  getJobMatches: (profileId?: string) =>
    request<JobMatch[]>(`/jobs/matches${profileQuery(profileId)}`),

  getJob: (id: string) => request<Job & { analysis?: JobAnalysis; atsScores?: AtsScore[]; applications?: Application[] }>(`/jobs/${id}`),

  importJob: (data: { url: string; title?: string; company?: string; description?: string }) =>
    request<Job>("/jobs/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),

  matchJob: (id: string, profileId?: string) =>
    request<JobMatch>(`/jobs/${id}/match${profileQuery(profileId)}`, { method: "POST" }),

  analyzeJob: (id: string) => request<JobAnalysis>(`/jobs/${id}/analyze`, { method: "POST" }),

  scoreAts: (id: string, profileId?: string) =>
    request<AtsScore>(`/jobs/${id}/ats${profileQuery(profileId)}`, { method: "POST" }),

  optimizeResume: (id: string, profileId?: string) =>
    request<ResumeVersion>(`/jobs/${id}/optimize${profileQuery(profileId)}`, { method: "POST" }),

  createApplication: (jobId: string, status = "saved", profileId?: string) =>
    request<Application>("/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, status, profileId }),
    }),

  updateApplication: (id: string, data: { status?: string; notes?: string }) =>
    request<Application>(`/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  getApplications: (profileId?: string) =>
    request<Application[]>(`/applications${profileQuery(profileId)}`),
};
