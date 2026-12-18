"""Corrige a legenda do #013 depois do whisper (Winter→Inter, Pia→piá, 9h30→nove e meia…)."""
import json
p='src/data/v13/words.json'; w=json.load(open(p)); out=[]; i=0
while i<len(w):
    x=w[i]; t=x['w']
    if t=='Winter': x['w']='Inter'
    elif t=='Pia': x['w']='piá.' if x['s']<20 else 'piá!'
    elif t=='Tua' and w[i+1]['w']=='prova?': x['w']='Tu'; w[i+1]['w']='aprova?'
    elif t=='Bah' and i==0: x['w']='Bah,'
    elif t=='a' and i<8: x['w']='à'
    elif t=='Tio': x['w']='Tio…'
    elif t=='Grêmio' and 7<x['s']<9: x['w']='Grêmio…'
    elif t=='brasileirão': x['w']='Brasileirão'
    elif t in ('arena','área'): x['w']='Arena,'
    elif t=='Mira' and w[i+1]['w']=='-Sol':
        out.append(dict(x,w='Mirassol',e=w[i+1]['e'])); i+=2; continue
    elif t=='9h30':
        s,e=x['s'],x['e']
        out+=[dict(x,w='nove',e=round(s+(e-s)*.4,3)),dict(x,w='e',s=round(s+(e-s)*.4,3),e=round(s+(e-s)*.55,3)),dict(x,w='meia',s=round(s+(e-s)*.55,3))]
        i+=1; continue
    elif t=='hoje?' and x['s']>50: x['w']='hoje!'
    elif t=='Bah' and x['s']>40: x['w']='Bah…'
    out.append(x); i+=1
json.dump(out,open(p,'w'),ensure_ascii=False)
print(' '.join(a['w'] for a in out))
