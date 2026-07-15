import dotenv from "dotenv";
dotenv.config();

import { z } from "zod";

const EnvSchema = z.object({
  MODEL_PROVIDER: z.enum(["gemini", "groq"]),
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
  GEMINI_MODEL: z.string().min(1, "GEMINI_MODEL is required"),
  GROQ_API_KEY: z.string().min(1, "GROQ_API_KEY is required"),
  GROQ_MODEL: z.string().min(1, "GROQ_MODEL is required"),
  PORT: z.string().min(1, "PORT is required"),
  ALLOWED_ORIGIN: z.string().min(1, "ALLOWED_ORIGIN is required"),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables: ${parsed.error.message}`);
}

const raw = parsed.data;

export const env = Object.freeze({
  MODEL_PROVIDER: raw.MODEL_PROVIDER,
  ALLOWED_ORIGIN: raw.ALLOWED_ORIGIN,
  GEMINI_API_KEY: raw.GEMINI_API_KEY,
  GEMINI_MODEL: raw.GEMINI_MODEL,
  GROQ_API_KEY: raw.GROQ_API_KEY,
  GROQ_MODEL: raw.GROQ_MODEL,
  PORT: parseInt(raw.PORT, 10),
});
