import { Type, type Schema } from "@google/genai";
import { z } from "zod";

export const PlantTypeEnum = z.enum([
  "vegetable",
  "fruit",
  "cereal",
  "flower",
  "tree",
  "herb",
  "other",
]);

export const HealthStatusEnum = z.enum([
  "healthy",
  "problem_found",
  "not_sure",
]);

export const ProblemTypeEnum = z.enum([
  "fungal",
  "bacterial",
  "viral",
  "pest",
  "nutrient_deficiency",
  "water_stress",
  "other",
  "none",
]);

export const PossibleProblemTypeEnum = z.enum([
  "fungal",
  "bacterial",
  "viral",
  "pest",
  "nutrient_deficiency",
  "water_stress",
  "other",
]);

export const SeverityEnum = z.enum(["low", "medium", "high", "none"]);

export const DiagnosisResponseSchema = z.object({
  is_plant_image: z.boolean(),
  image_quality_ok: z.boolean(),
  retake_guidance: z.string(),
  plant_common_name: z.string().min(1),
  plant_scientific_name: z.string().min(1),
  plant_type: PlantTypeEnum,
  health_status: HealthStatusEnum,
  confidence: z.number().int().min(0).max(100),
  summary_simple: z.string().min(1),
  primary_problem: z.object({
    name: z.string().min(1),
    type: ProblemTypeEnum,
    severity: SeverityEnum,
    confidence: z.number().int().min(0).max(100),
    visible_symptoms: z.array(z.string()),
    likely_causes: z.array(z.string()),
  }),
  possible_problems: z
    .array(
      z.object({
        name: z.string().min(1),
        type: PossibleProblemTypeEnum,
        confidence: z.number().int().min(0).max(100),
        short_reason: z.string().min(1),
      })
    )
    .max(3),
  treatment: z.object({
    immediate_actions: z.array(z.string()),
    organic_options: z.array(
      z.object({
        title: z.string().min(1),
        steps: z.array(z.string().min(1)),
      })
    ),
    chemical_options: z.array(
      z.object({
        title: z.string().min(1),
        how_to_use: z.string().min(1),
        safety_note: z.string().min(1),
      })
    ),
    chemical_safety_warning: z.string().min(1),
  }),
  prevention_tips: z.array(z.string()),
  when_to_call_expert: z.array(z.string()),
  care_quick_tips: z.object({
    sunlight: z.string().min(1),
    water: z.string().min(1),
    soil: z.string().min(1),
  }),
  disclaimer: z.string().min(1),
});

export type DiagnosisResult = z.infer<typeof DiagnosisResponseSchema>;

export const PlantCareResponseSchema = z.object({
  is_valid_plant: z.boolean(),
  error_message: z.string(),
  common_name: z.string().min(1),
  scientific_name: z.string().min(1),
  plant_type: PlantTypeEnum,
  summary_simple: z.string().min(1),
  sunlight: z.string().min(1),
  water: z.string().min(1),
  soil_type: z.string().min(1),
  soil_ph: z.string().min(1),
  temperature: z.string().min(1),
  season_best_time: z.string().min(1),
  spacing: z.string().min(1),
  fertiliser: z.string().min(1),
  common_pests_and_diseases: z.array(
    z.object({
      name: z.string().min(1),
      quick_sign: z.string().min(1),
      quick_tip: z.string().min(1),
    })
  ),
  days_to_harvest: z.string().min(1),
  simple_tips: z.array(z.string().min(1)),
  expert_note: z.string().min(1),
});

export type PlantCareGuide = z.infer<typeof PlantCareResponseSchema>;

export const DiseaseEntryResponseSchema = z.object({
  is_valid_topic: z.boolean(),
  error_message: z.string(),
  disease_name: z.string().min(1),
  problem_type: PossibleProblemTypeEnum,
  severity_typical: z.enum(["low", "medium", "high"]),
  affected_plant_types: z.array(PlantTypeEnum),
  affected_plants: z.array(z.string().min(1)),
  summary_simple: z.string().min(1),
  symptoms: z.array(z.string().min(1)),
  causes: z.array(z.string().min(1)),
  organic_treatment: z.array(
    z.object({
      title: z.string().min(1),
      steps: z.array(z.string().min(1)),
    })
  ),
  chemical_treatment: z.array(
    z.object({
      title: z.string().min(1),
      how_to_use: z.string().min(1),
      safety_note: z.string().min(1),
    })
  ),
  chemical_safety_warning: z.string().min(1),
  prevention: z.array(z.string().min(1)),
  when_to_call_expert: z.array(z.string().min(1)),
  expert_note: z.string().min(1),
});

