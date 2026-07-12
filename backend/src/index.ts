import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "fs";
import routes from "./routes";

const app = express();
const PORT = process.env.PORT ?? 4000;

const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:3000" }));
app.use(express.json({ limit: "10mb" }));
app.use("/api", routes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "nexthire-api" });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[Server] Unhandled error:", err.message);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`NextHire API running on http://localhost:${PORT}`);
});
