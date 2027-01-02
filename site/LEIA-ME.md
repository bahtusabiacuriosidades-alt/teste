# Site do Bah, tu sabia?

Página única e estática (`index.html` + `img/`), sem custo de hospedagem.

- **Links:** no fim do `index.html`, no objeto `LINKS`, troca os `#` pelo link do grupo do WhatsApp, dos perfis e de cada vídeo ou capítulo.
- **Publicação automática:** o Cloudflare (Worker `bahtusabia`) está ligado ao repositório. Cada push no branch `claude/video-reverse-engineering-fjqw49` publica a pasta `site/` sozinho (config em `wrangler.jsonc`).
- **Publicar grátis (jeito manual):** Cloudflare Pages ou Netlify → "fazer upload de pasta" → arrastar a pasta `site/`. Endereço grátis tipo `bahtusabia.pages.dev`.
- **Domínio próprio (opcional):** `.com.br` no registro.br, cerca de R$ 40 por ano.
- Retratos dos personagens: recortes das folhas de personagem (frente e ¾) em `img/*.webp`, fundo tirado com rembg. Os Stills `SiteLauro`… (`remotion/src/SiteArte.tsx`) eram a 1ª versão, com o desenho dos vídeos.
- A cada capítulo novo da HQ: atualizar o card "Sai na quinta" e a votação A/B.
