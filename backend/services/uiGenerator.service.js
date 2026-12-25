import { GoogleGenAI } from "@google/genai";

const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemma-4-31b-it",
  "gemma-4-26b-a4b-it",
];

const MODEL_TIMEOUT_MS = 60 * 1000;

const THEME_STYLES = {
  "dark-saas": "Modern dark SaaS dashboard (bg-zinc-950, zinc-900 cards, emerald/indigo accents, crisp borders)",
  "minimal-light": "Clean Notion/Stripe inspired light theme (bg-slate-50, white cards, subtle shadows, slate-900 text)",
  "cyber-glass": "Futuristic glassmorphism UI (deep navy/purple gradient, backdrop-blur cards, cyan/violet neon accents)",
  "corporate-blue": "Classic enterprise admin panel (white & cool-gray layout, royal blue primary actions, structured tables)",
};

const callModelWithTimeout = async (ai, modelName, prompt) => {
  const controller = new AbortController();
  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new Error(`Timeout: ${modelName} took longer than 60s`));
    }, MODEL_TIMEOUT_MS);
  });

  try {
    const apiPromise = ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        abortSignal: controller.signal,
      },
    });

    return await Promise.race([apiPromise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
};

export const generateUiFromBackend = async (
  extractedBackendCode,
  theme = "dark-saas",
  backendPort = "5000"
) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env file");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const selectedThemeDesc = THEME_STYLES[theme] || THEME_STYLES["dark-saas"];

  const prompt = `
You are an expert Senior Frontend Engineer. Analyze the provided Node.js/Express backend code (routes, controllers, models) and generate a complete, interactive React + Tailwind CSS frontend app ready to run inside Sandpack (in-browser bundler).

Target Visual Theme: ${selectedThemeDesc}
Default Local Backend URL: http://localhost:${backendPort}

Return ONLY a valid JSON object with these exact 3 keys:
1. "files": An object mapping Sandpack file paths to their full code strings. MUST include:
   - "/App.js": A rich, single-entry (or clean multi-section) React component using Tailwind CSS utility classes (assume Tailwind CDN is loaded in Sandpack). It MUST include:
     * A top bar where the user can edit/confirm their local backend URL (defaulting to "http://localhost:${backendPort}") and see connection status.
     * Auth tabs/modal (Register, Login, Profile/Logout) ONLY if auth routes exist in the backend.
     * Interactive forms and data tables/cards for every detected CRUD resource (GET list, POST create, PUT/PATCH update, DELETE) using the exact field names from the Mongoose models/controllers.
     * Proper loading states, error toast/banners (including a helpful hint about enabling CORS on localhost if fetch fails), and Bearer token / credentials support.
   - "/api.js": Clean fetch/axios-free wrapper helper used by "/App.js" that attaches Authorization header from localStorage if present.
2. "detectedEndpoints": An array of objects summarizing the backend APIs wired into the UI:
   [{ "method": "GET", "path": "/api/products", "description": "Fetch all products" }]
3. "corsHint": A short 2-line snippet showing the user how to allow Sandpack origin in their Express app's cors() config if their local server blocks browser requests.

Strict Rules:
- Use ONLY standard React hooks (useState, useEffect) and native fetch() inside "/App.js" and "/api.js" so Sandpack needs zero external npm packages.
- Export default App in "/App.js".
- NEVER write raw curly braces { or } inside JSX text content (write "app.use(cors())" instead of "app.use(cors({ origin: '*' }))" in UI hints so JSX never throws a SyntaxError).

Backend Source Code:
${extractedBackendCode}
`;

  let lastError = null;

  for (const modelName of FALLBACK_MODELS) {
    try {
      const response = await callModelWithTimeout(ai, modelName, prompt);

      if (!response?.text) {
        throw new Error(`Empty response received from ${modelName}`);
      }

      const parsed = JSON.parse(response.text);
      if (!parsed.files || !parsed.files["/App.js"]) {
        throw new Error(`Invalid UI structure returned by ${modelName}`);
      }

      return {
        files: parsed.files,
        detectedEndpoints: parsed.detectedEndpoints || [],
        corsHint: parsed.corsHint || 'app.use(cors({ origin: true, credentials: true }));',
      };
    } catch (err) {
      lastError = err;
      console.warn(`[Gemini UI] ${modelName} failed (${err.message}). Switching to next model...`);
    }
  }

  throw new Error(`All Gemini fallback models failed for UI generation. Last error: ${lastError?.message}`);
};