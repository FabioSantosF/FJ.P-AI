"use client";

import { useState } from "react";

type Kind = "image" | "video" | "audio";

const KIND_LABEL: Record<Kind, string> = {
  image: "Imagem",
  video: "Vídeo",
  audio: "Áudio",
};

type Generation = {
  id: string;
  type: Kind;
  prompt: string;
  media_url: string;
};

export default function Home() {
  const [kind, setKind] = useState<Kind>("image");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Generation | null>(null);

  async function handleGenerate() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/generate/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Falha ao gerar");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
      <header className="text-center">
        <h1 className="text-2xl font-semibold">FJ.P AI</h1>
        <p className="text-sm text-foreground/60">
          Gere imagens, vídeos e áudios com IA
        </p>
      </header>

      <div className="flex gap-2 rounded-full bg-foreground/5 p-1">
        {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
          <button
            key={k}
            onClick={() => setKind(k)}
            className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${
              kind === k
                ? "bg-foreground text-background"
                : "text-foreground/60"
            }`}
          >
            {KIND_LABEL[k]}
          </button>
        ))}
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder={`Descreva a ${KIND_LABEL[kind].toLowerCase()} que você quer gerar...`}
        rows={4}
        className="w-full resize-none rounded-2xl border border-foreground/10 bg-transparent p-4 text-base outline-none focus:border-foreground/30"
      />

      <button
        onClick={handleGenerate}
        disabled={loading || !prompt.trim()}
        className="rounded-2xl bg-foreground py-3 text-base font-medium text-background disabled:opacity-40"
      >
        {loading ? "Gerando..." : `Gerar ${KIND_LABEL[kind].toLowerCase()}`}
      </button>

      {error && (
        <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
          {error}
        </p>
      )}

      {result && (
        <div className="flex flex-col gap-2 rounded-2xl border border-foreground/10 p-4">
          {result.type === "image" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={result.media_url}
              alt={result.prompt}
              className="w-full rounded-xl"
            />
          )}
          {result.type === "video" && (
            <video src={result.media_url} controls className="w-full rounded-xl" />
          )}
          {result.type === "audio" && (
            <audio src={result.media_url} controls className="w-full" />
          )}
        </div>
      )}
    </main>
  );
}