export type DiseaseGuide = z.infer<typeof DiseaseEntryResponseSchema>;

export const diseaseGeminiSchema: Schema = {
  type: Type.OBJECT,
  required: [
    "is_valid_topic",
    "error_message",
    "disease_name",
    "problem_type",
    "severity_typical",
    "affected_plant_types",
    "affected_plants",
    "summary_simple",
    "symptoms",
    "causes",
    "organic_treatment",
    "chemical_treatment",
    "chemical_safety_warning",
    "prevention",
    "when_to_call_expert",
    "expert_note",
  ],
  properties: {
    is_valid_topic: {
      type: Type.BOOLEAN,
      description:
        "True if the query is a real plant disease, pest, nutrient deficiency, or plant stress; false otherwise.",
    },
    error_message: { type: Type.STRING },
    disease_name: { type: Type.STRING },
    problem_type: {
      type: Type.STRING,
      enum: [
        "fungal",
        "bacterial",
        "viral",
        "pest",
        "nutrient_deficiency",
        "water_stress",
        "other",
      ],
    },
    severity_typical: {
      type: Type.STRING,
      enum: ["low", "medium", "high"],
    },
    affected_plant_types: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        enum: [
          "vegetable",
          "fruit",
          "cereal",
          "flower",
          "tree",
          "herb",
          "other",
        ],
      },
    },
    affected_plants: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    summary_simple: { type: Type.STRING },
    symptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    causes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    organic_treatment: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["title", "steps"],
        properties: {
          title: { type: Type.STRING },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
    chemical_treatment: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["title", "how_to_use", "safety_note"],
        properties: {
          title: { type: Type.STRING },
          how_to_use: { type: Type.STRING },
          safety_note: { type: Type.STRING },
        },
      },
    },
    chemical_safety_warning: { type: Type.STRING },
    prevention: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    when_to_call_expert: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    expert_note: {
      type: Type.STRING,
      description:
        "Natural translation of: AI-generated, not reviewed by an expert.",
    },
  },
};

export const plantCareGeminiSchema: Schema = {
  type: Type.OBJECT,
  required: [
    "is_valid_plant",
    "error_message",
    "common_name",
    "scientific_name",
    "plant_type",
    "summary_simple",
    "sunlight",
    "water",
    "soil_type",
    "soil_ph",
    "temperature",
    "season_best_time",
    "spacing",
    "fertiliser",
    "common_pests_and_diseases",
    "days_to_harvest",
    "simple_tips",
    "expert_note",
  ],
  properties: {
    is_valid_plant: {
      type: Type.BOOLEAN,
      description:
        "True if the input refers to a real plant, crop, vegetable, fruit, flower, tree, or herb; false if invalid or unrelated.",
    },
    error_message: {
      type: Type.STRING,
      description:
        "Friendly message if is_valid_plant is false; empty string otherwise.",
    },
    common_name: { type: Type.STRING },
    scientific_name: { type: Type.STRING },
    plant_type: {
      type: Type.STRING,
      enum: ["vegetable", "fruit", "cereal", "flower", "tree", "herb", "other"],
    },
    summary_simple: { type: Type.STRING },
    sunlight: { type: Type.STRING },
    water: { type: Type.STRING },
    soil_type: { type: Type.STRING },
    soil_ph: { type: Type.STRING },
    temperature: { type: Type.STRING },
    season_best_time: { type: Type.STRING },
    spacing: { type: Type.STRING },
    fertiliser: { type: Type.STRING },
    common_pests_and_diseases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["name", "quick_sign", "quick_tip"],
        properties: {
          name: { type: Type.STRING },
          quick_sign: { type: Type.STRING },
          quick_tip: { type: Type.STRING },
        },
      },
    },
    days_to_harvest: { type: Type.STRING },
    simple_tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    expert_note: {
      type: Type.STRING,
      description:
        "Natural translation of: AI-generated, not reviewed by an expert.",
    },
  },
};

