import { JobData } from "../../types";

/** Raw item shape returned by Apify LinkedIn job actors (field names vary by actor). */
export interface ApifyRawJob {
  id?: string;
  jobId?: string;
  linkedinId?: string;
  title?: string;
  jobTitle?: string;
  company?: string;
  companyName?: string;
  location?: string;
  jobLocation?: string;
  description?: string;
  jobDescription?: string;
  url?: string;
  link?: string;
  jobUrl?: string;
  applyUrl?: string;
  salary?: string;
  salaryRange?: string;
  postedAt?: string;
  postedDate?: string;
  listedAt?: string;
  datePosted?: string;
  [key: string]: unknown;
}

/**
 * Maps a raw Apify dataset item into the canonical JobData shape.
 */
export function normalizeApifyJob(raw: ApifyRawJob, source = "apify"): JobData {
  const externalId = raw.id ?? raw.jobId ?? raw.linkedinId;
  const title = raw.title ?? raw.jobTitle ?? "Unknown Role";
  const company = raw.company ?? raw.companyName ?? "Unknown Company";
  const location = raw.location ?? raw.jobLocation;
  const description = raw.description ?? raw.jobDescription;
  const url = raw.url ?? raw.link ?? raw.jobUrl ?? raw.applyUrl;
  const salary = raw.salary ?? raw.salaryRange;
  const dateStr = raw.postedAt ?? raw.postedDate ?? raw.listedAt ?? raw.datePosted;

  return {
    externalId: externalId ? String(externalId) : undefined,
    title: String(title),
    company: String(company),
    location: location ? String(location) : undefined,
    description: description ? String(description) : undefined,
    url: url ? String(url) : undefined,
    salary: salary ? String(salary) : undefined,
    source,
    postedAt: dateStr ? new Date(dateStr) : undefined,
    rawData: raw as Record<string, unknown>,
  };
}

/**
 * Normalizes an array of raw provider items, skipping entries without a title.
 */
export function normalizeApifyJobs(items: ApifyRawJob[], source = "apify"): JobData[] {
  return items
    .map((item) => normalizeApifyJob(item, source))
    .filter((job) => job.title && job.title !== "Unknown Role");
}
