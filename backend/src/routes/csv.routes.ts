import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { parseCSV } from "../services/csv-parser.service";
import { extractCRMRecords } from "../services/ai-extractor.service";
import { createError } from "../middleware/error-handler";
import { config } from "../config";
import type { ProcessRequest } from "../types";

const router = Router();

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype === "text/csv" ||
      file.originalname.toLowerCase().endsWith(".csv")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"));
    }
  },
});

/**
 * POST /api/upload
 * Accepts a CSV file, parses it, and returns preview data.
 * No AI processing happens here.
 */
router.post(
  "/upload",
  upload.single("file"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw createError("No file uploaded", 400);
      }

      const parsed = parseCSV(req.file.buffer);

      res.json({
        success: true,
        data: {
          headers: parsed.headers,
          records: parsed.records,
          totalRows: parsed.totalRows,
          fileName: req.file.originalname,
          fileSize: req.file.size,
        },
      });
    } catch (error) {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          return next(createError("File size exceeds 5MB limit", 400));
        }
        return next(createError(error.message, 400));
      }
      next(error);
    }
  }
);

/**
 * POST /api/process
 * Accepts parsed CSV data and runs AI extraction.
 * Returns structured CRM records.
 */
router.post(
  "/process",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { headers, records } = req.body as ProcessRequest;

      if (!headers || !Array.isArray(headers) || headers.length === 0) {
        throw createError("Headers array is required", 400);
      }

      if (!records || !Array.isArray(records) || records.length === 0) {
        throw createError("Records array is required", 400);
      }

      console.log(
        `Processing ${records.length} records with ${headers.length} columns...`
      );

      const result = await extractCRMRecords(headers, records);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
