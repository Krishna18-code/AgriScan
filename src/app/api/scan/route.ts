import { NextRequest, NextResponse } from "next/server";
import { resolveSupportedLocale } from "@/i18n/locales";
import {
  getGeminiClient,
  getGeminiModelName,
  GeminiServiceError,
  mapGeminiError,
} from "@/lib/gemini/client";
import {
  buildDiagnosisSystemInstruction,
  buildDiagnosisUserPrompt,
} from "@/lib/gemini/prompts";
import {
  DiagnosisResponseSchema,
  diagnosisGeminiSchema,
} from "@/lib/gemini/schemas";
import { sanitizePlantImage } from "@/lib/image/server-sanitize";
import {
  checkInMemoryRateLimit,
  getClientIpFromHeaders,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX_PHOTOS = 3;
const GEMINI_TIMEOUT_MS = 45_000;

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rate = checkInMemoryRateLimit(`scan:${ip}`, 12, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `You have done many plant checks in a short time. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        retryable: true,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        error: "Could not read the uploaded photos. Please choose your photo(s) again.",
        retryable: true,
      },
      { status: 400 }
    );
  }

  const rawLocale = formData.get("locale");
  const locale = resolveSupportedLocale(
    typeof rawLocale === "string" ? rawLocale : undefined
  );

  const rawFiles = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File);

  if (rawFiles.length === 0 || rawFiles.length > MAX_PHOTOS) {
    return NextResponse.json(
      {
        error: "Please upload between 1 and 3 plant photos.",
        retryable: false,
      },
      { status: 400 }
    );
  }

  const rawLabels = formData
    .getAll("photoLabels")
    .map((entry) => (typeof entry === "string" ? entry.slice(0, 60) : ""));

  const sanitizedParts: Array<{
    inlineData: { data: string; mimeType: "image/jpeg" };
  }> = [];

  for (const file of rawFiles) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const clean = await sanitizePlantImage(buffer);
      sanitizedParts.push({
        inlineData: {
          data: clean.base64Jpeg,
          mimeType: clean.mimeType,
        },
      });
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      const friendly =
        code === "INVALID_IMAGE_SIZE"
          ? "One of the photos is empty or too large (over 5 MB after compression). Please pick a smaller photo."
          : "One of the files is not a readable JPG, PNG, or WebP photo. Please try another photo.";
      return NextResponse.json(
        { error: friendly, retryable: false },
        { status: 400 }
      );
    }
  }

  try {
    const ai = getGeminiClient();
    const model = getGeminiModelName();

    const aiPromise = ai.models.generateContent({
      model,
      contents: [
        ...sanitizedParts,
        { text: buildDiagnosisUserPrompt(locale, rawLabels) },
      ],
      config: {
        systemInstruction: buildDiagnosisSystemInstruction(locale),
        responseMimeType: "application/json",
        responseSchema: diagnosisGeminiSchema,
        temperature: 0.15,
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("timeout")), GEMINI_TIMEOUT_MS);
    });

    const response = await Promise.race([aiPromise, timeoutPromise]);
    const rawText = response.text?.trim();
    if (!rawText) {
      throw new GeminiServiceError(
        "The plant AI sent back an empty answer. Please try again.",
        502,
        true
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      throw new GeminiServiceError(
        "The plant AI reply could not be read cleanly. Please try scanning again.",
        502,
        true
      );
    }

    const validated = DiagnosisResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      throw new GeminiServiceError(
        "The plant AI reply missed required details. Please try scanning again.",
        502,
        true
      );
    }

    return NextResponse.json({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      locale,
      diagnosis: validated.data,
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    console.error("Scan API error:", mapped.status, mapped.message);
    return NextResponse.json(
      {
        error: mapped.message,
        retryable: mapped.retryable,
      },
      { status: mapped.status }
    );
  }
}
