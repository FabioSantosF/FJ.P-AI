import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export type MediaKind = "image" | "video" | "audio";

const EXTENSION: Record<MediaKind, string> = {
  image: "png",
  video: "mp4",
  audio: "mp3",
};

const CONTENT_TYPE: Record<MediaKind, string> = {
  image: "image/png",
  video: "video/mp4",
  audio: "audio/mpeg",
};

type ProviderConfig = {
  apiUrl: string;
  apiKey: string;
};

function getProviderConfig(kind: MediaKind): ProviderConfig | null {
  const apiUrl = process.env[`${kind.toUpperCase()}_GEN_API_URL`];
  const apiKey = process.env[`${kind.toUpperCase()}_GEN_API_KEY`];
  if (!apiUrl || !apiKey) return null;
  return { apiUrl, apiKey };
}

export class MediaProviderNotConfiguredError extends Error {}

/**
 * Calls the configured generation provider for `kind`, stores the resulting
 * binary in the Supabase `generations` bucket, and records it in the
 * `generations` table. The provider is expected to accept a JSON
 * `{ prompt }` POST body and respond with the raw media bytes.
 */
export async function generateAndStore(kind: MediaKind, prompt: string) {
  const config = getProviderConfig(kind);
  if (!config) {
    throw new MediaProviderNotConfiguredError(
      `Defina ${kind.toUpperCase()}_GEN_API_URL e ${kind.toUpperCase()}_GEN_API_KEY no .env para habilitar a geração de ${kind}.`,
    );
  }

  const response = await fetch(config.apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new Error(
      `Provedor de ${kind} retornou ${response.status}: ${await response.text()}`,
    );
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  const path = `${kind}/${randomUUID()}.${EXTENSION[kind]}`;

  const supabase = createAdminClient();
  const { error: uploadError } = await supabase.storage
    .from("generations")
    .upload(path, bytes, { contentType: CONTENT_TYPE[kind] });
  if (uploadError) throw uploadError;

  const {
    data: { publicUrl },
  } = supabase.storage.from("generations").getPublicUrl(path);

  const { data: row, error: insertError } = await supabase
    .from("generations")
    .insert({ type: kind, prompt, media_url: publicUrl })
    .select()
    .single();
  if (insertError) throw insertError;

  return row;
}
