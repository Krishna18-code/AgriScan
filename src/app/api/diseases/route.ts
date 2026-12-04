import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveSupportedLocale } from "@/i18n/locales";
import {
  getGeminiClient,
  getGeminiModelName,
  GeminiServiceError,
  mapGeminiError,
} from "@/lib/gemini/client";
import {
  buildDiseaseSystemInstruction,
  buildDiseaseUserPrompt,
} from "@/lib/gemini/prompts";
import {
  diseaseGeminiSchema,
  DiseaseEntryResponseSchema,
} from "@/lib/gemini/schemas";
import {
  checkInMemoryRateLimit,
  getClientIpFromHeaders,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const DiseaseRequestSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, "Please type a plant disease or pest name.")
    .max(80, "Search text is too long (max 80 characters)."),
  plantType: z
    .enum([
      "all",
      "vegetable",
      "fruit",
      "cereal",
      "flower",
      "tree",
      "herb",
    ])
    .default("all"),
  locale: z.string().trim().max(10).default("en"),
});

const GEMINI_TIMEOUT_MS = 45_000;

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rate = checkInMemoryRateLimit(`diseases:${ip}`, 20, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many disease searches right now. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        retryable: true,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request format. Please try again.", retryable: false },
      { status: 400 }
    );
  }

  const parsed = DiseaseRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Please enter a valid disease or pest name.",
        retryable: false,
      },
      { status: 400 }
    );
  }

  const { query, plantType } = parsed.data;
  const locale = resolveSupportedLocale(parsed.data.locale);

  try {
    const ai = getGeminiClient();
    const model = getGeminiModelName();

    const aiPromise = ai.models.generateContent({
      model,
      contents: [{ text: buildDiseaseUserPrompt(query, plantType, locale) }],
      config: {
        systemInstruction: buildDiseaseSystemInstruction(locale),
        responseMimeType: "application/json",
        responseSchema: diseaseGeminiSchema,
        temperature: 0.2,
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("timeout")), GEMINI_TIMEOUT_MS);
    });

    const response = await Promise.race([aiPromise, timeoutPromise]);
    const rawText = response.text?.trim();
    if (!rawText) {
      throw new GeminiServiceError(
        "The plant AI sent back an empty reply. Please try again.",
        502,
        true
      );
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawText);
    } catch {
      throw new GeminiServiceError(
        "Could not read the AI disease guide cleanly. Please try again.",
        502,
        true
      );
    }

    const validated = DiseaseEntryResponseSchema.safeParse(rawJson);
    if (!validated.success) {
      throw new GeminiServiceError(
        "The AI disease guide was incomplete. Please try again.",
        502,
        true
      );
    }

    if (!validated.data.is_valid_topic) {
      return NextResponse.json(
        {
          error:
            validated.data.error_message ||
            "Please enter a plant disease, pest, or leaf problem (for example: Early Blight, Aphids, or Powdery Mildew).",
          retryable: false,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      query,
      plantType,
      locale,
      generatedAt: new Date().toISOString(),
      entry: validated.data,
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    console.error("Diseases API error:", mapped.status, mapped.message);
    return NextResponse.json(
      { error: mapped.message, retryable: mapped.retryable },
      { status: mapped.status }
    );
  }
}
