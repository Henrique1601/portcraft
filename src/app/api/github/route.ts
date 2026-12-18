import { NextResponse } from "next/server";
import { fetchGithubPortfolio, GithubApiError } from "@/lib/github";
import { GithubRequestSchema } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = GithubRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Dados inválidos na requisição.",
        },
        { status: 400 }
      );
    }

    const portfolio = await fetchGithubPortfolio(parsed.data);
    return NextResponse.json(portfolio, { status: 200 });
  } catch (err) {
    if (err instanceof GithubApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Falha inesperada ao processar perfil do GitHub." },
      { status: 500 }
    );
  }
}
