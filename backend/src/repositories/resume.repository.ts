import { prisma } from "../shared/prisma";
import { ParsedResume, ResumeProfileData } from "../types";

export const resumeRepository = {
  async create(data: {
    filename: string;
    filePath: string;
    label?: string;
    rawText?: string;
    parsedData?: ParsedResume;
  }) {
    return prisma.resume.create({
      data: {
        filename: data.filename,
        filePath: data.filePath,
        label: data.label,
        rawText: data.rawText,
        parsedData: data.parsedData as object,
      },
    });
  },

  async findLatest() {
    return prisma.resume.findFirst({
      orderBy: { createdAt: "desc" },
      include: { profile: true, versions: true },
    });
  },

  async findById(id: string) {
    return prisma.resume.findUnique({
      where: { id },
      include: { profile: true, versions: true },
    });
  },

  async findByProfileId(profileId: string) {
    const profile = await prisma.resumeProfile.findUnique({
      where: { id: profileId },
      include: { resume: { include: { versions: true } } },
    });
    if (!profile?.resume) return null;
    return { ...profile.resume, profile };
  },

  async updateLabel(id: string, label: string) {
    return prisma.resume.update({ where: { id }, data: { label } });
  },

  async delete(id: string) {
    return prisma.resume.delete({ where: { id } });
  },

  async updateParsed(id: string, rawText: string, parsedData: ParsedResume) {
    return prisma.resume.update({
      where: { id },
      data: { rawText, parsedData: parsedData as object },
    });
  },
};

export const profileRepository = {
  async upsert(resumeId: string, profile: ResumeProfileData) {
    return prisma.resumeProfile.upsert({
      where: { resumeId },
      create: {
        resumeId,
        primaryRole: profile.primaryRole,
        secondaryRoles: profile.secondaryRoles,
        experience: profile.experience,
        skills: profile.skills,
        domains: profile.domains,
        seniority: profile.seniority,
      },
      update: {
        primaryRole: profile.primaryRole,
        secondaryRoles: profile.secondaryRoles,
        experience: profile.experience,
        skills: profile.skills,
        domains: profile.domains,
        seniority: profile.seniority,
      },
    });
  },

  async findById(id: string) {
    return prisma.resumeProfile.findUnique({
      where: { id },
      include: { resume: true },
    });
  },

  async findByResumeId(resumeId: string) {
    return prisma.resumeProfile.findUnique({ where: { resumeId } });
  },

  async findLatest() {
    return prisma.resumeProfile.findFirst({
      orderBy: { createdAt: "desc" },
      include: { resume: true },
    });
  },

  async findAll() {
    return prisma.resumeProfile.findMany({
      orderBy: { createdAt: "desc" },
      include: { resume: true },
    });
  },

  async delete(id: string) {
    const profile = await prisma.resumeProfile.findUnique({ where: { id } });
    if (!profile) return null;
    await prisma.resume.delete({ where: { id: profile.resumeId } });
    return profile;
  },
};
