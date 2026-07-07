import express from "express";
import cors from "cors";
import { config } from "./config/index.js";
import csvRoutes from "./routes/csv.routes.js";
import { errorHandler } from "./middleware/error-handler.js";

const app = express();

// ── Middleware ───────────────────────────────────────────────────────
app.use(
  cors({
    origin: config.frontendUrl,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// ── Health Check ────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// ── Routes ──────────────────────────────────────────────────────────
app.use("/api", csvRoutes);

// ── Error Handler ───────────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ────────────────────────────────────────────────────
app.listen(config.port, () => {
  console.log(`\n🚀 GrowEasy CSV Importer API`);
  console.log(`   Running on http://localhost:${config.port}`);
  console.log(`   Health: http://localhost:${config.port}/api/health`);
  console.log(
    `   AI: Gemini ${config.geminiApiKey ? "✅ configured" : "❌ not configured"}`
  );
  console.log(`   Batch size: ${config.batchSize} records\n`);
});

export default app;
