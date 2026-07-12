import fs from "fs";
import path from "path";

const PROMPTS_DIR = path.resolve(__dirname, "../../../prompts");

export function loadPrompt(agentName: string, version = "v1"): string {
  const promptPath = path.join(PROMPTS_DIR, agentName, `${version}.md`);
  if (!fs.existsSync(promptPath)) {
    throw new Error(`Prompt not found: ${promptPath}`);
  }
  return fs.readFileSync(promptPath, "utf-8");
}

export function interpolatePrompt(template: string, variables: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value);
  }
  return result;
}
