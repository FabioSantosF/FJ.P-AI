import { NextRequest, NextResponse } from "next/server";
import { generateAndStore, MediaProviderNotConfiguredError } from "@/lib/media";

export async function POST(request: NextRequest) {
  const { prompt } = await request.json();
  if (typeof prompt !== "string" || !prompt.trim()) {
    return NextResponse.json({ error: "prompt é obrigatório" }, { status: 400 });
  }

  try {
    const generation = await generateAndStore("audio", prompt);
    return NextResponse.json(generation);
  } catch (error) {
    if (error instanceof MediaProviderNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 501 });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erro desconhecido" },
      { status: 500 },
    );
  }
}