export const diagnosisGeminiSchema: Schema = {
  type: Type.OBJECT,
  required: [
    "is_plant_image",
    "image_quality_ok",
    "retake_guidance",
    "plant_common_name",
    "plant_scientific_name",
    "plant_type",
    "health_status",
    "confidence",
    "summary_simple",
    "primary_problem",
    "possible_problems",
    "treatment",
    "prevention_tips",
    "when_to_call_expert",
    "care_quick_tips",
    "disclaimer",
  ],
  properties: {
    is_plant_image: {
      type: Type.BOOLEAN,
      description:
        "True if the photo clearly shows a plant, leaf, vegetable, fruit, flower, tree, stem, or crop; false otherwise.",
    },
    image_quality_ok: {
      type: Type.BOOLEAN,
      description:
        "True if lighting, focus, and framing allow reliable observation; false if blurry, dark, too far, or obstructed.",
    },
    retake_guidance: {
      type: Type.STRING,
      description:
        "Simple, encouraging instructions on how to take a clearer photo when image_quality_ok is false or confidence < 60; empty string otherwise.",
    },
    plant_common_name: {
      type: Type.STRING,
      description:
        "Everyday name of the plant in the requested language, or Unknown plant if unsure.",
    },
    plant_scientific_name: {
      type: Type.STRING,
      description:
        "Botanical scientific name (e.g. Solanum lycopersicum), or Unknown if unsure.",
    },
    plant_type: {
      type: Type.STRING,
      enum: ["vegetable", "fruit", "cereal", "flower", "tree", "herb", "other"],
    },
    health_status: {
      type: Type.STRING,
      enum: ["healthy", "problem_found", "not_sure"],
    },
    confidence: {
      type: Type.INTEGER,
      description: "Overall honesty confidence score from 0 to 100.",
    },
    summary_simple: {
      type: Type.STRING,
      description:
        "1-2 short everyday sentences summarizing what was found at a school-student reading level.",
    },
    primary_problem: {
      type: Type.OBJECT,
      required: [
        "name",
        "type",
        "severity",
        "confidence",
        "visible_symptoms",
        "likely_causes",
      ],
      properties: {
        name: {
          type: Type.STRING,
          description:
            "Plain-language problem name, or None if healthy or not sure.",
        },
        type: {
          type: Type.STRING,
          enum: [
            "fungal",
            "bacterial",
            "viral",
            "pest",
            "nutrient_deficiency",
            "water_stress",
            "other",
            "none",
          ],
        },
        severity: {
          type: Type.STRING,
          enum: ["low", "medium", "high", "none"],
        },
        confidence: {
          type: Type.INTEGER,
          description: "0 to 100.",
        },
        visible_symptoms: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        likely_causes: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    },
    possible_problems: {
      type: Type.ARRAY,
      description:
        "Top 1 to 3 possible problems ordered by confidence when a problem is suspected or uncertain; empty array if clearly healthy or not a plant.",
      items: {
        type: Type.OBJECT,
        required: ["name", "type", "confidence", "short_reason"],
        properties: {
          name: { type: Type.STRING },
          type: {
            type: Type.STRING,
            enum: [
              "fungal",
              "bacterial",
              "viral",
              "pest",
              "nutrient_deficiency",
              "water_stress",
              "other",
            ],
          },
          confidence: { type: Type.INTEGER },
          short_reason: { type: Type.STRING },
        },
      },
    },
    treatment: {
      type: Type.OBJECT,
      required: [
        "immediate_actions",
        "organic_options",
        "chemical_options",
        "chemical_safety_warning",
      ],
      properties: {
        immediate_actions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        organic_options: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["title", "steps"],
            properties: {
              title: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
        chemical_options: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["title", "how_to_use", "safety_note"],
            properties: {
              title: { type: Type.STRING },
              how_to_use: { type: Type.STRING },
              safety_note: { type: Type.STRING },
            },
          },
        },
        chemical_safety_warning: {
          type: Type.STRING,
        },
      },
    },
    prevention_tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    when_to_call_expert: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    care_quick_tips: {
      type: Type.OBJECT,
      required: ["sunlight", "water", "soil"],
      properties: {
        sunlight: { type: Type.STRING },
        water: { type: Type.STRING },
        soil: { type: Type.STRING },
      },
    },
    disclaimer: {
      type: Type.STRING,
    },
  },
};
