"use client";

import { ExternalLink, GitFork, MapPin, Building2, Star } from "lucide-react";
import type { PortfolioData, PortfolioThemeId } from "@/lib/types";

interface ThemeStyle {
  wrapper: string;
  card: string;
  border: string;
  accentText: string;
  pill: string;
  mutedText: string;
  headingFont: string;
}

const THEME_STYLES: Record<PortfolioThemeId, ThemeStyle> = {
  editorial: {
    wrapper: "bg-[#faf9f6] text-zinc-900",
    card: "bg-white border-stone-200 shadow-xs",
    border: "border-stone-200",
    accentText: "text-indigo-600",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-100",
    mutedText: "text-zinc-600",
    headingFont: "font-sans",
  },
  noir: {
    wrapper: "bg-[#090b10] text-zinc-100 font-mono",
    card: "bg-[#111520] border-zinc-800",
    border: "border-zinc-800",
    accentText: "text-emerald-400",
    pill: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    mutedText: "text-zinc-400",
    headingFont: "font-mono",
  },
  bento: {
    wrapper: "bg-slate-100 text-slate-900",
    card: "bg-white border-slate-300/80 shadow-sm",
    border: "border-slate-300/80",
    accentText: "text-sky-600",
    pill: "bg-sky-50 text-sky-700 border-sky-200",
    mutedText: "text-slate-600",
    headingFont: "font-sans",
  },
};

export function PortfolioPreview({
  data,
  viewport,
}: {
  data: PortfolioData;
  viewport: "desktop" | "mobile";
}) {
  const { profile, projects, theme } = data;
  const style = THEME_STYLES[theme];
  const featured = projects.filter((p) => p.featured);
  const visibleProjects = featured.length > 0 ? featured : projects.slice(0, 4);

  return (
    <div
      className={`mx-auto transition-all duration-300 rounded-2xl border overflow-hidden ${
        style.wrapper
      } ${style.border} ${
        viewport === "mobile" ? "max-w-[390px]" : "w-full"
      }`}
    >
      <div className="p-6 sm:p-10 space-y-8">
        <header
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b ${style.border}`}
        >
          <div className="flex items-start gap-4 sm:gap-5">
            {profile.avatarUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border ${style.border} shrink-0`}
              />
            )}
            <div className="space-y-1.5">
              <h1
                className={`text-2xl sm:text-3xl font-bold tracking-tight ${style.headingFont}`}
              >
                {profile.name}
              </h1>
              <p className={`text-sm sm:text-base font-semibold ${style.accentText}`}>
                {profile.headline}
              </p>
              <p className={`text-sm leading-relaxed max-w-xl ${style.mutedText}`}>
                {profile.bio}
              </p>
              <div
                className={`flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs ${style.mutedText}`}
              >
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {profile.location}
                  </span>
                )}
                {profile.company && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" />
                    {profile.company}
                  </span>
                )}
                <span>{profile.publicRepos} repos públicos</span>
                <span>{profile.followers} seguidores</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium hover:opacity-80 transition ${style.card}`}
            >
              GitHub
            </a>
            {profile.blog && (
              <a
                href={
                  /^https?:\/\//i.test(profile.blog)
                    ? profile.blog
                    : `https://${profile.blog}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium hover:opacity-80 transition ${style.card}`}
              >
                Website
              </a>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium hover:opacity-80 transition ${style.card}`}
              >
                Email
              </a>
            )}
          </div>
        </header>

        {profile.topLanguages.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {profile.topLanguages.slice(0, 6).map((lang) => (
              <span
                key={lang.name}
                className={`px-3 py-1 rounded-full text-xs border font-medium ${style.pill}`}
              >
                {lang.name}{" "}
                <span className="opacity-75">{lang.percentage}%</span>
              </span>
            ))}
          </div>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">
              Projetos em Destaque
            </h2>
            <span className={`text-xs ${style.mutedText}`}>
              {visibleProjects.length} selecionados
            </span>
          </div>

          <div
            className={`grid gap-4 ${
              viewport === "mobile"
                ? "grid-cols-1"
                : "grid-cols-1 md:grid-cols-2"
            }`}
          >
            {visibleProjects.map((project) => (
              <article
                key={project.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${style.card}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-base break-words">
                      {project.name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${style.pill}`}
                    >
                      {project.language}
                    </span>
                  </div>

                  <p className={`text-sm leading-relaxed ${style.mutedText}`}>
                    {project.impactSummary}
                  </p>

                  {project.highlights.length > 0 && (
                    <ul className="space-y-1 text-xs pl-4 list-disc opacity-90">
                      {project.highlights.slice(0, 3).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}

                  {project.topics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.topics.slice(0, 4).map((topic) => (
                        <span
                          key={topic}
                          className={`text-[11px] px-2 py-0.5 rounded-md border ${style.border} ${style.mutedText}`}
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className={`flex items-center justify-between pt-3 border-t text-xs ${style.border}`}
                >
                  <div className={`flex items-center gap-3 ${style.mutedText}`}>
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5" />
                      {project.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="w-3.5 h-3.5" />
                      {project.forks}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {project.homepage && (
                      <a
                        href={
                          /^https?:\/\//i.test(project.homepage)
                            ? project.homepage
                            : `https://${project.homepage}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 font-semibold hover:underline ${style.accentText}`}
                      >
                        Demo <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <a
                      href={project.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 font-semibold hover:underline ${style.accentText}`}
                    >
                      Código <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer
          className={`pt-5 border-t flex items-center justify-between text-xs ${style.border} ${style.mutedText}`}
        >
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Construído com PortCraft</span>
        </footer>
      </div>
    </div>
  );
}
