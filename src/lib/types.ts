import { z } from "zod";

export type PortfolioThemeId = "editorial" | "noir" | "bento";

export const LanguageStatSchema = z.object({
  name: z.string(),
  count: z.number(),
  percentage: z.number(),
});

export type LanguageStat = z.infer<typeof LanguageStatSchema>;

export const ProjectItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  fullName: z.string(),
  description: z.string(),
  impactSummary: z.string(),
  highlights: z.array(z.string()),
  htmlUrl: z.string(),
  homepage: z.string(),
  language: z.string(),
  stars: z.number(),
  forks: z.number(),
  topics: z.array(z.string()),
  updatedAt: z.string(),
  featured: z.boolean(),
  readmeSnippet: z.string(),
});

export type ProjectItem = z.infer<typeof ProjectItemSchema>;

export const PortfolioProfileSchema = z.object({
  username: z.string(),
  name: z.string(),
  headline: z.string(),
  bio: z.string(),
  avatarUrl: z.string(),
  location: z.string(),
  company: z.string(),
  blog: z.string(),
  twitterUsername: z.string(),
  email: z.string(),
  githubUrl: z.string(),
  followers: z.number(),
  publicRepos: z.number(),
  topLanguages: z.array(LanguageStatSchema),
});

export type PortfolioProfile = z.infer<typeof PortfolioProfileSchema>;

export interface PortfolioData {
  profile: PortfolioProfile;
  projects: ProjectItem[];
  theme: PortfolioThemeId;
  generatedWithAI: boolean;
}

export const GithubRequestSchema = z.object({
  username: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@/, ""))
    .refine(
      (v) => /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(v),
      "Informe um @username válido do GitHub."
    ),
  githubToken: z.string().trim().optional(),
  geminiApiKey: z.string().trim().optional(),
});

export const AIEnhancementOutputSchema = z.object({
  headline: z.string(),
  bio: z.string(),
  projects: z.array(
    z.object({
      name: z.string(),
      impactSummary: z.string(),
      highlights: z.array(z.string()).max(4),
    })
  ),
});
