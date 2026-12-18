import {
  buildHeuristicImpactSummary,
  enhancePortfolioWithGemini,
  extractReadmeInsights,
} from "./summarizer";
import type {
  LanguageStat,
  PortfolioData,
  PortfolioProfile,
  ProjectItem,
} from "./types";

interface GithubUserRaw {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  twitter_username: string | null;
  email: string | null;
  html_url: string;
  followers: number;
  public_repos: number;
}

interface GithubRepoRaw {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  updated_at: string;
  fork: boolean;
  archived: boolean;
}

export class GithubApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "GithubApiError";
    this.status = status;
  }
}

function buildHeaders(token?: string, raw = false): HeadersInit {
  const headers: Record<string, string> = {
    Accept: raw
      ? "application/vnd.github.raw+json"
      : "application/vnd.github+json",
    "User-Agent": "PortCraft-Portfolio-Builder",
  };
  const resolvedToken = token?.trim() || process.env.GITHUB_TOKEN?.trim();
  if (resolvedToken) {
    headers.Authorization = `Bearer ${resolvedToken}`;
  }
  return headers;
}

function computeTopLanguages(repos: GithubRepoRaw[]): LanguageStat[] {
  const counts = new Map<string, number>();
  let total = 0;
  for (const repo of repos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    total += 1;
  }
  if (total === 0) return [];
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }));
}

function scoreRepo(repo: GithubRepoRaw): number {
  const daysSinceUpdate =
    (Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24);
  const recencyBonus = Math.max(0, 30 - Math.min(30, daysSinceUpdate / 6));
  return (
    repo.stargazers_count * 4 +
    repo.forks_count * 2 +
    (repo.homepage ? 12 : 0) +
    (repo.description ? 6 : 0) +
    recencyBonus
  );
}

async function fetchReadme(
  fullName: string,
  token?: string
): Promise<string> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${fullName}/readme`,
      {
        headers: buildHeaders(token, true),
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return "";
    const text = await res.text();
    return text.slice(0, 6000);
  } catch {
    return "";
  }
}

export async function fetchGithubPortfolio(params: {
  username: string;
  githubToken?: string;
  geminiApiKey?: string;
}): Promise<PortfolioData> {
  const { username, githubToken, geminiApiKey } = params;

  const userRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}`,
    {
      headers: buildHeaders(githubToken),
      signal: AbortSignal.timeout(8000),
    }
  );

  if (userRes.status === 404) {
    throw new GithubApiError(
      `Usuário "${username}" não encontrado no GitHub.`,
      404
    );
  }
  if (userRes.status === 403 || userRes.status === 429) {
    throw new GithubApiError(
      "Limite da API pública do GitHub atingido. Informe um GitHub Token opcional para continuar.",
      429
    );
  }
  if (!userRes.ok) {
    throw new GithubApiError(
      `Erro ao consultar perfil no GitHub (HTTP ${userRes.status}).`,
      502
    );
  }

  const user = (await userRes.json()) as GithubUserRaw;

  const reposRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(
      username
    )}/repos?sort=updated&per_page=30&type=owner`,
    {
      headers: buildHeaders(githubToken),
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!reposRes.ok) {
    throw new GithubApiError(
      `Erro ao listar repositórios de "${username}" (HTTP ${reposRes.status}).`,
      502
    );
  }

  const rawRepos = (await reposRes.json()) as GithubRepoRaw[];
  const ownRepos = rawRepos.filter((r) => !r.fork && !r.archived);
  const candidateRepos = (ownRepos.length > 0 ? ownRepos : rawRepos)
    .slice()
    .sort((a, b) => scoreRepo(b) - scoreRepo(a))
    .slice(0, 8);

  const readmeResults = await Promise.allSettled(
    candidateRepos.map((repo) => fetchReadme(repo.full_name, githubToken))
  );

  const projects: ProjectItem[] = candidateRepos.map((repo, idx) => {
    const readme =
      readmeResults[idx]?.status === "fulfilled" ? readmeResults[idx].value : "";
    const { snippet, bullets } = extractReadmeInsights(readme);
    const heuristic = buildHeuristicImpactSummary(
      {
        name: repo.name,
        description: repo.description ?? "",
        language: repo.language ?? "",
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        topics: repo.topics ?? [],
        homepage: repo.homepage ?? "",
      },
      snippet
    );

    return {
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description ?? "",
      impactSummary: heuristic.impactSummary,
      highlights: bullets.length > 0 ? bullets : heuristic.highlights,
      htmlUrl: repo.html_url,
      homepage: repo.homepage ?? "",
      language: repo.language ?? "Outro",
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      topics: repo.topics ?? [],
      updatedAt: repo.updated_at,
      featured: idx < 4,
      readmeSnippet: snippet,
    };
  });

  const topLanguages = computeTopLanguages(
    ownRepos.length > 0 ? ownRepos : rawRepos
  );
  const primaryLang = topLanguages[0]?.name;

  const profile: PortfolioProfile = {
    username: user.login,
    name: user.name?.trim() || user.login,
    headline: primaryLang
      ? `Software Engineer · ${primaryLang} & Open Source`
      : "Software Engineer & Builder",
    bio:
      user.bio?.trim() ||
      `Desenvolvedor(a) com ${user.public_repos} repositórios públicos no GitHub, focado(a) em construir software limpo e escalável.`,
    avatarUrl: user.avatar_url,
    location: user.location?.trim() || "",
    company: user.company?.trim() || "",
    blog: user.blog?.trim() || "",
    twitterUsername: user.twitter_username?.trim() || "",
    email: user.email?.trim() || "",
    githubUrl: user.html_url,
    followers: user.followers,
    publicRepos: user.public_repos,
    topLanguages,
  };

  const enhanced = await enhancePortfolioWithGemini(
    profile,
    projects,
    geminiApiKey
  );

  return {
    profile: {
      ...profile,
      headline: enhanced.headline,
      bio: enhanced.bio,
    },
    projects: enhanced.projects,
    theme: "editorial",
    generatedWithAI: enhanced.usedAI,
  };
}
