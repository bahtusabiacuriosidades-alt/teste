import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';

/* Domingo de Causo: noite no campo com fogo de chão e quadros em sépia (lendas gaúchas).
   Quadros em caixa 1000x1000 centrada em 0,0. #011 · A Salamanca do Jarau. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const SEPIA = '#E6D2AC';
const TINTA = '#3B2614';
const RUBI = '#E0262E';

/* ---------- cenário: noite, lua, Cerro do Jarau, galpão e fogo de chão ---------- */
export const NoiteCauso: React.FC<{ t: number; fogo?: number; cerroBrilho?: number; fogoX?: number; w?: number; h?: number }> = ({ t, fogo = 1, cerroBrilho = 0, fogoX = 540, w = 1080, h = 1920 }) => {
  const horizon = h * 0.7;
  const flick = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3 + 1);
  return (
    <g>
      <defs>
        <linearGradient id="ncSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060914" />
          <stop offset="0.6" stopColor="#14203F" />
          <stop offset="1" stopColor="#2A2D4A" />
        </linearGradient>
        <radialGradient id="ncMoon"><stop offset="0" stopColor="#FFF8DC" stopOpacity="0.9" /><stop offset="1" stopColor="#FFF8DC" stopOpacity="0" /></radialGradient>
        <radialGradient id="ncFire" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFB347" stopOpacity="0.75" /><stop offset="0.5" stopColor="#FF7A1A" stopOpacity="0.25" /><stop offset="1" stopColor="#FF7A1A" stopOpacity="0" /></radialGradient>
        <radialGradient id="ncCerro"><stop offset="0" stopColor="#FF5A3C" stopOpacity="0.9" /><stop offset="1" stopColor="#FF5A3C" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 700} fill="url(#ncSky)" />
      {Array.from({ length: 120 }).map((_, i) => {
        const x = ((i * 173.7) % (w + 1200)) - 600, y = ((i * 97.3) % (horizon - 100)) - 500;
        return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#fff" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * (0.8 + (i % 5) * 0.3) + i))} />;
      })}
      <circle cx={w * 0.78} cy={h * 0.17} r={230} fill="url(#ncMoon)" opacity={0.5} />
      <circle cx={w * 0.78} cy={h * 0.17} r={70} fill="#FFF6D8" />
      <circle cx={w * 0.78 + 22} cy={h * 0.17 - 14} r={12} fill="#EDE3C2" opacity={0.7} />
      {/* Cerro do Jarau: morro de topo achatado no horizonte */}
      {cerroBrilho > 0 && <ellipse cx={w * 0.3} cy={horizon - 120} rx={420} ry={200} fill="url(#ncCerro)" opacity={cerroBrilho} />}
      <path d={`M-700,${horizon} L${w * 0.02},${horizon} C${w * 0.1},${horizon - 120} ${w * 0.16},${horizon - 190} ${w * 0.22},${horizon - 200} L${w * 0.42},${horizon - 205} C${w * 0.5},${horizon - 190} ${w * 0.56},${horizon - 110} ${w * 0.66},${horizon - 40} L${w + 700},${horizon - 20} L${w + 700},${horizon + 40} L-700,${horizon + 40} Z`} fill="#0E1222" />
      {cerroBrilho > 0 && <ellipse cx={w * 0.31} cy={horizon - 90} rx={34} ry={26} fill="#FF8A5A" opacity={cerroBrilho} />}
      {/* coxilha e galpão */}
      <path d={`M-700,${horizon + 20} Q${w * 0.3},${horizon - 30} ${w * 0.7},${horizon + 10} T${w + 700},${horizon} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#18211A" />
      <g transform={`translate(${w * 0.86},${horizon + 60})`}>
        <path d="M-150,0 L-150,-110 L0,-190 L150,-110 L150,0 Z" fill="#20180F" />
        <rect x={-40} y={-80} width={60} height={50} fill="#FFB65C" opacity={0.75 * flick} />
      </g>
      <path d={`M-700,${h * 0.82} Q${w * 0.4},${h * 0.79} ${w + 700},${h * 0.82} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#231A12" />
      {/* fogo de chão */}
      <g transform={`translate(${fogoX},${h * 0.955})`}>
        <ellipse cx={0} cy={-60} rx={520 * fogo} ry={420 * fogo} fill="url(#ncFire)" opacity={flick} />
        {[[-60, -10, 18], [-20, 0, 26], [30, -5, 20], [65, 5, 16]].map(([x, r, rr], i) => <rect key={i} x={x - 60} y={-12} width={140} height={22} rx={10} fill="#4A2E18" transform={`rotate(${r} ${x} 0)`} />)}
        {[0, 1, 2, 3, 4].map((i) => {
          const hh = (90 + 40 * Math.sin(t * 9 + i * 1.7)) * fogo;
          const x = -50 + i * 25;
          return <path key={i} d={`M${x - 26},0 Q${x - 18},${-hh * 0.5} ${x + Math.sin(t * 7 + i) * 10},${-hh} Q${x + 18},${-hh * 0.5} ${x + 26},0 Z`} fill={i % 2 ? '#FF8A1A' : '#FFC23A'} opacity={0.9} />;
        })}
        {Array.from({ length: 10 }).map((_, i) => {
          const life = ((t * 0.7 + i * 0.137) % 1);
          return <circle key={i} cx={Math.sin(i * 3 + t) * 40 * life + (i - 5) * 8} cy={-60 - life * 380 * fogo} r={4 * (1 - life)} fill="#FFD27A" opacity={1 - life} />;
        })}
      </g>
    </g>
  );
};

