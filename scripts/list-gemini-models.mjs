import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

function loadEnvLocal() {
  if (process.env.GEMINI_API_KEY) return;
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawValue = trimmed.slice(eqIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function supportsImageGenerateContent(model) {
  const actions = Array.isArray(model.supportedActions)
    ? model.supportedActions
    : [];
  if (!actions.includes("generateContent")) {
    return false;
  }

  const shortName = (model.name ?? "").replace(/^models\//, "").toLowerCase();
  if (!shortName.startsWith("gemini-")) {
    return false;
  }

  const nonVisionHints = [
    "embedding",
    "aqa",
    "tts",
    "native-audio",
    "imagen",
    "veo",
    "lyria",
  ];
  return !nonVisionHints.some((hint) => shortName.includes(hint));
}

async function main() {
  loadEnvLocal();

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your-google-gemini-api-key") {
    console.error(
      "Error: GEMINI_API_KEY is missing or still a placeholder in .env.local."
    );
    process.exit(1);
  }

  const ai = new GoogleGenAI({ apiKey });
  const pager = await ai.models.list();
  const names = new Set();

  for await (const model of pager) {
    if (supportsImageGenerateContent(model) && model.name) {
      names.add(model.name.replace(/^models\//, ""));
    }
  }

  for (const name of [...names].sort()) {
    console.log(name);
  }
}

main().catch((err) => {
  const message =
    err instanceof Error ? err.message : "Failed to list Gemini models.";
  console.error("Error:", message);
  process.exit(1);
});
