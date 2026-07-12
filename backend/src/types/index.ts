export interface ParsedResume {
  name?: string;
  email?: string;
  phone?: string;
  summary?: string;
  skills: string[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  certifications: string[];
}

export interface ExperienceEntry {
  title: string;
  company: string;
  duration?: string;
  description?: string;
  bullets?: string[];
}

export interface ProjectEntry {
  name: string;
  description?: string;
  technologies?: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year?: string;
}

export interface ResumeProfileData {
  primaryRole: string;
  secondaryRoles: string[];
  experience: number;
  skills: string[];
  domains: string[];
  seniority: string;
}

export interface JobData {
  externalId?: string;
  title: string;
  company: string;
  location?: string;
  description?: string;
  url?: string;
  salary?: string;
  source?: string;
  postedAt?: Date;
  rawData?: Record<string, unknown>;
}

export interface JobMatchResult {
  overallMatch: number;
  skillMatch: number;
  experienceMatch: number;
  roleMatch: number;
  locationMatch: number;
  recommendation: string;
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
}

export interface JobAnalysisResult {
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

export interface AtsScoreResult {
  score: number;
  missingKeywords: string[];
  keywordDensity: Record<string, number>;
  suggestions: string[];
}

export interface ResumeOptimizationResult {
  tailoredContent: Record<string, unknown>;
  optimizedSummary: string;
  updatedBullets: string[];
  coverLetter: string;
}

export interface ApplicationData {
  status: string;
  notes?: string;
  hrEmail?: string;
}
