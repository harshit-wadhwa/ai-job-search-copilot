import { Request, Response } from "express";
import { jobService } from "../services/job.service";
import { JobSearchPreferences } from "../types/job-search";

function parseProfileId(req: Request): string | undefined {
  return (req.query.profileId as string) || undefined;
}

function parseSearchPreferences(req: Request): JobSearchPreferences {
  const remote = req.query.remote;
  return {
    profileId: parseProfileId(req),
    query: (req.query.q as string) || undefined,
    role: (req.query.role as string) || undefined,
    location: (req.query.location as string) || undefined,
    remote: remote === "true" || remote === "1",
  };
}

export async function searchJobs(req: Request, res: Response) {
  try {
    const preferences = parseSearchPreferences(req);
    const matches = await jobService.searchJobs(preferences);
    res.json(matches);
  } catch (err) {
    console.error("[JobController] search error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Job search failed" });
  }
}

export async function importJob(req: Request, res: Response) {
  try {
    const { url, title, company, description } = req.body;
    if (!url) {
      res.status(400).json({ error: "URL is required" });
      return;
    }
    const job = await jobService.importJob(url, title, company, description);
    res.status(201).json(job);
  } catch (err) {
    console.error("[JobController] import error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Import failed" });
  }
}

export async function matchJob(req: Request, res: Response) {
  try {
    const match = await jobService.matchJob(String(req.params.id), parseProfileId(req));
    res.json(match);
  } catch (err) {
    console.error("[JobController] match error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Matching failed" });
  }
}

export async function analyzeJob(req: Request, res: Response) {
  try {
    const analysis = await jobService.analyzeJob(String(req.params.id));
    res.json(analysis);
  } catch (err) {
    console.error("[JobController] analyze error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Analysis failed" });
  }
}

export async function scoreAts(req: Request, res: Response) {
  try {
    const score = await jobService.scoreAts(String(req.params.id), parseProfileId(req));
    res.json(score);
  } catch (err) {
    console.error("[JobController] ats error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "ATS scoring failed" });
  }
}

export async function optimizeResume(req: Request, res: Response) {
  try {
    const version = await jobService.optimizeResume(String(req.params.id), parseProfileId(req));
    res.json(version);
  } catch (err) {
    console.error("[JobController] optimize error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Optimization failed" });
  }
}

export async function getJobsWithMatches(req: Request, res: Response) {
  try {
    const matches = await jobService.getJobsWithMatches(parseProfileId(req));
    res.json(matches);
  } catch (err) {
    console.error("[JobController] get matches error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to fetch jobs" });
  }
}

export async function getJob(req: Request, res: Response) {
  try {
    const job = await jobService.getJob(String(req.params.id));
    if (!job) {
      res.status(404).json({ error: "Job not found" });
      return;
    }
    res.json(job);
  } catch (err) {
    console.error("[JobController] get job error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to fetch job" });
  }
}
