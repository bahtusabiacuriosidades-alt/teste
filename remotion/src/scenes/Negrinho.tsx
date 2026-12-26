import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { Sepia } from './Causo';

/* #012 · O Negrinho do Pastoreio (Domingo de Causo). Quadros em sépia 1000x1000.
   Respeito: nada de violência na tela; o castigo só é dito. Silhuetas simples, sem caricatura. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#3B2614';
const LUZ = '#FFE7A0';

const Vela: React.FC<{ t: number; x: number; y: number; s?: number }> = ({ t, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle cx={0} cy={-150} r={90} fill={LUZ} opacity={0.25 + 0.08 * Math.sin(t * 9)} />
    <rect x={-26} y={-110} width={52} height={150} rx={8} fill="#F4EBDD" stroke={TINTA} strokeWidth={5} />
    <line x1={0} y1={-110} x2={0} y2={-125} stroke={TINTA} strokeWidth={4} />
    <path d={`M0,${-190 + Math.sin(t * 11) * 4} Q22,-150 0,-124 Q-22,-150 0,${-190 + Math.sin(t * 11) * 4} Z`} fill="#FFB52E" />
    <path d="M0,-165 Q9,-145 0,-130 Q-9,-145 0,-165 Z" fill="#FFF3C4" />
  </g>
);

/* gancho e final: a vela acesa pro Negrinho */
export const StageVela: React.FC<{ t: number; a: number; texto?: string }> = ({ t, a, texto }) => (
  <Sepia escuro>
    <Vela t={t} x={0} y={180} s={1.6} />
    {texto && (
      <g transform={`translate(0,-330) scale(${pop(t, a + 0.3, 0.3)})`}>
        <rect x={-380} y={-56} width={760} height={100} rx={24} fill={TINTA} stroke={MUST} strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#fff">{texto}</text>
      </g>
    )}
  </Sepia>
);

/* o menino no campo olhando o céu (de costas, silhueta) */
export const StageMenino: React.FC<{ t: number; a: number; senhoraT: number }> = ({ t, a, senhoraT }) => (
  <Sepia>
    <path d="M-500,200 Q-200,150 0,180 T500,170 L500,500 L-500,500 Z" fill="#B89A6A" />
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={-460 + ((i * 131) % 920)} cy={-460 + ((i * 71) % 520)} r={3} fill={TINTA} opacity={0.35} />)}
    <g transform="translate(0,190)">
      <circle cx={0} cy={-230} r={42} fill={TINTA} />
      <path d="M-46,-190 L46,-190 L56,-40 L-56,-40 Z" fill={TINTA} />
      <rect x={-46} y={-44} width={36} height={130} rx={12} fill={TINTA} />
      <rect x={10} y={-44} width={36} height={130} rx={12} fill={TINTA} />
    </g>
    <g transform={`translate(0,-370) scale(${pop(t, senhoraT, 0.3)})`}>
      <rect x={-330} y={-50} width={660} height={90} rx={22} fill={TINTA} stroke={MUST} strokeWidth={5} />
      <text x={0} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill="#fff">✨ AFILHADO DE NOSSA SENHORA</text>
    </g>
  </Sepia>
);

/* a carreira: o baio perde por pouco */
export const StageCarreira: React.FC<{ t: number; a: number; perdeuT: number }> = ({ t, a, perdeuT }) => {
  const k = easeInOut(clamp((t - a - 0.2) / 3.2));
  const Cav: React.FC<{ x: number; y: number; cor: string }> = ({ x, y, cor }) => {
    const g = Math.sin(t * 16) * 14;
    return (
      <g transform={`translate(${x},${y})`}>
        <ellipse cx={0} cy={0} rx={110} ry={46} fill={cor} stroke={TINTA} strokeWidth={5} />
        <path d="M90,-20 L150,-90 L185,-75 L130,0 Z" fill={cor} stroke={TINTA} strokeWidth={5} />
        {[-70, -40, 50, 80].map((lx, i) => <line key={i} x1={lx} y1={30} x2={lx + (i % 2 ? g : -g)} y2={110} stroke={TINTA} strokeWidth={14} strokeLinecap="round" />)}
        <path d="M-110,-10 Q-170,10 -160,60" stroke={TINTA} strokeWidth={12} fill="none" />
      </g>
    );
  };
  return (
    <Sepia>
      <rect x={-500} y={140} width={1000} height={360} fill="#B89A6A" />
      <rect x={330} y={-160} width={14} height={420} fill={TINTA} />
      <rect x={344} y={-160} width={90} height={60} fill="#fff" stroke={TINTA} strokeWidth={4} />
      <Cav x={lerp(-640, 180, k)} y={70} cor="#6B4A2E" />
      <Cav x={lerp(-660, 120, k)} y={220} cor="#E1C27A" />
      <text x={lerp(-660, 120, k)} y={360} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={TINTA}>BAIO</text>
      <g transform={`translate(-150,-330) scale(${pop(t, perdeuT, 0.25)}) rotate(-6)`} opacity={t > perdeuT ? 1 : 0}>
        <rect x={-180} y={-50} width={360} height={96} rx={14} fill="none" stroke="#8E1B1B" strokeWidth={8} />
        <text x={0} y={18} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={56} fill="#8E1B1B">PERDEU</text>
      </g>
    </Sepia>
  );
};

