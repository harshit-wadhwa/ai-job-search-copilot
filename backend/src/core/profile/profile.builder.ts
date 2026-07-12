import { ParsedResume, ResumeProfileData } from "../../types";

const KNOWN_SKILLS = [
  "JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "Go", "Rust", "Ruby", "PHP", "Swift", "Kotlin",
  "React", "Next.js", "Vue", "Angular", "Svelte", "Node.js", "Express", "NestJS", "Django", "Flask", "FastAPI",
  "Spring", "Spring Boot", ".NET", "GraphQL", "REST", "gRPC",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "DynamoDB", "SQLite",
  "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD", "Git", "Linux",
  "Machine Learning", "TensorFlow", "PyTorch", "Data Science", "SQL", "NoSQL",
  "HTML", "CSS", "Tailwind", "SASS", "Webpack", "Vite",
  "Agile", "Scrum", "Microservices", "System Design",
];

const ROLE_PATTERNS = [
  /(?:^|\n)\s*((?:senior|lead|staff|principal|junior|mid(?:-level)?)?\s*(?:software|full[\s-]?stack|front[\s-]?end|back[\s-]?end|mobile|devops|data|ml|machine learning|cloud|platform|site reliability|sre|qa|test)\s*(?:engineer|developer|architect|analyst|scientist))/i,
  /(?:^|\n)\s*((?:senior|lead|staff|principal|junior)?\s*(?:product|project|engineering)\s*manager)/i,
];

const DOMAIN_KEYWORDS: Record<string, string[]> = {
  FinTech: ["fintech", "finance", "banking", "payments", "trading"],
  Healthcare: ["healthcare", "medical", "hipaa", "clinical", "pharma"],
  ECommerce: ["ecommerce", "e-commerce", "retail", "marketplace"],
  SaaS: ["saas", "b2b", "subscription"],
  EdTech: ["edtech", "education", "learning"],
  Cybersecurity: ["security", "cybersecurity", "infosec"],
};

function normalizeSkill(skill: string): string {
  return skill.trim().replace(/\s+/g, " ");
}

function extractSkillsFromText(text: string, parsed?: ParsedResume): string[] {
  const found = new Set<string>();

  if (parsed?.skills?.length) {
    for (const s of parsed.skills) {
      const n = normalizeSkill(s);
      if (n) found.add(n);
    }
  }

  const lower = text.toLowerCase();
  for (const skill of KNOWN_SKILLS) {
    if (lower.includes(skill.toLowerCase())) {
      found.add(skill);
    }
  }

  if (parsed?.experience) {
    for (const exp of parsed.experience) {
      for (const bullet of exp.bullets ?? []) {
        for (const skill of KNOWN_SKILLS) {
          if (bullet.toLowerCase().includes(skill.toLowerCase())) {
            found.add(skill);
          }
        }
      }
    }
  }

  return Array.from(found).slice(0, 25);
}

function extractYearsFromDuration(duration?: string): number {
  if (!duration) return 0;
  const plus = duration.match(/(\d+)\s*\+?\s*years?/i);
  if (plus) return parseInt(plus[1], 10);
  const range = duration.match(/(\d{4})\s*[-–]\s*(\d{4}|present|current)/i);
  if (range) {
    const start = parseInt(range[1], 10);
    const end = /present|current/i.test(range[2]) ? new Date().getFullYear() : parseInt(range[2], 10);
    return Math.max(0, end - start);
  }
  return 0;
}

function extractExperienceYears(text: string, parsed?: ParsedResume): number {
  let years = 0;

  if (parsed?.experience?.length) {
    for (const exp of parsed.experience) {
      years += extractYearsFromDuration(exp.duration);
    }
  }

  if (years === 0) {
    const matches = text.match(/(\d+)\s*\+?\s*years?\s+(?:of\s+)?(?:experience|exp)/gi) ?? [];
    for (const m of matches) {
      const n = m.match(/(\d+)/);
      if (n) years = Math.max(years, parseInt(n[1], 10));
    }
  }

  return Math.min(years, 40);
}

function extractPrimaryRole(text: string, parsed?: ParsedResume): string {
  const fromParsed = parsed?.experience?.find((e) => e.title?.trim())?.title?.trim();
  if (fromParsed) return fromParsed;

  for (const pattern of ROLE_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1].replace(/\s+/g, " ").trim();
    }
  }

  const lower = text.toLowerCase();
  if (lower.includes("full stack") || lower.includes("fullstack")) return "Full Stack Developer";
  if (lower.includes("frontend") || lower.includes("front-end")) return "Frontend Developer";
  if (lower.includes("backend") || lower.includes("back-end")) return "Backend Developer";
  if (lower.includes("devops")) return "DevOps Engineer";
  if (lower.includes("data scientist")) return "Data Scientist";

  return "Software Engineer";
}

function inferSeniority(text: string, years: number): string {
  const lower = text.toLowerCase();
  if (/\b(principal|staff|distinguished|fellow)\b/.test(lower)) return "Principal";
  if (/\b(lead|architect|manager)\b/.test(lower)) return "Lead";
  if (/\b(senior|sr\.?)\b/.test(lower)) return "Senior";
  if (/\b(junior|jr\.?|entry|graduate|intern)\b/.test(lower)) return "Junior";

  if (years >= 10) return "Senior";
  if (years >= 5) return "Mid";
  if (years >= 2) return "Mid";
  return "Junior";
}

function extractDomains(text: string, skills: string[]): string[] {
  const lower = text.toLowerCase();
  const domains: string[] = [];

  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k))) {
      domains.push(domain);
    }
  }

  if (domains.length === 0) {
    if (skills.some((s) => /react|vue|angular|next/i.test(s))) domains.push("Web Development");
    else if (skills.some((s) => /aws|azure|gcp|kubernetes/i.test(s))) domains.push("Cloud Infrastructure");
    else domains.push("Technology");
  }

  return domains.slice(0, 4);
}

function inferSecondaryRoles(primaryRole: string, skills: string[]): string[] {
  const roles = new Set<string>();
  const lower = primaryRole.toLowerCase();

  if (!lower.includes("full stack") && skills.some((s) => /react|vue|angular|next/i.test(s))) {
    roles.add("Frontend Developer");
  }
  if (!lower.includes("full stack") && skills.some((s) => /node|express|django|spring/i.test(s))) {
    roles.add("Backend Developer");
  }
  if (skills.some((s) => /aws|docker|kubernetes|terraform/i.test(s))) {
    roles.add("DevOps Engineer");
  }

  roles.delete(primaryRole);
  return Array.from(roles).slice(0, 3);
}

/** Rule-based profile when the AI agent is unavailable or fails. */
export function buildProfileFromResume(resumeText: string, parsed?: ParsedResume): ResumeProfileData {
  const skills = extractSkillsFromText(resumeText, parsed);
  const experience = extractExperienceYears(resumeText, parsed);
  const primaryRole = extractPrimaryRole(resumeText, parsed);
  const seniority = inferSeniority(resumeText, experience);
  const domains = extractDomains(resumeText, skills);
  const secondaryRoles = inferSecondaryRoles(primaryRole, skills);

  return {
    primaryRole,
    secondaryRoles,
    experience: experience || 1,
    skills: skills.length > 0 ? skills : ["Communication", "Problem Solving"],
    domains,
    seniority,
  };
}
