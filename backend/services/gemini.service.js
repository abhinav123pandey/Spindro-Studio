import { GoogleGenAI } from "@google/genai";

// Priority order: Pehle best coding model, busy/slow hone par agla fallback model
const FALLBACK_MODELS = [
"gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

const MODEL_TIMEOUT_MS = 60 * 1000; // Har model ke liye 60 seconds limit

// Helper: Ek single model ko 60s timeout ke saath call karna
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

        const response = await Promise.race([apiPromise, timeoutPromise]);
        return response;
    } finally {
        clearTimeout(timeoutId);
    }
};

export const generateMockResourcesFromFrontend = async (extractedFrontendCode) => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing in .env file");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `
You are an expert backend architect. Analyze the following frontend source code and identify all REST API resources/endpoints it calls (via fetch, axios, or state hooks).

Generate realistic mock database collections for those resources.
Rules:
1. Return ONLY a valid JSON object where top-level keys are plural resource names in lowercase (e.g., "products", "users", "orders").
2. Each resource key must map to an array of 6 to 8 realistic dummy objects matching the exact field names expected by the frontend UI.
3. Every single object inside an array MUST have a unique string "id" field (e.g., "1", "2", "3").
4. If the frontend has login/signup screens, include a "users" array with 2 sample users containing id, name, email, and password.
5. If no explicit API calls are found, infer the most likely resources from the UI components and create realistic dummy data for them.

Frontend Code:
${extractedFrontendCode}
`;

    let lastError = null;

    for (const modelName of FALLBACK_MODELS) {
        try {
            const response = await callModelWithTimeout(ai, modelName, prompt);

            if (!response?.text) {
                throw new Error(`Empty response received from ${modelName}`);
            }

            const parsedResources = JSON.parse(response.text);
            return parsedResources;
        } catch (err) {
            lastError = err;
            console.warn(`[Gemini] ${modelName} failed (${err.message}). Switching to next model...`);
        }
    }

    throw new Error(`All Gemini fallback models failed. Last error: ${lastError?.message}`);
};