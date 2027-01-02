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
/* cenario: 'galpao' (original: lua pequena, cerro ao fundo e galpão) · 'campo' (#012: campo aberto, lua cheia
   enorme no horizonte, umbu e tropilha) · 'cerro' (#011: ao pé do Cerro do Jarau, grande e perto, com a furna) */
export const NoiteCauso: React.FC<{ t: number; fogo?: number; cerroBrilho?: number; fogoX?: number; w?: number; h?: number; cenario?: 'galpao' | 'campo' | 'cerro' | 'serros' | 'missoes'; raio?: number; ouro?: number; cruzeiro?: number }> = ({ t, fogo = 1, cerroBrilho = 0, fogoX = 540, w = 1080, h = 1920, cenario = 'galpao', raio = 0, ouro = 0, cruzeiro = 0 }) => {
  if (cenario === 'missoes') return <RuinasMissoes t={t} fogo={fogo} fogoX={fogoX} w={w} h={h} cruzeiro={cruzeiro} />;
  if (cenario === 'serros') return <SerraTemporal t={t} fogo={fogo} fogoX={fogoX} w={w} h={h} raio={raio} ouro={ouro} />;
  if (cenario === 'campo') return <CampoLua t={t} fogo={fogo} fogoX={fogoX} w={w} h={h} />;
  if (cenario === 'cerro') return <PeDoCerro t={t} fogo={fogo} cerroBrilho={cerroBrilho} fogoX={fogoX} w={w} h={h} />;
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
      <FogoChao t={t} fogo={fogo} fogoX={fogoX} h={h} />
    </g>
  );
};

/* fogo de chão (identidade do Domingo de Causo, vai em todos os cenários) */
const FogoChao: React.FC<{ t: number; fogo: number; fogoX: number; h: number }> = ({ t, fogo, fogoX, h }) => {
  const flick = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3 + 1);
  return (
    <g transform={`translate(${fogoX},${h * 0.955})`}>
        <defs><radialGradient id="fcFire" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFB347" stopOpacity="0.75" /><stop offset="0.5" stopColor="#FF7A1A" stopOpacity="0.25" /><stop offset="1" stopColor="#FF7A1A" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={0} cy={-60} rx={520 * fogo} ry={420 * fogo} fill="url(#fcFire)" opacity={flick} />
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
  );
};

const Estrelas: React.FC<{ t: number; w: number; top: number; n?: number }> = ({ t, w, top, n = 120 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const x = ((i * 173.7) % (w + 1200)) - 600, y = ((i * 97.3) % (top + 500)) - 500;
      return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#fff" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * (0.8 + (i % 5) * 0.3) + i))} />;
    })}
  </>
);

