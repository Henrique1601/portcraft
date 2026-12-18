import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildHeuristicImpactSummary,
  extractReadmeInsights,
} from "./summarizer";
import { generateStaticHtml } from "./exporter";
import { GithubRequestSchema, type PortfolioData } from "./types";

describe("PortCraft core logic", () => {
  it("normalizes and validates GitHub usernames", () => {
    const valid = GithubRequestSchema.safeParse({ username: " @vercel " });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.username, "vercel");
    }

    const invalid = GithubRequestSchema.safeParse({ username: "bad user!" });
    assert.equal(invalid.success, false);
  });

  it("extracts clean prose and bullets from README markdown", () => {
    const readme = `
# My Project
![Badge](https://img.shields.io/badge/test-passing-green)
A fast CLI tool for developers to automate daily workflows.

## Features
- Zero config setup for TypeScript projects
- Exports static bundles in one click
`;
    const { snippet, bullets } = extractReadmeInsights(readme);
    assert.match(snippet, /fast CLI tool/i);
    assert.equal(bullets.length, 2);
    assert.equal(bullets[0], "Zero config setup for TypeScript projects");
  });

  it("builds heuristic impact summary without AI key", () => {
    const res = buildHeuristicImpactSummary(
      {
        name: "portcraft",
        description: "GitHub portfolio builder",
        language: "TypeScript",
        stars: 42,
        forks: 5,
        topics: ["nextjs", "portfolio"],
        homepage: "https://portcraft.dev",
      },
      ""
    );
    assert.match(res.impactSummary, /GitHub portfolio builder/);
    assert.match(res.impactSummary, /TypeScript/);
    assert.match(res.impactSummary, /42 estrelas/);
    assert.ok(res.highlights.length >= 2);
  });

  it("generates standalone HTML and escapes XSS payloads", () => {
    const mock: PortfolioData = {
      theme: "noir",
      generatedWithAI: false,
      profile: {
        username: "devuser",
        name: 'Dev <script>alert("xss")</script>',
        headline: "Full-Stack Engineer",
        bio: "Building tools",
        avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
        location: "São Paulo",
        company: "Acme",
        blog: "devuser.io",
        twitterUsername: "",
        email: "dev@example.com",
        githubUrl: "https://github.com/devuser",
        followers: 10,
        publicRepos: 5,
        topLanguages: [{ name: "TypeScript", count: 4, percentage: 80 }],
      },
      projects: [
        {
          id: 1,
          name: "awesome-repo",
          fullName: "devuser/awesome-repo",
          description: "Desc",
          impactSummary: "Impactful summary",
          highlights: ["Fast build"],
          htmlUrl: "https://github.com/devuser/awesome-repo",
          homepage: "",
          language: "TypeScript",
          stars: 12,
          forks: 2,
          topics: ["cli"],
          updatedAt: "2026-12-01T00:00:00Z",
          featured: true,
          readmeSnippet: "",
        },
      ],
    };

    const html = generateStaticHtml(mock);
    assert.match(html, /<!DOCTYPE html>/);
    assert.equal(html.includes('<script>alert("xss")</script>'), false);
    assert.match(html, /&lt;script&gt;/);
    assert.match(html, /awesome-repo/);
  });
});
