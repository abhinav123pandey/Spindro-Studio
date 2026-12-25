import AdmZip from "adm-zip";

const IGNORED_DIRS = [
  "node_modules/",
  ".git/",
  "dist/",
  "build/",
  ".next/",
  "coverage/",
  "public/",
  "assets/",
];

const ALLOWED_EXTENSIONS = [".js", ".jsx", ".ts", ".tsx", ".html"];

export const extractCodeFromZip = (zipBuffer, mode = "frontend") => {
  const zip = new AdmZip(zipBuffer);

  // Mode ke hisaab se important folders ko sabse upar sort karo
  const priorityFolders =
    mode === "backend"
      ? ["routes/", "controllers/", "models/", "middlewares/"]
      : ["src/", "pages/", "components/", "services/"];

  const getPriorityScore = (entryPath) => {
    const idx = priorityFolders.findIndex((folder) => entryPath.includes(folder));
    return idx === -1 ? priorityFolders.length : idx;
  };

  const zipEntries = zip.getEntries().sort((a, b) => {
    return getPriorityScore(a.entryName) - getPriorityScore(b.entryName);
  });

  let extractedContent = "";
  let fileCount = 0;
  const MAX_FILES = 15;
  const MAX_CHARS_PER_FILE = 6000;

  for (const entry of zipEntries) {
    if (fileCount >= MAX_FILES) break;
    if (entry.isDirectory) continue;

    const entryPath = entry.entryName.replace(/\\/g, "/");

    // Ignored folders skip karo
    if (IGNORED_DIRS.some((dir) => entryPath.includes(dir))) continue;

    // Lockfiles aur minified files skip karo
    if (entryPath.includes("package-lock") || entryPath.endsWith(".min.js")) continue;

    // Sirf valid code extensions allow karo
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => entryPath.endsWith(ext));
    if (!hasValidExt) continue;

    const rawText = entry.getData().toString("utf8").trim();
    if (!rawText) continue;

    const clippedText =
      rawText.length > MAX_CHARS_PER_FILE
        ? `${rawText.slice(0, MAX_CHARS_PER_FILE)}\n// ... [truncated]`
        : rawText;

    extractedContent += `\n\n--- FILE: ${entryPath} ---\n${clippedText}`;
    fileCount++;
  }

  if (fileCount === 0) {
    throw new Error(`No valid ${mode} source files found inside the uploaded ZIP.`);
  }

  return extractedContent;
};