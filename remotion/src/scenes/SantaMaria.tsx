import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';

/* #026 · Sexta das cidades: Santa Maria (o "Coração do Rio Grande").
   Cenário novo SantaMariaWorld: fim de tarde dourado, barranco de pedra vermelha com ossos de dinossauro aparecendo
   (a Formação Santa Maria), bandeirinhas de escavação, a Gare antiga ao fundo com os trilhos e um trem que passa (prop trem 0..1).
   Quadros 1000x1000 centrados em 0,0. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#2B2118';
const OSSO = '#F2E6C8';

const Titulo: React.FC<{ t: number; a: number; texto: string; fundo?: string }> = ({ t, a, texto, fundo = TINTA }) => (
  <g transform={`translate(0,-410) scale(${pop(t, a + 0.1, 0.3)})`}>
    <rect x={-460} y={-56} width={920} height={108} rx={26} fill={fundo} stroke={MUST} strokeWidth={6} />
    <text x={0} y={16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={texto.length > 26 ? 38 : 46} fill="#fff">{texto}</text>
  </g>
);
const Fonte: React.FC<{ txt: string; claro?: boolean }> = ({ txt, claro }) => (
  <text x={0} y={478} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={22} fill={claro ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.55)'}>{txt}</text>
);
const Faixa: React.FC<{ t: number; at: number; y: number; txt: string; sub?: string; cor?: string }> = ({ t, at, y, txt, sub, cor = TINTA }) => (
  <g transform={`translate(0,${y}) scale(${pop(t, at, 0.3)})`}>
    <rect x={-440} y={-54} width={880} height={sub ? 112 : 92} rx={24} fill={cor} stroke="#fff" strokeWidth={5} />
    <text x={0} y={sub ? -6 : 12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={txt.length > 30 ? 32 : 38} fill="#fff">{txt}</text>
    {sub && <text x={0} y={36} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={26} fill={MUST}>{sub}</text>}
  </g>
);

/* esqueleto de dinossaurinho bípede (desenho genérico), de lado, virado pra direita */
export const Esqueleto: React.FC<{ s?: number; k?: number }> = ({ s = 1, k = 1 }) => (
  <g transform={`scale(${s})`} stroke="#6B4A2E" strokeWidth={4} fill={OSSO} opacity={k}>
    <path d="M-260,-40 C-180,-70 -80,-110 20,-110 C90,-110 140,-120 170,-150" fill="none" stroke={OSSO} strokeWidth={22} strokeLinecap="round" />
    <path d="M-260,-40 C-180,-70 -80,-110 20,-110 C90,-110 140,-120 170,-150" fill="none" stroke="#6B4A2E" strokeWidth={4} strokeDasharray="4 18" />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-40 + i * 24},-108 q-6,50 6,80`} fill="none" stroke={OSSO} strokeWidth={10} strokeLinecap="round" />)}
    <g transform="translate(190,-170) rotate(-10)"><path d="M-30,-20 L60,-14 L70,10 L10,24 L-30,14 Z" /><circle cx={18} cy={-4} r={8} fill="#6B4A2E" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${14 + i * 11},20 l4,10 l4,-10`} fill="#fff" />)}</g>
    <path d="M-10,-100 L-30,0 L-10,90 L20,90" fill="none" stroke={OSSO} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M40,-100 L60,-10 L40,90 L70,90" fill="none" stroke={OSSO} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M110,-120 L130,-80 L150,-70" fill="none" stroke={OSSO} strokeWidth={10} strokeLinecap="round" />
  </g>
);
/* o Staurikosaurus vivo (desenho genérico de dinossaurinho bípede) */
const DinoVivo: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => {
  const ph = t * 7;
  return (
    <g transform={`scale(${s})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <path d="M-300,-60 C-200,-80 -100,-120 0,-120 L20,-60 C-100,-50 -200,-40 -300,-60 Z" fill="#6E9A3E" />
      <ellipse cx={40} cy={-110} rx={90} ry={55} fill="#6E9A3E" />
      <path d="M100,-140 Q150,-220 200,-230 L260,-220 Q270,-196 240,-186 L190,-180 Q150,-150 130,-100 Z" fill="#6E9A3E" />
      <circle cx={222} cy={-214} r={7} fill={TINTA} />
      <path d="M236,-196 l20,2" stroke={TINTA} strokeWidth={4} />
      {[0, 1].map((i) => <path key={i} d={`M${20 + i * 40},-70 l${Math.sin(ph + i * Math.PI) * 30},90 l26,0`} fill="none" strokeWidth={18} stroke="#5A8232" strokeLinecap="round" />)}
      <path d="M120,-110 l30,30 l14,-6" fill="none" strokeWidth={10} stroke="#5A8232" strokeLinecap="round" />
      {[-60, -20, 20, 60].map((x) => <path key={x} d={`M${x},-160 l10,-20 l10,18`} fill="#E0B040" strokeWidth={3} />)}
    </g>
  );
};
const Gare: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`} stroke={TINTA} strokeWidth={5}>
    <rect x={-260} y={-160} width={520} height={160} fill="#F0DDB0" />
    <rect x={-80} y={-250} width={160} height={250} fill="#EBCB8E" />
    <path d="M-100,-250 L0,-300 L100,-250 Z" fill="#B0503A" />
    <circle cx={0} cy={-200} r={30} fill="#fff" /><path d="M0,-200 L0,-220 M0,-200 L14,-196" stroke={TINTA} strokeWidth={4} />
    {[-220, -160, -100, 100, 160, 220].map((x) => <rect key={x} x={x - 20} y={-120} width={40} height={70} rx={20} fill="#6A8FB0" strokeWidth={3} />)}
    <rect x={-36} y={-110} width={72} height={110} rx={36} fill="#7A4A2A" />
    <rect x={-270} y={-172} width={540} height={18} fill="#B0503A" />
  </g>
);
const Trem: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => (
  <g transform={`scale(${s})`} stroke={TINTA} strokeWidth={5}>
    <rect x={-10} y={-120} width={200} height={100} rx={10} fill="#2A2A2A" />
    <rect x={120} y={-180} width={70} height={70} fill="#8E2A1E" />
    <rect x={20} y={-170} width={34} height={60} fill="#3A3A3A" />
    {[30, 90, 150].map((x) => <circle key={x} cx={x} cy={-16} r={24} fill="#5A5A5A" />)}
    {[0, 1].map((i) => <g key={i} transform={`translate(${-230 - i * 220},0)`}><rect x={0} y={-110} width={200} height={90} rx={8} fill={i ? '#2E6B4A' : '#B0503A'} />{[20, 80, 140].map((x) => <rect key={x} x={x} y={-96} width={40} height={30} fill="#F6E6A8" strokeWidth={3} />)}{[40, 160].map((x) => <circle key={x} cx={x} cy={-16} r={20} fill="#5A5A5A" />)}</g>)}
    {[0, 1, 2].map((i) => { const p = (t * 0.8 + i / 3) % 1; return <circle key={i} cx={37 - p * 60} cy={-190 - p * 140} r={20 + p * 30} fill="#ddd" opacity={0.7 * (1 - p)} stroke="none" />; })}
  </g>
);

/* ---------- cenário ---------- */
export const SantaMariaWorld: React.FC<{ t: number; trem?: number; w?: number; h?: number }> = ({ t, trem = 0, w = 1080, h = 1920 }) => {
  const horizon = h * 0.55;
  return (
    <g>
      <defs>
        <linearGradient id="smCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4E7FC8" /><stop offset="0.55" stopColor="#F2B36A" /><stop offset="1" stopColor="#F7D29A" /></linearGradient>
        <linearGradient id="smBarranco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C4552E" /><stop offset="1" stopColor="#8E3A22" /></linearGradient>
      </defs>
      <rect x={-200} y={-200} width={w + 400} height={h + 400} fill="url(#smCeu)" />
      <circle cx={820} cy={horizon - 180} r={90} fill="#FFE2A0" opacity={0.9} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={((t * 10 + i * 420) % 1500) - 200} cy={300 + i * 110} rx={130} ry={34} fill="#FFF3DC" opacity={0.75} />)}
      <path d={`M-200,${horizon} C100,${horizon - 90} 400,${horizon - 40} 700,${horizon - 100} C900,${horizon - 140} 1100,${horizon - 60} 1300,${horizon - 80} L1300,${h + 200} L-200,${h + 200} Z`} fill="#7FA458" />
      {/* a Gare ao fundo, com os trilhos */}
      <g transform={`translate(760,${horizon + 40})`}><Gare s={0.55} /></g>
      <rect x={-200} y={horizon + 60} width={w + 400} height={26} fill="#8A7A6A" />
      {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-200 + i * 52} y={horizon + 56} width={10} height={34} fill="#5A4030" />)}
      <path d={`M-200,${horizon + 62} L${w + 200},${horizon + 62} M-200,${horizon + 82} L${w + 200},${horizon + 82}`} stroke="#4A4A4A" strokeWidth={5} />
      {trem > 0 && <g transform={`translate(${lerp(-400, w + 800, trem)},${horizon + 66})`}><Trem t={t} s={0.55} /></g>}
      <path d={`M-200,${horizon + 100} C200,${horizon + 80} 700,${horizon + 130} 1300,${horizon + 90} L1300,${h + 200} L-200,${h + 200} Z`} fill="#8DB25E" />
      {/* barranco vermelho com fósseis (a Formação Santa Maria) */}
      <path d={`M-200,${horizon + 160} L150,${horizon + 120} C240,${horizon + 180} 260,${horizon + 300} 300,${horizon + 420} L-200,${horizon + 460} Z`} fill="url(#smBarranco)" stroke="#6E2A18" strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M-200,${horizon + 200 + i * 60} C0,${horizon + 190 + i * 60} 150,${horizon + 210 + i * 60} ${230 + i * 15},${horizon + 220 + i * 60}`} stroke="#A84426" strokeWidth={5} fill="none" />)}
      <g transform={`translate(20,${horizon + 300}) rotate(-6)`}><Esqueleto s={0.42} /></g>
      {[[190, horizon + 160], [60, horizon + 140], [250, horizon + 300]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={0} y2={-70} stroke="#4A3424" strokeWidth={5} /><path d={`M0,-70 l${34 + Math.sin(t * 4 + i) * 6},10 l-34,10 Z`} fill={i % 2 ? '#E0402A' : MUST} /></g>)}
      {/* chão da frente */}
      <path d={`M-200,${h - 230} C300,${h - 260} 700,${h - 220} 1300,${h - 250} L1300,${h + 700} L-200,${h + 700} Z`} fill="#6E9446" />
      {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${(i * 83) % 1080},${h - 120 + (i % 3) * 40} l-8,-22 M${(i * 83) % 1080},${h - 120 + (i % 3) * 40} l6,-26 M${(i * 83) % 1080},${h - 120 + (i % 3) * 40} l16,-18`} stroke="#4E7432" strokeWidth={5} />)}
    </g>
  );
};