/* #012 · campo aberto do pampa com lua cheia nascendo, umbu solitário e tropilha pastando (o Negrinho pastoreava cavalos) */
const CampoLua: React.FC<{ t: number; fogo: number; fogoX: number; w: number; h: number }> = ({ t, fogo, fogoX, w, h }) => {
  const horizon = h * 0.66;
  const mx = w * 0.3, my = horizon - 150;
  const cavalo = (x: number, y: number, s: number, flip: number, i: number) => {
    const pasta = Math.max(0, Math.sin(t * 0.7 + i * 2)) * 18; // abaixa a cabeça pra pastar
    return (
      <g key={i} transform={`translate(${x},${y}) scale(${s * flip},${s})`} fill="#07090F">
        <ellipse cx={0} cy={-62} rx={62} ry={26} />
        <path d={`M48,-74 L78,${-118 + pasta} L96,${-112 + pasta} L104,${-90 + pasta * 1.6} L92,${-84 + pasta * 1.6} L70,-60 Z`} />
        <path d="M-60,-70 Q-82,-50 -76,-18" stroke="#07090F" strokeWidth={8} fill="none" />
        {[-44, -28, 30, 46].map((lx, j) => <rect key={j} x={lx - 5} y={-46} width={10} height={46} />)}
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id="clSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050A1A" />
          <stop offset="0.55" stopColor="#1B2B55" />
          <stop offset="0.85" stopColor="#4A4A70" />
          <stop offset="1" stopColor="#8A6E6A" />
        </linearGradient>
        <radialGradient id="clMoon"><stop offset="0" stopColor="#FFF1C8" stopOpacity="0.7" /><stop offset="0.45" stopColor="#FFE6A8" stopOpacity="0.18" /><stop offset="1" stopColor="#FFE6A8" stopOpacity="0" /></radialGradient>
        <radialGradient id="clMoonFace" cx="40%" cy="38%"><stop offset="0" stopColor="#FFFBEA" /><stop offset="1" stopColor="#F3DFAE" /></radialGradient>
        <linearGradient id="clChao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F2B2A" /><stop offset="1" stopColor="#141A14" /></linearGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 700} fill="url(#clSky)" />
      <Estrelas t={t} w={w} top={horizon - 420} n={140} />
      {/* lua cheia grande nascendo no horizonte */}
      <circle cx={mx} cy={my} r={560} fill="url(#clMoon)" />
      <circle cx={mx} cy={my} r={190} fill="url(#clMoonFace)" />
      {[[-60, -40, 38], [50, 30, 28], [-10, 70, 22], [70, -60, 18], [-80, 50, 14]].map(([x, y, r], i) => <circle key={i} cx={mx + x} cy={my + y} r={r} fill="#E2CC98" opacity={0.55} />)}
      {/* nuvens finas passando na frente da lua */}
      {[0, 1].map((i) => {
        const x = ((t * 14 + i * 700) % 1900) - 700;
        return <ellipse key={i} cx={x} cy={my + 40 + i * 110} rx={260} ry={16} fill="#2A3358" opacity={0.55} />;
      })}
      {/* coxilhas suaves, sem casa nenhuma: campo aberto */}
      <path d={`M-700,${horizon} Q${w * 0.2},${horizon - 40} ${w * 0.55},${horizon - 10} T${w + 700},${horizon - 25} L${w + 700},${horizon + 60} L-700,${horizon + 60} Z`} fill="#0C1220" />
      {/* umbu solitário */}
      <g transform={`translate(${w * 0.82},${horizon + 10})`} fill="#06080E">
        <path d="M-26,0 Q-40,-60 -14,-140 L14,-140 Q34,-60 26,0 Z" />
        {[[-120, -190, 120], [0, -240, 140], [110, -185, 115], [-60, -270, 90], [70, -265, 95]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * (1 + 0.015 * Math.sin(t * 1.3 + i))} />)}
      </g>
      {/* tropilha pastando na lua */}
      {cavalo(w * 0.05, horizon + 22, 0.9, 1, 0)}
      {cavalo(w * 0.42, horizon + 30, 1.05, -1, 1)}
      {cavalo(w * 0.58, horizon + 18, 0.75, 1, 2)}
      <path d={`M-700,${horizon + 30} Q${w * 0.4},${horizon + 10} ${w + 700},${horizon + 40} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="url(#clChao)" />
      {/* capim ao vento */}
      {Array.from({ length: 60 }).map((_, i) => {
        const x = -500 + i * 36, y = h * 0.8 + ((i * 53) % 90);
        const sw = Math.sin(t * 1.8 + i * 0.6) * 10;
        return <path key={i} d={`M${x},${y} q${sw * 0.5},-30 ${sw},-56 M${x + 8},${y} q${sw * 0.4},-22 ${sw + 10},-40`} stroke="#2E3B2A" strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      <path d={`M-700,${h * 0.84} Q${w * 0.4},${h * 0.81} ${w + 700},${h * 0.84} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#1D1710" />
      <FogoChao t={t} fogo={fogo} fogoX={fogoX} h={h} />
    </g>
  );
};

/* #011 · ao pé do Cerro do Jarau: o cerro grande e perto, de topo achatado, com a furna (a Salamanca) que brilha
   conforme cerroBrilho; lua minguante pequena à direita, céu arroxeado, pedras e macegas em primeiro plano */
