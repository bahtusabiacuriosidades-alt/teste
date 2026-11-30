# 🧉 Bah tu sabia · Guia do projeto

Canal de curiosidades do Rio Grande do Sul em **animação 3D**, com o Lauro, a Guria, o Piá e o Cusco.
Este arquivo é o ponto de partida: **o que existe, onde está e como produzir cada episódio.**

---

## Sumário
1. [Status](#1-status)
2. [Personagens](#2-personagens)
3. [Pastas e arquivos](#3-pastas-e-arquivos)
4. [Como produzir um episódio](#4-como-produzir-um-episódio)
5. [Regras para os prompts do Grok](#5-regras-para-os-prompts-do-grok)
6. [Montagem: o que cada script faz](#6-montagem-o-que-cada-script-faz)
7. [Postagem](#7-postagem)
8. [Aprendizados](#8-aprendizados)
9. [Custos de referência](#9-custos-de-referência)

---

## 1. Status

| Peça | Situação | Arquivo final |
|---|---|---|
| **#008 · Bah e capaz** | ✅ Pronto (vozes do Grok, 1min38s) | `008-bah-e-capaz/montagem/008-bah-e-capaz-COMPLETO.mp4` |
| **#009 · O deserto gaúcho** | ✅ Pronto, em 2 versões (1min52s) | `009-deserto/montagem/009-deserto-COMPLETO-VOZES-ELEVENLABS.mp4` (vozes do ElevenLabs) · `009-deserto-COMPLETO.mp4` (vozes do Grok) |
| **Teaser v1 · Conheça a turma** | ⚠️ Publicado, desempenho fraco (ver [Aprendizados](#8-aprendizados)) | `lancamento/montagem/teaser-conheca-a-turma-VOZES-ELEVENLABS.mp4` |
| **Teaser v2 · A perseguição** | ✅ Pronto (35 s) em 2 versões | `lancamento/montagem/teaser-v2-perseguicao-VOZES-ELEVENLABS.mp4` (vozes do ElevenLabs, recomendada) · `teaser-v2-perseguicao.mp4` (vozes do Grok) |
| **Capas** | ✅ Prontas | `lancamento/montagem/capa-reels-9x16.jpg` · `capa-feed-4x5.jpg` |

**Pendências:**
- [x] Referência da boneca (gerada no ElevenLabs, no mesmo flow dos personagens).
- [x] Teaser v2 gerado no Grok e montado.
- [ ] #009: conferir de ouvido o "pegadinha" (clipe 05, ~0:22).
- [ ] #008 e #009: decidir se a música fica mais baixa, como no teaser (−36 LUFS).
- [ ] Opcional: baixar os clipes do Grok em HD (vêm em 416×752 e ficam um pouco borrados).

---

## 2. Personagens

Posição fixa em cena: **Lauro à esquerda · Guria ou Piá à direita · Cusco aos pés do Lauro.**

| Personagem | Quem é | Visual (manter sempre igual) | Voz no ElevenLabs |
|---|---|---|---|
| **Lauro** | O tio que sabe tudo | chapéu preto de aba reta com barbicacho, lenço mostarda `#D9A021`, camisa off-white, colete de couro marrom, guaiaca com fivela prata, bombacha cinza com favos, botas pretas, **cuia de chimarrão na mão direita** | "Lauro" (`S1mGcMJVmL8CL3VZAVos`) |
| **Guria** | A curiosa | vestido de prenda rosa-claro `#F4C2CE` com babados de renda, faixa de cetim, **duas tranças castanhas** com fitas rosa, florzinha no cabelo | `33B4UnXyTNbgLmdEDh5P` |
| **Piá** | O arteiro | **boné azul virado para trás**, camiseta listrada azul-celeste, preta e branca (sem escudo), bermuda cáqui, tênis azul e branco | "Luan" (`9EeK37hO7iJiXi8aJfRG`) |
| **Boneca** | Brinquedo da Guria (teaser v2) | boneca de pano creme com costuras, **olhos de botão**, boca bordada, **cabelo de lã amarelo** em dois chuquinhas com fitas vermelhas, **vestido de chita vermelho** com flores, golinha de renda, lencinho mostarda, sapatinhos vermelhos | — |
| **Cusco** | O que aprova | vira-lata caramelo `#C68642`, **orelha direita em pé e esquerda dobrada**, mancha branca de coração no peito, rabo enrolado, lenço mostarda | latidos do próprio Grok |

**Referências em `referencias/`** (anexe no Grok):
`lauro-360.png` · `guria-360.png` · `pia-360.png` · `cusco-360.png` · `boneca-360.png` · `galpao-360.png` · `selo-aprovado-pelo-cusco.jpg` (selo HD do final) · `imagem0-008-primeiro-quadro.png`

**Cores do canal:** mostarda `#D9A021` · marrom couro `#4A2E1F` · creme `#F4EFE6` · marrom escuro `#2B1A10`.

---

## 3. Pastas e arquivos

```
bah-tu-sabia/
├── README.md                   ← este guia
├── POSTAGENS.md                ← todos os textos de postagem, prontos para copiar
├── referencias/                ← vistas 360° dos personagens, galpão e selo
├── trilha/                     ← música gaúcha instrumental (uso livre)
├── 008-bah-e-capaz/
│   ├── PACOTE-GROK.md          ← prompts do episódio (versão sequencial)
│   ├── audios/                 ← 25 falas do ElevenLabs (não usadas na versão final)
│   └── montagem/               ← vídeo final, legendas, scripts (selo_final.py, mixar-audio.sh, montar_v3.py)
├── 009-deserto/
│   ├── PACOTE-GROK.md          ← prompts com pop-ups de métricas
│   ├── audios-elevenlabs/      ← 17 falas do ElevenLabs
│   └── montagem/               ← vídeos finais, legendas, transcrições, scripts
└── lancamento/
    ├── POST-LANCAMENTO.md      ← plano do teaser v1 (histórico)
    ├── TEASER-V2-PERSEGUICAO.md← prompts do teaser v2 (15 s por clipe)
    ├── audios-elevenlabs/      ← falas do teaser v1
    └── montagem/               ← teaser v1, capas, scripts
```

---

## 4. Como produzir um episódio

| # | Etapa | Quem | Onde |
|---|---|---|---|
| 1 | Roteiro com as falas | você | ElevenLabs (um flow por episódio) |
| 2 | Vozes no ElevenLabs (opcional) | você ou eu | ElevenLabs |
| 3 | **Pacote de prompts**: Imagem 0 + clipes com fala, câmera e pop-ups | eu | `NNN-tema/PACOTE-GROK.md` |
| 4 | Gerar a Imagem 0 e os clipes, **cada um continuando do último quadro do anterior** | você | Grok |
| 5 | Me mandar os clipes **na ordem** | você | aqui |
| 6 | Montagem: transcrição, cortes, legenda, pop-ups, música, selo | eu | `NNN-tema/montagem/` |
| 7 | Opcional: trocar pelas vozes do ElevenLabs, encaixadas na boca | eu | `alinhar_vozes.py` |
| 8 | Textos de postagem e capa | eu | `POSTAGENS.md` |

---

## 5. Regras para os prompts do Grok

- **Clipes de 15 s com linha do tempo** (0–3 s, 3–5 s…): menos cortes, vídeo mais contínuo.
- **Sequencial:** cada clipe começa do **último quadro do anterior**, e o prompt diz onde a cena termina.
- **Câmera aberta**, corpos inteiros, **céu livre no quarto de cima** (para pop-ups) e chão livre embaixo (para legendas).
- **Transições:** câmera para a direita vai até a Guria ou o Piá; para a esquerda volta ao Lauro.
- **Falas dentro do prompt**, entre aspas, com a voz descrita sempre igual:
  - Lauro: *Brazilian Portuguese with a strong gaúcho accent, warm deep cheerful male voice*
  - Guria: *sweet lively 10-year-old girl voice*
  - Piá: *cheeky lively 10-year-old boy voice*
- **Pop-ups:** ou o Grok desenha (funcionou muito bem no #009), ou eu coloco na edição (quando precisam cair no momento exato de um slow motion).
- **Final:** o Cusco **estica a pata para a câmera** e eu coloco o **selo HD** carimbando a tela. Não peça o selo ao Grok.
- Sempre terminar com: `Vertical 9:16, 3D animated feature film look, stable faces and outfits, no background music.`

---

## 6. Montagem: o que cada script faz

| Script | Função |
|---|---|
| `009-deserto/montagem/montar.py` | Monta o episódio: clipes em sequência com passagem suave de 0,15 s, corte de silêncio só nas pontas, legenda palavra por palavra, molduras e pop-ups, selo no final. `VOZ=elevenlabs` usa as vozes do ElevenLabs. |
| `009-deserto/montagem/alinhar_vozes.py` | Troca a voz do Grok pela do ElevenLabs **encaixando no movimento da boca**: prende cada frase no início da boca, emenda só nas pausas e usa aceleração leve (*atempo*), que mantém o timbre. |
| `009-deserto/montagem/mixar_audio.py` | Mixagem final: volume em duas passadas, limitador, música por baixo e legenda queimada. O 5º parâmetro é o volume da música (−27 = presente, **−36 = bem baixinho**). |
| `008-bah-e-capaz/montagem/selo_final.py` | Animação do selo "Aprovado pelo Cusco": recorta o verde, carimba com quique, tremor, flash, brilho e som de carimbo. |
| `lancamento/montagem/capa.py` | Gera as capas 9:16 e 4:5 com o título acima da turma. |
| `lancamento/montagem/quadro_na_parede.py` | Coloca uma imagem dentro de um quadro em branco do cenário, **rastreando a câmera** quadro a quadro (o que passa na frente fica por cima). |
| `lancamento/montagem/poster_na_parede.py` | Faz um pôster **voar e grudar na parede** num instante escolhido (com fitas, sombra, quique e som de "plaft") e acompanhar a câmera. (Não usado na versão final do teaser v2.) |
| `lancamento/montagem/animacao_seguir.py` | Animação "Seguir": cartão do canal (selo do Cusco como foto), dedo toca o botão **SEGUIR** → **SEGUINDO ✓**, com onda e confetes. Vídeo com transparência para sobrepor. |
| `lancamento/montagem/vozes_teaser_v2.py` | Troca as falas do Grok pelas do ElevenLabs **frase por frase no tempo da boca**, mantendo os sons do Grok que não são fala (risadas, latidos, passos). |
| `lancamento/montagem/montar_teaser_v2.py` | Monta o teaser v2: slow motion com quadros interpolados, som abafado no slow, "vush", pop-ups, legenda e selo. |
| `lancamento/montagem/acelerar.py` | Acelera o vídeo inteiro (evitar com voz: deixa a voz processada duas vezes). |

Transcrição: **faster-whisper** (modelo *medium*), roda aqui sem gastar créditos.

---

## 7. Postagem

Todos os textos estão em **[POSTAGENS.md](POSTAGENS.md)**.
**Ordem sugerida:** teaser v2 → #008 → #009.
**Capas:** `lancamento/montagem/capa-reels-9x16.jpg` (Reels, TikTok e Shorts) e `capa-feed-4x5.jpg` (feed).

---

## 8. Aprendizados

**O que funcionou**
- ✅ **Pop-ups desenhados pelo Grok** (#009): os 12 saíram com o texto certo e no estilo do canal.
- ✅ **Câmera aberta com céu livre**: sobra espaço para gráficos e legenda.
- ✅ **Clipes sequenciais**, continuando do último quadro: o vídeo parece um plano só.
- ✅ **Selo HD do Cusco** no final: fecha bem e reforça a marca.

**O que não funcionou e como corrigimos**
- ❌ **Teaser v1 com retenção de mais ou menos 50%**: a abertura era só paisagem, sem fala e sem gancho; tinha 4 apresentações iguais em sequência; e nada de conteúdo para quem não conhece o canal. → **Teaser v2** começa com ação (a perseguição) e termina com o gancho do próximo episódio.
- ❌ **Cortes secos** (versão curta do #008) → clipes inteiros com passagem suave.
- ❌ **Voz "de aquário"/estridente** → o filtro *rubberband* e a aceleração em dobro estragavam a voz. Agora é *atempo* e cada voz passa por um processamento só.
- ❌ **Falas cortadas** ("Areni… o quê?") → o transcritor errou o tempo. Agora confiro se ficou som fora das palavras marcadas.
- ❌ **Música alta** → teaser em −36 LUFS, só de fundo.
- ⚠️ **Resolução baixa** dos clipes (416×752): se possível, baixar em HD no Grok.
- ⚠️ Não usar "Disney" nem "Pixar" nos textos (são marcas registradas). Usar **"animação 3D"**.

---

## 9. Custos de referência

| Item | Custo aproximado |
|---|---|
| Fala no ElevenLabs (eleven_v4) | ~35–50 créditos por fala curta |
| Imagem Gemini 3 Pro (ElevenLabs) | ~1.830 créditos |
| Imagem Gemini 3.1 Flash com referência | ~610 créditos |
| Vídeo Kling 4 (5 s, 1080p) | ~7.100 créditos |
| Vídeo Kling 2.5 Turbo (5 s) | ~2.100 créditos |
| **Grok** (imagens e vídeos) | dentro da assinatura do Grok |
| Montagem, transcrição, legenda e mixagem | sem custo (roda aqui) |

Plano ElevenLabs: **Creator**, 121.116 créditos/mês.