/* moldura sépia de livro antigo, com cantos queimados */
export const Sepia: React.FC<{ children: React.ReactNode; escuro?: boolean }> = ({ children, escuro }) => (
  <StageFrame fill={escuro ? '#2B1E14' : SEPIA}>
    {children}
    <rect x={-500} y={-500} width={1000} height={1000} fill="none" stroke="rgba(60,30,10,.45)" strokeWidth={70} />
    {[[-500, -500], [500, -500], [-500, 500], [500, 500]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={110} fill="rgba(40,20,5,.55)" />)}
  </StageFrame>
);

export const StageLivro: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = easeOut(clamp((t - a - 0.2) / 0.8));
  return (
    <Sepia>
      <g transform={`translate(0,${lerp(60, 0, k)}) rotate(${lerp(-8, -3, k)})`} opacity={k}>
        <rect x={-260} y={-330} width={520} height={640} rx={18} fill="#6B3A1E" stroke={TINTA} strokeWidth={8} />
        <rect x={-230} y={-300} width={460} height={580} rx={10} fill="none" stroke="#C9A24A" strokeWidth={5} />
        <text x={0} y={-140} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={70} fill="#E9C46A">LENDAS</text>
        <text x={0} y={-60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={70} fill="#E9C46A">DO SUL</text>
        <text x={0} y={40} textAnchor="middle" fontFamily={F} fontSize={90}>📜</text>
        <text x={0} y={170} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={30} fill="#E9C46A">J. SIMÕES LOPES NETO</text>
        <text x={0} y={240} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill="#fff">1913</text>
      </g>
    </Sepia>
  );
};

/* princesa vira lagartixa; a pedra vermelha acende (virada) */
export const StageTeiniagua: React.FC<{ t: number; a: number; lagartixaT: number; pedraT: number }> = ({ t, a, lagartixaT, pedraT }) => {
  const vira = easeInOut(clamp((t - lagartixaT) / 0.9));
  const brilho = clamp((t - pedraT) / 0.4) * (0.75 + 0.25 * Math.sin(t * 8));
  return (
    <Sepia>
      {/* princesa (silhueta) */}
      <g opacity={1 - vira} transform={`scale(${1 - vira * 0.4})`}>
        <circle cx={0} cy={-230} r={70} fill={TINTA} />
        <path d="M-60,-170 Q0,-190 60,-170 L150,250 Q0,290 -150,250 Z" fill={TINTA} />
        <path d="M-90,-260 Q0,-360 90,-260" stroke={TINTA} strokeWidth={14} fill="none" />
        {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={Math.cos(i) * 200} cy={Math.sin(i * 1.7) * 280} r={6} fill="#C9A24A" opacity={0.7} />)}
      </g>
      {/* teiniaguá: lagartixa com a pedra */}
      <g opacity={vira} transform={`translate(0,40) scale(${0.6 + 0.4 * vira})`}>
        <path d="M-300,60 Q-150,0 0,20 Q150,40 260,0 Q300,-10 330,10 Q300,40 260,40 Q150,90 0,90 Q-150,90 -300,60 Z" fill="#5E7A3A" stroke={TINTA} strokeWidth={8} />
        {[[-150, 80, 140], [-80, 85, 120], [80, 80, 140], [150, 70, 120]].map(([x, y, h], i) => <path key={i} d={`M${x},${y} l${i % 2 ? 30 : -30},${h * 0.6} l${i % 2 ? 20 : -20},0`} stroke={TINTA} strokeWidth={14} fill="none" strokeLinecap="round" />)}
        <circle cx={300} cy={8} r={6} fill={TINTA} />
        <circle cx={250} cy={-20} r={brilho * 90} fill={RUBI} opacity={0.35 * brilho} />
        <circle cx={250} cy={-20} r={28} fill={brilho > 0.05 ? RUBI : '#7A2020'} stroke="#fff" strokeWidth={brilho * 6} />
      </g>
      <g transform={`translate(0,-400) scale(${pop(t, lagartixaT, 0.3)})`}>
        <rect x={-200} y={-50} width={400} height={86} rx={22} fill={TINTA} stroke={MUST} strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill="#fff">TEINIAGUÁ</text>
      </g>
    </Sepia>
  );
};

