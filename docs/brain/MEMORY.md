# PortCraft — Project Brain

## Visão Geral
**PortCraft** é um construtor de portfólios técnicos a partir do GitHub (Ideia #4).
Dado um `@username`, o sistema consulta a API REST do GitHub, lê os `README.md` dos repositórios mais relevantes, gera resumos orientados a impacto (via Gemini API opcional com validação Zod ou motor heurístico local sem API key) e permite edição ao vivo com exportação em **HTML único** ou **ZIP** pronto para GitHub Pages / Vercel / Netlify.

## Arquitetura & Arquivos Principais
- `src/lib/types.ts`: Schemas Zod (`GithubRequestSchema`, `AIEnhancementOutputSchema`) e tipos do portfólio.
- `src/lib/summarizer.ts`: Limpeza de Markdown/README (`extractReadmeInsights`), gerador heurístico (`buildHeuristicImpactSummary`) e enriquecimento opcional via Gemini (`enhancePortfolioWithGemini`).
- `src/lib/github.ts`: Integração com GitHub REST API (`fetchGithubPortfolio`), ranqueamento de repositórios e cálculo de linguagens.
- `src/app/api/github/route.ts`: Endpoint `POST /api/github` com tratamento de erros (400, 404, 429 rate-limit).
- `src/lib/exporter.ts`: Gerador de HTML estático standalone (`generateStaticHtml`) com escape XSS e pacote ZIP (`generatePortfolioZip`).
- `src/components/PortfolioPreview.tsx`: Preview ao vivo com 3 temas (`editorial`, `noir`, `bento`) e toggle Desktop/Mobile.
- `src/components/PortfolioStudio.tsx`: Interface principal de busca, edição ao vivo e exportação.
- `src/app/icon.svg` & `public/og-image.svg`: Identidade visual e meta tags próprias.

## Comandos Úteis
- Desenvolvimento: `npm run dev`
- Testes unitários: `node --test src/lib/portcraft.test.ts`
- Lint: `npm run lint`
- Build de produção: `npm run build`
