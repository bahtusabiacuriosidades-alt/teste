import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';
import { CuscoRun } from '../chars/Others';

/* #020 · Natal gaúcho: Natal no verão.
   Cenário novo: o pátio da casa do Lauro numa noite quente de dezembro (lua, vaga-lumes, varal de luzinhas,
   pinheirinho piscando, ventilador de pé, mesa com melancia e churrasqueira).
   Quadros 1000x1000 centrados em 0,0. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#2B2118';
const VERM = '#C62828';
const LUZES = ['#FF5252', '#FFD54F', '#69F0AE', '#40C4FF', '#FF80AB'];
const pisca = (t: number, i: number) => 0.35 + 0.65 * (Math.sin(t * 4 + i * 1.7) > -0.2 ? 1 : 0.2);

/* ---------- pinheirinho de Natal com luzes piscando ---------- */
export const Pinheirinho: React.FC<{ t: number; x: number; y: number; s?: number }> = ({ t, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={150} ry={22} fill="rgba(0,0,0,.3)" />
    <rect x={-60} y={-70} width={120} height={70} rx={10} fill="#8B3A22" />
    <rect x={-60} y={-70} width={120} height={14} fill="#A8502E" />
    <rect x={-14} y={-110} width={28} height={44} fill="#5A3A22" />
    {[[-110, 170, -100], [-200, 145, -190], [-290, 115, -280], [-370, 80, -360]].map(([yb, hw, _], i) => (
      <path key={i} d={`M${-hw},${yb} L0,${yb - 150} L${hw},${yb} Z`} fill={i % 2 ? '#1F6B3A' : '#24803F'} stroke="#164D2A" strokeWidth={4} />
    ))}
    {/* estrela */}
    <g transform={`translate(0,-520) scale(${1 + 0.08 * Math.sin(t * 3)})`}>
      <path d="M0,-38 L11,-12 L38,-12 L16,5 L24,32 L0,16 L-24,32 L-16,5 L-38,-12 L-11,-12 Z" fill={MUST} stroke="#FFF3C4" strokeWidth={4} />
      <circle cx={0} cy={0} r={60} fill="#FFE082" opacity={0.18} />
    </g>
    {/* luzinhas */}
    {Array.from({ length: 26 }).map((_, i) => {
      const row = Math.floor(i / 6.5), k = (i % 7) / 6;
      const yb = -130 - row * 92, hw = 150 - row * 30;
      const px = lerp(-hw, hw, k) * 0.9, py = yb - 16 + Math.sin(k * Math.PI) * 18;
      const c = LUZES[i % LUZES.length];
      return (
        <g key={i} opacity={pisca(t, i)}>
          <circle cx={px} cy={py} r={18} fill={c} opacity={0.3} />
          <circle cx={px} cy={py} r={8} fill={c} />
        </g>
      );
    })}
    {/* presentes */}
    {[[-120, VERM, 70], [110, '#1565C0', 60], [180, MUST, 46]].map(([px, c, sz], i) => (
      <g key={i} transform={`translate(${px},0)`}>
        <rect x={-(sz as number) / 2} y={-(sz as number)} width={sz as number} height={sz as number} fill={c as string} stroke="rgba(0,0,0,.3)" strokeWidth={3} />
        <rect x={-5} y={-(sz as number)} width={10} height={sz as number} fill="#fff" />
        <rect x={-(sz as number) / 2} y={-(sz as number) / 2 - 5} width={sz as number} height={10} fill="#fff" />
      </g>
    ))}
  </g>
);

/* ---------- ventilador de pé, girando ---------- */
export const Ventilador: React.FC<{ t: number; x: number; y: number; s?: number }> = ({ t, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={14} fill="#37474F" />
    <rect x={-7} y={-260} width={14} height={260} fill="#90A4AE" />
    <g transform={`translate(0,-300) rotate(${Math.sin(t * 0.8) * 18})`}>
      <circle cx={0} cy={0} r={92} fill="rgba(200,230,255,.18)" stroke="#CFD8DC" strokeWidth={5} />
      <g transform={`rotate(${(t * 900) % 360})`}>
        {[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={-44} rx={26} ry={46} fill="#B3E5FC" opacity={0.7} transform={`rotate(${a})`} />)}
      </g>
      <circle cx={0} cy={0} r={16} fill="#455A64" />
      {[0, 30, 60, 90, 120, 150].map((a) => <line key={a} x1={-92} y1={0} x2={92} y2={0} stroke="#CFD8DC" strokeWidth={2} transform={`rotate(${a})`} />)}
    </g>
  </g>
);

/* fatia de melancia */
export const Melancia: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${r})`}>
    <path d="M-90,0 A90,90 0 0 0 90,0 Z" fill="#2E7D32" />
    <path d="M-80,0 A80,80 0 0 0 80,0 Z" fill="#E8F5E9" />
    <path d="M-72,0 A72,72 0 0 0 72,0 Z" fill="#EF5350" />
    {[[-40, 18], [-14, 34], [14, 26], [42, 16], [0, 52], [-28, 44], [30, 44]].map(([sx, sy], i) => <ellipse key={i} cx={sx} cy={sy} rx={4} ry={7} fill="#1B1B1B" />)}
  </g>
);

/* churrasqueira de tijolo com espetos e fumaça */
const Churrasqueira: React.FC<{ t: number; x: number; y: number; s?: number }> = ({ t, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-130} y={-170} width={260} height={170} fill="#9C4A2E" />
    {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 5 }).map((_, c) => (
      <rect key={`${r}-${c}`} x={-130 + c * 52 + (r % 2 ? 26 : 0)} y={-170 + r * 28} width={50} height={26} fill="none" stroke="#6E2F1C" strokeWidth={2} />
    )))}
    <rect x={-150} y={-190} width={300} height={24} fill="#7A3A24" />
    {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={-100 + i * 28} cy={-196} r={12} fill={i % 3 ? '#E2541B' : '#FFB347'} opacity={0.7 + 0.3 * Math.sin(t * 7 + i)} />)}
    {[-60, 0, 60].map((ex, i) => (
      <g key={i}>
        <rect x={-150} y={-214 - i * 4} width={300} height={6} fill="#B0BEC5" transform={`rotate(${(i - 1) * 2} ${ex} -214)`} />
        <ellipse cx={ex} cy={-222 - i * 4} rx={34} ry={16} fill="#8B3A22" />
      </g>
    ))}
    {[0, 1, 2].map((i) => {
      const life = (t * 0.45 + i * 0.33) % 1;
      return <circle key={i} cx={Math.sin(t + i) * 30} cy={-250 - life * 260} r={30 + life * 50} fill="#fff" opacity={0.18 * (1 - life)} />;
    })}
  </g>
);

/* varal de luzinhas entre dois pontos (catenária) */
const VaralLuzes: React.FC<{ t: number; x1: number; y1: number; x2: number; y2: number; n?: number; seed?: number }> = ({ t, x1, y1, x2, y2, n = 14, seed = 0 }) => {
  const P = (k: number) => [lerp(x1, x2, k), lerp(y1, y2, k) + 70 * Math.sin(Math.PI * k)];
  const d = Array.from({ length: 21 }).map((_, i) => { const [px, py] = P(i / 20); return `${i ? 'L' : 'M'}${px},${py}`; }).join(' ');
  return (
    <g>
      <path d={d} stroke="#222" strokeWidth={3} fill="none" />
      {Array.from({ length: n }).map((_, i) => {
        const [px, py] = P((i + 0.5) / n);
        const c = LUZES[(i + seed) % LUZES.length];
        return (
          <g key={i} opacity={pisca(t * 0.8, i + seed)}>
            <circle cx={px} cy={py + 12} r={22} fill={c} opacity={0.25} />
            <ellipse cx={px} cy={py + 12} rx={7} ry={10} fill={c} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- cenário: pátio numa noite quente de dezembro ---------- */
export const NatalWorld: React.FC<{ t: number; w?: number; h?: number }> = ({ t, w = 1080, h = 1920 }) => {
  const horizon = h * 0.6;
  return (
    <g>
      <defs>
        <linearGradient id="ntCeu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1235" />
          <stop offset="0.65" stopColor="#23336B" />
          <stop offset="1" stopColor="#6A4C7A" />
        </linearGradient>
        <radialGradient id="ntLua" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFF8E1" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFF8E1" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ntChao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2F4A2A" />
          <stop offset="1" stopColor="#1E321C" />
        </linearGradient>
        <radialGradient id="ntCalor" cx="50%" cy="100%" r="70%">
          <stop offset="0" stopColor="#FFB74D" stopOpacity={0.22} />
          <stop offset="1" stopColor="#FFB74D" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 760} fill="url(#ntCeu)" />
      {Array.from({ length: 70 }).map((_, i) => {
        const sx = ((i * 157.3) % (w + 800)) - 400, sy = ((i * 89.7) % (horizon - 100)) - 300;
        return <circle key={i} cx={sx} cy={sy} r={i % 5 ? 2 : 3.4} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />;
      })}
      <circle cx={w * 0.2} cy={h * 0.15} r={260} fill="url(#ntLua)" />
      <circle cx={w * 0.2} cy={h * 0.15} r={86} fill="#FFF6D8" />
      <circle cx={w * 0.2 - 24} cy={h * 0.15 - 14} r={14} fill="#EDE1B8" opacity={0.6} />
      <circle cx={w * 0.2 + 28} cy={h * 0.15 + 22} r={10} fill="#EDE1B8" opacity={0.6} />
      {/* coxilhas escuras */}
      <path d={`M-700,${horizon - 50} Q${w * 0.25},${horizon - 150} ${w * 0.55},${horizon - 70} T${w + 700},${horizon - 100} L${w + 700},${horizon + 40} L-700,${horizon + 40} Z`} fill="#1C2A3E" />
      {/* casa do Lauro à esquerda, com varanda e janela acesa */}
      <g transform={`translate(${w * 0.2},${horizon + 40})`}>
        <rect x={-300} y={-260} width={520} height={260} fill="#C9A27A" />
        <rect x={-300} y={-260} width={520} height={260} fill="#1A2140" opacity={0.35} />
        <path d="M-340,-255 L-40,-400 L260,-255 Z" fill="#6B2F22" />
        <rect x={-230} y={-190} width={110} height={90} fill="#FFD27A" />
        <path d="M-230,-145 h110 M-175,-190 v90" stroke="#5A3A22" strokeWidth={6} />
        <rect x={20} y={-170} width={90} height={170} fill="#5A3A22" />
        <rect x={-260} y={-60} width={480} height={10} fill="#5A3A22" />
        <circle cx={-175} cy={-145} r={130} fill="#FFD27A" opacity={0.12} />
      </g>
      {/* varais de luzinhas pelo pátio */}
      <VaralLuzes t={t} x1={-120} y1={horizon - 300} x2={w * 0.55} y2={horizon - 250} n={12} />
      <VaralLuzes t={t} x1={w * 0.55} y1={horizon - 250} x2={w + 140} y2={horizon - 320} n={10} seed={3} />
      <rect x={w * 0.55 - 6} y={horizon - 260} width={12} height={300} fill="#4A3424" />
      {/* chão */}
      <rect x={-700} y={horizon + 40} width={w + 1400} height={h - horizon + 700} fill="url(#ntChao)" />
      <rect x={-700} y={horizon + 40} width={w + 1400} height={h - horizon + 700} fill="url(#ntCalor)" />
      <Pinheirinho t={t} x={w * 0.86} y={horizon + 210} s={0.78} />
      <Churrasqueira t={t} x={w * 0.5} y={horizon + 130} s={0.62} />
      {/* mesa com a melancia */}
      <g transform={`translate(${w * 0.08},${horizon + 300})`}>
        <rect x={-150} y={-90} width={300} height={18} fill="#8A5A34" />
        <rect x={-130} y={-72} width={14} height={72} fill="#6B4226" />
        <rect x={116} y={-72} width={14} height={72} fill="#6B4226" />
        <path d="M-150,-90 L150,-90 L130,-60 L-130,-60 Z" fill={VERM} opacity={0.85} />
        <Melancia x={-40} y={-92} s={0.6} r={180} />
        <Melancia x={60} y={-92} s={0.45} r={180} />
      </g>
      <Ventilador t={t} x={w * 0.64} y={horizon + 300} s={0.7} />
      {Array.from({ length: 36 }).map((_, i) => {
        const gx = ((i * 211.3) % (w + 200)) - 100, gy = horizon + 140 + ((i * 97.1) % (h - horizon - 140));
        return <path key={i} d={`M${gx},${gy} l-8,-22 M${gx},${gy} l2,-26 M${gx},${gy} l10,-20`} stroke="#3E5E30" strokeWidth={4} strokeLinecap="round" />;
      })}
      {/* vaga-lumes */}
      {Array.from({ length: 16 }).map((_, i) => {
        const fx = ((i * 131.7 + t * (12 + (i % 4) * 5)) % (w + 200)) - 100;
        const fy = horizon - 120 + ((i * 73.3) % 520) + Math.sin(t * 1.7 + i) * 30;
        const on = Math.max(0, Math.sin(t * 2.2 + i * 2.1));
        return (
          <g key={i} opacity={on}>
            <circle cx={fx} cy={fy} r={14} fill="#E6FF8A" opacity={0.3} />
            <circle cx={fx} cy={fy} r={4} fill="#F4FFC2" />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- Papai Noel (roupa: 0 = casacão vermelho, 1 = bombacha e chinelo) ---------- */
export const Noel: React.FC<{ t: number; roupa: number; suor?: number; leque?: boolean }> = ({ t, roupa, suor = 1, leque = true }) => {
  const g = roupa > 0.5;
  const arm = Math.sin(t * 9) * 14;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={150} ry={20} fill="rgba(0,0,0,.25)" />
      {/* pernas */}
      {g ? (
        <g>
          <path d="M-110,-250 C-130,-120 -120,-40 -90,-14 L-20,-14 C-10,-90 -6,-180 0,-250 Z" fill="#8E8E8E" />
          <path d="M110,-250 C130,-120 120,-40 90,-14 L20,-14 C10,-90 6,-180 0,-250 Z" fill="#7E7E7E" />
          {[-90, -60, 60, 90].map((fx) => <path key={fx} d={`M${fx},-200 l10,30 l-10,30 l10,30`} stroke="#5E5E5E" strokeWidth={4} fill="none" />)}
          {/* chinelo e pé de fora */}
          {[-58, 58].map((fx) => (
            <g key={fx} transform={`translate(${fx},0)`}>
              <ellipse cx={0} cy={-6} rx={52} ry={12} fill="#1565C0" />
              <ellipse cx={0} cy={-16} rx={40} ry={16} fill="#F2C39A" />
              <path d="M-14,-12 L0,-26 L14,-12" stroke="#fff" strokeWidth={5} fill="none" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect x={-90} y={-240} width={80} height={200} fill={VERM} />
          <rect x={10} y={-240} width={80} height={200} fill="#B71C1C" />
          {[-50, 50].map((fx) => <rect key={fx} x={fx - 52} y={-56} width={104} height={56} rx={20} fill="#1B1B1B" />)}
        </g>
      )}
      {/* barriga e casaco/camisa */}
      <ellipse cx={0} cy={-330} rx={150} ry={130} fill={g ? '#F5F1E8' : VERM} />
      {g ? (
        <g>
          <path d="M-60,-440 L0,-380 L60,-440" stroke="#DDD5C4" strokeWidth={6} fill="none" />
          <path d="M-56,-448 L0,-396 L56,-448 L30,-450 L0,-420 L-30,-450 Z" fill={MUST} />
          <rect x={-150} y={-262} width={300} height={40} fill="#5A3A22" />
          <rect x={-30} y={-262} width={60} height={40} rx={6} fill="#C0C0C0" />
        </g>
      ) : (
        <g>
          <rect x={-10} y={-450} width={20} height={240} fill="#fff" />
          <rect x={-150} y={-262} width={300} height={40} fill="#1B1B1B" />
          <rect x={-32} y={-266} width={64} height={48} rx={6} fill={MUST} />
          <rect x={-20} y={-256} width={40} height={28} fill="#1B1B1B" />
        </g>
      )}
      {/* braço esquerdo (do Noel) abanando com o chapéu/leque */}
      <g transform={`translate(130,-400) rotate(${-120 + arm})`}>
        <rect x={-22} y={0} width={44} height={130} rx={22} fill={g ? '#F5F1E8' : VERM} />
        <circle cx={0} cy={140} r={26} fill={g ? '#F2C39A' : '#fff'} />
        {leque && <path d="M0,150 L-60,240 A110,110 0 0 0 60,240 Z" fill={MUST} stroke="#8A5A10" strokeWidth={4} />}
      </g>
      <g transform="translate(-130,-400) rotate(20)">
        <rect x={-22} y={0} width={44} height={130} rx={22} fill={g ? '#F5F1E8' : VERM} />
        <circle cx={0} cy={140} r={26} fill={g ? '#F2C39A' : '#fff'} />
      </g>
      {/* cabeça */}
      <g transform="translate(0,-520)">
        <circle cx={0} cy={0} r={78} fill="#F2C39A" />
        <circle cx={-42} cy={18} r={18} fill="#FF8A80" opacity={0.7} />
        <circle cx={42} cy={18} r={18} fill="#FF8A80" opacity={0.7} />
        <path d="M-80,10 C-90,110 -40,150 0,152 C40,150 90,110 80,10 C50,40 -50,40 -80,10 Z" fill="#FAFAFA" />
        <path d="M-40,40 Q0,20 40,40 Q0,52 -40,40 Z" fill="#EEE" />
        <ellipse cx={0} cy={58} rx={16} ry={9} fill="#8B3A22" />
        {[-28, 28].map((ex) => (
          <g key={ex}>
            <path d={`M${ex - 14},-6 q14,10 28,0`} stroke="#3A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M${ex - 16},-26 q16,-10 32,2`} stroke="#EEE" strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <circle cx={0} cy={18} r={14} fill="#E8A07A" />
        {/* gorro */}
        <path d="M-82,-30 C-60,-120 40,-150 110,-80 L80,-40 Z" fill={VERM} />
        <rect x={-88} y={-44} width={176} height={30} rx={15} fill="#fff" />
        <circle cx={114} cy={-78} r={20} fill="#fff" />
      </g>
      {/* gotas de suor */}
      {suor > 0 && [0, 1, 2, 3].map((i) => {
        const life = (t * 1.4 + i * 0.25) % 1;
        const sx = [-96, 96, -70, 86][i], sy = -560 + life * 140;
        return <path key={i} d={`M${sx},${sy} q-10,18 0,24 q10,-6 0,-24 Z`} fill="#81D4FA" stroke="#fff" strokeWidth={2} opacity={suor * (1 - life)} transform={`scale(1.6) translate(${-sx * 0.375},${-sy * 0.375})`} />;
      })}
    </g>
  );
};