/* lagoa ao luar, a guampa e a moça */
export const StageGuampa: React.FC<{ t: number; a: number; guampaT: number; mocaT: number }> = ({ t, a, guampaT, mocaT }) => {
  const m = clamp((t - mocaT) / 0.6);
  return (
    <Sepia escuro>
      <circle cx={260} cy={-300} r={80} fill="#F4E6BE" />
      <ellipse cx={0} cy={220} rx={420} ry={110} fill="#3E5A6E" />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-120 + ((i * 47 + t * 20) % 240)} y={190 + i * 12} width={90} height={5} rx={2} fill="#F4E6BE" opacity={0.4} />)}
      <g transform={`translate(-60,${lerp(40, 0, clamp((t - guampaT) / 0.5))}) rotate(-20) scale(${pop(t, guampaT, 0.3)})`}>
        <path d="M-160,40 Q-40,-120 160,-60 L140,-10 Q-20,-60 -120,70 Z" fill="#D8C08A" stroke="#F4E6BE" strokeWidth={6} />
        <circle cx={150} cy={-35} r={30 + 30 * m} fill={RUBI} opacity={0.3 + 0.4 * m} />
      </g>
      <g opacity={m} transform={`translate(200,40) scale(${0.8 + 0.2 * m})`}>
        <circle cx={0} cy={-150} r={46} fill="#F4E6BE" />
        <path d="M-40,-110 L40,-110 L100,160 L-100,160 Z" fill="#F4E6BE" />
        <circle cx={0} cy={-200} r={10} fill={RUBI} />
      </g>
    </Sepia>
  );
};

/* sombra do sacristão e o carimbo CONDENADO */
export const StageCondenado: React.FC<{ t: number; a: number; condT: number }> = ({ t, a, condT }) => (
  <Sepia escuro>
    <rect x={-500} y={-500} width={1000} height={1000} fill="rgba(0,0,0,.25)" />
    <g transform="translate(0,60)" opacity={0.95}>
      <circle cx={0} cy={-230} r={70} fill="#0A0705" />
      <path d="M-80,-160 L80,-160 L160,300 L-160,300 Z" fill="#0A0705" />
    </g>
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-330 + i * 130} y={-500} width={22} height={1000} fill="#5A4A3A" opacity={clamp((t - a - 0.3) / 0.5)} />)}
    <g transform={`translate(0,320) rotate(-8) scale(${pop(t, condT, 0.25)})`}>
      <rect x={-300} y={-62} width={600} height={112} rx={12} fill="none" stroke={RUBI} strokeWidth={10} />
      <text x={0} y={22} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={70} fill={RUBI}>CONDENADO</text>
    </g>
  </Sepia>
);

