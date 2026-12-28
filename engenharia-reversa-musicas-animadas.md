# Engenharia reversa: @musicasgauchasanimadas (os 2 Reels mais vistos) · 28/12/2026

Vídeos analisados (enviados pelo usuário): **"Baile da Serra"** (Irmãos Bertussi, 3:00) e **"Do Fundo da Grota"** (Baitaca, 2:56). Ambos verticais 720×1280, volume em −14 LUFS.

## 1. O que eles fazem (a fórmula)
1. **É um clipe animado de uma música gaúcha famosa, inteira** (cerca de 3 min). Sem narração, sem explicação: só a gravação original da música e a animação contando a letra.
2. **Abertura (0 a 4 s):** o **nome da música em letras grandes** (fonte arredondada, branca/amarela com contorno) sobre a **primeira cena já em movimento**, que é a imagem da primeira frase (a casa do baile à noite com o casal chegando; os peões tomando mate em volta do fogo de chão). O nome some em 4 s e entra o card de crédito (cantor + "Composição: …" ou "Letra e música: …").
3. **A animação ilustra a letra ao pé da letra, verso por verso.** Cada verso vira uma cena: "montei a cavalo" → cavalo galopando; "acordei cedo" → peão no pelego, de manhã; "baile" → salão cheio dançando. A plateia "vê" a música que já conhece de cor.
4. **Ritmo:** a cena troca a cada 4 a 8 s (no verso), mas **ninguém fica parado**: todo mundo dança, balança e anda no compasso. Medição com `tools/medir_ritmo.py`: "Baile da Serra" tem uma mudança a cada **0,5 s** (só 10% do vídeo parado); "Do Fundo da Grota", a cada 0,9 s.
5. **O refrão volta para a cena principal** (o salão do baile; o fogo de chão), e cada volta traz algo novo: mais gente, um casal se formando, comida na mesa.
6. **Tem história e gag dentro da música:** no Baile da Serra, o ciumento fica vermelho, vira briga com salame e banco voando, gente caída no chão e o baile continua; no Fundo da Grota, um dia inteiro do peão (amanhecer, lida no campo, bichos do mato à noite, mãos calejadas) até voltar ao fogo de chão.
7. **Cenários e objetos de identidade gaúcha** em todo quadro: casa de colono da Serra, salão de madeira com relógio cuco, bandeirinhas e calendário "1960", rancho de santa-fé, fogo de chão com chaleira, cuia, gaita, cavalo, quero-quero, zorrilho, graxaim.
8. **Estilo visual:** cartoon chapado, simples e consistente (cabeças grandes, olhos de ponto, traço preto grosso), cores quentes. Barato de animar: personagens em "bonecos" com poucos movimentos repetidos.
9. **Fecho (últimos 4 s):** todos os personagens juntos na cena inicial + card **"Comente qual é a próxima música que você quer ver animada"**. Isso gera comentários (pedidos de música) e fidelidade (o público volta pra ver se a dele saiu).

## 2. Por que bomba
- **Nostalgia e identificação:** são músicas que o público gaúcho canta desde criança; o vídeo dá rosto à memória e vira coisa de mandar pro pai, pro avô, pro grupo da família (compartilhamento).
- **Assistem até o fim e repetem:** a música é o gancho; ninguém sai na metade de uma música de que gosta, e o Reel de 3 min reinicia sozinho.
- **Comentário garantido:** o pedido "qual a próxima música" é fácil de responder e gera dezenas de comentários.
- **Funciona sem som e com som:** mesmo mudo, as cenas contam a história.

## 3. ⚠️ O ponto mais importante: direito autoral
Eles usam **gravações comerciais completas** de artistas (Bertussi, Baitaca). Isso é proteção de **autor e gravadora**: o Instagram pode silenciar o áudio, derrubar o vídeo ou dar strike, e o YouTube costuma bloquear ou passar a monetização pro dono da música. **Pra gente, não vale copiar esse caminho** sem autorização por escrito do artista ou da editora.

