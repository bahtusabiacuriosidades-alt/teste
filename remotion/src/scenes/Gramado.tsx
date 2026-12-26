import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';

/* #021 · Sexta das cidades: Gramado.
   Cenário novo GramadoWorld: o Lago Negro numa tarde de sol, com pinheiros escuros, pedalinhos de cisne,
   casa em enxaimel, araucárias ao fundo e hortênsias azuis e rosa na frente (florescem em dezembro).
   Quadros 1000x1000 centrados em 0,0. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#2B2118';
const HORT = ['#6F8FE8', '#8DA6F0', '#B58AE0', '#E99BC4', '#F2B6D3'];

const Pinheiro: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#1F3D2B' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-8} y={-40} width={16} height={40} fill="#4A3424" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-70 + i * 12},${-30 - i * 70} L0,${-150 - i * 70} L${70 - i * 12},${-30 - i * 70} Z`} fill={c} />)}
  </g>
);
const Araucaria: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-6} y={-300} width={12} height={300} fill="#5A4434" />
    {[-260, -220, -180].map((yy, i) => <path key={i} d={`M${-110 + i * 20},${yy} Q0,${yy - 60 + i * 8} ${110 - i * 20},${yy}`} stroke="#2E4A34" strokeWidth={22} fill="none" strokeLinecap="round" />)}
  </g>
);
/* hortênsia: bola de florzinhas */
export const Hortensia: React.FC<{ x: number; y: number; s?: number; c: number; t: number }> = ({ x, y, s = 1, c, t }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 1.4 + x) * 2}) scale(${s})`}>
    {[[-50, 10], [50, 10], [0, 30]].map(([lx, ly], i) => <ellipse key={i} cx={lx} cy={ly} rx={38} ry={18} fill="#3E6B3A" transform={`rotate(${(i - 1) * 25} ${lx} ${ly})`} />)}
    {Array.from({ length: 22 }).map((_, i) => {
      const a = i * 2.4, r = 10 + (i % 6) * 7;
      return <circle key={i} cx={Math.cos(a) * r} cy={-26 + Math.sin(a) * r * 0.8} r={11} fill={HORT[(c + i) % 2 === 0 ? c % 5 : (c + 1) % 5]} stroke="rgba(255,255,255,.35)" strokeWidth={2} />;
    })}
  </g>
);
const Cisne: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 1.2 + x) * 3}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={80} ry={10} fill="rgba(255,255,255,.25)" />
    <path d="M-70,0 Q-60,-40 0,-36 Q50,-34 70,0 Z" fill="#F4F4F0" stroke="#C9C9C2" strokeWidth={3} />
    <path d="M40,-30 Q66,-70 50,-96 Q40,-110 28,-98" stroke="#F4F4F0" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M26,-100 l-16,6 l14,4 Z" fill="#E8902A" />
    <rect x={-40} y={-46} width={50} height={20} rx={6} fill="#D9534F" />
  </g>
);
const Enxaimel: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-160} y={-200} width={320} height={200} fill="#F3EAD7" />
    {[-160, -80, 0, 80, 156].map((bx) => <rect key={bx} x={bx} y={-200} width={8} height={200} fill="#5A3A22" />)}
    <rect x={-160} y={-104} width={320} height={8} fill="#5A3A22" />
    {[-120, -40, 40, 120].map((bx) => <path key={bx} d={`M${bx - 36},-100 L${bx + 36},-200 M${bx - 36},-200 L${bx + 36},-100`} stroke="#5A3A22" strokeWidth={6} opacity={0.8} />)}
    <path d="M-190,-196 L0,-340 L190,-196 Z" fill="#8E3A2A" />
    <path d="M-60,-240 h120 v-40 h-120 Z" fill="#F3EAD7" />
    <rect x={-30} y={-90} width={60} height={90} fill="#5A3A22" />
    {[-110, 110].map((wx) => <g key={wx}><rect x={wx - 26} y={-80} width={52} height={50} fill="#BFE3F2" stroke="#5A3A22" strokeWidth={5} /><rect x={wx - 30} y={-28} width={60} height={14} fill="#D94F6E" /></g>)}
  </g>
);

/* ---------- cenário: Lago Negro numa tarde de sol ---------- */
export const GramadoWorld: React.FC<{ t: number; w?: number; h?: number }> = ({ t, w = 1080, h = 1920 }) => {
  const horizon = h * 0.52;
  const lagoY = horizon + 60;
  return (
    <g>
      <defs>
        <linearGradient id="grCeu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4C9BE0" />
          <stop offset="0.75" stopColor="#B8DDF2" />
          <stop offset="1" stopColor="#F2E6C8" />
        </linearGradient>
        <linearGradient id="grLago" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C3B3F" />
          <stop offset="1" stopColor="#0E2427" />
        </linearGradient>
        <linearGradient id="grChao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7DB25A" />
          <stop offset="1" stopColor="#4F8A36" />
        </linearGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 760} fill="url(#grCeu)" />
      <circle cx={w * 0.82} cy={h * 0.13} r={70} fill="#FFF6CC" />
      <circle cx={w * 0.82} cy={h * 0.13} r={180} fill="#FFF6CC" opacity={0.25} />
      {[[w * 0.1, h * 0.1, 1], [w * 0.5, h * 0.18, 0.7], [w * 1.15, h * 0.07, 1]].map(([cx, cy, s], i) => (
        <g key={i} transform={`translate(${cx + ((t * 7 + i * 140) % 400) - 200},${cy}) scale(${s})`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={120} ry={40} fill="#fff" />
          <ellipse cx={-60} cy={10} rx={70} ry={30} fill="#fff" />
          <ellipse cx={70} cy={8} rx={80} ry={32} fill="#fff" />
        </g>
      ))}
      {/* serra ao fundo com araucárias */}
      <path d={`M-700,${horizon - 40} Q${w * 0.2},${horizon - 220} ${w * 0.55},${horizon - 120} T${w + 700},${horizon - 160} L${w + 700},${horizon + 40} L-700,${horizon + 40} Z`} fill="#6E9C74" />
      {[-80, 60, 180, 420, 700, 900, 1120].map((ax, i) => <Araucaria key={i} x={ax} y={horizon - 60 - (i % 3) * 30} s={0.45 + (i % 2) * 0.12} />)}
      <path d={`M-700,${horizon} Q${w * 0.4},${horizon - 90} ${w * 0.8},${horizon - 20} T${w + 700},${horizon - 30} L${w + 700},${horizon + 80} L-700,${horizon + 80} Z`} fill="#5B8A5E" />
      <Enxaimel x={w * 0.12} y={horizon + 40} s={0.62} />
      {/* pinheiros escuros na volta do lago */}
      {Array.from({ length: 12 }).map((_, i) => <Pinheiro key={i} x={260 + i * 70 + (i % 2) * 20} y={lagoY + 10} s={0.55 + (i % 3) * 0.12} c={i % 2 ? '#1F3D2B' : '#25482F'} />)}
      {/* o lago */}
      <path d={`M-700,${lagoY} Q${w * 0.5},${lagoY - 30} ${w + 700},${lagoY} L${w + 700},${lagoY + 230} Q${w * 0.5},${lagoY + 270} -700,${lagoY + 230} Z`} fill="url(#grLago)" />
      {Array.from({ length: 8 }).map((_, i) => {
        const rx = ((i * 173 + t * 20) % (w + 400)) - 200, ry = lagoY + 40 + (i % 4) * 45;
        return <path key={i} d={`M${rx},${ry} q30,-6 60,0`} stroke="#fff" strokeWidth={3} opacity={0.25} fill="none" />;
      })}
      {/* reflexo dos pinheiros */}
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${230 + i * 70 + (i % 2) * 20},${lagoY + 20} L${260 + i * 70 + (i % 2) * 20},${lagoY + 120} L${290 + i * 70 + (i % 2) * 20},${lagoY + 20} Z`} fill="#0A1A1C" opacity={0.45} />)}
      <Cisne x={((t * 18) % (w + 600)) - 300} y={lagoY + 110} s={0.75} t={t} />
      <Cisne x={w - (((t * 12) + 400) % (w + 600)) + 300} y={lagoY + 170} s={0.9} t={t} />
      {/* deque de madeira */}
      <g transform={`translate(${w * 0.08},${lagoY + 170})`}>
        <rect x={-300} y={0} width={420} height={26} fill="#8A5A34" />
        {[-280, -160, -40, 80].map((px) => <rect key={px} x={px} y={20} width={14} height={60} fill="#6B4226" />)}
      </g>
      {/* gramado */}
      <rect x={-700} y={lagoY + 240} width={w + 1400} height={h - lagoY + 700} fill="url(#grChao)" />
      <path d={`M-700,${lagoY + 250} Q${w * 0.5},${lagoY + 220} ${w + 700},${lagoY + 250}`} stroke="#9AC97A" strokeWidth={10} fill="none" />
      {/* hortênsias */}
      {[[-40, 1500, 1.1, 0], [130, 1440, 0.8, 3], [960, 1470, 1.0, 1], [1110, 1540, 1.2, 4], [560, 1395, 0.6, 2], [380, 1410, 0.55, 3], [760, 1405, 0.6, 0]].map(([hx, hy, hs, c], i) => (
        <Hortensia key={i} x={hx} y={hy} s={hs} c={c} t={t} />
      ))}
      {Array.from({ length: 30 }).map((_, i) => {
        const gx = ((i * 211.3) % (w + 200)) - 100, gy = lagoY + 300 + ((i * 97.1) % (h - lagoY - 300));
        return <path key={i} d={`M${gx},${gy} l-8,-22 M${gx},${gy} l2,-26 M${gx},${gy} l10,-20`} stroke="#3E7A2A" strokeWidth={4} strokeLinecap="round" />;
      })}
      {/* borboletas */}
      {[0, 1].map((i) => {
        const bx = ((t * 40 + i * 500) % (w + 200)) - 100, by = 1250 + Math.sin(t * 2 + i) * 60;
        const fl = Math.abs(Math.sin(t * 14 + i));
        return <g key={i} transform={`translate(${bx},${by})`}><ellipse cx={-8} cy={0} rx={12 * fl + 2} ry={10} fill={i ? '#F2B6D3' : MUST} /><ellipse cx={8} cy={0} rx={12 * fl + 2} ry={10} fill={i ? '#F2B6D3' : MUST} /></g>;
      })}
    </g>
  );
};