/* faixa de título no alto do quadro */
const Titulo: React.FC<{ t: number; a: number; texto: string }> = ({ t, a, texto }) => (
  <g transform={`translate(0,-410) scale(${pop(t, a + 0.1, 0.3)})`}>
    <rect x={-460} y={-56} width={920} height={108} rx={26} fill={TINTA} stroke={MUST} strokeWidth={6} />
    <text x={0} y={16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={texto.length > 26 ? 38 : 46} fill="#fff">{texto}</text>
  </g>
);
const Fonte: React.FC<{ txt: string }> = ({ txt }) => (
  <text x={0} y={478} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={22} fill="rgba(0,0,0,.55)">{txt}</text>
);

/* sol de rachar com termômetro subindo (sem número) */
const SolTermometro: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g>
    <g transform={`translate(300,-250) rotate(${t * 20})`}>
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-8} y={-150} width={16} height={46} rx={8} fill="#FFB300" transform={`rotate(${i * 30})`} />)}
    </g>
    <circle cx={300} cy={-250} r={90} fill="#FFD54F" stroke="#FFA000" strokeWidth={8} />
    <g transform="translate(-370,-120)">
      <rect x={-26} y={-200} width={52} height={330} rx={26} fill="#fff" stroke={TINTA} strokeWidth={6} />
      <rect x={-12} y={120 - 300 * k} width={24} height={300 * k + 10} fill="#E53935" />
      <circle cx={0} cy={150} r={44} fill="#E53935" stroke={TINTA} strokeWidth={6} />
    </g>
  </g>
);

