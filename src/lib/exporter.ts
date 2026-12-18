import JSZip from "jszip";
import type { PortfolioData, PortfolioThemeId, ProjectItem } from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

interface ThemeTokens {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  font: string;
}

const THEME_TOKENS: Record<PortfolioThemeId, ThemeTokens> = {
  editorial: {
    bg: "#faf9f6",
    surface: "#ffffff",
    border: "#e7e5e4",
    text: "#18181b",
    muted: "#52525b",
    accent: "#4f46e5",
    accentSoft: "#eef2ff",
    font: "'Inter', system-ui, -apple-system, sans-serif",
  },
  noir: {
    bg: "#090b10",
    surface: "#111520",
    border: "#1f2937",
    text: "#f4f4f5",
    muted: "#9ca3af",
    accent: "#34d399",
    accentSoft: "rgba(52, 211, 153, 0.12)",
    font: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  bento: {
    bg: "#f1f5f9",
    surface: "#ffffff",
    border: "#cbd5e1",
    text: "#0f172a",
    muted: "#475569",
    accent: "#0284c7",
    accentSoft: "#e0f2fe",
    font: "'Inter', system-ui, -apple-system, sans-serif",
  },
};

function renderProjectCard(project: ProjectItem): string {
  const homepageLink = project.homepage
    ? `<a class="btn-link" href="${escapeHtml(
        safeUrl(project.homepage)
      )}" target="_blank" rel="noopener noreferrer">Demo ↗</a>`
    : "";

  const highlightsHtml =
    project.highlights.length > 0
      ? `<ul class="highlights">${project.highlights
          .slice(0, 3)
          .map((h) => `<li>${escapeHtml(h)}</li>`)
          .join("")}</ul>`
      : "";

  const topicsHtml = project.topics
    .slice(0, 4)
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");

  return `
    <article class="card">
      <div class="card-head">
        <h3>${escapeHtml(project.name)}</h3>
        <span class="badge">${escapeHtml(project.language)}</span>
      </div>
      <p class="impact">${escapeHtml(project.impactSummary)}</p>
      ${highlightsHtml}
      <div class="tags">${topicsHtml}</div>
      <div class="card-foot">
        <span class="metrics">★ ${project.stars} · ⑂ ${project.forks}</span>
        <div class="links">
          ${homepageLink}
          <a class="btn-link" href="${escapeHtml(
            project.htmlUrl
          )}" target="_blank" rel="noopener noreferrer">Código ↗</a>
        </div>
      </div>
    </article>
  `;
}

export function generateStaticHtml(data: PortfolioData): string {
  const { profile, projects, theme } = data;
  const tokens = THEME_TOKENS[theme];
  const featured = projects.filter((p) => p.featured);
  const visibleProjects = featured.length > 0 ? featured : projects.slice(0, 4);

  const langBars = profile.topLanguages
    .slice(0, 5)
    .map(
      (lang) =>
        `<span class="lang-pill">${escapeHtml(lang.name)} <strong>${
          lang.percentage
        }%</strong></span>`
    )
    .join("");

  const socialLinks = [
    `<a href="${escapeHtml(
      profile.githubUrl
    )}" target="_blank" rel="noopener noreferrer">GitHub</a>`,
    profile.blog
      ? `<a href="${escapeHtml(
          safeUrl(profile.blog)
        )}" target="_blank" rel="noopener noreferrer">Website</a>`
      : "",
    profile.email
      ? `<a href="mailto:${escapeHtml(profile.email)}">Email</a>`
      : "",
    profile.twitterUsername
      ? `<a href="https://twitter.com/${escapeHtml(
          profile.twitterUsername
        )}" target="_blank" rel="noopener noreferrer">X / Twitter</a>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(profile.name)} — Portfólio Técnico</title>
  <meta name="description" content="${escapeHtml(profile.headline)}" />
  <meta property="og:title" content="${escapeHtml(profile.name)} — Portfólio" />
  <meta property="og:description" content="${escapeHtml(profile.bio)}" />
  <style>
    :root {
      --bg: ${tokens.bg};
      --surface: ${tokens.surface};
      --border: ${tokens.border};
      --text: ${tokens.text};
      --muted: ${tokens.muted};
      --accent: ${tokens.accent};
      --accent-soft: ${tokens.accentSoft};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: ${tokens.font};
      line-height: 1.6;
      padding: 48px 20px;
    }
    .container { max-width: 980px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 32px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 40px;
    }
    .identity { display: flex; gap: 20px; align-items: center; max-width: 640px; }
    .avatar {
      width: 84px;
      height: 84px;
      border-radius: 20px;
      object-fit: cover;
      border: 2px solid var(--border);
    }
    h1 { font-size: 2rem; line-height: 1.2; letter-spacing: -0.02em; }
    .headline { color: var(--accent); font-weight: 600; margin-top: 4px; font-size: 1rem; }
    .bio { color: var(--muted); margin-top: 10px; font-size: 0.96rem; }
    .meta-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; font-size: 0.85rem; color: var(--muted); }
    .social { display: flex; flex-wrap: wrap; gap: 10px; }
    .social a {
      text-decoration: none;
      color: var(--text);
      border: 1px solid var(--border);
      background: var(--surface);
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 0.875rem;
      font-weight: 500;
    }
    .social a:hover { border-color: var(--accent); color: var(--accent); }
    .langs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
    .lang-pill {
      background: var(--accent-soft);
      color: var(--accent);
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.82rem;
    }
    .section-title { font-size: 1.25rem; margin-bottom: 18px; letter-spacing: -0.01em; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
    }
    .card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .card-head h3 { font-size: 1.1rem; word-break: break-word; }
    .badge {
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .impact { color: var(--muted); font-size: 0.92rem; }
    .highlights { padding-left: 18px; color: var(--text); font-size: 0.86rem; display: grid; gap: 4px; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag {
      font-size: 0.75rem;
      color: var(--muted);
      border: 1px solid var(--border);
      padding: 2px 8px;
      border-radius: 6px;
    }
    .card-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 10px;
      border-top: 1px solid var(--border);
      font-size: 0.84rem;
    }
    .metrics { color: var(--muted); }
    .links { display: flex; gap: 12px; }
    .btn-link { color: var(--accent); text-decoration: none; font-weight: 600; }
    .btn-link:hover { text-decoration: underline; }
    footer {
      margin-top: 56px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
      color: var(--muted);
      font-size: 0.82rem;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
  </style>
</head>
<body>
  <main class="container">
    <header>
      <div class="identity">
        <img class="avatar" src="${escapeHtml(
          profile.avatarUrl
        )}" alt="${escapeHtml(profile.name)}" />
        <div>
          <h1>${escapeHtml(profile.name)}</h1>
          <p class="headline">${escapeHtml(profile.headline)}</p>
          <p class="bio">${escapeHtml(profile.bio)}</p>
          <div class="meta-row">
            ${
              profile.location
                ? `<span>📍 ${escapeHtml(profile.location)}</span>`
                : ""
            }
            ${
              profile.company
                ? `<span>🏢 ${escapeHtml(profile.company)}</span>`
                : ""
            }
            <span>📦 ${profile.publicRepos} repositórios</span>
            <span>👥 ${profile.followers} seguidores</span>
          </div>
        </div>
      </div>
      <nav class="social" aria-label="Links sociais">
        ${socialLinks}
      </nav>
    </header>

    ${langBars ? `<section class="langs">${langBars}</section>` : ""}

    <section>
      <h2 class="section-title">Projetos em Destaque</h2>
      <div class="grid">
        ${visibleProjects.map(renderProjectCard).join("")}
      </div>
    </section>

    <footer>
      <span>© ${new Date().getFullYear()} ${escapeHtml(profile.name)}</span>
      <span>Gerado com PortCraft</span>
    </footer>
  </main>
</body>
</html>`;
}

export async function generatePortfolioZip(
  data: PortfolioData
): Promise<Blob> {
  const zip = new JSZip();
  const html = generateStaticHtml(data);

  zip.file("index.html", html);
  zip.file(
    "README.md",
    `# Portfólio de ${data.profile.name}

Gerado automaticamente pelo **PortCraft** a partir do perfil [@${data.profile.username}](${data.profile.githubUrl}).

## Como publicar em 1 minuto

- **GitHub Pages:** Suba o arquivo \`index.html\` em um repositório chamado \`${data.profile.username}.github.io\` e ative o Pages na branch \`main\`.
- **Netlify Drop:** Arraste esta pasta para https://app.netlify.com/drop.
- **Vercel:** Execute \`npx vercel --prod\` dentro desta pasta.
`
  );

  return zip.generateAsync({ type: "blob" });
}
