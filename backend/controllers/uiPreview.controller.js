import User from "../models/user.model.js";
import { extractCodeFromZip } from "../services/zip.service.js";
import { generateUiFromBackend } from "../services/uiGenerator.service.js";

const DEFAULT_LIMIT_BYTES = 20 * 1024 * 1024;

const isSameDay = (d1, d2) =>
  d1 &&
  d2 &&
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();

export const createUiPreviewFromZip = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a backend project .zip file using key 'zipFile'",
      });
    }

    const fileSize = req.file.size || req.file.buffer?.length || 0;

    // Real MongoDB 50 MB quota check
    const user = req.user?.id ? await User.findById(req.user.id) : null;
    if (user) {
      const limit = user.storageLimitBytes ?? DEFAULT_LIMIT_BYTES;
      const currentUsed = user.storageUsedBytes ?? 0;

      if (currentUsed + fileSize > limit) {
        const remMB = Math.max(0, (limit - currentUsed) / (1024 * 1024)).toFixed(2);
        return res.status(403).json({
          success: false,
          message: `50 MB quota exceeded! Only ${remMB} MB remaining.`,
        });
      }
    }

    const theme = req.body.theme || "dark-saas";
    const backendPort = req.body.backendPort || "5000";

    // 1. Backend ZIP se routes, controllers, aur models extract karo
    const extractedBackendCode = extractCodeFromZip(req.file.buffer, "backend");

    // 2. Gemini se Sandpack-ready React + Tailwind UI generate karwao
    const { files, detectedEndpoints, corsHint } = await generateUiFromBackend(
      extractedBackendCode,
      theme,
      backendPort
    );

    // Update user usage & daily AI count in MongoDB
    if (user) {
      const now = new Date();
      user.storageUsedBytes = (user.storageUsedBytes ?? 0) + fileSize;
      user.aiGenerationsToday = isSameDay(user.lastGenerationDate, now)
        ? (user.aiGenerationsToday || 0) + 1
        : 1;
      user.lastGenerationDate = now;
      await user.save();
    }

    res.status(201).json({
      success: true,
      theme,
      files,
      detectedEndpoints,
      corsHint,
      storageUsedBytes: user?.storageUsedBytes,
      storageLimitBytes: user?.storageLimitBytes ?? DEFAULT_LIMIT_BYTES,
      aiGenerationsToday: user?.aiGenerationsToday,
    });
  } catch (error) {
    next(error);
  }
};