import { prisma } from "../shared/prisma";
import { JobData } from "../types";

export const jobRepository = {
  async upsertMany(jobs: JobData[]) {
    return Promise.all(
      jobs.map(async (job) => {
        const existing =
          job.externalId && job.source
            ? await prisma.job.findUnique({
                where: { externalId_source: { externalId: job.externalId, source: job.source } },
              })
            : null;

        if (existing) return existing;

        return prisma.job.create({
          data: {
            externalId: job.externalId,
            title: job.title,
            company: job.company,
            location: job.location,
            description: job.description,
            url: job.url,
            salary: job.salary,
            source: job.source,
            postedAt: job.postedAt,
            rawData: job.rawData as object,
          },
        });
      })
    );
  },

  async create(job: JobData) {
    return prisma.job.create({
      data: {
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description,
        url: job.url,
        salary: job.salary,
        source: job.source ?? "import",
      },
    });
  },

  async findById(id: string) {
    return prisma.job.findUnique({
      where: { id },
      include: { matches: true, analysis: true, atsScores: true, applications: true },
    });
  },

  async findAll() {
    return prisma.job.findMany({ orderBy: { createdAt: "desc" } });
  },
};

export const jobMatchRepository = {
  async upsert(
    jobId: string,
    profileId: string,
    match: {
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
  ) {
    return prisma.jobMatch.upsert({
      where: { jobId_profileId: { jobId, profileId } },
      create: { jobId, profileId, ...match, missingSkills: match.missingSkills, strengths: match.strengths, weaknesses: match.weaknesses },
      update: { ...match, missingSkills: match.missingSkills, strengths: match.strengths, weaknesses: match.weaknesses },
    });
  },

  async findByProfileId(profileId: string) {
    return prisma.jobMatch.findMany({
      where: { profileId },
      include: { job: true },
      orderBy: { overallMatch: "desc" },
    });
  },

  async findByJobAndProfile(jobId: string, profileId: string) {
    return prisma.jobMatch.findUnique({
      where: { jobId_profileId: { jobId, profileId } },
    });
  },
};

export const jobAnalysisRepository = {
  async upsert(jobId: string, analysis: Record<string, unknown>) {
    return prisma.jobAnalysis.upsert({
      where: { jobId },
      create: { jobId, ...analysis } as { jobId: string } & Record<string, unknown>,
      update: analysis,
    });
  },
};

export const atsRepository = {
  async create(data: {
    jobId: string;
    resumeId: string;
    score: number;
    missingKeywords: string[];
    keywordDensity: Record<string, number>;
    suggestions: string[];
  }) {
    return prisma.atsScore.create({ data });
  },

  async findLatest(jobId: string, resumeId: string) {
    return prisma.atsScore.findFirst({
      where: { jobId, resumeId },
      orderBy: { createdAt: "desc" },
    });
  },
};

export const resumeVersionRepository = {
  async create(data: {
    resumeId: string;
    jobId?: string;
    tailoredContent: Record<string, unknown>;
    optimizedSummary: string;
    updatedBullets: string[];
    coverLetter: string;
    version: number;
  }) {
    return prisma.resumeVersion.create({
      data: {
        ...data,
        tailoredContent: data.tailoredContent as object,
        updatedBullets: data.updatedBullets,
      },
    });
  },

  async findByResumeId(resumeId: string) {
    return prisma.resumeVersion.findMany({
      where: { resumeId },
      orderBy: { createdAt: "desc" },
      include: { job: true },
    });
  },
};

export const applicationRepository = {
  async create(data: {
    jobId: string;
    profileId?: string;
    status?: string;
    notes?: string;
    hrEmail?: string;
  }) {
    return prisma.application.create({ data });
  },

  async update(id: string, data: { status?: string; notes?: string; hrEmail?: string }) {
    return prisma.application.update({ where: { id }, data });
  },

  async findAll(profileId?: string) {
    return prisma.application.findMany({
      where: profileId ? { profileId } : undefined,
      include: { job: true },
      orderBy: { updatedAt: "desc" },
    });
  },

  async findByJobAndProfile(jobId: string, profileId: string) {
    return prisma.application.findUnique({
      where: { jobId_profileId: { jobId, profileId } },
    });
  },
};
