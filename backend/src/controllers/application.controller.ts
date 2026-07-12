import { Request, Response } from "express";
import { applicationService } from "../services/job.service";

function parseProfileId(req: Request): string | undefined {
  return (req.query.profileId as string) || (req.body.profileId as string) || undefined;
}

export async function createApplication(req: Request, res: Response) {
  try {
    const { jobId, status } = req.body;
    if (!jobId) {
      res.status(400).json({ error: "jobId is required" });
      return;
    }
    const application = await applicationService.create(jobId, status, parseProfileId(req));
    res.status(201).json(application);
  } catch (err) {
    console.error("[ApplicationController] create error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to create application" });
  }
}

export async function updateApplication(req: Request, res: Response) {
  try {
    const application = await applicationService.update(String(req.params.id), req.body);
    res.json(application);
  } catch (err) {
    console.error("[ApplicationController] update error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to update application" });
  }
}

export async function getApplications(req: Request, res: Response) {
  try {
    const applications = await applicationService.getAll(parseProfileId(req));
    res.json(applications);
  } catch (err) {
    console.error("[ApplicationController] get error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to fetch applications" });
  }
}
