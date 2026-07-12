import { Router } from "express";
import multer from "multer";
import path from "path";
import { uploadResume, getResume, listProfiles, updateProfile, deleteProfile } from "../controllers/resume.controller";
import {
  searchJobs,
  importJob,
  matchJob,
  analyzeJob,
  scoreAts,
  optimizeResume,
  getJobsWithMatches,
  getJob,
} from "../controllers/job.controller";
import { createApplication, updateApplication, getApplications } from "../controllers/application.controller";

const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".pdf", ".docx", ".doc", ".txt"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOCX, and TXT files are allowed"));
    }
  },
});

const router = Router();

router.post("/resume/upload", upload.single("resume"), uploadResume);
router.get("/resume", getResume);
router.get("/profiles", listProfiles);
router.patch("/profiles/:id", updateProfile);
router.delete("/profiles/:id", deleteProfile);

router.get("/jobs/search", searchJobs);
router.get("/jobs/matches", getJobsWithMatches);
router.get("/jobs/:id", getJob);
router.post("/jobs/import", importJob);
router.post("/jobs/:id/match", matchJob);
router.post("/jobs/:id/analyze", analyzeJob);
router.post("/jobs/:id/ats", scoreAts);
router.post("/jobs/:id/optimize", optimizeResume);

router.post("/applications", createApplication);
router.patch("/applications/:id", updateApplication);
router.get("/applications", getApplications);

export default router;
