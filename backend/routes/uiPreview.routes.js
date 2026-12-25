import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { uploadZip } from "../middlewares/upload.middleware.js";
import { createUiPreviewFromZip } from "../controllers/uiPreview.controller.js";

const router = express.Router();

router.post(
  "/generate",
  authenticate,
  uploadZip.single("zipFile"),
  createUiPreviewFromZip
);

export default router;