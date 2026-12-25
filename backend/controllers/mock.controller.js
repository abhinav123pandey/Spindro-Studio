import { nanoid } from "nanoid";
import MockProject from "../models/mockProject.model.js";
import User from "../models/user.model.js";
import { extractCodeFromZip } from "../services/zip.service.js";
import { generateMockResourcesFromFrontend } from "../services/gemini.service.js";

const DEFAULT_LIMIT_BYTES = 20 * 1024 * 1024;

// Helper: Check if two dates are on the same calendar day
const isSameDay = (d1, d2) =>
  d1 &&
  d2 &&
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();

// 1. Frontend ZIP upload karke Live Mock APIs aur Base URL generate karna
export const createMockFromZip = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload a frontend .zip file" });
    }

    const fileSize = req.file.size || req.file.buffer?.length || 0;

    // Real MongoDB 50 MB quota check
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const limit = user.storageLimitBytes ?? DEFAULT_LIMIT_BYTES;
    const currentUsed = user.storageUsedBytes ?? 0;

    if (currentUsed + fileSize > limit) {
      const remMB = Math.max(0, (limit - currentUsed) / (1024 * 1024)).toFixed(2);
      return res.status(403).json({
        success: false,
        message: `50 MB quota exceeded! Only ${remMB} MB remaining.`,
      });
    }

    const projectName = req.body.projectName || req.file.originalname.replace(".zip", "");

    // RAM mein ZIP khol kar frontend code nikalo
    const extractedCode = extractCodeFromZip(req.file.buffer, "frontend");

    // Gemini se dummy resources JSON banwao
    const resources = await generateMockResourcesFromFrontend(extractedCode);

    // Unique 6-char slug banao
    const slug = nanoid(6).toLowerCase();

    // MongoDB mein save karo
    const project = await MockProject.create({
      userId: req.user.id,
      projectName,
      slug,
      resources,
    });

    // Update user usage & daily AI count in MongoDB
    const now = new Date();
    user.storageUsedBytes = currentUsed + fileSize;
    user.aiGenerationsToday = isSameDay(user.lastGenerationDate, now)
      ? (user.aiGenerationsToday || 0) + 1
      : 1;
    user.lastGenerationDate = now;
    await user.save();

    const baseUrl = `${req.protocol}://${req.get("host")}/mock/${project.slug}`;

    res.status(201).json({
      success: true,
      baseUrl,
      slug: project.slug,
      availableEndpoints: Object.keys(resources).map((resName) => `${baseUrl}/${resName}`),
      resources,
      storageUsedBytes: user.storageUsedBytes,
      storageLimitBytes: limit,
      aiGenerationsToday: user.aiGenerationsToday,
    });
  } catch (err) {
    next(err);
  }
};

// 2. Universal Dynamic CRUD + Mock Auth Handler (/mock/:slug/*)
export const handleDynamicMock = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const method = req.method;

    const wildcardPath = req.path || req.params[0] || "";
    const segments = wildcardPath.split("/").filter(Boolean);

    if (segments.length === 0) {
      return res.status(400).json({ success: false, message: "Endpoint path is missing" });
    }

    const project = await MockProject.findOne({ slug: slug.toLowerCase() });
    if (!project) {
      return res.status(404).json({ success: false, message: "Mock project not found or expired" });
    }

    const lastSeg = segments[segments.length - 1];
    const secondLastSeg = segments.length > 1 ? segments[segments.length - 2] : null;

    // --- A. MOCK AUTH INTERCEPTOR (register, login, me/profile, logout) ---
    if (["register", "signup"].includes(lastSeg) && method === "POST") {
      if (!Array.isArray(project.resources.users)) project.resources.users = [];
      const newUser = { id: nanoid(5), ...req.body };
      project.resources.users.push(newUser);
      project.markModified("resources");
      await project.save();

      const { password, ...safeUser } = newUser;
      return res.status(201).json({
        success: true,
        token: `mock_token_${newUser.id}`,
        user: safeUser,
      });
    }

    if (lastSeg === "login" && method === "POST") {
      const users = project.resources?.users || [];
      const found = users.find(
        (u) => u.email === req.body.email && (!u.password || u.password === req.body.password)
      );
      if (!found) {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }
      const { password, ...safeUser } = found;
      return res.status(200).json({
        success: true,
        token: `mock_token_${found.id}`,
        user: safeUser,
      });
    }

    if (["me", "profile"].includes(lastSeg) && method === "GET") {
      const users = project.resources?.users || [];
      const authHeader = req.header("Authorization") || "";
      const userId = authHeader.replace(/^Bearer\s+mock_token_/i, "").trim();
      const currentUser = users.find((u) => String(u.id) === userId) || users[0];

      if (!currentUser) {
        return res.status(404).json({ success: false, message: "User profile not found" });
      }
      const { password, ...safeUser } = currentUser;
      return res.status(200).json({ success: true, user: safeUser });
    }

    if (lastSeg === "logout") {
      return res.status(200).json({ success: true, message: "Logged out successfully" });
    }

    // --- B. DYNAMIC RESOURCE & ID DETECTION ---
    let resource = null;
    let id = null;

    if (Array.isArray(project.resources?.[lastSeg])) {
      resource = lastSeg;
    } else if (secondLastSeg && Array.isArray(project.resources?.[secondLastSeg])) {
      resource = secondLastSeg;
      id = lastSeg;
    } else {
      return res.status(404).json({
        success: false,
        message: `Endpoint '/${wildcardPath}' not found. Available resources: ${Object.keys(project.resources || {}).join(", ")}`,
      });
    }

    const items = project.resources[resource];

    if (method === "GET") {
      if (id) {
        const item = items.find((el) => String(el.id) === String(id));
        if (!item) return res.status(404).json({ success: false, message: "Item not found" });
        return res.status(200).json(item);
      }
      return res.status(200).json(items);
    }

    if (method === "POST") {
      const newItem = { id: nanoid(5), ...req.body };
      project.resources[resource].push(newItem);
      project.markModified("resources");
      await project.save();
      return res.status(201).json(newItem);
    }

    if (method === "PUT" || method === "PATCH") {
      if (!id) return res.status(400).json({ success: false, message: "Item ID is required in URL" });
      const index = items.findIndex((el) => String(el.id) === String(id));
      if (index === -1) return res.status(404).json({ success: false, message: "Item not found" });

      project.resources[resource][index] = { ...items[index], ...req.body, id: items[index].id };
      project.markModified("resources");
      await project.save();
      return res.status(200).json(project.resources[resource][index]);
    }

    if (method === "DELETE") {
      if (!id) return res.status(400).json({ success: false, message: "Item ID is required in URL" });
      const filtered = items.filter((el) => String(el.id) !== String(id));
      if (filtered.length === items.length) {
        return res.status(404).json({ success: false, message: "Item not found" });
      }

      project.resources[resource] = filtered;
      project.markModified("resources");
      await project.save();
      return res.status(200).json({ success: true, message: "Deleted successfully" });
    }

    res.status(405).json({ success: false, message: `Method ${method} not allowed` });
  } catch (err) {
    next(err);
  }
};