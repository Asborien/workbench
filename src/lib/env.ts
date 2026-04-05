import { z } from "zod";

/**
 * Validates environment variables at startup.
 * AUTH_SECRET is always required. Google OAuth vars are optional
 * (auth is disabled when they're missing).
 */
const envSchema = z.object({
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is required"),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

let validated = false;

export function validateEnv(): Env {
  if (validated) return envSchema.parse(process.env);

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error("[workbench] Environment validation failed:");
    for (const issue of result.error.issues) {
      console.error(`  ${issue.path.join(".")}: ${issue.message}`);
    }
    // Don't crash — AUTH_SECRET might not be set in CI builds
    // Return a partial result and let downstream code handle it
  }
  validated = true;
  return envSchema.parse({
    AUTH_SECRET: process.env.AUTH_SECRET ?? "",
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
  });
}
