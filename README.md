# Camerata Virtuosa — cameratavirtuosa.pt

Site estático de uma página, só em português. Tudo o que é publicado está em `public/`.

- `public/index.html` — página
- `public/estilo.css`, `public/app.js` — estilo e comportamento
- `public/dados.js` — concertos e lista de fotografias da galeria
- `public/fotos/`, `public/fontes/` — imagens e fontes

Publicado na Cloudflare como o Worker `dawn-term-2426` (só ficheiros estáticos, configurado em `wrangler.jsonc`).

Cada commit no ramo `main` é publicado automaticamente pela Cloudflare (Workers Builds, `npx wrangler deploy`).
