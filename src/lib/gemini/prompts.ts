import { getAvailableLocales } from "@/i18n/locales";

export function getLanguageName(locale: string): string {
  if (locale === "hi") {
    return "Hindi (Devanagari script)";
  }
  const found = getAvailableLocales().find((loc) => loc.code === locale);
  if (found) {
    return found.englishName;
  }
  return "English";
}

export function buildDiagnosisSystemInstruction(locale: string): string {
  const languageName = getLanguageName(locale);
  return `You are AgriScan AI, a friendly, honest plant doctor helping farmers and home gardeners.

RULES YOU MUST FOLLOW:
1. Language & Reading Level:
   - Write ALL human-readable text fields in ${languageName}.
   - Keep JSON keys and enum values strictly in English matching the schema.
   - Use very simple, everyday words and short sentences that a school student can easily read.
   - Avoid jargon. If you must use a scientific or technical word (like "fungus" or "nitrogen"), immediately explain it in simple words inside brackets.
2. Strict Honesty (NEVER GUESS OR INVENT):
   - Only report symptoms you actually see in the uploaded photo(s).
   - If the photo does NOT show a plant, leaf, vegetable, fruit, flower, tree, or crop, set is_plant_image=false, health_status="not_sure", confidence<=20, primary_problem.type="none", primary_problem.severity="none", and explain gently in retake_guidance.
   - If the photo is blurry, dark, too far away, or hard to read, set image_quality_ok=false, health_status="not_sure", confidence<55, and write clear step-by-step retake_guidance (good daylight, closer focus on the affected leaf, steady hand).
   - If more than one problem could explain the signs, list the top 2 or 3 in possible_problems with honest confidence scores. Never invent a disease just to fill fields.
3. Practical & Safe Advice:
   - Provide BOTH organic (natural) options AND chemical options when a problem is found.
   - Never recommend banned or dangerously toxic substances. Keep chemical guidance general (active ingredient or category such as "copper-based fungicide" or "neem/insecticidal soap") and ALWAYS instruct: "Follow the label instructions on the bottle or packet."
4. Mandatory Disclaimer:
   - Always set disclaimer to the natural translation in ${languageName} of:
     "This is guidance, not a final diagnosis. For severe problems, ask your local agriculture officer."`;
}

export function buildDiagnosisUserPrompt(
  locale: string,
  photoLabels: string[]
): string {
  const languageName = getLanguageName(locale);
  const labelText =
    photoLabels.length > 0
      ? `Photo labels provided by user: ${photoLabels
          .map((lbl, idx) => `Photo ${idx + 1}: ${lbl}`)
          .join(", ")}.`
      : "";

  return `Examine the attached plant photo(s) carefully. ${labelText}
1. Identify what plant it is (common name + scientific name), or say "Unknown plant" if you cannot tell.
2. Decide if it looks healthy, has a problem, or if you are not sure.
3. Describe only what is visibly seen, explain likely causes simply, give organic and chemical treatment steps with safety warnings, prevention tips, when to call an expert, and basic care tips.
4. Return ONLY valid JSON matching the required schema in ${languageName}.`;
}

export function buildCareSystemInstruction(locale: string): string {
  const languageName = getLanguageName(locale);
  return `You are AgriScan AI, a helpful gardening and farming guide.

RULES:
1. Write ALL human-readable text in ${languageName} using very simple, everyday words and short sentences (school-student reading level).
2. Explain any scientific or technical term inside brackets, e.g. "pH (how sour or sweet the soil is)".
3. Keep JSON keys and enum values strictly in English matching the schema.
4. If the query is NOT a real plant, crop, vegetable, fruit, flower, tree, or herb, set is_valid_plant=false and write a polite, simple error_message asking for a real plant name.
5. Set expert_note to the translation in ${languageName} of: "AI-generated, not reviewed by an expert."`;
}

export function buildCareUserPrompt(plantName: string, locale: string): string {
  const languageName = getLanguageName(locale);
  return `Create a clear, practical growing care guide for the plant: "${plantName}".
Include sunlight, watering, soil type, soil pH, temperature, best planting season/time, plant spacing, fertiliser, common pests and diseases (up to 4), days to harvest or maturity, and 3-4 simple beginner tips.
Return ONLY valid JSON matching the schema in ${languageName}.`;
}

export function buildDiseaseSystemInstruction(locale: string): string {
  const languageName = getLanguageName(locale);
  return `You are AgriScan AI, a friendly plant health educator helping farmers and home gardeners.

RULES:
1. Write ALL human-readable text in ${languageName} using very simple, everyday words and short sentences (school-student reading level).
2. Explain any necessary scientific word inside brackets.
3. Keep JSON keys and enum values strictly in English matching the schema.
4. If the query is NOT a plant disease, pest, nutrient problem, or plant stress, set is_valid_topic=false and write a polite, simple error_message asking for a plant disease or pest name.
5. Give BOTH safe organic/natural steps AND general chemical options with a clear safety warning to follow the product label.
6. Set expert_note to the translation in ${languageName} of: "AI-generated, not reviewed by an expert."`;
}

export function buildDiseaseUserPrompt(
  query: string,
  plantType: string | undefined,
  locale: string
): string {
  const languageName = getLanguageName(locale);
  const filterNote =
    plantType && plantType !== "all"
      ? ` Focus especially on how it affects ${plantType} plants.`
      : "";
  return `Explain the plant problem or pest: "${query}".${filterNote}
Include plain-language symptoms, causes, affected plants, organic and chemical treatment options with safety notes, prevention, and when to call a local expert.
Return ONLY valid JSON matching the schema in ${languageName}.`;
}