/* ---------- quadros ---------- */
/* 0 · gancho: o esqueleto saindo da pedra vermelha */
export const StageDino: React.FC<{ t: number }> = ({ t }) => (
  <StageFrame fill="#F2C9A0">
    <path d="M-500,-100 C-200,-150 200,-60 500,-120 L500,500 L-500,500 Z" fill="#C4552E" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M-500,${-20 + i * 110} C-200,${-50 + i * 110} 200,${10 + i * 110} 500,${-30 + i * 110}`} stroke="#A84426" strokeWidth={8} fill="none" />)}
    <g transform={`translate(-20,180) rotate(${-4 + Math.sin(t * 2) * 1.5})`}><Esqueleto s={1.35} /></g>
    {[[-300, -40], [320, -60]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={0} y2={-110} stroke="#4A3424" strokeWidth={7} /><path d={`M0,-110 l60,14 l-60,14 Z`} fill={i ? '#E0402A' : MUST} /></g>)}
  </StageFrame>
);
/* 1 · Guinness 2021 · 233 milhões de anos */
export const MetricGuinness: React.FC<{ t: number; a: number; numT: number }> = ({ t, a, numT }) => {
  const k = easeOut(clamp((t - a - 0.3) / 1.6));
  const n = Math.round(233 * easeOut(clamp((t - numT + 0.8) / 1.2)));
  return (
    <StageFrame fill="#1E2A44">
      <Titulo t={t} a={a} texto="🏆 RECORDE DO GUINNESS · 2021" fundo="#8E3A22" />
      <g transform="translate(0,-150)">
        <text x={0} y={40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={190} fill={MUST}>{n}</text>
        <text x={0} y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={50} fill="#fff">MILHÕES DE ANOS</text>
      </g>
      <g transform="translate(0,150)">
        <rect x={-420} y={-10} width={840} height={20} rx={10} fill="rgba(255,255,255,.2)" />
        <rect x={420 - 840 * k} y={-10} width={840 * k} height={20} rx={10} fill={MUST} />
        <text x={420} y={60} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={30} fill="#fff">HOJE</text>
        <text x={-420} y={60} fontFamily={F} fontWeight={800} fontSize={30} fill="#fff" opacity={k}>DINOSSAUROS</text>
        <g transform={`translate(${420 - 840 * k},-60) scale(0.3)`}><Esqueleto /></g>
      </g>
      <text x={0} y={330} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={32} fill="#F2E6C8">os mais antigos do mundo · RS</text>
      <Fonte txt="fonte: Guinness World Records (2021)" claro />
    </StageFrame>
  );
};
/* 2 · o Staurikosaurus, 1º dinossauro descrito no Brasil (1970) */
export const StageStauri: React.FC<{ t: number; a: number; anoT: number }> = ({ t, a, anoT }) => (
  <StageFrame fill="#CFE6C0">
    <Titulo t={t} a={a} texto="🦖 STAURIKOSAURUS" />
    <path d="M-500,200 C-200,170 200,230 500,190 L500,500 L-500,500 Z" fill="#C4552E" />
    <g transform={`translate(${lerp(-80, 40, (t * 0.2) % 1)},190)`}><DinoVivo t={t} s={1.0} /></g>
    <Faixa t={t} at={anoT} y={330} txt="1º DINOSSAURO DESCRITO NO BRASIL" sub="1970 · achado na Formação Santa Maria" />
    <Fonte txt="desenho ilustrativo · fonte: Revista Pesquisa FAPESP" />
  </StageFrame>
);
/* 3 · o "Coração do Rio Grande": o mapa do RS com o coração batendo no centro */
const RS = 'M-380,-120 L-260,-230 L-100,-330 L80,-320 L250,-300 L340,-240 L300,-120 L230,60 L150,240 L60,390 L-40,300 L-200,150 L-320,40 Z';
export const StageCoracao: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const bate = 1 + 0.12 * Math.max(0, Math.sin(t * 7)) ** 6;
  const k = easeOut(clamp((t - a - 0.2) / 0.8));
  return (
    <StageFrame fill="#DCEBF5">
      <Titulo t={t} a={a} texto="❤️ O CORAÇÃO DO RIO GRANDE" />
      <g transform="translate(0,60) scale(0.95)">
        <path d={RS} fill="#8DB25E" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
        <path d="M190,80 C230,140 200,220 150,260 C170,200 170,130 190,80 Z" fill="#7EB6E0" stroke={TINTA} strokeWidth={4} />
        <g transform={`translate(-60,-20) scale(${k * bate})`}><path d="M0,40 C-80,-10 -60,-80 0,-50 C60,-80 80,-10 0,40 Z" fill="#E0402A" stroke="#fff" strokeWidth={6} /></g>
        <text x={-60} y={80} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill={TINTA} opacity={k}>SANTA MARIA</text>
      </g>
      <Fonte txt="o centro geográfico do estado fica no município" />
    </StageFrame>
  );
};
/* 4 · 1797: acampamento dos soldados que demarcavam a fronteira */
export const StageAcampamento: React.FC<{ t: number; a: number; anoT: number }> = ({ t, a, anoT }) => (
  <StageFrame fill="#F2DDB0">
    <Titulo t={t} a={a} texto="⛺ TUDO COMEÇOU NUM ACAMPAMENTO" />
    <path d="M-500,120 C-200,90 200,140 500,110 L500,500 L-500,500 Z" fill="#8DB25E" />
    {[-300, -60, 200].map((x, i) => <g key={i} transform={`translate(${x},${140 + (i % 2) * 20})`}><path d="M-110,0 L0,-140 L110,0 Z" fill="#E6D2A4" stroke={TINTA} strokeWidth={6} /><path d="M0,-140 L0,0 M-20,0 L0,-80 L20,0" stroke={TINTA} strokeWidth={4} fill="#8A6A3A" /></g>)}
    {[[-380, 60, '#1E5A2A'], [380, 60, '#C8A020']].map(([x, y, c], i) => <g key={i} transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={0} y2={-200} stroke={TINTA} strokeWidth={6} /><path d={`M0,-200 l${Math.sin(t * 4 + i) * 8 + (i ? -110 : 110)},20 l${i ? 110 : -110},40 Z`} fill={c as string} stroke={TINTA} strokeWidth={4} /></g>)}
    <text x={-380} y={100} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={24} fill={TINTA}>PORTUGAL</text>
    <text x={380} y={100} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={24} fill={TINTA}>ESPANHA</text>
    <g transform={`translate(0,-220) scale(${pop(t, anoT, 0.3)})`}><text x={0} y={30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={140} fill={TINTA}>1797</text></g>
    <Faixa t={t} at={anoT + 0.8} y={330} txt="HOJE: RUA DO ACAMPAMENTO" sub="no centro de Santa Maria" />
    <Fonte txt="fonte: história local · Comissão Demarcadora de Limites" />
  </StageFrame>
);
/* 5 · 1884: o trem, e os trilhos saindo pra todos os lados */
export const StageTrilhos: React.FC<{ t: number; a: number; anoT: number; maiorT: number }> = ({ t, a, anoT, maiorT }) => {
  const k = easeInOut(clamp((t - anoT) / 1.4));
  const dirs = [-160, -110, -60, -15, 30, 80, 130, 175];
  return (
    <StageFrame fill="#E8E0D0">
      <Titulo t={t} a={a} texto="🚂 A CIDADE DO TREM" />
      <g transform="translate(0,40)">
        {dirs.map((d, i) => { const r = 420 * k, x = Math.cos((d * Math.PI) / 180) * r, y = Math.sin((d * Math.PI) / 180) * r * 0.8; return <g key={i}><line x1={0} y1={0} x2={x} y2={y} stroke="#5A4030" strokeWidth={18} /><line x1={0} y1={0} x2={x} y2={y} stroke="#A89880" strokeWidth={8} strokeDasharray="6 14" /></g>; })}
        <circle r={60} fill="#E0402A" stroke="#fff" strokeWidth={8} />
        <text x={0} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill="#fff">SM</text>
        <g transform={`translate(${lerp(-460, 460, (t * 0.25) % 1)},200)`}><Trem t={t} s={0.5} /></g>
      </g>
      <g transform={`translate(0,-250) scale(${pop(t, anoT, 0.3)})`}><text x={0} y={30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill={TINTA}>1884</text></g>
      <Faixa t={t} at={maiorT} y={360} txt="MAIOR ENTRONCAMENTO DO SUL" cor="#8E3A22" />
      <Fonte txt="fontes: Correio Braziliense · Wikipédia" />
    </StageFrame>
  );
};
/* 6 · a Gare virou museu; avenida art déco */
export const StageGare: React.FC<{ t: number; a: number; museuT: number; decoT: number }> = ({ t, a, museuT, decoT }) => (
  <StageFrame fill="#F7D9A8">
    <Titulo t={t} a={a} texto="🏛️ A GARE ANTIGA" />
    <rect x={-500} y={120} width={1000} height={400} fill="#9A9A90" />
    <g transform="translate(0,120)"><Gare s={1.0} /></g>
    <g transform={`translate(0,-150) scale(${pop(t, museuT, 0.3)})`}><rect x={-180} y={-44} width={360} height={80} rx={20} fill={MUST} stroke={TINTA} strokeWidth={5} /><text x={0} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill={TINTA}>HOJE: MUSEU</text></g>
    {[-1, 1].map((sx) => <g key={sx} opacity={clamp((t - decoT) / 0.4)}>{[0, 1].map((i) => <g key={i} transform={`translate(${sx * (370 + i * 90)},${130 + i * 30})`}><rect x={-45} y={-230 + i * 40} width={90} height={230 - i * 40} fill={i ? '#E8D6B8' : '#D8C4A0'} stroke={TINTA} strokeWidth={4} /><path d={`M-45,${-230 + i * 40} L-20,${-260 + i * 40} L20,${-260 + i * 40} L45,${-230 + i * 40}`} fill="#C8A070" stroke={TINTA} strokeWidth={4} />{[0, 1, 2].map((j) => <rect key={j} x={-8} y={-200 + i * 40 + j * 60} width={16} height={40} fill="#6A8FB0" />)}</g>)}</g>)}
    <Faixa t={t} at={decoT} y={360} txt="AVENIDA COM PRÉDIOS ART DÉCO" />
    <Fonte txt="fontes: Correio Braziliense · Monitor do Mercado" />
  </StageFrame>
);
/* 7 · UFSM, 1960: a primeira universidade federal fora de uma capital */
export const MetricUFSM: React.FC<{ t: number; a: number; anoT: number; primT: number }> = ({ t, a, anoT, primT }) => (
  <StageFrame fill="#1E3A6A">
    <Titulo t={t} a={a} texto="🎓 A CIDADE UNIVERSITÁRIA" fundo="#8E3A22" />
    <g transform={`translate(0,-140) scale(${pop(t, anoT, 0.3)})`}><text x={0} y={40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={190} fill={MUST}>1960</text><text x={0} y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#fff">UFSM</text></g>
    {Array.from({ length: 7 }).map((_, i) => { const p = clamp((t - primT - i * 0.12) / 1.6); return <g key={i} transform={`translate(${-330 + i * 110},${160 - Math.sin(p * Math.PI) * 220}) rotate(${p * 360})`} opacity={p > 0 && p < 1 ? 1 : 0}><rect x={-34} y={-8} width={68} height={16} fill="#1A1A1A" /><rect x={-18} y={-2} width={36} height={22} fill="#1A1A1A" /><line x1={30} y1={0} x2={38} y2={24} stroke={MUST} strokeWidth={4} /></g>; })}
    <Faixa t={t} at={primT} y={300} txt="1ª UNIVERSIDADE FEDERAL" sub="do Brasil fora de uma capital" cor="#8E3A22" />
    <Fonte txt="fonte: UFSM (Lei 3.834-C, 14/12/1960)" claro />
  </StageFrame>
);
void easeInOut;