/* MÉTRICA: 30 cavalos · 30 dias (contadores que sobem) */
export const MetricTrinta: React.FC<{ t: number; a: number; diasT: number }> = ({ t, a, diasT }) => {
  const c = Math.round(30 * easeOut(clamp((t - a - 0.3) / 1.6)));
  const d = Math.round(30 * easeOut(clamp((t - diasT) / 1.4)));
  return (
    <Sepia escuro>
      {Array.from({ length: 30 }).map((_, i) => {
        const on = i < c;
        return <text key={i} x={-420 + (i % 10) * 93} y={-300 + Math.floor(i / 10) * 95} fontFamily={F} fontSize={62} opacity={on ? 1 : 0.12}>🐎</text>;
      })}
      <g transform="translate(-230,250)">
        <rect x={-200} y={-90} width={400} height={170} rx={30} fill={TINTA} stroke={MUST} strokeWidth={6} />
        <text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#fff">{c}</text>
        <text x={0} y={60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={MUST}>CAVALOS</text>
      </g>
      <g transform={`translate(230,250) scale(${pop(t, diasT, 0.3)})`} opacity={t > diasT ? 1 : 0.15}>
        <rect x={-200} y={-90} width={400} height={170} rx={30} fill={TINTA} stroke={MUST} strokeWidth={6} />
        <text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#fff">{d}</text>
        <text x={0} y={60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={MUST}>DIAS SOZINHO</text>
      </g>
      <text x={-470} y={472} fontFamily={F} fontWeight={700} fontSize={22} fill="rgba(244,230,190,.75)">conforme a lenda · Lendas do Sul (1913)</text>
    </Sepia>
  );
};

/* os pingos de cera viram luzinhas no campo escuro (virada) */
export const StageLuzinhas: React.FC<{ t: number; a: number; velaT: number; achouT?: number }> = ({ t, a, velaT, achouT = 1e9 }) => {
  const n = Math.floor(clamp((t - velaT) / 3.2) * 40);
  const achou = clamp((t - achouT) / 0.6);
  return (
    <Sepia escuro>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#140E0A" />
      <path d="M-500,120 Q-200,80 0,110 T500,100 L500,500 L-500,500 Z" fill="#20160F" />
      {Array.from({ length: n }).map((_, i) => {
        const x = -440 + ((i * 197) % 880), y = 150 + ((i * 89) % 300);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={26} fill={LUZ} opacity={0.18 + 0.08 * Math.sin(t * 5 + i)} />
            <circle cx={x} cy={y} r={7} fill={LUZ} />
          </g>
        );
      })}
      <Vela t={t} x={-300} y={60} s={0.7} />
      {achou > 0 && Array.from({ length: 7 }).map((_, i) => <text key={i} x={-360 + i * 110} y={-80 + (i % 2) * 40} fontFamily={F} fontSize={70} opacity={achou}>🐎</text>)}
      <g transform={`translate(0,-380) scale(${pop(t, velaT, 0.3)})`}>
        <rect x={-300} y={-50} width={600} height={90} rx={22} fill="#3B2614" stroke={MUST} strokeWidth={5} />
        <text x={0} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#fff">🕯️ CADA PINGO, UMA LUZ</text>
      </g>
    </Sepia>
  );
};

/* trecho sóbrio: só o campo escuro e o formigueiro ao longe, sem violência */
export const StageSobrio: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <Sepia escuro>
    <rect x={-500} y={-500} width={1000} height={1000} fill="#0F0A07" />
    <circle cx={260} cy={-280} r={60} fill="#C9BFA0" opacity={0.6} />
    <path d="M-500,180 Q-150,140 0,170 T500,160 L500,500 L-500,500 Z" fill="#1A120C" />
    <path d="M-70,175 Q0,110 70,175 Z" fill="#2A1C12" opacity={clamp((t - a - 0.4) / 1)} />
  </Sepia>
);

