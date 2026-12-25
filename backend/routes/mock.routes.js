import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { uploadZip } from "../middlewares/upload.middleware.js";
import { createMockFromZip, handleDynamicMock } from "../controllers/mock.controller.js";

const router = express.Router();

// 1. Protected Route: Logged-in user apna frontend .zip upload karega
router.post("/upload", authenticate, uploadZip.single("zipFile"), createMockFromZip);

// 2. Public Dynamic Mock Engine: Is project ke saare live endpoints (/mock/:slug/...) yahin chalenge
router.use("/:slug", handleDynamicMock);

export default router;