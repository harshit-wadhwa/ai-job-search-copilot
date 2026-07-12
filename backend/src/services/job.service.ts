import { orchestrator } from "../core/orchestrator/orchestrator";
import { jobDiscoveryAgent } from "../agents/job-discovery/job-discovery.agent";
import { jobMatchingAgent } from "../agents/job-matching/job-matching.agent";
import {
  jobMatchingBatchAgent,
  jobKey,
} from "../agents/job-matching/job-matching-batch.agent";
import { jdAnalysisAgent } from "../agents/jd-analysis/jd-analysis.agent";
import { atsScoreAgent } from "../agents/ats/ats-score.agent";
import { resumeAgent } from "../agents/resume/resume.agent";
import { applicationAgent } from "../agents/application/application.agent";
import {
  jobRepository,
  jobMatchRepository,
  jobAnalysisRepository,
  atsRepository,
  resumeVersionRepository,
  applicationRepository,
} from "../repositories/job.repository";
import { resumeRepository } from "../repositories/resume.repository";
import { JobSearchPreferences } from "../types/job-search";
import { prefilterJobs, buildRuleBasedMatch } from "../core/job/job.prefilter";
import { resolveProfile, toProfileData } from "../shared/profile-resolver";

export class JobService {
  /**
   * Optimized search: 1 Apify call, rule-based match for all jobs, 1 batch Gemini call for top N.
   */
  async searchJobs(preferences?: JobSearchPreferences) {
    const profile = await resolveProfile(preferences?.profileId);
    const profileData = toProfileData(profile);

    const discoveryResult = await orchestrator.run(
      jobDiscoveryAgent,
      { profile: profileData, preferences },
      "JobDiscovery"
    );

    if (!discoveryResult.success || !discoveryResult.data) {
      throw new Error(discoveryResult.error ?? "Job discovery failed");
    }

    const [savedJobs] = await Promise.all([
      jobRepository.upsertMany(discoveryResult.data),
    ]);

    const ranked = prefilterJobs(discoveryResult.data, profileData, preferences);
    const savedByKey = new Map(savedJobs.map((j: any) => [jobKey(j.title, j.company), j]));

    const ruleMatches = ranked
      .map(({ job, score }: { job: any; score: number }) => {
        const saved = savedByKey.get(jobKey(job.title, job.company));
        if (!saved) return null;
        return {
          saved,
          match: buildRuleBasedMatch(job, profileData, score, preferences),
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);

    const aiLimit = parseInt(process.env.GEMINI_AI_MATCH_LIMIT ?? "5", 10);
    let aiResults = new Map<string, import("../types").JobMatchResult>();

    if (aiLimit > 0 && ruleMatches.length > 0) {
      const topForAi = ruleMatches.slice(0, aiLimit);
      const batchResult = await orchestrator.run(
        jobMatchingBatchAgent,
        {
          profile: profileData,
          preferences,
          jobs: topForAi.map(({ saved }: { saved: any }) => ({
            jobKey: jobKey(saved.title, saved.company),
            title: saved.title,
            company: saved.company,
            location: saved.location ?? undefined,
            descriptionSnippet: (saved.description ?? "").slice(0, 400),
          })),
        },
        "JobMatchingBatch"
      );

      if (batchResult.success && batchResult.data) {
        aiResults = batchResult.data;
        console.log(`[JobService] AI batch matched ${aiResults.size} jobs (1 Gemini call)`);
      }
    }

    const matches = await Promise.all(
      ruleMatches.map(async ({ saved, match }: { saved: any; match: any }) => {
        const key = jobKey(saved.title, saved.company);
        const finalMatch = aiResults.get(key) ?? match;
        const dbMatch = await jobMatchRepository.upsert(saved.id, profile.id, finalMatch);
        return { ...dbMatch, job: saved };
      })
    );

    matches.sort((a, b) => b.overallMatch - a.overallMatch);
    return matches;
  }

  async importJob(url: string, title?: string, company?: string, description?: string) {
    const job = await jobRepository.create({
      title: title ?? "Imported Job",
      company: company ?? "Unknown Company",
      description,
      url,
      source: "import",
    });
    return job;
  }

  async matchJob(jobId: string, profileId?: string) {
    const job = await jobRepository.findById(jobId);
    const profile = await resolveProfile(profileId);
    const profileData = toProfileData(profile);

    if (!job) throw new Error("Job not found");

    const matchResult = await orchestrator.run(
      jobMatchingAgent,
      {
        profile: profileData,
        jobTitle: job.title,
        jobCompany: job.company,
        jobLocation: job.location ?? undefined,
        jobDescription: job.description ?? undefined,
      },
      "JobMatching"
    );

    if (!matchResult.success || !matchResult.data) {
      throw new Error(matchResult.error ?? "Matching failed");
    }

    return jobMatchRepository.upsert(jobId, profile.id, matchResult.data);
  }

  async analyzeJob(jobId: string) {
    const job = await jobRepository.findById(jobId);
    if (!job) throw new Error("Job not found");

    const result = await orchestrator.run(
      jdAnalysisAgent,
      {
        jobTitle: job.title,
        jobCompany: job.company,
        jobDescription: job.description ?? "",
      },
      "JDAnalysis"
    );

    if (!result.success || !result.data) {
      throw new Error(result.error ?? "Analysis failed");
    }

    return jobAnalysisRepository.upsert(jobId, result.data as unknown as Record<string, unknown>);
  }

  async scoreAts(jobId: string, profileId?: string) {
    const job = await jobRepository.findById(jobId);
    const profile = await resolveProfile(profileId);
    const resume = await resumeRepository.findByProfileId(profile.id);
    if (!job || !resume?.rawText) throw new Error("Job or resume not found");

    const result = await orchestrator.run(
      atsScoreAgent,
      { resumeText: resume.rawText, jobDescription: job.description ?? "" },
      "ATSScore"
    );

    if (!result.success || !result.data) {
      throw new Error(result.error ?? "ATS scoring failed");
    }

    return atsRepository.create({
      jobId,
      resumeId: resume.id,
      score: result.data.score,
      missingKeywords: result.data.missingKeywords,
      keywordDensity: result.data.keywordDensity,
      suggestions: result.data.suggestions,
    });
  }

  async optimizeResume(jobId: string, profileId?: string) {
    const job = await jobRepository.findById(jobId);
    const profile = await resolveProfile(profileId);
    const resume = await resumeRepository.findByProfileId(profile.id);
    if (!job || !resume?.rawText) throw new Error("Job or resume not found");

    const profileData = toProfileData(profile);

    const result = await orchestrator.run(
      resumeAgent,
      {
        resumeText: resume.rawText,
        jobDescription: job.description ?? "",
        profile: profileData,
      },
      "ResumeOptimization"
    );

    if (!result.success || !result.data) {
      throw new Error(result.error ?? "Resume optimization failed");
    }

    const existingVersions = await resumeVersionRepository.findByResumeId(resume.id);
    const version = existingVersions.length + 1;

    return resumeVersionRepository.create({
      resumeId: resume.id,
      jobId,
      tailoredContent: result.data.tailoredContent,
      optimizedSummary: result.data.optimizedSummary,
      updatedBullets: result.data.updatedBullets,
      coverLetter: result.data.coverLetter,
      version,
    });
  }

  async getJobsWithMatches(profileId?: string) {
    const profile = await resolveProfile(profileId);
    return jobMatchRepository.findByProfileId(profile.id);
  }

  async getJob(jobId: string) {
    return jobRepository.findById(jobId);
  }
}

export const jobService = new JobService();

export class ApplicationService {
  async create(jobId: string, status = "saved", profileId?: string) {
    const profile = await resolveProfile(profileId);
    const existing = await applicationRepository.findByJobAndProfile(jobId, profile.id);
    if (existing) return existing;

    const job = await jobRepository.findById(jobId);
    if (!job) throw new Error("Job not found");

    const profileSummary = `${profile.primaryRole} with ${profile.experience} years experience. Skills: ${(profile.skills as string[]).join(", ")}`;

    const agentResult = await orchestrator.run(
      applicationAgent,
      {
        jobTitle: job.title,
        jobCompany: job.company,
        jobDescription: job.description ?? "",
        profileSummary,
        status,
      },
      "Application"
    );

    const agentData = agentResult.success ? agentResult.data : undefined;

    return applicationRepository.create({
      jobId,
      profileId: profile.id,
      status,
      notes: agentData?.notes,
      hrEmail: agentData?.hrEmail,
    });
  }

  async update(id: string, data: { status?: string; notes?: string; hrEmail?: string }) {
    return applicationRepository.update(id, data);
  }

  async getAll(profileId?: string) {
    return applicationRepository.findAll(profileId);
  }
}

export const applicationService = new ApplicationService();
