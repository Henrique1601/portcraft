# PortCraft — Construtor de Portfólio via GitHub

Transforme qualquer perfil `@username` do GitHub em um portfólio técnico limpo, editável ao vivo e pronto para publicar em **1 clique** (HTML único ou ZIP).

## Funcionalidades
- **Leitura Inteligente do GitHub:** Busca perfil, repositórios próprios mais relevantes, linguagens predominantes e extrai insights dos arquivos `README.md`.
- **Resumos Orientados a Impacto:** Funciona 100% sem API key (motor heurístico local) ou com **Gemini API Key** opcional (com validação estrita via Zod).
- **3 Temas Prontos:** *Editorial*, *Terminal Noir* e *Swiss Bento*, com preview responsivo (Desktop e Mobile).
- **Editor Ao Vivo:** Ajuste nome, headline, bio, links, seleção de projetos em destaque e texto de impacto antes de exportar.
- **Exportação em 1 Clique:** Copie o HTML, baixe `portfolio.html` standalone ou exporte `.zip` com `index.html` + `README.md` de deploy.

## Como Rodar Localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Testes e Build

```bash
node --test src/lib/portcraft.test.ts
npm run lint
npm run build
```
