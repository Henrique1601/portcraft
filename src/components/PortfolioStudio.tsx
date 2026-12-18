"use client";

import { useState } from "react";
import {
  AtSign,
  Check,
  Code2,
  Copy,
  Download,
  FileArchive,
  KeyRound,
  Laptop,
  Loader2,
  Smartphone,
  Sparkles,
  Star,
} from "lucide-react";
import { generatePortfolioZip, generateStaticHtml } from "@/lib/exporter";
import type { PortfolioData, PortfolioThemeId } from "@/lib/types";
import { PortfolioPreview } from "./PortfolioPreview";

const THEMES: { id: PortfolioThemeId; label: string; desc: string }[] = [
  { id: "editorial", label: "Editorial", desc: "Claro, limpo e legível" },
  { id: "noir", label: "Terminal Noir", desc: "Escuro & monoespaçado" },
  { id: "bento", label: "Swiss Bento", desc: "Contraste alto & moderno" },
];

const QUICK_EXAMPLES = ["vercel", "gaearon", "shadcn", "sindresorhus"];

export function PortfolioStudio() {
  const [username, setUsername] = useState("");
  const [githubToken, setGithubToken] = useState("");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);

  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);

  async function handleGenerate(targetUsername?: string) {
    const query = (targetUsername ?? username).trim();
    if (!query) {
      setError("Digite um @username do GitHub para gerar o portfólio.");
      return;
    }

    setLoading(true);
    setError(null);
    if (targetUsername) setUsername(targetUsername);

    try {
      const res = await fetch("/api/github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: query,
          githubToken: githubToken || undefined,
          geminiApiKey: geminiApiKey || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Não foi possível carregar este perfil.");
        return;
      }

      setPortfolio(data as PortfolioData);
    } catch {
      setError("Erro de conexão ao consultar a API do GitHub.");
    } finally {
      setLoading(false);
    }
  }

  function updateProfileField(
    field: keyof PortfolioData["profile"],
    value: string
  ) {
    setPortfolio((prev) =>
      prev
        ? {
            ...prev,
            profile: {
              ...prev.profile,
              [field]: value,
            },
          }
        : prev
    );
  }

  function toggleFeatured(projectId: number) {
    setPortfolio((prev) =>
      prev
        ? {
            ...prev,
            projects: prev.projects.map((p) =>
              p.id === projectId ? { ...p, featured: !p.featured } : p
            ),
          }
        : prev
    );
  }

  function updateProjectImpact(projectId: number, impactSummary: string) {
    setPortfolio((prev) =>
      prev
        ? {
            ...prev,
            projects: prev.projects.map((p) =>
              p.id === projectId ? { ...p, impactSummary } : p
            ),
          }
        : prev
    );
  }

  function handleDownloadHtml() {
    if (!portfolio) return;
    const html = generateStaticHtml(portfolio);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${portfolio.profile.username}-portfolio.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDownloadZip() {
    if (!portfolio) return;
    setExportingZip(true);
    try {
      const blob = await generatePortfolioZip(portfolio);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${portfolio.profile.username}-portfolio.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExportingZip(false);
    }
  }

  async function handleCopyHtml() {
    if (!portfolio) return;
    const html = generateStaticHtml(portfolio);
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#090B10]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon.svg"
              alt="PortCraft"
              className="w-9 h-9 rounded-xl border border-indigo-500/30"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-white">
                  PortCraft
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  GitHub → Site
                </span>
              </div>
              <p className="text-xs text-zinc-400 hidden sm:block">
                Lê repositórios, READMEs e gera portfólio estático em 1 clique
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerate();
            }}
            className="flex flex-1 max-w-xl items-center gap-2"
          >
            <div className="relative flex-1">
              <AtSign className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="@username do GitHub (ex: vercel)"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700/80 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              title="Tokens opcionais (GitHub / Gemini)"
              className={`p-2 rounded-xl border text-xs transition ${
                showAdvanced
                  ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-200"
                  : "bg-zinc-900 border-zinc-700/80 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <KeyRound className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium inline-flex items-center gap-2 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Lendo GitHub...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Gerar
                </>
              )}
            </button>
          </form>
        </div>

        {showAdvanced && (
          <div className="border-t border-zinc-800/80 bg-zinc-950/70">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  GitHub Token (opcional — evita rate limit de 60 req/h)
                </label>
                <input
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="ghp_..."
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Gemini API Key (opcional — reescreve resumos com IA)
                </label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="AIza... (sem chave usa motor heurístico local)"
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        )}
      </header>

      {error && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        </div>
      )}

      {/* Main Content */}
      {!portfolio ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-14 flex flex-col justify-center">
          <div className="text-center space-y-5 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono">
              <Code2 className="w-3.5 h-3.5" />
              Pronto para recrutadores · Zero configuração
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Seu GitHub transformado em{" "}
              <span className="text-indigo-400">Portfólio de Impacto</span>.
            </h1>
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">
              Informe seu <code className="text-zinc-200">@username</code> acima.
              O PortCraft analisa seus repositórios, lê os{" "}
              <code className="text-zinc-200">README.md</code>, destaca suas
              linguagens e exporta um site estático limpo em HTML ou ZIP.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-zinc-500">Testar agora com:</span>
              {QUICK_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => handleGenerate(example)}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 transition cursor-pointer"
                >
                  @{example}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-14">
            {[
              {
                step: "01",
                title: "Leitura Direta do GitHub",
                desc: "Coleta perfil, estrelas, linguagens e extrai insights dos READMEs dos principais repositórios.",
              },
              {
                step: "02",
                title: "Edição Ao Vivo & Temas",
                desc: "Personalize headline, bio, projetos em destaque e alterne entre Editorial, Terminal Noir e Bento.",
              },
              {
                step: "03",
                title: "Exportação em 1 Clique",
                desc: "Baixe um HTML único standalone ou um ZIP com README pronto para GitHub Pages, Vercel ou Netlify.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 space-y-2"
              >
                <span className="text-xs font-mono text-indigo-400">
                  PASSO {item.step}
                </span>
                <h2 className="font-semibold text-zinc-100">{item.title}</h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </main>
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Editor */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {/* Theme Selector */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Tema Visual
                </h2>
                {portfolio.generatedWithAI && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    Resumo Gemini AI
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((t) => {
                  const active = portfolio.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setPortfolio((prev) =>
                          prev ? { ...prev, theme: t.id } : prev
                        )
                      }
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? "border-indigo-500 bg-indigo-500/15 text-white"
                          : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <div className="text-xs font-semibold">{t.label}</div>
                      <div className="text-[10px] opacity-75 mt-0.5">
                        {t.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Profile Editor */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Identidade
              </h2>
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Nome
                  </label>
                  <input
                    type="text"
                    value={portfolio.profile.name}
                    onChange={(e) => updateProfileField("name", e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={portfolio.profile.headline}
                    onChange={(e) =>
                      updateProfileField("headline", e.target.value)
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={portfolio.profile.bio}
                    onChange={(e) => updateProfileField("bio", e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Website
                    </label>
                    <input
                      type="text"
                      value={portfolio.profile.blog}
                      onChange={(e) =>
                        updateProfileField("blog", e.target.value)
                      }
                      placeholder="https://..."
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={portfolio.profile.email}
                      onChange={(e) =>
                        updateProfileField("email", e.target.value)
                      }
                      placeholder="voce@dev.io"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Projects Selector & Impact Editor */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Repositórios ({portfolio.projects.length})
                </h2>
                <span className="text-[11px] text-zinc-500">
                  Marque os destaques
                </span>
              </div>

              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {portfolio.projects.map((project) => (
                  <div
                    key={project.id}
                    className={`rounded-xl border p-3 space-y-2 transition ${
                      project.featured
                        ? "border-indigo-500/40 bg-indigo-500/5"
                        : "border-zinc-800 bg-zinc-950/60 opacity-75"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs font-semibold text-zinc-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={project.featured}
                          onChange={() => toggleFeatured(project.id)}
                          className="accent-indigo-500 rounded"
                        />
                        <span className="truncate max-w-[160px]">
                          {project.name}
                        </span>
                      </label>
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                        <Star className="w-3 h-3" />
                        {project.stars}
                      </span>
                    </div>

                    {project.featured && (
                      <textarea
                        rows={2}
                        value={project.impactSummary}
                        onChange={(e) =>
                          updateProjectImpact(project.id, e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300 focus:outline-none focus:border-indigo-500"
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          </aside>

          {/* Right Column: Toolbar + Live Preview */}
          <section className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setViewport("desktop")}
                  className={`px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1.5 transition cursor-pointer ${
                    viewport === "desktop"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("mobile")}
                  className={`px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1.5 transition cursor-pointer ${
                    viewport === "mobile"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Mobile
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyHtml}
                  className="px-3 py-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar HTML
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="px-3 py-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar HTML
                </button>

                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={exportingZip}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <FileArchive className="w-3.5 h-3.5" />
                  {exportingZip ? "Gerando ZIP..." : "Exportar ZIP"}
                </button>
              </div>
            </div>

            <PortfolioPreview data={portfolio} viewport={viewport} />
          </section>
        </main>
      )}
    </div>
  );
}