/* o estancieiro (vulto, de perfil olhando pra esquerda), origem nos pés. anda = 0..1 do passo; susto = 0..1 */
const Estancieiro: React.FC<{ t: number; anda: number; susto: number }> = ({ t, anda, susto }) => {
  const sw = Math.sin(t * 9) * 18 * anda;
  const cor = '#46301F', borda = '#8A6A44';
  const braco = (base: number) => {
    const ang = lerp(base, base > 0 ? 150 : 118, susto); // de pendurado para levantado na frente do rosto
    return <rect x={-12} y={0} width={24} height={150} rx={12} fill={cor} stroke={borda} strokeWidth={3} transform={`translate(-10,-318) rotate(${ang})`} />;
  };
  return (
    <g transform={`rotate(${8 * susto} 0 0)`}>
      <rect x={-22} y={-160} width={36} height={160} rx={14} fill={cor} stroke={borda} strokeWidth={3} transform={`rotate(${sw} 0 -150)`} />
      <rect x={-14} y={-160} width={36} height={160} rx={14} fill={cor} stroke={borda} strokeWidth={3} transform={`rotate(${-sw} 0 -150)`} />
      {braco(10 + sw * 0.6)}
      <path d="M-52,-330 L44,-330 L64,-140 L-62,-140 Z" fill={cor} stroke={borda} strokeWidth={3} />
      <path d="M-24,-330 L-6,-250 L10,-330 Z" fill="#7E0F18" />
      <circle cx={-4} cy={-372} r={40} fill={cor} stroke={borda} strokeWidth={3} />
      <path d="M-44,-362 Q-62,-350 -66,-336 Q-50,-346 -34,-350 Z" fill="#120A06" />
      <ellipse cx={-4} cy={-404} rx={92} ry={13} fill="#120A06" />
      <path d="M-44,-406 Q-40,-452 -4,-454 Q32,-452 36,-406 Z" fill="#120A06" />
      {braco(-6 - sw * 0.6)}
      {susto > 0.05 && <text x={-30} y={-470} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={70} fill={LUZ} opacity={susto}>!</text>}
    </g>
  );
};

/* a virada: o estancieiro volta lá e encontra o menino de pé, sem marca, ao lado de Nossa Senhora (vulto de luz) */
export const StageNossaSenhora: React.FC<{ t: number; a: number; luzT: number }> = ({ t, a, luzT }) => {
  const k = easeOut(clamp((t - luzT) / 1.2));
  const passo = clamp((t - a) / 2.2);
  const susto = easeOut(clamp((t - a - 3.5) / 0.45)); // leva o susto no "tava de pé"
  const ex = lerp(560, 270, easeOut(passo)) + 45 * susto;
  return (
    <Sepia escuro>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#1A120C" />
      <path d="M-500,250 Q0,230 500,250 L500,500 L-500,500 Z" fill="#120C08" />
      <circle cx={-150} cy={-40} r={480 * k} fill={LUZ} opacity={0.22} />
      <circle cx={-150} cy={-40} r={300 * k} fill={LUZ} opacity={0.25} />
      <g opacity={k} transform="translate(-300,60)">
        <ellipse cx={0} cy={-330} rx={70} ry={14} fill="none" stroke={LUZ} strokeWidth={8} />
        <circle cx={0} cy={-270} r={50} fill="#FFF6DA" />
        <path d="M-60,-240 Q0,-270 60,-240 L130,250 L-130,250 Z" fill="#FFF6DA" />
        <path d="M60,-240 Q100,-120 130,250" stroke="#E8D08A" strokeWidth={6} fill="none" />
      </g>
      <g transform="translate(-60,140)" opacity={clamp((t - a - 2.8) / 0.6)}>
        <circle cx={0} cy={-190} r={40} fill="#5A3A22" />
        <path d="M-44,-152 L44,-152 L52,-10 L-52,-10 Z" fill="#7A5A3A" />
        <rect x={-42} y={-14} width={32} height={120} rx={12} fill="#5A3A22" />
        <rect x={10} y={-14} width={32} height={120} rx={12} fill="#5A3A22" />
      </g>
      <g transform={`translate(${ex},250) scale(0.95)`}>
        <Estancieiro t={t} anda={passo < 1 ? 1 : 0} susto={susto} />
      </g>
      <g transform={`translate(0,-400) scale(${pop(t, luzT + 0.4, 0.3)})`}>
        <rect x={-260} y={-50} width={520} height={90} rx={22} fill="#3B2614" stroke={MUST} strokeWidth={5} />
        <text x={0} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#fff">SEM NENHUMA MARCA</text>
      </g>
    </Sepia>
  );
};

/* ele segue campeando, montado no baio, com a tropilha, sob a lua */
export const StageCampeando: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const x = lerp(520, -420, clamp((t - a) / 7));
  return (
    <Sepia escuro>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#18202E" />
      <circle cx={250} cy={-260} r={80} fill="#F4E6BE" />
      {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={-460 + ((i * 131) % 920)} cy={-460 + ((i * 71) % 420)} r={2.5} fill="#F4E6BE" opacity={0.6} />)}
      <path d="M-500,160 Q-150,110 0,150 T500,140 L500,500 L-500,500 Z" fill="#0E1420" />
      <g transform={`translate(${x},130)`}>
        <circle cx={40} cy={-40} r={110} fill={LUZ} opacity={0.14} />
        <text x={0} y={-10} fontFamily={F} fontSize={90}>🏇</text>
        {Array.from({ length: 6 }).map((_, i) => <text key={i} x={130 + i * 75} y={(i % 2) * 18} fontFamily={F} fontSize={56}>🐎</text>)}
      </g>
    </Sepia>
  );
};
