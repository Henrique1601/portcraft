<p align="center">
  <img src="src/app/icon.svg" width="96" alt="PortCraft Logo" />
</p>

<h1 align="center">PortCraft</h1>

<p align="center">
  <strong>Construtor de Portfólio Técnico via GitHub</strong><br />
  Transforme qualquer <code>@username</code> em um portfólio limpo, editável ao vivo e exportável em 1 clique.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-10B981" alt="MIT License" />
</p>

---

## Funcionalidades

- **Leitura Inteligente do GitHub:** Consulta perfil, ranqueia repositórios próprios por estrelas/forks/deploy/atividade, calcula estatísticas de linguagens e extrai insights dos arquivos `README.md`.
- **Resumos Orientados a Impacto:** Funciona **100% sem API key** (motor heurístico local) ou com **Gemini API Key** opcional (com saída JSON tipada via Zod e fallback seguro).
- **3 Temas Visuais + Preview Responsivo:** Alterne instantaneamente entre *Editorial*, *Terminal Noir* e *Swiss Bento*, visualizando em modo Desktop ou Mobile.
- **Editor Ao Vivo:** Personalize nome, headline, bio, links sociais, quais projetos destacar e o texto de impacto de cada repositório.
- **Exportação em 1 Clique:** Copie o HTML, baixe um arquivo `portfolio.html` standalone (com escape XSS) ou exporte um `.zip` com `index.html` + `README.md` pronto para GitHub Pages, Vercel ou Netlify Drop.

## Arquitetura

```text
src/
├── app/
│   ├── api/github/route.ts    # Endpoint POST /api/github (validação Zod + tratamento HTTP)
│   ├── icon.svg               # Ícone/favicon exclusivo do PortCraft
│   ├── layout.tsx             # Metadata, OpenGraph e fontes Geist
│   └── page.tsx               # Entrada principal
├── components/
│   ├── PortfolioStudio.tsx    # Estúdio com busca, editor ao vivo e exportação
│   └── PortfolioPreview.tsx   # Renderizador fiel dos 3 temas (Desktop/Mobile)
└── lib/
    ├── types.ts               # Schemas Zod e tipos compartilhados
    ├── github.ts              # Cliente GitHub REST API + ranqueamento de repos
    ├── summarizer.ts          # Extrator de README + motor heurístico / Gemini AI
    ├── exporter.ts            # Gerador de HTML standalone e pacote ZIP
    └── portcraft.test.ts      # Testes unitários (node:test via tsx)
```

## Como Rodar Localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Testes e Verificação

```bash
npm test        # Executa os testes unitários
npm run lint    # Verifica ESLint
npm run build   # Gera o build de produção
```

## Licença

Distribuído sob a licença [MIT](LICENSE).
