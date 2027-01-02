# #025 · Quarta do futebol: a Batalha dos Aflitos (o Grêmio ganhou com 7 em campo), com o Piá
Formato: Reels/Shorts vertical, 60 a 65 s, bem dinâmico · abertura nova (fato escrito na tela desde o 1º quadro: "7 JOGADORES… E GANHOU?!") · clubes só por cores e nome (Grêmio azul/preto/branco, Náutico vermelho/branco), sem escudo nem foto de jogador · cenário: `EstadioWorld` (noite) com torcida vermelha e branca e um cantinho azul · revezamento: vez do Piá (gremista, cai como uma luva).
Fim: "comenta onde tu tava" + popup de seguir → "E aí, Cusco? Tu aprova?" (fala reaproveitada do #017, `audio/v17/17_L.mp3`) → selo.

## Ritmo (pedido do usuário: Reels DINÂMICO)
- Meta: **60 a 65 s**, algo mudando na tela a cada ~1 s (medir com `tools/medir_ritmo.py`: intervalo médio < 1,2 s, nada parado > 2 s).
- `ritmoShots` (cortes de câmera nas palavras) em todas as falas · `Tags` (tarjas tipográficas, sem emoji) nas palavras-chave · `flash` + `whoosh` nas viradas · punch de câmera só nos impactos (trave, cartões, defesa, gol).
- Lance a lance num **campinho visto de cima** (bonequinhos azuis × vermelhos) que ocupa a tela nos momentos do jogo, alternando com closes do Lauro e do Piá reagindo.
- **Câmera lenta + tela tremendo** na trave, na defesa e no gol; contador de jogadores que despenca 11 → 7 com um cartão vermelho por batida; **relógio do jogo** no canto.
- Sons: apito, torcida, trave (PÉÉÉN), cartão (whoosh), defesa (pancada), gol (rede + torcida explodindo + boom).
- Falas curtas e coladas, sem respiro longo entre elas (`--compactar`).

## Falas
| # | Quem | Fala | Tela |
|---|---|---|---|
| 1 | Lauro | Bah, tu sabia que o Grêmio já ganhou um jogo com só sete jogadores em campo? | desde o 1º quadro: campinho com 7 azuis × 10 vermelhos + tarja "7 CONTRA 10… E GANHOU?!" |
| 2 | Piá | Sete?! Mas não são onze, tio? | close do Piá contando nos dedos · popup de seguir |
| 3 | Lauro | 2005. O Grêmio na Série B, último jogo, em Recife, contra o Náutico. Bastava um empate. | cortes rápidos: tarja "2005 · SÉRIE B" → mapa RS ➜ Recife → placa "AFLITOS" → placar 0 × 0 "BASTA EMPATAR" |
| 4 | Lauro | Primeiro tempo: pênalti pro Náutico… na trave! | câmera lenta, bola na trave, tela treme, "PÉÉÉN!" |
| 5 | Piá | Ufa! | o Piá enxuga a testa · o Cusco espia por trás da pata |
| 6 | Lauro | Fim do jogo: outro pênalti! E o juiz expulsa um, dois, três, quatro gremistas! | um cartão vermelho por palavra, contador 11 ➜ 7 despencando |
| 7 | Piá | Ficou com sete?! | close, mãos na cabeça, zoom rápido |
| 8 | Lauro | Sete contra dez! E o jogo parado um tempão, no empurra-empurra. | relógio parado piscando · bonequinhos se empurrando |
| 9 | Lauro | Aí o Ademar bate… e o Galatto defende! | câmera lenta, mergulho do goleiro azul, flash · tarja "DEFENDEU!" |
| 10 | Piá | DEFENDEU! | o Piá pula, o Cusco late |
| 11 | Lauro | Setenta segundos depois, um guri de dezessete anos, o Anderson, sai sozinho… e GOL! | contra-ataque pelo campinho com rastro de velocidade, placar 0 × 1, confete azul |
| 12 | Piá | Até com sete, tio! | comemoração |
| 13 | Lauro | Campeão da Série B. E o jogo virou até filme! | taça genérica + claquete |
| 14 | Lauro | E tu? Lembra onde tu tava nesse jogo? Comenta! | card "COMENTA 👇 ONDE TU TAVA?" · popup de seguir |
| 15 | Lauro | E aí, Cusco? Tu aprova? | (reaproveitada do #017) Cusco corre, late, selo |

## Texto para o ElevenLabs
**LAURO**
```
[excited, fast] Bah, tu sabia que o Grêmio já ganhou um jogo com só sete jogadores em campo?

[fast, storytelling] 2005. O Grêmio na Série B, último jogo, em Recife, contra o Náutico. Bastava um empate.

[tense] Primeiro tempo: pênalti pro Náutico… [excited] na trave!

[fast, tense] Fim do jogo: outro pênalti! E o juiz expulsa um, dois, três, quatro gremistas!

[fast] Sete contra dez! E o jogo parado um tempão, no empurra-empurra.

[whispering] Aí o Ademar bate… [shouting] e o Galatto defende!

[excited, fast] Setenta segundos depois, um guri de dezessete anos, o Anderson, sai sozinho… [shouting] e GOL!

[proud] Campeão da Série B. E o jogo virou até filme!

[warmly] E tu? Lembra onde tu tava nesse jogo? Comenta!
```
**PIÁ**
```
[surprised] Sete?! Mas não são onze, tio?

[relieved] Ufa!

[shocked] Ficou com sete?!

[shouting with joy] DEFENDEU!

[excited, proud] Até com sete, tio!
```
Custo estimado: 14 falas novas, cerca de 450 créditos.

## Conferir (fontes)
- 26/11/2005, Estádio dos Aflitos (Recife), última rodada do quadrangular final da Série B: Náutico 0 × 1 Grêmio; o Grêmio precisava ao menos do empate. ✔ Wikipédia, Lance!, Gazeta Esportiva, Diário de Pernambuco.
- 1º pênalti: Bruno Carvalho na trave (1º tempo). ✔ Soccerway/Flashscore.
- 2º pênalti (aos 35 do 2º tempo, toque no braço de Nunes), quatro expulsos no Grêmio, um no Náutico (Batata) → 7 contra 10. ✔ Gazeta Esportiva, Diário de Pernambuco.
- Galatto defendeu a cobrança de Ademar; o Anderson, de 17 anos, fez o gol cerca de 71 s depois. ✔ Lance!
- O Grêmio foi campeão da Série B 2005; o jogo virou documentário em 2006. ✔ Lance!
- O Grêmio caiu no Brasileirão de 2004. ✔ (conhecido; conferir de novo antes de postar)
- "Parado um tempão": as fontes falam em longa paralisação; não pôr número de minutos.
