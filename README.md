# Camerata Virtuosa — cameratavirtuosa.pt

Site estático de uma página, só em português. Tudo o que é publicado está em `public/`.

- `public/index.html` — página
- `public/estilo.css`, `public/app.js` — estilo e comportamento
- `public/dados.js` — concertos e lista de fotografias da galeria
- `public/concertos.js` — modelo do HTML de cada concerto (usado no browser e pelo script abaixo)
- `public/_headers` — cache no browser para fotos, fontes e ícones
- `public/fotos/`, `public/fontes/` — imagens e fontes

Publicado na Cloudflare como o Worker `dawn-term-2426` (só ficheiros estáticos, configurado em `wrangler.jsonc`).

Cada commit no ramo `main` é publicado automaticamente pela Cloudflare (Workers Builds, `npx wrangler deploy`).

## Acrescentar ou mudar um concerto

1. Editar `public/dados.js` (e pôr as fotografias em `public/fotos/<id>/`).
2. Correr `node scripts/concertos.js`, que escreve os concertos no `index.html` (para o Google os ver sem JavaScript).
   O `wrangler deploy` corre este comando em cada publicação (`build` no `wrangler.jsonc`), por isso esquecer este passo não parte nada.
