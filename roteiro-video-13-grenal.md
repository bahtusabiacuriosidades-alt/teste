# Roteiro · #013 · O Gre-Nal pode cair junto? (quarta do futebol)

**Formato:** curto, vertical 1080×1920, cerca de 1:12 com a chamada pra seguir · 2D · com o **Piá** (gremista).
**Postar:** quarta, 2/12/2026, **antes das 21h30** (o vídeo fala "hoje à noite"). Depois do jogo, o vídeo perde o sentido: não repostar.
**Ordem final (pedido do usuário):** o selo do Cusco vem logo depois do Piá dizer que vai torcer pro Inter também (fala 9 "E aí, Cusco? Tu aprova?" foi pra depois da 13). Áudio montado de `audio/v13/ordem2/` (falas renumeradas), `dialogo_final.py --id v13 --fator 1.0 --selo-depois 13`, legenda com `tools/v13_legenda.py`.
**Regras:** clubes só com nome e cores (sem escudo, logo ou jogador) · respeito às duas torcidas · sem probabilidade nem conta de rebaixamento (as fontes divergem).

## Falas

| # | Quem | Fala | Tela |
|---|---|---|---|
| 1 | Lauro | Bah, tu sabia que hoje à noite pode acontecer uma coisa que nunca aconteceu no futebol gaúcho? | "BAH, TU SABIA…?" · chip `🌙 HOJE À NOITE` |
| 2 | Lauro | Antes de eu contar, já segue o Bah, tu sabia? pra não perder nenhuma! | chamada pra seguir (card + botão SEGUIR + Cusco) |
| 3 | Piá | Tio… é o Grêmio, né? | chip `😬 O GRÊMIO?` |
| 4 | Lauro | É o Grêmio… e o Inter também. Os dois chegam na última rodada do Brasileirão dentro da zona de rebaixamento. | **métrica** zona de rebaixamento: Grêmio e Inter (só cores) |
| 5 | Piá | Os dois?! | chip `😱 OS DOIS?!`, Piá pula |
| 6 | Lauro | Os dois, piá. Com quarenta e um pontos cada um. | contador 0 → 41 (virada) |
| 7 | Lauro | E olha a história: o Grêmio já caiu três vezes, em 1991, 2004 e 2021. O Inter caiu uma, em 2016. | **métrica** linha do tempo 1991 · 2004 · 2021 (azul) · 2016 (vermelho) |
| 8 | Lauro | Mas os dois juntos, no mesmo ano? Nunca. | carimbo `OS DOIS JUNTOS? NUNCA.` + punch |
| 9 | Lauro | E aí, Cusco? Tu aprova? | Cusco corre, late, **selo** `#013 · GRE-NAL` |
| 10 | Lauro | Hoje, às nove e meia da noite, o Grêmio pega o Mirassol na Arena, e o Inter enfrenta o Cruzeiro no Mineirão. | card `🌙 HOJE · 21h30` com os 2 jogos |
| 11 | Piá | E o que eles precisam? | |
| 12 | Lauro | Os dois precisam vencer. E ainda ficar de olho nos outros jogos. | `✅ PRECISAM VENCER` · `👀 E SECAR OS OUTROS JOGOS` |
| 13 | Piá | Bah… pela primeira vez eu vou torcer pro Inter também. | chip `🤝 TORCENDO PELOS DOIS` |
| 14 | Lauro | Isso é que é gaúcho, piá! Rivalidade com respeito. | chip `💙❤️ RIVALIDADE COM RESPEITO`, aplauso |
| 15 | Lauro | E tu? Comenta aí qual dos dois escapa hoje! | card `COMENTA 👇 QUAL DOS DOIS ESCAPA?` |

## Texto para o ElevenLabs (gerado em 2/12, flow `fca7o1hyZwlPzWC3RysK`, cerca de 1.110 créditos)

**CURTO · LAURO**
```
[excited] Bah, tu sabia que hoje à noite pode acontecer uma coisa que NUNCA aconteceu no futebol gaúcho?!

[excited] Antes de eu contar, já segue o Bah, tu sabia? pra não perder nenhuma!

[serious] É o Grêmio… e o Inter também. Os dois chegam na última rodada do Brasileirão dentro da zona de rebaixamento.

[serious] Os dois, piá. Com quarenta e um pontos cada um.

[storytelling] E olha a história: o Grêmio já caiu três vezes, em 1991, 2004 e 2021. O Inter caiu uma, em 2016.

[dramatic] Mas os dois juntos, no mesmo ano? Nunca.

[playful] E aí, Cusco? Tu aprova?

[serious] Hoje, às nove e meia da noite, o Grêmio pega o Mirassol na Arena, e o Inter enfrenta o Cruzeiro no Mineirão.

[serious] Os dois precisam vencer. E ainda ficar de olho nos outros jogos.

[laughs softly] Isso é que é gaúcho, piá! Rivalidade com respeito.

[warm] E tu? Comenta aí qual dos dois escapa hoje!
```

**CURTO · PIÁ**
```
[worried] Tio… é o Grêmio, né?

[shocked] Os dois?!

[curious] E o que eles precisam?

[sighs] Bah… pela primeira vez eu vou torcer pro Inter também.
```

## Montagem
- `montar_dialogo.py --id v13 --pasta ../audio/v13 --pausa 0.22 --compactar 0.3 --agudo P=3` (a fala 2 fica de fora, em `audio/v13/chamada/`, e vira a chamada `public/audio/chamada_v13.wav`).
- `dialogo_final.py --id v13 --fator 1.0 --selo-depois 9`.
- `Video13.tsx` (+ `Video13S` com a chamada, t0 5,75 s) · quadros em `scenes/GreNal13.tsx`.

## Fontes
- Tabela do Brasileirão 2026 antes da 38ª rodada (Grêmio e Inter com 41 pontos, na zona de rebaixamento): Wikipédia "Campeonato Brasileiro de Futebol de 2026 – Série A" e a cobertura esportiva do dia (GZH, ge).
- Jogos da 38ª rodada, quarta 2/12 às 21h30: Grêmio × Mirassol (Arena) e Cruzeiro × Inter (Mineirão), pela tabela da CBF.
- Rebaixamentos: Grêmio em 1991, 2004 e 2021; Inter em 2016 (Wikipédia dos clubes e do Brasileirão de cada ano). Nunca caíram no mesmo ano.

## O que conferir antes de publicar
- [ ] Horário e estádios dos dois jogos na tabela da CBF no dia (se mudou, avisar antes de postar).
- [ ] Os 41 pontos dos dois e que ambos ainda estão no Z4 antes da rodada.
- [ ] Postar **antes das 21h30** de quarta.