/* o cerro com a caverna encantada brilhando */
export const StageCerro: React.FC<{ t: number; a: number; salT: number }> = ({ t, a, salT }) => {
  const b = clamp((t - salT) / 0.6) * (0.75 + 0.25 * Math.sin(t * 6));
  return (
    <Sepia escuro>
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={-480 + ((i * 131) % 960)} cy={-480 + ((i * 71) % 420)} r={2 + (i % 2)} fill="#F4E6BE" opacity={0.6} />)}
      <path d="M-500,320 C-380,150 -300,-40 -180,-60 L200,-70 C300,-40 380,150 500,300 L500,500 L-500,500 Z" fill="#1E140C" stroke="#8A6A40" strokeWidth={6} />
      <ellipse cx={0} cy={180} rx={260 * b + 10} ry={200 * b + 10} fill={RUBI} opacity={0.35 * b} />
      <path d="M-90,300 Q0,120 90,300 Z" fill={b > 0.05 ? '#FF7A3C' : '#2A1A10'} />
      <g transform={`translate(0,-330) scale(${pop(t, salT, 0.3)})`}>
        <rect x={-260} y={-52} width={520} height={92} rx={22} fill={TINTA} stroke={MUST} strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={46} fill="#fff">SALAMANCA</text>
      </g>
      <text x={0} y={-230} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={30} fill="#F4E6BE" opacity={clamp((t - a) / 0.4)}>CERRO DO JARAU · QUARAÍ</text>
    </Sepia>
  );
};

/* MÉTRICA: contador das sete provas (ícones genéricos, sem nomear) */
export const MetricProvas: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const n = Math.min(7, Math.floor(clamp((t - a - 0.3) / 2.6) * 7 + 0.0001) + (t > a + 0.3 ? 1 : 0));
  const icons = ['⚔️', '🐆', '💀', '🔥', '🐍', '🌩️', '💰'];
  return (
    <Sepia escuro>
      <text x={0} y={-390} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={50} fill="#F4E6BE">AS SETE PROVAS</text>
      {icons.map((e, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const x = row === 0 ? -330 + col * 220 : -220 + col * 220, y = -200 + row * 230;
        const on = i < n;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${on ? pop(t, a + 0.3 + i * (2.6 / 7), 0.25) : 1})`}>
            <circle cx={0} cy={0} r={90} fill={on ? '#5A2A14' : '#241810'} stroke={on ? MUST : '#5A4A3A'} strokeWidth={6} />
            <text x={0} y={30} textAnchor="middle" fontFamily={F} fontSize={on ? 90 : 60} opacity={on ? 1 : 0.25}>{on ? e : '?'}</text>
          </g>
        );
      })}
      <g transform="translate(0,330)">
        <rect x={-220} y={-80} width={440} height={140} rx={30} fill={TINTA} stroke={MUST} strokeWidth={6} />
        <text x={0} y={30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#fff">{n} / 7</text>
      </g>
      <text x={-470} y={472} fontFamily={F} fontWeight={700} fontSize={22} fill="rgba(244,230,190,.75)">ilustração · Lendas do Sul (1913)</text>
    </Sepia>
  );
};

/* a moeda que nunca acabava; ao devolver, o encanto quebra */
export const StageMoeda: React.FC<{ t: number; a: number; devolveT?: number; livresT?: number }> = ({ t, a, devolveT = 1e9, livresT = 1e9 }) => {
  const spin = Math.abs(Math.cos(t * 3));
  const vai = easeInOut(clamp((t - devolveT) / 0.9));
  const livre = clamp((t - livresT) / 0.7);
  return (
    <Sepia escuro>
      <g transform={`translate(${lerp(0, 300, vai)},${lerp(-30, -330, vai)}) scale(${1 - 0.7 * vai})`} opacity={1 - vai * 0.8}>
        <circle cx={0} cy={0} r={260} fill="#FFD54A" opacity={0.18} />
        <ellipse cx={0} cy={0} rx={190 * (0.15 + 0.85 * spin)} ry={190} fill="#E9B526" stroke="#8A5A10" strokeWidth={10} />
        {spin > 0.4 && <text x={0} y={40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110 * spin} fill="#8A5A10">$</text>}
      </g>
      {livre > 0 && (
        <g opacity={livre}>
          <circle cx={0} cy={120} r={330 * livre} fill="#FFF1C2" opacity={0.25} />
          {[-90, 90].map((x, i) => (
            <g key={i} transform={`translate(${x},180)`}>
              <circle cx={0} cy={-150} r={44} fill="#FFF1C2" />
              <path d="M-45,-110 L45,-110 L80,160 L-80,160 Z" fill="#FFF1C2" />
            </g>
          ))}
          <text x={0} y={420} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill="#FFF1C2">LIVRES!</text>
        </g>
      )}
    </Sepia>
  );
};
