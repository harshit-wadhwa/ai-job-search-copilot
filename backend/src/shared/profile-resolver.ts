import { profileRepository } from "../repositories/resume.repository";
import { ResumeProfileData } from "../types";

export async function resolveProfile(profileId?: string) {
  if (profileId) {
    const profile = await profileRepository.findById(profileId);
    if (!profile) {
      throw new Error("Profile not found");
    }
    return profile;
  }

  const profile = await profileRepository.findLatest();
  if (!profile) {
    throw new Error("No resume profile found. Upload a resume first.");
  }
  return profile;
}

export function toProfileData(profile: {
  primaryRole: string;
  secondaryRoles: unknown;
  experience: number;
  skills: unknown;
  domains: unknown;
  seniority: string;
}): ResumeProfileData {
  return {
    primaryRole: profile.primaryRole,
    secondaryRoles: profile.secondaryRoles as string[],
    experience: profile.experience,
    skills: profile.skills as string[],
    domains: profile.domains as string[],
    seniority: profile.seniority,
  };
}
