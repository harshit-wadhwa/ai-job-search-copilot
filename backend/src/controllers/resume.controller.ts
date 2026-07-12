import { Request, Response } from "express";
import { resumeService } from "../services/resume.service";

export async function uploadResume(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }
    const label = typeof req.body.label === "string" ? req.body.label : undefined;
    const result = await resumeService.uploadAndProcess(req.file, label);
    res.status(201).json(result);
  } catch (err) {
    console.error("[ResumeController] upload error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Upload failed" });
  }
}

export async function getResume(req: Request, res: Response) {
  try {
    const profileId = req.query.profileId as string | undefined;
    const resume = profileId
      ? await resumeService.getByProfileId(profileId)
      : await resumeService.getLatest();

    if (!resume) {
      res.status(404).json({ error: "No resume found" });
      return;
    }
    res.json(resume);
  } catch (err) {
    console.error("[ResumeController] get error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to fetch resume" });
  }
}

export async function listProfiles(_req: Request, res: Response) {
  try {
    const profiles = await resumeService.listProfiles();
    res.json(profiles);
  } catch (err) {
    console.error("[ProfileController] list error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to list profiles" });
  }
}

export async function updateProfile(req: Request, res: Response) {
  try {
    const { label } = req.body;
    if (!label || typeof label !== "string") {
      res.status(400).json({ error: "label is required" });
      return;
    }
    const profile = await resumeService.updateProfileLabel(String(req.params.id), label);
    res.json(profile);
  } catch (err) {
    console.error("[ProfileController] update error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to update profile" });
  }
}

export async function deleteProfile(req: Request, res: Response) {
  try {
    await resumeService.deleteProfile(String(req.params.id));
    res.json({ success: true });
  } catch (err) {
    console.error("[ProfileController] delete error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to delete profile" });
  }
}