Três caminhos seguros pra ter a música:
1. **Música original nossa** (recomendado): eu escrevo a letra no estilo vanerão/chamamé/milonga, sobre as coisas do canal (o Lauro, o Cusco fujão, o baile do CTG, o mate, as lendas), e a música é gerada no ElevenLabs (música com voz). É 100% do canal: sem bloqueio, dá pra usar no Shorts e monetizar, e vira **trilha própria** do canal.
2. **Música tradicional do folclore (domínio público)**, regravada por nós: "Prenda Minha", "Boi Barroso", "Balaio", "Pezinho", "Tatu"… A melodia e a letra popular são de domínio público, mas **gravações e arranjos de outras pessoas, não**: a gente gravaria do zero. Conferir caso a caso se a versão da letra que usamos é a tradicional, e não uma adaptação com autor.
3. **Música de artista gaúcho com autorização**: pedir ao artista (muitos gostam da divulgação) e guardar a permissão por escrito. Mais lento, mas abre a porta pras músicas famosas.

## 4. A nossa versão: série "Bah, que música!" (proposta)
Mesma fórmula, com a nossa turma e a nossa música.

| Tempo | O que acontece |
|---|---|
| 0–3 s | Nome da música em letras grandes (Montserrat 900, branco e mostarda com contorno) sobre a 1ª cena já em movimento. Sem "Bah, tu sabia?" falado (é clipe musical); o selo do canal fica no HUD. |
| 3–6 s | Card pequeno de crédito: "Letra: Bah, tu sabia? · Música original" (ou "Tradicional gaúcha"). |
| verso a verso | Cada verso vira uma cena dos nossos cenários (galpão, coxilha, Serra, Missões, pátio, estádio…), com o Lauro, o Piá, a Guria e o Cusco **sempre se mexendo no compasso** (passo de dança, cabeça no tempo, gaita balançando). Trocar de cena a cada 4 a 6 s, com cortes curtos de câmera dentro da cena (`ritmoShots`) pra manter algo mudando a cada 1 s. |
| refrão | Volta pra cena principal (o salão do baile do CTG Mate Amargo), cada vez com algo novo; **letra do refrão escrita na tela** (karaokê simples), pra quem assiste sem som e pra quem quer cantar junto. |
| gag | Uma confusão no meio, como a briga do salame deles: o Cusco rouba a linguiça do assado e o baile inteiro corre atrás; o Piá pisa no pé da Guria no vanerão. |
| fecho | Todos juntos, o Cusco dá o "au au" e entra o card **"COMENTA 👇 QUAL MÚSICA TU QUER VER ANIMADA"** (ou "qual tema a gente canta agora"), com popup de seguir. Selo do Cusco no fim, como sempre. |

**Duração:** 1:30 a 2:00 (a música é o que segura; dá pra passar um pouco do 1:30 dos curtos normais).
**Estilo:** nossos personagens 2D de sempre (mais "semi-realistas" que os deles); o diferencial é a turma conhecida do canal.
**Frequência sugerida:** 1 por semana, testando no **sábado** (hoje sem tema fixo na agenda).

## 5. Ideias de primeiras músicas originais
1. **"O Cusco Fujão"** (vanerão animado): o Cusco foge com a linguiça do churrasco e a turma corre atrás pela coxilha, pelo CTG e pela cidade. Refrão grudento com "au au".
2. **"Baile no Galpão do Lauro"** (vanerão): a chegada a cavalo, a gaita, o Piá tímido, a Guria de prenda, a briga por causa da última costela, e o baile que não para.
3. **"Chimarrão das Seis"** (milonga calma): o dia do Lauro do amanhecer ao fogo de chão, no estilo do "Fundo da Grota", sem copiar a letra.
4. **"Prenda Minha"** (tradicional, regravada por nós), como teste de música conhecida.

## 6. Custo e produção (estimativa)
- Música: geração de música no ElevenLabs (o preço exato eu confiro com uma estimativa antes de gerar; ainda não sei o valor).
- Animação: tudo em Remotion com os cenários que já temos + 1 cenário novo por música; personagens dançando (andar, pular, braços `cheer`, cabeça no compasso pelas batidas da música).
- Tempo de produção: parecido com um vídeo normal, um pouco mais pela coreografia.
