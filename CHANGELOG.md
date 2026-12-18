# Changelog

All notable changes to **PortCraft** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-18

### Added
- **GitHub Integration (`POST /api/github`):** Fetches user profile, top owned repositories, language distribution, and `README.md` files in parallel.
- **Impact Summarizer:** Local heuristic impact generator (zero-config) + optional Gemini API enhancement validated strictly via Zod (`AIEnhancementOutputSchema`).
- **Live Studio & Themes:** Real-time editor for profile details, featured repositories, and impact summaries across 3 themes (*Editorial*, *Terminal Noir*, *Swiss Bento*) with Desktop/Mobile viewport toggle.
- **1-Click Export:** Copy standalone HTML, download `portfolio.html` (with XSS escaping), or export `.zip` containing `index.html` and deployment `README.md`.
- **Brand Identity & Tests:** Custom SVG logo/favicon (`src/app/icon.svg`), OpenGraph SVG (`public/og-image.svg`), and unit test suite (`src/lib/portcraft.test.ts`).
