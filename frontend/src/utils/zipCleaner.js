import JSZip from "jszip";

const IGNORED_SEGMENTS = [
  "node_modules/",
  ".git/",
  "dist/",
  "build/",
  ".next/",
  "coverage/",
  "package-lock.json",
  "yarn.lock",
];

export async function createCleanZip(file) {
  const loadedZip = await JSZip.loadAsync(file);
  const cleanZip = new JSZip();
  let keptFiles = 0;

  const entries = Object.entries(loadedZip.files);

  for (const [relativePath, zipEntry] of entries) {
    if (zipEntry.dir) continue;

    const normalized = relativePath.replace(/\\/g, "/");
    const shouldIgnore = IGNORED_SEGMENTS.some((seg) => normalized.includes(seg));
    if (shouldIgnore) continue;

    const content = await zipEntry.async("uint8array");
    cleanZip.file(normalized, content);
    keptFiles++;
  }

  if (keptFiles === 0) {
    throw new Error("No valid project files found inside the ZIP archive.");
  }

  const blob = await cleanZip.generateAsync({ type: "blob" });
  return new File([blob], file.name, { type: "application/zip" });
}