/* 1 · gancho: o Papai Noel daqui sua até de bombacha (já na tela no 1º quadro) */
export const StageCalorao: React.FC<{ t: number }> = ({ t }) => (
  <StageFrame fill="#FFCC80">
    <rect x={-500} y={-500} width={1000} height={1000} fill="#FFB74D" />
    <rect x={-500} y={160} width={1000} height={340} fill="#C8A26A" />
    <SolTermometro t={t} k={clamp(0.55 + t * 0.12, 0, 0.95)} />
    <g transform="translate(0,330) scale(0.72)"><Noel t={t} roupa={1} suor={1} /></g>
  </StageFrame>
);

/* 4 · hemisférios: em cima inverno, embaixo verão */
export const StageHemisferios: React.FC<{ t: number; a: number; euT: number; aquiT: number }> = ({ t, a, euT, aquiT }) => {
  const kEu = easeOut(clamp((t - euT) / 0.4)), kAq = easeOut(clamp((t - aquiT) / 0.4));
  return (
    <StageFrame fill="#E3F2FD">
      <defs>
        <clipPath id="ntGlobo"><circle cx={0} cy={20} r={300} /></clipPath>
      </defs>
      <circle cx={0} cy={20} r={312} fill="#0D47A1" opacity={0.25} />
      <g clipPath="url(#ntGlobo)">
        <rect x={-300} y={-280} width={600} height={300} fill={kEu > 0 ? '#B3D9F2' : '#4FA3E0'} />
        <rect x={-300} y={20} width={600} height={300} fill={kAq > 0 ? '#FFB74D' : '#4FA3E0'} />
        {/* continentes estilizados */}
        <path d="M-120,-200 C-60,-240 40,-230 80,-180 C60,-120 0,-110 -40,-130 C-90,-120 -140,-150 -120,-200 Z" fill={kEu > 0 ? '#F5FAFF' : '#66BB6A'} />
        <path d="M-160,60 C-110,40 -60,70 -70,140 C-80,210 -110,260 -130,250 C-150,190 -190,110 -160,60 Z" fill="#66BB6A" />
        <path d="M60,40 C130,30 170,90 150,170 C120,220 80,200 70,150 C60,110 30,70 60,40 Z" fill="#7CB342" />
        {kEu > 0 && Array.from({ length: 14 }).map((_, i) => {
          const sx = -260 + ((i * 97) % 520), sy = -260 + (((t - euT) * 90 + i * 37) % 260);
          return <text key={i} x={sx} y={sy} fontSize={30} textAnchor="middle" fontFamily={F} opacity={kEu}>❄️</text>;
        })}
      </g>
      <line x1={-330} y1={20} x2={330} y2={20} stroke="#fff" strokeWidth={6} strokeDasharray="20 14" />
      <text x={330} y={8} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={22} fill="#fff">LINHA DO EQUADOR</text>
      {/* pino no RS */}
      <g transform={`translate(-110,170) scale(${pop(t, aquiT, 0.3)})`}>
        <path d="M0,0 C-30,-40 -30,-80 0,-80 C30,-80 30,-40 0,0 Z" fill="#E53935" stroke="#fff" strokeWidth={4} />
        <circle cx={0} cy={-56} r={12} fill="#fff" />
      </g>
      <g transform={`translate(0,-385) scale(${kEu})`}>
        <rect x={-300} y={-50} width={600} height={96} rx={24} fill="#fff" stroke="#1565C0" strokeWidth={6} />
        <text x={0} y={16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill="#1565C0">❄️ EUROPA: INVERNO</text>
      </g>
      <g transform={`translate(0,385) scale(${kAq})`}>
        <rect x={-330} y={-50} width={660} height={96} rx={24} fill="#E65100" stroke="#fff" strokeWidth={6} />
        <text x={0} y={16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill="#fff">☀️ RS: VERÃO · 21/12</text>
      </g>
      <Fonte txt="o verão começa no solstício de 21/12 · fonte: Observatório Nacional" />
    </StageFrame>
  );
};

/* 6 · o Natal aqui em casa: ventilador, melancia, churrasco */
export const StageAquiEmCasa: React.FC<{ t: number; a: number; ventT: number; melT: number; churT: number }> = ({ t, a, ventT, melT, churT }) => {
  const itens: [number, string, React.ReactNode][] = [
    [ventT, 'VENTILADOR LIGADO', <g transform="translate(0,105) scale(0.62)"><Ventilador t={t} x={0} y={0} /></g>],
    [melT, 'MELANCIA GELADA', <g><Melancia x={0} y={-30} s={0.95} r={180} /><text x={-40} y={-60} fontSize={40} fontFamily={F}>🧊</text></g>],
    [churT, 'CHURRASCO!', <g transform="translate(0,-20)">
      <rect x={-120} y={-8} width={240} height={10} fill="#B0BEC5" />
      {[-60, 0, 60].map((ex) => <ellipse key={ex} cx={ex} cy={-4} rx={34} ry={22} fill="#8B3A22" />)}
      {[0, 1, 2].map((i) => { const life = (t * 0.6 + i * 0.33) % 1; return <circle key={i} cx={Math.sin(t * 2 + i) * 20} cy={-40 - life * 100} r={14 + life * 20} fill="#fff" opacity={0.35 * (1 - life)} />; })}
    </g>],
  ];
  return (
    <StageFrame fill="#1E2A4A">
      {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={-450 + i * 100} cy={-330 + (i % 2) * 20} r={9} fill={LUZES[i % 5]} opacity={pisca(t, i)} />)}
      <Titulo t={t} a={a} texto="🏠 NATAL AQUI EM CASA" />
      {itens.map(([at, label, draw], i) => {
        const k = pop(t, at - 0.1, 0.3);
        const x = -320 + i * 320;
        return (
          <g key={i} transform={`translate(${x},60) scale(${k})`} opacity={k > 0 ? 1 : 0}>
            <rect x={-145} y={-200} width={290} height={380} rx={28} fill="#FFF4DC" stroke={MUST} strokeWidth={6} />
            {draw}
            <rect x={-140} y={110} width={280} height={66} rx={0} fill={MUST} />
            <text x={0} y={154} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={label.length > 14 ? 24 : 30} fill={TINTA}>{label}</text>
            <text x={110} y={-160} textAnchor="middle" fontFamily={F} fontSize={44}>✅</text>
          </g>
        );
      })}
      <text x={0} y={380} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#fff" opacity={clamp((t - churT - 0.3) / 0.3)}>☃️ BONECO DE NEVE? NEM PENSAR!</text>
    </StageFrame>
  );
};

/* 8 · Natal Luz de Gramado: 1986 → 2026, 41ª edição, luzinhas acendendo uma a uma */
export const MetricNatalLuz: React.FC<{ t: number; a: number; anoT: number; hojeT: number }> = ({ t, a, anoT, hojeT }) => {
  const k = easeInOut(clamp((t - anoT) / (hojeT - anoT + 0.4)));
  const ed = Math.max(1, Math.round(1 + 40 * k));
  const n = 20;
  return (
    <StageFrame fill="#12183A">
      <Titulo t={t} a={a} texto="✨ NATAL LUZ DE GRAMADO" />
      {/* linha do tempo */}
      <line x1={-380} y1={-60} x2={380} y2={-60} stroke="#3A4580" strokeWidth={14} strokeLinecap="round" />
      <line x1={-380} y1={-60} x2={-380 + 760 * k} y2={-60} stroke={MUST} strokeWidth={14} strokeLinecap="round" />
      {Array.from({ length: n }).map((_, i) => {
        const on = k >= i / (n - 1);
        const x = -380 + (760 * i) / (n - 1);
        const c = LUZES[i % 5];
        return (
          <g key={i}>
            <line x1={x} y1={-60} x2={x} y2={-30} stroke="#555" strokeWidth={2} />
            <circle cx={x} cy={-22} r={on ? 26 : 0} fill={c} opacity={0.3} />
            <ellipse cx={x} cy={-22} rx={9} ry={13} fill={on ? c : '#3A3F5C'} />
          </g>
        );
      })}
      <g transform={`scale(${pop(t, anoT - 0.15, 0.3)})`}>
        <text x={-380} y={-110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#fff">1986</text>
        <text x={-380} y={60} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={26} fill="#B0B8E0">1ª EDIÇÃO</text>
      </g>
      <g opacity={k > 0.95 ? 1 : 0.25}>
        <text x={380} y={-110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill={MUST}>2026</text>
      </g>
      <text x={0} y={190} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={150} fill={MUST}>{ed}ª</text>
      <text x={0} y={250} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={36} fill="#fff">EDIÇÃO</text>
      <g transform={`translate(0,350) scale(${pop(t, hojeT, 0.3)})`}>
        <rect x={-420} y={-46} width={840} height={88} rx={24} fill={MUST} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={38} fill={TINTA}>🏆 MAIOR EVENTO DE NATAL DO BRASIL</text>
      </g>
      <text x={0} y={478} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={22} fill="rgba(255,255,255,.55)">fontes: Correio Braziliense · Canal Rural · Wikipédia</text>
    </StageFrame>
  );
};

/* cavalo com galhada de rena */
const CavaloRena: React.FC<{ t: number }> = ({ t }) => {
  const leg = Math.sin(t * 10) * 14;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={170} ry={18} fill="rgba(0,0,0,.25)" />
      {[[-100, leg], [-60, -leg], [80, -leg], [120, leg]].map(([lx, r], i) => (
        <g key={i} transform={`translate(${lx},-150) rotate(${r})`}>
          <rect x={-12} y={0} width={24} height={150} rx={10} fill={i % 2 ? '#7A4A26' : '#8B5A2E'} />
          <rect x={-14} y={136} width={28} height={16} rx={4} fill="#2B1A0E" />
        </g>
      ))}
      <ellipse cx={10} cy={-190} rx={170} ry={80} fill="#8B5A2E" />
      <path d="M-160,-210 C-230,-190 -240,-120 -210,-90" stroke="#3A2414" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d="M120,-230 C150,-300 170,-340 200,-360 L250,-320 C220,-290 200,-240 170,-180 Z" fill="#8B5A2E" />
      <path d="M130,-240 C150,-300 170,-330 196,-352" stroke="#3A2414" strokeWidth={18} fill="none" />
      <g transform="translate(225,-350) rotate(30)">
        <ellipse cx={0} cy={0} rx={40} ry={78} fill="#8B5A2E" />
        <ellipse cx={0} cy={56} rx={30} ry={30} fill="#6E4422" />
        <circle cx={-14} cy={-20} r={7} fill="#1B1B1B" />
        <circle cx={14} cy={66} r={6} fill="#E53935" />
        {/* galhada de rena */}
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M${sd * 14},-70 L${sd * 30},-140 M${sd * 22},-100 L${sd * 56},-120 M${sd * 28},-128 L${sd * 6},-160 M${sd * 30},-140 L${sd * 58},-170`} stroke="#6B4226" strokeWidth={10} strokeLinecap="round" fill="none" />
        ))}
      </g>
      {/* pelego e laço no pescoço */}
      <rect x={-50} y={-280} width={120} height={50} rx={18} fill="#EDE3D1" />
      <circle cx={150} cy={-260} r={14} fill={MUST} />
    </g>
  );
};

/* trenó de papelão puxado pelo Cusco */
const TrenoCusco: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g transform="translate(-230,0)">
      <path d="M-120,-10 L120,-10 Q150,-10 150,-40" stroke="#B0BEC5" strokeWidth={8} fill="none" />
      <rect x={-110} y={-110} width={220} height={96} fill="#C8A070" stroke="#8A6A3E" strokeWidth={4} />
      <path d="M-110,-110 L-80,-140 L80,-140 L110,-110" fill="#D7B585" stroke="#8A6A3E" strokeWidth={4} />
      <text x={0} y={-50} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={22} fill="#6A4A1E">FRÁGIL 🎁</text>
      {[[-50, VERM], [10, '#1565C0'], [60, '#2E7D32']].map(([gx, c], i) => <rect key={i} x={(gx as number) - 22} y={-170} width={44} height={44} fill={c as string} stroke="#fff" strokeWidth={4} />)}
    </g>
    <line x1={-80} y1={-60} x2={40} y2={-120} stroke="#6B4226" strokeWidth={5} />
    <g transform="translate(110,0) scale(0.42)"><CuscoRun t={t} bread={false} /></g>
  </g>
);

/* 10–12 · Papai Noel gaúcho: casacão → bombacha e chinelo; cavalo no lugar das renas; Cusco puxando o trenó */
export const StagePapaiGaucho: React.FC<{ t: number; a: number; virT: number; cavaloT: number; cuscoT: number }> = ({ t, a, virT, cavaloT, cuscoT }) => {
  const kv = easeInOut(clamp((t - virT) / 0.45));
  const flip = Math.max(0.03, Math.abs(Math.cos(kv * Math.PI)));
  const cav = easeOut(clamp((t - cavaloT) / 0.6));
  const cu = clamp((t - cuscoT) / 1.6);
  return (
    <StageFrame fill="#1E2A4A">
      <rect x={-500} y={-500} width={1000} height={700} fill="#26356A" />
      {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={-480 + ((i * 97) % 960)} cy={-300 + ((i * 53) % 400)} r={3} fill="#fff" opacity={0.6} />)}
      <rect x={-500} y={200} width={1000} height={300} fill="#2F4A2A" />
      <Titulo t={t} a={a} texto={kv > 0.5 ? '🤠 PAPAI NOEL GAÚCHO' : '🥵 CASACÃO EM DEZEMBRO?'} />
      <g transform={`translate(${130 + 400 * (1 - cav)},320) scale(0.8)`} opacity={cav}><CavaloRena t={t} /></g>
      <g transform={`translate(${-150 - cav * 60},420) scale(${0.85 * flip},0.85)`}><Noel t={t} roupa={kv} suor={kv > 0.5 ? 0.6 : 1} leque={kv <= 0.5} /></g>
      {cu > 0 && cu < 1 && <g transform={`translate(${lerp(-760, 820, cu)},460) scale(0.8)`}><TrenoCusco t={t} /></g>}
      {kv > 0.5 && (
        <g transform={`translate(0,-290) scale(${pop(t, virT + 0.25, 0.3)})`}>
          <rect x={-300} y={-40} width={600} height={76} rx={20} fill={MUST} />
          <text x={0} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill={TINTA}>👖 BOMBACHA + 🩴 CHINELO</text>
        </g>
      )}
    </StageFrame>
  );
};

/* gorrinho de Papai Noel pro Cusco (no sistema de coordenadas do CuscoSit) */
export const GorroCusco: React.FC<{ tilt: number }> = ({ tilt }) => (
  <g transform={`rotate(${tilt} 0 -320)`}>
    <g transform="translate(52,-396) rotate(14) scale(0.85)">
      <path d="M-70,0 C-50,-90 40,-120 100,-50 L70,-10 Z" fill={VERM} />
      <rect x={-78} y={-14} width={156} height={30} rx={15} fill="#fff" />
      <circle cx={104} cy={-48} r={18} fill="#fff" />
    </g>
  </g>
);
