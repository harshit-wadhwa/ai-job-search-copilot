import { JobData } from "./index";

/** Parameters for searching jobs across any provider. */
export interface SearchQuery {
  keywords: string;
  location?: string;
  remote?: boolean;
  experienceYears?: number;
  limit?: number;
  page?: number;
}

/**
 * Abstraction for external job data sources.
 * Agents depend on this interface — not on Apify or any specific vendor.
 */
export interface JobProvider {
  search(query: SearchQuery): Promise<JobData[]>;
}
