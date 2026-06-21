import "server-only";
import { z } from "zod";

const envSchema = z.object({
  GITLAB_TOKEN: z.string().min(1, "GITLAB_TOKEN is required."),
  GITLAB_BASE_URL: z.string().min(1).default("https://gitlab.com/api/v4"),
});

type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;

  const parsed = envSchema.safeParse({
    GITLAB_TOKEN: process.env.GITLAB_TOKEN,
    GITLAB_BASE_URL: process.env.GITLAB_BASE_URL,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => issue.message).join(" "));
  }

  cached = parsed.data;
  return cached;
}
