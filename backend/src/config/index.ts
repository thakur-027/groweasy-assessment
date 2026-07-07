import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3001", 10),
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  batchSize: parseInt(process.env.BATCH_SIZE || "25", 10),
  maxRetries: parseInt(process.env.MAX_RETRIES || "3", 10),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  maxFileSize: 5 * 1024 * 1024, // 5MB
};
