import json, whisperx
C={'01':'Bah, tu sabia que o Juventude de Caxias do Sul nasceu de uma briga entre solteiros e casados?',
'02':'Briga de solteiro com casado? Isso dá história!',
'03':'Dá sim! Lá em Caxias tinha o Clube Juvenil. Os sócios solteiros se desentenderam com os casados, saíram e fundaram o Recreio da Juventude.',
'04':'E em 29 de junho de 1913, 35 jovens, a maioria vinda do Recreio, filhos e netos de imigrantes italianos, fundaram o time.',
'05':'Ah, então é por isso que se chama Juventude?',
'06':'Isso aí, porque era tudo gente jovem. E o verde e branco, numa das versões, é esperança e paz.',
'07':'E por que chamam o Juventude de Papo?',
'08':'Em 1920 o Juventude ganhou a final da cidade, e a torcida rival disse que eles tinham muito papo e pouco futebol.',
'09':'Aí um dirigente respondeu: quem tem papo é papagaio! E o papagaio virou mascote, que anos depois virou periquito.',
'10':'Bah! Transformaram o deboche em apelido!',
'11':'E aí, Cusco? Tu aprova?',
'12':'E o estádio, o Alfredo Jaconi, leva o nome de um jogador, treinador e presidente do clube.',
'13':'A maior façanha veio em 1999: campeão da Copa do Brasil, com um 0 a 0 contra o Botafogo, no Maracanã!',
'14':'No Maracanã? E depois?',
'15':'Depois, a Libertadores de 2000. É o único clube do interior gaúcho que já jogou a Libertadores!',
'16':'Comenta o nome da tua cidade! A mais curtida vira o próximo vídeo!',
'N01':'Hoje eu te conto a história inteira dele: do nome ao apelido, do estádio ao título nacional.',
'N02':'E o primeiro jogo foi menos de um mês depois, em 20 de julho de 1913: 4 a 0 no Serrano, de Carlos Barbosa!',
'N03':'Já estreou goleando!',
'N04':'E onde é que o Juventude jogava?',
'N05':'Primeiro, num campo chamado Quinta dos Pinheiros, a partir de 1919. Foi a casa alviverde por mais de três décadas.',
'N06':'Depois de uma reforma, o campo ganhou um nome novo.',
'N07':'E o estádio de hoje, com o mesmo nome, foi inaugurado em 23 de março de 1975.',
'N08':'E o rival, quem é?',
'N09':'O Caxias! O clássico da cidade se chama Ca-Ju. O Caxias nasceu em 1935, com outro nome: Grêmio Esportivo Flamengo.',
'N10':'E, numa das versões, no primeiro encontro, naquele mesmo ano, deu Juventude: 3 a 1.',
'N11':'E os dois sempre foram rivais?',
'N12':'Olha, no começo dos anos 1970 os dois chegaram a se juntar num time só! Mas no fim de 1973 o Juventude se separou e voltou a ser o Juventude.',
'N13':'Bah! Juntaram e separaram, que nem casal!',
'N14':'Em 1993 chegou uma empresa italiana de laticínios como patrocinadora, e ajudou a profissionalizar o clube.',
'N15':'No ano seguinte, em 4 de dezembro de 1994, o Juventude foi campeão da Série B: 2 a 1 no Goiás, no Jaconi!',
'N16':'E em 1998, campeão gaúcho pela primeira vez. E invicto!',
'N17':'E o maior título de todos?',
'N18':'Calma, que antes teve o jogo de ida, no Jaconi: 2 a 1 pro Juventude. Por isso o empate no Maracanã bastou!',
'N19':'Um dos jogos foi em Caxias, contra o Palmeiras: empate em 2 a 2, em abril de 2000.',
'N20':'Pois é, guria: de uma briga de solteiros nasceu um clube centenário, que já foi campeão do Brasil.',
'N21':'E tudo começou com uns guris querendo jogar bola!'}
order="01 N01 02 03 04 N02 N03 05 06 07 08 09 10 N04 N05 N06 12 N07 11 N08 N09 N10 N11 N12 N13 N14 N15 N16 N17 13 14 N18 15 N19 N20 N21 16".split()

import re
N={'29':'vinte e nove','1913':'mil novecentos e treze','35':'trinta e cinco','20':'vinte','4':'quatro','0':'zero','1920':'mil novecentos e vinte',
'1919':'mil novecentos e dezenove','23':'vinte e três','1975':'mil novecentos e setenta e cinco','1935':'mil novecentos e trinta e cinco','3':'três','1':'um',
'1970':'mil novecentos e setenta','1973':'mil novecentos e setenta e três','1993':'mil novecentos e noventa e três','1994':'mil novecentos e noventa e quatro',
'2':'dois','1998':'mil novecentos e noventa e oito','1999':'mil novecentos e noventa e nove','2000':'dois mil'}
fal=json.load(open('src/data/v14L/falas.json'))
audio=whisperx.load_audio('out/tmp_v14L/dialogo_final.mp3')
am,meta=whisperx.load_align_model(language_code='pt',device='cpu')
out=[]
for k,f in zip(order,fal):
    toks=C[k].split()
    spoken=[];own=[]
    for ti,tk in enumerate(toks):
        core=re.sub(r'[^\w-]','',tk)
        ws=N[core].split() if core in N else [tk]
        spoken+=ws; own+=[ti]*len(ws)
    al=whisperx.align([{'text':' '.join(spoken),'start':f['s'],'end':f['e']}],am,meta,audio,'cpu',return_char_alignments=False)
    ws=[w for sg in al['segments'] for w in sg['words']]
    assert len(ws)==len(spoken),(k,len(ws),len(spoken))
    for i,w in enumerate(ws):
        if 'start' not in w:
            prev=next((ws[j]['end'] for j in range(i-1,-1,-1) if 'end' in ws[j]),f['s'])
            nxt=next((ws[j]['start'] for j in range(i+1,len(ws)) if 'start' in ws[j]),f['e'])
            w['start'],w['end']=prev+0.02,max(prev+0.1,nxt-0.02)
    for ti,tk in enumerate(toks):
        idx=[i for i,o in enumerate(own) if o==ti]
        out.append({'w':tk,'s':round(ws[idx[0]]['start'],3),'e':round(ws[idx[-1]]['end'],3)})
json.dump(out,open('src/data/v14L/words.json','w'),ensure_ascii=False)
print(len(out)); print(' '.join(f"{x['w']}@{x['s']:.1f}" for x in out))