const PeDoCerro: React.FC<{ t: number; fogo: number; cerroBrilho: number; fogoX: number; w: number; h: number }> = ({ t, fogo, cerroBrilho, fogoX, w, h }) => {
  const horizon = h * 0.72;
  const fx = w * 0.4, fy = horizon - 230; // boca da furna
  const pulso = 0.8 + 0.2 * Math.sin(t * 2.2);
  const brilho = 0.25 + 0.75 * cerroBrilho; // a furna sempre tem um fiozinho de luz
  return (
    <g>
      <defs>
        <linearGradient id="pcSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A0716" />
          <stop offset="0.55" stopColor="#2A1A3F" />
          <stop offset="1" stopColor="#4B2A44" />
        </linearGradient>
        <linearGradient id="pcCerro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B2D4C" />
          <stop offset="1" stopColor="#15101C" />
        </linearGradient>
        <radialGradient id="pcFurna"><stop offset="0" stopColor="#FF6A3C" stopOpacity="0.95" /><stop offset="0.4" stopColor="#E0262E" stopOpacity="0.35" /><stop offset="1" stopColor="#E0262E" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 700} fill="url(#pcSky)" />
      <Estrelas t={t} w={w} top={horizon - 560} n={110} />
      {/* lua minguante */}
      <g transform={`translate(${w * 0.86},${h * 0.12})`}>
        <path d="M0,-56 A56,56 0 1,0 0,56 A42,52 0 1,1 0,-56 Z" fill="#F7EBC8" transform="rotate(-20)" />
      </g>
      {/* cerro distante à direita */}
      <path d={`M${w * 0.55},${horizon} C${w * 0.75},${horizon - 120} ${w * 0.95},${horizon - 140} ${w + 700},${horizon - 60} L${w + 700},${horizon + 40} L${w * 0.55},${horizon + 40} Z`} fill="#1E1628" />
      {/* Cerro do Jarau: grande, perto, topo achatado, paredões de pedra */}
      <path d={`M-700,${horizon + 40} L-700,${horizon - 120} C${w * -0.2},${horizon - 220} ${w * 0.02},${horizon - 390} ${w * 0.12},${horizon - 450} L${w * 0.66},${horizon - 470} C${w * 0.76},${horizon - 400} ${w * 0.86},${horizon - 220} ${w * 1.02},${horizon - 60} L${w * 1.1},${horizon + 40} Z`} fill="url(#pcCerro)" />
      {/* veios e paredões */}
      {[[0.16, 0.2], [0.28, 0.12], [0.52, 0.18], [0.6, 0.3]].map(([x, k], i) => (
        <path key={i} d={`M${w * x},${horizon - 445} q${-30 + i * 10},120 ${-10},${260 * (1 + k)}`} stroke="#3A2E48" strokeWidth={6} fill="none" opacity={0.7} />
      ))}
      <path d={`M${w * 0.12},${horizon - 450} L${w * 0.66},${horizon - 470}`} stroke="#4A3A5A" strokeWidth={8} opacity={0.6} />
      {/* a furna da Salamanca */}
      <ellipse cx={fx} cy={fy} rx={480} ry={300} fill="url(#pcFurna)" opacity={brilho * pulso * 0.8} />
      <path d={`M${fx - 70},${fy + 60} Q${fx - 60},${fy - 50} ${fx},${fy - 60} Q${fx + 60},${fy - 50} ${fx + 70},${fy + 60} Z`} fill="#0A0508" />
      <path d={`M${fx - 50},${fy + 60} Q${fx - 40},${fy - 30} ${fx},${fy - 38} Q${fx + 40},${fy - 30} ${fx + 50},${fy + 60} Z`} fill="#FF7A4A" opacity={brilho * pulso} />
      {/* faíscas saindo da furna */}
      {Array.from({ length: 8 }).map((_, i) => {
        const life = ((t * 0.35 + i * 0.125) % 1);
        return <circle key={i} cx={fx + Math.sin(i * 2.3 + t * 0.8) * 60 * life} cy={fy - life * 260} r={4 * (1 - life)} fill="#FFB38A" opacity={(1 - life) * brilho} />;
      })}
      {/* chão: macega e pedras */}
      <path d={`M-700,${horizon + 10} Q${w * 0.4},${horizon - 20} ${w + 700},${horizon + 20} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#1A1A1E" />
      {[[-0.3, 0.735, 46], [1.25, 0.738, 54], [-0.05, 0.742, 30], [1.05, 0.74, 34]].map(([x, y, r], i) => (
        <ellipse key={i} cx={w * x} cy={h * y} rx={r} ry={r * 0.5} fill="#25212B" />
      ))}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = -480 + i * 52, y = h * 0.79 + ((i * 41) % 60);
        const sw = Math.sin(t * 1.5 + i) * 8;
        return <path key={i} d={`M${x},${y} q${sw},-26 ${sw * 1.5},-48`} stroke="#3A3030" strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      <path d={`M-700,${h * 0.83} Q${w * 0.4},${h * 0.8} ${w + 700},${h * 0.83} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#22170F" />
      <FogoChao t={t} fogo={fogo} fogoX={fogoX} h={h} />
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

/* #015 · serra de pedra em noite de temporal (A Mãe do Ouro): nuvens carregadas, serrania recortada e um cerro alto
   onde o raio cai (prop raio 0..1 = clarão); ouro 0..1 acende um brilho dourado dentro do cerro */
const SerraTemporal: React.FC<{ t: number; fogo: number; fogoX: number; w: number; h: number; raio: number; ouro: number }> = ({ t, fogo, fogoX, w, h, raio, ouro }) => {
  const horizon = h * 0.68;
  const px = w * 0.64, py = horizon - 430; // pico do cerro grande
  const nuvem = (i: number) => {
    const x = ((t * (10 + i * 3) + i * 520) % 2300) - 800, y = h * 0.06 + (i % 4) * 95;
    return <ellipse key={i} cx={x} cy={y} rx={420 + (i % 3) * 90} ry={70 + (i % 2) * 30} fill={i % 2 ? '#1E2238' : '#262B45'} opacity={0.85} />;
  };
  const bolt = `M${px - 60},-700 L${px - 10},${py - 520} L${px - 70},${py - 470} L${px + 10},${py - 260} L${px - 40},${py - 230} L${px + 4},${py}`;
  return (
    <g>
      <defs>
        <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07080F" />
          <stop offset="0.55" stopColor="#1A1D33" />
          <stop offset="1" stopColor="#3A3350" />
        </linearGradient>
        <radialGradient id="stOuro"><stop offset="0" stopColor="#FFD54A" stopOpacity="0.95" /><stop offset="0.5" stopColor="#FFB300" stopOpacity="0.35" /><stop offset="1" stopColor="#FFB300" stopOpacity="0" /></radialGradient>
        <radialGradient id="stFlash" cx="64%" cy="10%" r="90%"><stop offset="0" stopColor="#E8ECFF" stopOpacity="0.9" /><stop offset="1" stopColor="#8FA0FF" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 700} fill="url(#stSky)" />
      <Estrelas t={t} w={w} top={horizon - 700} n={50} />
      {Array.from({ length: 9 }).map((_, i) => nuvem(i))}
      {raio > 0 && <rect x={-700} y={-700} width={w + 1400} height={horizon + 700} fill="url(#stFlash)" opacity={raio * 0.8} />}
      {/* serrania ao fundo (gente amontoada que virou serra comprida) */}
      <path d={`M-700,${horizon - 60} L-300,${horizon - 170} L-120,${horizon - 120} L60,${horizon - 230} L200,${horizon - 150} L330,${horizon - 210} L460,${horizon - 130} L${w + 700},${horizon - 90} L${w + 700},${horizon + 60} L-700,${horizon + 60} Z`} fill={raio > 0.3 ? '#2A2F4E' : '#121528'} />
      {/* o cerro grande, de pedra, onde o raio cai */}
      <path d={`M${px - 420},${horizon + 20} L${px - 300},${horizon - 180} L${px - 210},${horizon - 230} L${px - 120},${py + 90} L${px - 40},${py + 20} L${px},${py} L${px + 50},${py + 40} L${px + 130},${py + 110} L${px + 230},${horizon - 220} L${px + 330},${horizon - 120} L${px + 460},${horizon + 20} Z`} fill={raio > 0.3 ? '#3A3B55' : '#17192B'} />
      {/* fendas da pedra e as "covas" (olhos e boca) bem discretas */}
      <path d={`M${px - 140},${py + 160} l40,60 l-20,70 M${px + 90},${py + 170} l-30,80 l30,60`} stroke="#0A0B15" strokeWidth={6} fill="none" opacity={0.7} />
      <ellipse cx={px - 70} cy={py + 230} rx={22} ry={14} fill="#07080F" opacity={0.75} />
      <ellipse cx={px + 40} cy={py + 228} rx={22} ry={14} fill="#07080F" opacity={0.75} />
      <ellipse cx={px - 15} cy={py + 330} rx={50} ry={22} fill="#07080F" opacity={0.75} />
      {/* mato no topo (os cabelos) */}
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={px - 120 + i * 30} cy={py + 70 - Math.abs(i - 4) * -14 - 40} r={20 + (i % 3) * 4} fill="#0D140F" />)}
      {ouro > 0 && <ellipse cx={px - 20} cy={py + 260} rx={260} ry={230} fill="url(#stOuro)" opacity={ouro * (0.75 + 0.25 * Math.sin(t * 5))} />}
      {raio > 0.15 && (
        <g opacity={Math.min(1, raio * 1.4)}>
          <path d={bolt} stroke="#C9D3FF" strokeWidth={22} fill="none" strokeLinejoin="round" opacity={0.35} />
          <path d={bolt} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinejoin="round" />
        </g>
      )}
      {/* campo e pedras em primeiro plano */}
      <path d={`M-700,${horizon + 20} Q${w * 0.3},${horizon - 10} ${w * 0.7},${horizon + 25} T${w + 700},${horizon + 10} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#151B16" />
      {[[w * 0.08, h * 0.79, 70], [w * 0.92, h * 0.8, 90], [w * 0.75, h * 0.77, 40]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.55} fill="#252630" />)}
      {Array.from({ length: 50 }).map((_, i) => {
        const x = -500 + i * 44, y = h * 0.8 + ((i * 53) % 80);
        const sw = Math.sin(t * 3.2 + i * 0.6) * 16; // vento de temporal
        return <path key={i} d={`M${x},${y} q${sw * 0.5},-30 ${sw},-56 M${x + 8},${y} q${sw * 0.4},-22 ${sw + 10},-40`} stroke="#2A3326" strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      <path d={`M-700,${h * 0.84} Q${w * 0.4},${h * 0.81} ${w + 700},${h * 0.84} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#1D1710" />
      <FogoChao t={t} fogo={fogo} fogoX={fogoX} h={h} />
      {raio > 0 && <rect x={-700} y={-700} width={w + 1400} height={h + 1400} fill="#DDE4FF" opacity={raio * 0.18} />}
    </g>
  );
};

