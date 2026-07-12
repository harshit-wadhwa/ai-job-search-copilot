import { Agent } from "../../types/agent";
import { ApplicationData } from "../../types";
import { GeminiService } from "../../core/llm/gemini.service";
import { loadPrompt, interpolatePrompt } from "../../shared/prompt-loader";

export interface ApplicationAgentInput {
  jobTitle: string;
  jobCompany: string;
  jobDescription: string;
  profileSummary: string;
  status?: string;
}

export interface ApplicationAgentOutput {
  hrEmail: string;
  notes: string;
  coverLetter: string;
}

export class ApplicationAgent implements Agent<ApplicationAgentInput, ApplicationAgentOutput> {
  private gemini = GeminiService.getInstance();

  async execute(input: ApplicationAgentInput): Promise<ApplicationAgentOutput> {
    const template = loadPrompt("cover-letter");
    const prompt = interpolatePrompt(template, {
      profile: input.profileSummary,
      jobTitle: input.jobTitle,
      jobCompany: input.jobCompany,
      jobDescription: input.jobDescription,
      resumeSummary: input.profileSummary,
    });

    const result = await this.gemini.generateJson<{ coverLetter: string }>(prompt);

    const hrEmail = `Dear Hiring Manager,\n\nI am writing to express my interest in the ${input.jobTitle} position at ${input.jobCompany}.\n\n${result.coverLetter.split("\n\n").slice(1).join("\n\n")}\n\nBest regards`;

    return {
      hrEmail,
      notes: `Application for ${input.jobTitle} at ${input.jobCompany}. Status: ${input.status ?? "saved"}.`,
      coverLetter: result.coverLetter,
    };
  }
}

export const applicationAgent = new ApplicationAgent();
