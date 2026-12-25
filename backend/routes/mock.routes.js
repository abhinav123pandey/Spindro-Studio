import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { uploadZip } from "../middlewares/upload.middleware.js";
import { createMockFromZip, handleDynamicMock } from "../controllers/mock.controller.js";

const router = express.Router();

//Protected Route
router.post("/upload", authenticate, uploadZip.single("zipFile"), createMockFromZip);

//Public Dynamic Mock Engine
router.use("/:slug", handleDynamicMock);

export default router;