/* #024 · ruínas de pedra de uma igreja missioneira (genérica) numa noite limpa, com o Cruzeiro do Sul bem visível.
   cruzeiro = 0..1: as estrelas do Cruzeiro acendem em dourado (a lua do Sepé no céu). */
export const CRUZEIRO: [number, number, number][] = [[770, 300, 19], [745, 640, 22], [640, 480, 17], [890, 450, 15], [820, 540, 9]];
const RuinasMissoes: React.FC<{ t: number; fogo: number; fogoX: number; w: number; h: number; cruzeiro: number }> = ({ t, fogo, fogoX, w, h, cruzeiro }) => {
  const horizon = h * 0.68;
  const pedra = '#3A2622', pedraLuz = '#5A3A30', junta = '#24160F';
  const arco = (x: number, y: number, lw: number, lh: number) => <path d={`M${x - lw / 2},${y} L${x - lw / 2},${y - lh + lw / 2} A${lw / 2},${lw / 2} 0 0 1 ${x + lw / 2},${y - lh + lw / 2} L${x + lw / 2},${y} Z`} fill="#0A0D1C" />;
  return (
    <g>
      <defs>
        <linearGradient id="rmSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03061A" />
          <stop offset="0.6" stopColor="#14204A" />
          <stop offset="0.9" stopColor="#3A3560" />
          <stop offset="1" stopColor="#6A4E5A" />
        </linearGradient>
        <radialGradient id="rmStar"><stop offset="0" stopColor="#FFE9A8" stopOpacity="0.9" /><stop offset="0.4" stopColor="#FFC94A" stopOpacity="0.3" /><stop offset="1" stopColor="#FFC94A" stopOpacity="0" /></radialGradient>
        <linearGradient id="rmVia" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8E9CD8" stopOpacity="0" /><stop offset="0.5" stopColor="#8E9CD8" stopOpacity="0.16" /><stop offset="1" stopColor="#8E9CD8" stopOpacity="0" /></linearGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 700} fill="url(#rmSky)" />
      {/* via láctea suave */}
      <path d={`M-200,-300 Q${w * 0.5},${horizon * 0.35} ${w + 300},${horizon * 0.55} L${w + 300},${horizon * 0.75} Q${w * 0.5},${horizon * 0.55} -200,-100 Z`} fill="url(#rmVia)" />
      <Estrelas t={t} w={w} top={horizon - 300} n={170} />
      {/* Cruzeiro do Sul: sempre visível; na virada, acende em dourado */}
      {CRUZEIRO.map(([x, y, r], i) => {
        const k = clamp(cruzeiro * 5 - i);
        const tw = 0.85 + 0.15 * Math.sin(t * 3 + i);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r * (6 + 10 * k)} fill="url(#rmStar)" opacity={(0.25 + 0.75 * k) * tw} />
            <circle cx={x} cy={y} r={r * (0.6 + 0.3 * k)} fill={k > 0.5 ? '#FFE7A0' : '#F4F6FF'} />
            <path d={`M${x - r * 2.2},${y} L${x + r * 2.2},${y} M${x},${y - r * 2.2} L${x},${y + r * 2.2}`} stroke="#fff" strokeWidth={2} opacity={0.5 + 0.5 * k} />
          </g>
        );
      })}
      {/* coxilhas escuras */}
      <path d={`M-700,${horizon} Q${w * 0.25},${horizon - 50} ${w * 0.6},${horizon - 15} T${w + 700},${horizon - 30} L${w + 700},${horizon + 80} L-700,${horizon + 80} Z`} fill="#0A0E1C" />
      {/* ruínas: fachada de pedra com arcos e uma torre quebrada à esquerda */}
      <g transform={`translate(${w * 0.5},${horizon + 40})`}>
        <path d="M-470,0 L-470,-430 L-400,-430 L-400,-520 L-330,-520 L-330,-430 L-250,-440 L-250,-560 Q-160,-680 -40,-640 L60,-700 L120,-620 L250,-640 L250,-470 L330,-470 L330,-380 L470,-360 L470,0 Z" fill={pedra} />
        {/* luz da lua batendo de cima */}
        <path d="M-470,-430 L-400,-430 L-400,-520 L-330,-520 L-330,-430 L-250,-440 L-250,-560 Q-160,-680 -40,-640 L60,-700 L120,-620 L250,-640 L250,-610 L120,-590 L60,-670 L-40,-610 Q-160,-650 -230,-540 L-230,-420 L-330,-410 L-470,-410 Z" fill={pedraLuz} opacity={0.7} />
        {arco(-130, 0, 150, 330)}
        {arco(80, 0, 110, 250)}
        {arco(-360, -150, 70, 150)}
        {arco(370, -120, 70, 140)}
        {arco(-130, -420, 60, 110)}
        {/* juntas das pedras */}
        {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M-470,${-45 * (i + 1)} L470,${-45 * (i + 1) + 6}`} stroke={junta} strokeWidth={3} opacity={0.5} />)}
        {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={-460 + ((i * 97) % 900)} y={-30 - ((i * 53) % 380)} width={4} height={40} fill={junta} opacity={0.4} />)}
        {/* capim e mato crescendo nas pedras */}
        {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={-470 + i * 62} cy={-6 - (i % 3) * 8} r={26 + (i % 4) * 6} fill="#0E140E" />)}
      </g>
      <path d={`M-700,${horizon + 40} Q${w * 0.4},${horizon + 20} ${w + 700},${horizon + 50} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#151A14" />
      {Array.from({ length: 60 }).map((_, i) => {
        const x = -500 + i * 36, y = h * 0.8 + ((i * 53) % 90);
        const sw = Math.sin(t * 1.8 + i * 0.6) * 10;
        return <path key={i} d={`M${x},${y} q${sw * 0.5},-30 ${sw},-56 M${x + 8},${y} q${sw * 0.4},-22 ${sw + 10},-40`} stroke="#2E3B2A" strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      <path d={`M-700,${h * 0.84} Q${w * 0.4},${h * 0.81} ${w + 700},${h * 0.84} L${w + 700},${h + 700} L-700,${h + 700} Z`} fill="#1D1710" />
      <FogoChao t={t} fogo={fogo} fogoX={fogoX} h={h} />
    </g>
  );
};
