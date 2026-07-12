import fs from "fs";
import path from "path";
import { parseResumeFile } from "../core/parser/resume.parser";
import { buildProfileFromResume } from "../core/profile/profile.builder";
import { orchestrator } from "../core/orchestrator/orchestrator";
import { resumeParsingAgent } from "../agents/resume-parser/resume-parser.agent";
import { resumeProfileAgent } from "../agents/resume-profile/resume-profile.agent";
import { resumeRepository, profileRepository } from "../repositories/resume.repository";
import { ParsedResume } from "../types";

function defaultLabel(filename: string): string {
  return filename.replace(/\.[^.]+$/, "");
}

export class ResumeService {
  async uploadAndProcess(file: Express.Multer.File, label?: string) {
    const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, file.filename);
    const rawText = await parseResumeFile(filePath, file.originalname);

    const resume = await resumeRepository.create({
      filename: file.originalname,
      filePath,
      label: label?.trim() || defaultLabel(file.originalname),
      rawText,
    });

    const parseResult = await orchestrator.run(
      resumeParsingAgent,
      { resumeText: rawText },
      "ResumeParsing"
    );

    let parsedData: ParsedResume | undefined;
    if (parseResult.success && parseResult.data) {
      parsedData = parseResult.data;
      await resumeRepository.updateParsed(resume.id, rawText, parseResult.data);
    }

    const profileResult = await orchestrator.run(
      resumeProfileAgent,
      { resumeText: rawText },
      "ResumeProfile"
    );

    let profileSource: "ai" | "fallback" = "ai";
    let profileData = profileResult.success ? profileResult.data : undefined;

    if (!profileData) {
      profileSource = "fallback";
      profileData = buildProfileFromResume(rawText, parsedData);
      console.log(
        `[ResumeService] Profile AI failed (${profileResult.error ?? "unknown"}), using rule-based fallback for resume ${resume.id}`
      );
    }

    const profile = await profileRepository.upsert(resume.id, profileData);

    const updated = await resumeRepository.findById(resume.id);
    return {
      resume: updated,
      profile,
      profileSource,
      parseError: parseResult.error,
      profileError: profileResult.success ? undefined : profileResult.error,
    };
  }

  async getByProfileId(profileId: string) {
    return resumeRepository.findByProfileId(profileId);
  }

  async getLatest() {
    return resumeRepository.findLatest();
  }

  async listProfiles() {
    const profiles = await profileRepository.findAll();
    return profiles.map((p) => ({
      id: p.id,
      resumeId: p.resumeId,
      label: p.resume.label ?? p.resume.filename,
      filename: p.resume.filename,
      primaryRole: p.primaryRole,
      seniority: p.seniority,
      experience: p.experience,
      skills: p.skills as string[],
      domains: p.domains as string[],
      createdAt: p.createdAt,
    }));
  }

  async updateProfileLabel(profileId: string, label: string) {
    const profile = await profileRepository.findById(profileId);
    if (!profile) throw new Error("Profile not found");
    await resumeRepository.updateLabel(profile.resumeId, label.trim());
    return profileRepository.findById(profileId);
  }

  async deleteProfile(profileId: string) {
    const deleted = await profileRepository.delete(profileId);
    if (!deleted) throw new Error("Profile not found");
    return { success: true };
  }
}

export const resumeService = new ResumeService();