const Titulo: React.FC<{ t: number; a: number; texto: string; fundo?: string }> = ({ t, a, texto, fundo = TINTA }) => (
  <g transform={`translate(0,-410) scale(${pop(t, a + 0.1, 0.3)})`}>
    <rect x={-460} y={-56} width={920} height={108} rx={26} fill={fundo} stroke={MUST} strokeWidth={6} />
    <text x={0} y={16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={texto.length > 26 ? 38 : 46} fill="#fff">{texto}</text>
  </g>
);
const Fonte: React.FC<{ txt: string; claro?: boolean }> = ({ txt, claro }) => (
  <text x={0} y={478} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={22} fill={claro ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.55)'}>{txt}</text>
);
const LagoMini: React.FC<{ t: number; nivel: number }> = ({ t, nivel }) => (
  <g>
    <path d="M-500,-20 Q0,-60 500,-20 L500,500 L-500,500 Z" fill="#7DB25A" />
    <path d="M-380,40 Q0,-10 380,40 Q360,250 0,270 Q-360,250 -380,40 Z" fill="#8B6B4A" />
    <clipPath id="grCova"><path d="M-380,40 Q0,-10 380,40 Q360,250 0,270 Q-360,250 -380,40 Z" /></clipPath>
    <g clipPath="url(#grCova)">
      <rect x={-400} y={270 - 260 * nivel} width={800} height={300} fill="#1C3B3F" />
      {nivel > 0.2 && [0, 1, 2].map((i) => <path key={i} d={`M${-200 + i * 160 + Math.sin(t + i) * 20},${290 - 240 * nivel + 40 + i * 30} q30,-6 60,0`} stroke="#fff" strokeWidth={3} opacity={0.3} fill="none" />)}
    </g>
  </g>
);

/* 1 · gancho: "o Lago Negro foi feito à mão" — lago com pá e balde (na tela desde o 1º quadro) */
export const StageLagoMao: React.FC<{ t: number }> = ({ t }) => (
  <StageFrame fill="#B8DDF2">
    <rect x={-500} y={-500} width={1000} height={560} fill="#B8DDF2" />
    {Array.from({ length: 7 }).map((_, i) => <Pinheiro key={i} x={-380 + i * 125} y={10} s={0.8 + (i % 2) * 0.2} />)}
    <LagoMini t={t} nivel={0.85} />
    {/* pá cravada e balde */}
    <g transform={`translate(300,200) rotate(${12 + Math.sin(t * 3) * 3})`}>
      <rect x={-8} y={-260} width={16} height={240} fill="#8A5A34" />
      <rect x={-30} y={-272} width={60} height={18} rx={8} fill="#8A5A34" />
      <path d="M-40,-30 L40,-30 L30,60 Q0,90 -30,60 Z" fill="#90A4AE" stroke="#546E7A" strokeWidth={4} />
    </g>
    <g transform="translate(-320,260)">
      <path d="M-50,-60 L50,-60 L40,40 L-40,40 Z" fill="#E53935" stroke="#8E1F1C" strokeWidth={4} />
      <path d="M-46,-60 Q0,-120 46,-60" stroke="#555" strokeWidth={5} fill="none" />
      <ellipse cx={0} cy={-60} rx={50} ry={10} fill="#1C3B3F" />
    </g>
    <g transform="translate(-260,-60)">
      <rect x={-6} y={0} width={12} height={110} fill="#6B4226" />
      <rect x={-130} y={-60} width={260} height={70} rx={10} fill="#8A5A34" stroke="#5A3A22" strokeWidth={5} />
      <text x={0} y={-14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill="#FFF4DC">LAGO NEGRO</text>
    </g>
  </StageFrame>
);

/* 3 · 1953: o vale enche e vira lago; mudas brotando; Floresta Negra (numa das versões) */
export const StageLago1953: React.FC<{ t: number; a: number; encheT: number; mudasT: number; florestaT: number }> = ({ t, a, encheT, mudasT, florestaT }) => {
  const nivel = easeInOut(clamp((t - encheT) / 1.8));
  const mudas = easeOut(clamp((t - mudasT) / 1.2));
  return (
    <StageFrame fill="#CFE8F5">
      <Titulo t={t} a={a} texto="🛠️ UM LAGO FEITO À MÃO" />
      <LagoMini t={t} nivel={nivel} />
      {Array.from({ length: 9 }).map((_, i) => {
        const ang = Math.PI * (0.05 + (0.9 * i) / 8);
        const px = -Math.cos(ang) * 430, py = 30 - Math.sin(ang) * 40;
        return <g key={i} transform={`translate(${px},${py}) scale(${Math.max(0.01, mudas * (0.5 + (i % 3) * 0.12))})`}><Pinheiro x={0} y={0} s={1} /></g>;
      })}
      <g transform={`translate(0,-250) scale(${pop(t, encheT, 0.3)})`}>
        <text x={0} y={30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={120} fill={TINTA}>1953</text>
      </g>
      <g transform={`translate(0,380) scale(${pop(t, florestaT, 0.3)})`}>
        <rect x={-430} y={-52} width={860} height={104} rx={24} fill="#1F3D2B" stroke="#fff" strokeWidth={5} />
        <text x={0} y={-6} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill="#fff">🌲 MUDAS DA FLORESTA NEGRA 🇩🇪</text>
        <text x={0} y={34} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={26} fill="#C8F0C0">numa das versões · daí o nome “Lago Negro”</text>
      </g>
      <Fonte txt="fontes: Wikipédia · 360meridianos · Apontador" />
    </StageFrame>
  );
};

/* 5 · placa LINHA NOVA que vira GRAMADO; grama crescendo e viajantes descansando */
export const StagePlaca: React.FC<{ t: number; a: number; linhaT: number; virT: number }> = ({ t, a, linhaT, virT }) => {
  const kv = easeInOut(clamp((t - virT) / 0.45));
  const flip = Math.max(0.03, Math.abs(Math.cos(kv * Math.PI)));
  const g = kv > 0.5;
  return (
    <StageFrame fill="#BFE1F2">
      <rect x={-500} y={80} width={1000} height={420} fill="#7DB25A" />
      {Array.from({ length: 40 }).map((_, i) => {
        const gx = -480 + ((i * 97) % 960), gy = 120 + ((i * 53) % 360);
        const hgt = 20 + 20 * Math.abs(Math.sin(t * 2 + i));
        return <path key={i} d={`M${gx},${gy} l-6,-${hgt} M${gx},${gy} l6,-${hgt}`} stroke="#4E8A2E" strokeWidth={4} strokeLinecap="round" />;
      })}
      {/* viajante deitado com chapéu no rosto */}
      <g transform="translate(220,300)">
        <rect x={-110} y={-26} width={200} height={40} rx={20} fill="#6B4E3A" />
        <circle cx={110} cy={-8} r={28} fill="#E8B48A" />
        <ellipse cx={110} cy={-26} rx={46} ry={14} fill="#2B2118" />
        <text x={150} y={-60} fontFamily={F} fontWeight={900} fontSize={34} fill={TINTA}>z z z</text>
      </g>
      <g transform={`translate(-150,40) scale(${pop(t, linhaT - 0.2, 0.3)})`}>
        <rect x={-10} y={0} width={20} height={240} fill="#6B4226" />
        <g transform={`scale(${flip},1)`}>
          <rect x={-250} y={-110} width={500} height={120} rx={14} fill={g ? '#2E7D32' : '#8A5A34'} stroke="#fff" strokeWidth={6} />
          <text x={0} y={-30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={66} fill="#fff">{g ? 'GRAMADO' : 'LINHA NOVA'}</text>
        </g>
      </g>
      {g && (
        <g transform={`translate(-150,-170) scale(${pop(t, virT + 0.25, 0.3)})`}>
          <rect x={-200} y={-36} width={400} height={66} rx={18} fill={MUST} />
          <text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={32} fill={TINTA}>📜 NOME NOVO EM 1913</text>
        </g>
      )}
      <Fonte txt="origem do nome: numa das versões · troca de nome: IBGE" />
    </StageFrame>
  );
};

/* 7 · linha do tempo: 1913 Gramado · 1954 cidade (sai de Taquara) · bolo de 72 anos */
export const MetricAniversario: React.FC<{ t: number; a: number; t54: number; t72: number }> = ({ t, a, t54, t72 }) => {
  const k = easeInOut(clamp((t - a - 0.3) / (t54 - a)));
  const bolo = pop(t, t72 - 0.1, 0.35);
  return (
    <StageFrame fill="#FFF4DC">
      <Titulo t={t} a={a} texto="🎉 GRAMADO VIRA CIDADE" />
      <line x1={-330} y1={-160} x2={330} y2={-160} stroke="#E0D2B4" strokeWidth={14} strokeLinecap="round" />
      <line x1={-330} y1={-160} x2={-330 + 660 * k} y2={-160} stroke="#2E7D32" strokeWidth={14} strokeLinecap="round" />
      {[[-330, '1913', 'distrito de Taquara'], [330, '15/12/1954', 'vira cidade!']].map(([x, ano, sub], i) => (
        <g key={i} opacity={i === 0 || k > 0.97 ? 1 : 0.3}>
          <circle cx={x as number} cy={-160} r={20} fill={i ? MUST : '#2E7D32'} stroke="#fff" strokeWidth={5} />
          <text x={x as number} y={-210} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={i ? 40 : 46} fill={TINTA}>{ano}</text>
          <text x={x as number} y={-108} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={26} fill="#6B5A44">{sub}</text>
        </g>
      ))}
      {/* bolo */}
      <g transform={`translate(0,170) scale(${bolo})`}>
        <rect x={-200} y={-40} width={400} height={150} rx={20} fill="#8B4A2B" />
        <rect x={-200} y={-40} width={400} height={36} rx={18} fill="#FFF4F8" />
        {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={-175 + i * 50} cy={-4} r={14} fill="#FFF4F8" />)}
        <rect x={-150} y={-150} width={300} height={110} rx={18} fill="#A0592F" />
        <rect x={-150} y={-150} width={300} height={30} rx={15} fill="#FFF4F8" />
        {[-60, 60].map((cx, i) => (
          <g key={i}>
            <text x={cx} y={-170} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill={MUST} stroke="#fff" strokeWidth={4}>{i ? '2' : '7'}</text>
            <path d={`M${cx},-286 q${-10 + Math.sin(t * 12 + i) * 4},-18 0,-34 q${10 + Math.sin(t * 10) * 4},16 0,34 Z`} fill="#FF9800" />
          </g>
        ))}
        <text x={0} y={80} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill="#fff">ANOS 🎂</text>
      </g>
      <Fonte txt="Lei estadual 2.522, de 15/12/1954 · fonte: IBGE" />
    </StageFrame>
  );
};

/* 9 · chocolate: 1975 primeira fábrica artesanal · Lei 13.990/2020 */
export const StageChocolate: React.FC<{ t: number; a: number; t75: number; leiT: number }> = ({ t, a, t75, leiT }) => {
  const k = clamp((t - t75 + 0.2) / 1.4);
  const n = 12;
  return (
    <StageFrame fill="#FCE9D6">
      <Titulo t={t} a={a} texto="🍫 CHOCOLATE ARTESANAL" fundo="#4E2A1A" />
      <g transform="translate(0,-40) rotate(-6)">
        <rect x={-330} y={-170} width={660} height={360} rx={20} fill="#3E1F10" opacity={k > 0 ? 1 : 0.2} />
        {Array.from({ length: n }).map((_, i) => {
          const on = k >= (i + 1) / n;
          const col = i % 4, row = Math.floor(i / 4);
          return (
            <g key={i} transform={`translate(${-240 + col * 160},${-100 + row * 110}) scale(${on ? 1 : 0})`}>
              <rect x={-70} y={-48} width={140} height={96} rx={10} fill="#6B3A22" />
              <rect x={-60} y={-40} width={120} height={78} rx={8} fill="#7E4528" />
              <path d="M-54,-34 L54,-34" stroke="#A0613D" strokeWidth={5} />
            </g>
          );
        })}
        <g transform={`scale(${pop(t, t75 - 0.1, 0.3)})`}>
          <rect x={-250} y={150} width={500} height={80} rx={20} fill="#fff" stroke="#4E2A1A" strokeWidth={5} />
          <text x={0} y={202} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill="#4E2A1A">1975 · 1ª FÁBRICA</text>
        </g>
      </g>
      <g transform={`translate(0,330) rotate(-3) scale(${pop(t, leiT, 0.3)})`}>
        <rect x={-450} y={-66} width={900} height={132} rx={22} fill={MUST} stroke="#fff" strokeWidth={6} />
        <text x={0} y={-12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={TINTA}>🏆 CAPITAL NACIONAL DO</text>
        <text x={0} y={34} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={TINTA}>CHOCOLATE ARTESANAL · LEI 13.990/2020</text>
      </g>
      <Fonte txt="fontes: Planalto (Lei 13.990/2020) · Jornal do Comércio" />
    </StageFrame>
  );
};

/* 11 · cinema: tapete vermelho, claquete 1973 e um troféu dourado genérico */
export const StageCinema: React.FC<{ t: number; a: number; anoT: number; premioT: number }> = ({ t, a, anoT, premioT }) => {
  const clap = t > anoT && t < anoT + 0.25 ? 0 : -18;
  const tr = pop(t, premioT - 0.1, 0.35);
  return (
    <StageFrame fill="#1A1030">
      {[-300, 300].map((sx, i) => <path key={i} d={`M${sx},-500 L${sx * 0.2 - 120},500 L${sx * 0.2 + 120},500 Z`} fill="#FFF3C4" opacity={0.08 + 0.04 * Math.sin(t * 3 + i)} />)}
      <path d="M-120,500 L-60,-40 L60,-40 L120,500 Z" fill="#C62828" />
      <Titulo t={t} a={a} texto="🎬 FESTIVAL DE CINEMA" />
      <g transform={`translate(-250,-80) scale(${pop(t, a + 0.3, 0.3)})`}>
        <rect x={-130} y={-40} width={260} height={170} rx={10} fill="#1B1B1B" stroke="#fff" strokeWidth={4} />
        <g transform={`rotate(${clap} -130 -40)`}>
          <rect x={-130} y={-80} width={260} height={40} fill="#1B1B1B" stroke="#fff" strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-120 + i * 54},-80 l30,40 l14,0 l-30,-40 Z`} fill="#fff" />)}
        </g>
        <text x={0} y={80} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={76} fill="#fff">1973</text>
      </g>
      <g transform={`translate(240,40) scale(${tr})`}>
        <circle cx={0} cy={-120} r={130} fill="#FFD54F" opacity={0.15 + 0.1 * Math.sin(t * 4)} />
        <rect x={-70} y={60} width={140} height={50} rx={8} fill="#5A3A22" />
        <rect x={-40} y={20} width={80} height={44} fill="#B8860B" />
        <path d="M-60,-160 Q-90,-40 0,20 Q90,-40 60,-160 Z" fill="#FFC107" stroke="#B8860B" strokeWidth={6} />
        <path d="M-60,-140 Q-110,-130 -96,-90 Q-84,-60 -50,-70" stroke="#FFC107" strokeWidth={12} fill="none" />
        <path d="M60,-140 Q110,-130 96,-90 Q84,-60 50,-70" stroke="#FFC107" strokeWidth={12} fill="none" />
        <text x={0} y={-60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#B8860B">★</text>
      </g>
      <g transform={`translate(240,250) scale(${tr})`}>
        <rect x={-200} y={-40} width={400} height={76} rx={20} fill={MUST} />
        <text x={0} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill={TINTA}>PRÊMIO: KIKITO</text>
      </g>
      <Fonte claro txt="1ª edição: 10 a 14/1/1973 · fonte: Festival de Cinema de Gramado" />
    </StageFrame>
  );
};
