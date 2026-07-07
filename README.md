# FJ.P AI

App web (PWA) para gerar imagens, vídeos e áudios com IA, otimizado para instalação na tela de início do iPhone.

Stack: Next.js (App Router, TypeScript), Tailwind CSS, Supabase (auth, banco e storage dos arquivos gerados).

## Como rodar localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env.local` e preencha:
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`: crie um projeto em [supabase.com](https://supabase.com) e pegue esses valores em Project Settings → API.
   - `IMAGE_GEN_API_URL` / `IMAGE_GEN_API_KEY` (e os equivalentes para `VIDEO_GEN_*` e `AUDIO_GEN_*`): endpoint e chave do provedor de geração de mídia que você escolher. Cada rota (`/api/generate/image`, `/api/generate/video`, `/api/generate/audio`) faz um POST `{ prompt }` para a URL configurada e espera os bytes da mídia como resposta. Sem essas variáveis configuradas, o endpoint responde 501.

3. Aplique a migration em `supabase/migrations/0001_init.sql` no seu projeto Supabase (via SQL Editor do dashboard ou `supabase db push` com o Supabase CLI). Ela cria a tabela `generations` e o bucket público `generations` no Storage.

4. Rode o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   Abra [http://localhost:3000](http://localhost:3000).

## Instalar no iPhone (PWA)

Com o app publicado (ex: Vercel), abra a URL no Safari do iPhone 17 Pro Max → toque em Compartilhar → **Adicionar à Tela de Início**. O app abre em tela cheia, sem a barra do Safari, usando o ícone e o manifest definidos em `src/app/manifest.ts`.

## Deploy

Recomendado: [Vercel](https://vercel.com/new). Configure as mesmas variáveis de ambiente do `.env.local` no projeto da Vercel.

## Estrutura

- `src/app/page.tsx` — UI principal (seleção do tipo de mídia + prompt + resultado).
- `src/app/api/generate/{image,video,audio}/route.ts` — Route Handlers que chamam o provedor configurado e persistem o resultado no Supabase.
- `src/lib/media.ts` — lógica compartilhada de geração + upload + registro no banco.
- `src/lib/supabase/` — clientes Supabase (browser, server components, admin/service-role).
- `supabase/migrations/` — schema SQL do Supabase.
