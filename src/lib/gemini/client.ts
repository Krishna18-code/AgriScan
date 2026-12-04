import { GoogleGenAI } from "@google/genai";

export class GeminiServiceError extends Error {
  status: number;
  retryable: boolean;

  constructor(message: string, status: number, retryable: boolean) {
    super(message);
    this.name = "GeminiServiceError";
    this.status = status;
    this.retryable = retryable;
  }
}

export function getGeminiModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your-google-gemini-api-key") {
    throw new GeminiServiceError(
      "AI service is not set up yet. Please add GEMINI_API_KEY in .env.local and restart the server.",
      503,
      false
    );
  }
  return new GoogleGenAI({ apiKey });
}

export function mapGeminiError(error: unknown): GeminiServiceError {
  if (error instanceof GeminiServiceError) {
    return error;
  }

  const rawMsg =
    error instanceof Error ? error.message : String(error ?? "Unknown error");
  const lower = rawMsg.toLowerCase();

  if (lower.includes("timeout") || lower.includes("aborted")) {
    return new GeminiServiceError(
      "The plant check took too long on the network. Please try again.",
      504,
      true
    );
  }

  if (lower.includes("429") || lower.includes("quota") || lower.includes("resource_exhausted")) {
    return new GeminiServiceError(
      "Too many plant checks right now (AI quota limit reached). Please wait a minute and try again.",
      429,
      true
    );
  }

  if (
    lower.includes("401") ||
    lower.includes("403") ||
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid")
  ) {
    return new GeminiServiceError(
      "The server Gemini API key was rejected. Please check GEMINI_API_KEY in .env.local.",
      502,
      false
    );
  }

  if (lower.includes("404") || lower.includes("not found") || lower.includes("model")) {
    return new GeminiServiceError(
      `The configured Gemini model (${getGeminiModelName()}) is unavailable for this API key. Check GEMINI_MODEL in .env.local.`,
      502,
      false
    );
  }

  return new GeminiServiceError(
    "We could not reach the plant AI service right now. Please try again in a moment.",
    502,
    true
  );
}
