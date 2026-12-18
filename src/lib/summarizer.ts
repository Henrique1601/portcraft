import {
  AIEnhancementOutputSchema,
  type PortfolioProfile,
  type ProjectItem,
} from "./types";

/**
 * Strips markdown badges, HTML tags, and headings to extract clean prose and bullet highlights.
 */
export function extractReadmeInsights(readme: string): {
  snippet: string;
  bullets: string[];
} {
  if (!readme) return { snippet: "", bullets: [] };

  const cleaned = readme
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  const lines = cleaned
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const proseLines: string[] = [];
  const bullets: string[] = [];

  for (const line of lines) {
    if (line.startsWith("#") || line.startsWith("---") || line.startsWith("===")) {
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      const item = line.replace(/^[-*+]\s+/, "").replace(/[`*_]/g, "").trim();
      if (item.length > 12 && item.length < 140 && bullets.length < 3) {
        bullets.push(item);
      }
      continue;
    }
    if (line.length > 25 && !line.startsWith("|") && proseLines.length < 3) {
      proseLines.push(line.replace(/[`*_]/g, ""));
    }
  }

  const snippet = proseLines.join(" ").slice(0, 240).trim();
  return { snippet, bullets };
}

/**
 * Generates an impact-oriented summary without requiring an external LLM key.
 */
export function buildHeuristicImpactSummary(
  repo: Pick<
    ProjectItem,
    "name" | "description" | "language" | "stars" | "forks" | "topics" | "homepage"
  >,
  readmeSnippet: string
): { impactSummary: string; highlights: string[] } {
  const baseDesc = repo.description?.trim() || readmeSnippet;
  const stackLabel = repo.language ? `em ${repo.language}` : "multi-stack";

  let impactSummary = "";
  if (baseDesc) {
    impactSummary = `${baseDesc.replace(/\.$/, "")}. Desenvolvido ${stackLabel}`;
    if (repo.stars >= 10) {
      impactSummary += ` com ${repo.stars} estrelas na comunidade`;
    }
    if (repo.homepage) {
      impactSummary += " e deploy público ativo";
    }
    impactSummary += ".";
  } else {
    impactSummary = `Projeto ${stackLabel} estruturado para resolver fluxos reais com foco em clareza de código e manutenção.`;
  }

  const highlights: string[] = [];
  if (repo.language) highlights.push(`Stack principal: ${repo.language}`);
  if (repo.topics.length > 0) {
    highlights.push(`Domínio: ${repo.topics.slice(0, 3).join(", ")}`);
  }
  if (repo.stars > 0 || repo.forks > 0) {
    highlights.push(`Tração: ${repo.stars}★ e ${repo.forks} forks`);
  } else if (repo.homepage) {
    highlights.push("Aplicação publicada com demo acessível");
  }

  return { impactSummary, highlights: highlights.slice(0, 3) };
}

/**
 * Optionally enhances profile headline, bio, and project impact summaries using Gemini API
 * with strict Zod validation (TypeSafe AI) and safe fallback.
 */
export async function enhancePortfolioWithGemini(
  profile: PortfolioProfile,
  projects: ProjectItem[],
  apiKey?: string
): Promise<{
  headline: string;
  bio: string;
  projects: ProjectItem[];
  usedAI: boolean;
}> {
  const key = apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (!key || projects.length === 0) {
    return {
      headline: profile.headline,
      bio: profile.bio,
      projects,
      usedAI: false,
    };
  }

  const topProjects = projects.slice(0, 6).map((p) => ({
    name: p.name,
    description: p.description,
    language: p.language,
    stars: p.stars,
    topics: p.topics.slice(0, 5),
    readmeSnippet: p.readmeSnippet.slice(0, 200),
  }));

  const prompt = [
    "Você é um Tech Recruiter e Staff Engineer redigindo um portfólio técnico em Português (BR).",
    "Reescreva a headline, uma bio curta (máx 2 frases) e o impacto de cada projeto abaixo com foco em resultado, problema resolvido e arquitetura.",
    "Não invente métricas ou tecnologias que não estejam nos dados.",
    `Perfil: ${JSON.stringify({
      name: profile.name,
      bio: profile.bio,
      topLanguages: profile.topLanguages.slice(0, 4).map((l) => l.name),
    })}`,
    `Repositórios: ${JSON.stringify(topProjects)}`,
    'Retorne JSON estrito no formato: {"headline": string, "bio": string, "projects": [{"name": string, "impactSummary": string, "highlights": string[]}]}',
  ].join("\n");

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        key
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const payload = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Empty Gemini response");
    }

    const parsed = AIEnhancementOutputSchema.parse(JSON.parse(rawText));
    const enhancedMap = new Map(
      parsed.projects.map((item) => [item.name.toLowerCase(), item])
    );

    const updatedProjects = projects.map((project) => {
      const match = enhancedMap.get(project.name.toLowerCase());
      if (!match) return project;
      return {
        ...project,
        impactSummary: match.impactSummary || project.impactSummary,
        highlights:
          match.highlights.length > 0 ? match.highlights : project.highlights,
      };
    });

    return {
      headline: parsed.headline || profile.headline,
      bio: parsed.bio || profile.bio,
      projects: updatedProjects,
      usedAI: true,
    };
  } catch {
    return {
      headline: profile.headline,
      bio: profile.bio,
      projects,
      usedAI: false,
    };
  }
}
