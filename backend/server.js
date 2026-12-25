import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./config/db.config.js";
import errorHandler from "./middlewares/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import mockRoutes from "./routes/mock.routes.js";
import uiPreviewRoutes from "./routes/uiPreview.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

// Render reverse proxy support (for https req.protocol & secure cookies)
app.set("trust proxy", 1);

// 1. Open CORS strictly for public Mock API endpoints
app.use("/mock", cors({ origin: "*" }));

// 2. Strict CORS with credentials for Spindro Studio frontend
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL.replace(/\/$/, "")] : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Health check for Render & UptimeRobot
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "Spindro API" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/mock", mockRoutes);
app.use("/api/ui-preview", uiPreviewRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});