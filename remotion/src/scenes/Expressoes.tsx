import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';
import { CuscoSit } from '../chars/Others';
import { Pia } from '../chars/Pia';

/* #016 · Tu fala gaúcho mesmo? 5 expressões (parte 1).
   Cenário novo: pátio de galpão numa manhã de sol (butiazeiro, varal, banco com a gaita, churrasqueira de chão).
   Quadros 1000x1000 centrados em 0,0: primeiro o literal (ao pé da letra), depois vira o sentido de verdade. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#2B2118';
const BUTIA = '#F2A02B';
const VERDE = '#2E7D32';

/* ---------- butiazeiro (palmeira do butiá) ---------- */
const Butiazeiro: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const sway = Math.sin(t * 0.8) * 2;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-26,0 Q-34,-240 -8,-470 L18,-470 Q4,-240 26,0 Z" fill="#7A6450" />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M-22,${-40 - i * 48} q22,-14 44,0`} stroke="#5E4C3C" strokeWidth={6} fill="none" />)}
      <g transform={`translate(4,-470) rotate(${sway})`}>
        {[-150, -115, -80, -45, -10, 25, 60, 95, 130, 165].map((a, i) => (
          <g key={i} transform={`rotate(${a})`}>
            <path d="M0,0 Q120,-70 250,20" stroke={i % 2 ? '#5E8A5A' : '#7BA06E'} strokeWidth={14} fill="none" strokeLinecap="round" />
            {Array.from({ length: 7 }).map((_, j) => <path key={j} d={`M${40 + j * 30},${-28 + j * 3} l14,34`} stroke="#6E9A62" strokeWidth={5} />)}
          </g>
        ))}
        {/* cacho de butiá */}
        {[[-30, 40], [-12, 52], [6, 46], [-22, 62], [0, 66], [14, 58], [-8, 78]].map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r={11} fill={BUTIA} stroke="#B96E12" strokeWidth={2} />)}
      </g>
    </g>
  );
};

const GaitaBanco: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-170} y={-90} width={340} height={22} rx={6} fill="#8A5A34" />
    {[-140, 120].map((lx, i) => <rect key={i} x={lx} y={-70} width={20} height={70} fill="#6B4226" />)}
    {/* gaita (acordeom) em cima do banco */}
    <g transform="translate(-40,-92)">
      <rect x={-60} y={-110} width={50} height={110} rx={8} fill="#B3262B" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-8 + i * 12} y={-104} width={8} height={98} fill={i % 2 ? '#EDE3D1' : '#C9BBA4'} />)}
      <rect x={64} y={-110} width={46} height={110} rx={8} fill="#B3262B" stroke={TINTA} strokeWidth={4} />
      {[-90, -60, -30].map((by, i) => <circle key={i} cx={87} cy={by} r={6} fill="#F4EBDD" />)}
    </g>
  </g>
);

const Varal: React.FC<{ t: number; x1: number; x2: number; y: number }> = ({ t, x1, x2, y }) => {
  const roupas: [number, string, 'camisa' | 'pano'][] = [[0.18, '#F4F1EA', 'camisa'], [0.38, MUST, 'pano'], [0.58, '#5B7FA6', 'camisa'], [0.78, '#E8A6B4', 'pano']];
  return (
    <g>
      <rect x={x1 - 8} y={y - 10} width={16} height={330} fill="#6B4226" />
      <rect x={x2 - 8} y={y - 10} width={16} height={330} fill="#6B4226" />
      <path d={`M${x1},${y} Q${(x1 + x2) / 2},${y + 40} ${x2},${y}`} stroke="#5A5048" strokeWidth={3} fill="none" />
      {roupas.map(([k, c, tipo], i) => {
        const rx = lerp(x1, x2, k), ry = y + 40 * (1 - Math.pow(2 * k - 1, 2));
        const bal = Math.sin(t * 1.6 + i) * 5;
        return (
          <g key={i} transform={`translate(${rx},${ry}) rotate(${bal})`}>
            {tipo === 'camisa'
              ? <path d="M-40,0 L40,0 L56,26 L38,34 L36,96 L-36,96 L-38,34 L-56,26 Z" fill={c} stroke="rgba(0,0,0,.25)" strokeWidth={2} />
              : <rect x={-34} y={0} width={68} height={74} fill={c} stroke="rgba(0,0,0,.25)" strokeWidth={2} />}
            <rect x={-4} y={-6} width={8} height={14} fill="#8A5A34" />
          </g>
        );
      })}
    </g>
  );
};

/* churrasqueira de chão: fogo baixo com dois espetos (aparece no fundo do pátio) */
const Assado: React.FC<{ t: number; x: number; y: number; s?: number }> = ({ t, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={150} ry={22} fill="rgba(0,0,0,.18)" />
    {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-100 + i * 25} cy={-4 + (i % 2) * 4} r={14} fill={i % 3 ? '#E2541B' : '#FFB347'} opacity={0.75 + 0.25 * Math.sin(t * 6 + i)} />)}
    {[-50, 50].map((ex, i) => (
      <g key={i} transform={`translate(${ex},0) rotate(${i ? 14 : -14})`}>
        <rect x={-4} y={-170} width={8} height={176} fill="#9AA0A6" />
        <rect x={-26} y={-150} width={52} height={70} rx={20} fill="#8B3A22" />
      </g>
    ))}
    {[0, 1, 2].map((i) => {
      const life = (t * 0.5 + i * 0.33) % 1;
      return <circle key={i} cx={Math.sin(t + i) * 30} cy={-180 - life * 200} r={30 + life * 40} fill="#fff" opacity={0.25 * (1 - life)} />;
    })}
  </g>
);

/* ---------- cenário: pátio de galpão de manhã ---------- */
export const PatioWorld: React.FC<{ t: number; w?: number; h?: number }> = ({ t, w = 1080, h = 1920 }) => {
  const horizon = h * 0.6;
  return (
    <g>
      <defs>
        <linearGradient id="ptCeu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5DA9E0" />
          <stop offset="0.7" stopColor="#BFE1F2" />
          <stop offset="1" stopColor="#F6E7C6" />
        </linearGradient>
        <radialGradient id="ptSol" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFF8D6" />
          <stop offset="0.35" stopColor="#FFE9A3" stopOpacity={0.8} />
          <stop offset="1" stopColor="#FFE9A3" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ptChao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8DBB5A" />
          <stop offset="1" stopColor="#5E8F3A" />
        </linearGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={horizon + 760} fill="url(#ptCeu)" />
      <circle cx={w * 0.84} cy={h * 0.17} r={330} fill="url(#ptSol)" />
      <circle cx={w * 0.84} cy={h * 0.17} r={78} fill="#FFF6CC" />
      {[[w * 0.15, h * 0.12, 1], [w * 0.55, h * 0.2, 0.8], [w * 1.2, h * 0.09, 1.1]].map(([cx, cy, s], i) => (
        <g key={i} transform={`translate(${cx + ((t * 8 + i * 140) % 400) - 200},${cy}) scale(${s})`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={120} ry={40} fill="#fff" />
          <ellipse cx={-60} cy={10} rx={70} ry={30} fill="#fff" />
          <ellipse cx={70} cy={8} rx={80} ry={32} fill="#fff" />
        </g>
      ))}
      {/* coxilhas ao longe */}
      <path d={`M-700,${horizon - 60} Q${w * 0.2},${horizon - 170} ${w * 0.5},${horizon - 90} T${w + 700},${horizon - 110} L${w + 700},${horizon + 40} L-700,${horizon + 40} Z`} fill="#9CC27A" />
      <path d={`M-700,${horizon - 10} Q${w * 0.35},${horizon - 90} ${w * 0.75},${horizon - 30} T${w + 700},${horizon - 40} L${w + 700},${horizon + 60} L-700,${horizon + 60} Z`} fill="#86B262" />
      {/* galpão ao fundo, à direita */}
      <g transform={`translate(${w * 0.66},${horizon + 20})`}>
        <rect x={-210} y={-200} width={420} height={200} fill="#B9845A" />
        {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-210 + i * 42} y={-200} width={3} height={200} fill="#8E5E3A" />)}
        <path d="M-250,-195 L0,-330 L250,-195 Z" fill="#7C3B26" />
        <path d="M-250,-195 L0,-330 L250,-195" stroke="#5A2A1A" strokeWidth={8} fill="none" />
        <rect x={-50} y={-130} width={100} height={130} fill="#5A3A22" />
        <rect x={110} y={-150} width={60} height={50} fill="#F7E7B8" stroke="#5A3A22" strokeWidth={6} />
        <rect x={-170} y={-150} width={60} height={50} fill="#F7E7B8" stroke="#5A3A22" strokeWidth={6} />
      </g>
      {/* cerca */}
      {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-220 + i * 100} y={horizon - 10} width={12} height={90} fill="#8E6A4A" />)}
      <rect x={-220} y={horizon + 10} width={1600} height={8} fill="#8E6A4A" />
      <rect x={-220} y={horizon + 45} width={1600} height={8} fill="#8E6A4A" />
      {/* chão do pátio */}
      <rect x={-700} y={horizon + 40} width={w + 1400} height={h - horizon + 700} fill="url(#ptChao)" />
      <path d={`M${w * 0.3},${h + 700} Q${w * 0.45},${horizon + 300} ${w * 0.62},${horizon + 60} L${w * 0.72},${horizon + 60} Q${w * 0.62},${horizon + 320} ${w * 0.72},${h + 700} Z`} fill="#C9A676" opacity={0.55} />
      <Varal t={t} x1={-60} x2={420} y={horizon - 230} />
      <Butiazeiro x={w * 0.95} y={horizon + 170} s={1.05} t={t} />
      <Assado t={t} x={w * 0.42} y={horizon + 200} s={0.75} />
      <GaitaBanco x={w * 0.12} y={horizon + 330} s={0.9} />
      {Array.from({ length: 40 }).map((_, i) => {
        const gx = ((i * 211.3) % (w + 200)) - 100, gy = horizon + 120 + ((i * 97.1) % (h - horizon - 120));
        return <path key={i} d={`M${gx},${gy} l-8,-22 M${gx},${gy} l2,-26 M${gx},${gy} l10,-20`} stroke="#4E7F2E" strokeWidth={4} strokeLinecap="round" />;
      })}
      {/* luz quente da manhã */}
      <rect x={-700} y={-700} width={w + 1400} height={h + 1400} fill="#FFD98A" opacity={0.08} />
    </g>
  );
};

/* ---------- quadros ---------- */
/* faixa do título no alto: "1 · ME CAIU OS BUTIÁ DO BOLSO" */
const Titulo: React.FC<{ t: number; a: number; n: number; texto: string }> = ({ t, a, n, texto }) => (
  <g transform={`translate(0,-405) scale(${pop(t, a + 0.1, 0.3)})`}>
    <rect x={-470} y={-58} width={940} height={112} rx={26} fill={TINTA} stroke={MUST} strokeWidth={6} />
    <circle cx={-405} cy={-2} r={40} fill={MUST} />
    <text x={-405} y={16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill={TINTA}>{n}</text>
    <text x={30} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={texto.length > 24 ? 36 : 42} fill="#fff">{texto}</text>
  </g>
);

/* selo "AO PÉ DA LETRA" e, na virada, a faixa verde "DE VERDADE" com o sentido real (gira como carta) */
const Sentido: React.FC<{ t: number; virT: number; texto: string }> = ({ t, virT, texto }) => {
  const k = easeInOut(clamp((t - virT) / 0.45));
  const flip = Math.abs(Math.cos(k * Math.PI));
  const verdade = k > 0.5;
  return (
    <g transform={`translate(0,385) scale(1,${Math.max(0.02, flip)})`}>
      <rect x={-440} y={-62} width={880} height={124} rx={28} fill={verdade ? VERDE : '#fff'} stroke={verdade ? '#fff' : TINTA} strokeWidth={6} />
      {verdade ? (
        <>
          <text x={0} y={-16} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={26} fill="#C8F0C0">✅ DE VERDADE QUER DIZER</text>
          <text x={0} y={34} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={texto.length > 26 ? 36 : 44} fill="#fff">{texto}</text>
        </>
      ) : (
        <text x={0} y={16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill={TINTA}>😂 AO PÉ DA LETRA…</text>
      )}
    </g>
  );
};

const Quadro: React.FC<{ t: number; a: number; n: number; titulo: string; virT: number; sentido: string; fundo?: string; children: React.ReactNode }> = ({ t, a, n, titulo, virT, sentido, fundo = '#FFF4DC', children }) => (
  <StageFrame fill={fundo}>
    {children}
    <Titulo t={t} a={a} n={n} texto={titulo} />
    <Sentido t={t} virT={virT} texto={sentido} />
  </StageFrame>
);

/* 1 · os butiás pulam do bolso da bombacha e quicam no chão */
export const StageButia: React.FC<{ t: number; a: number; caiT: number; virT: number }> = ({ t, a, caiT, virT }) => {
  const sacode = t > caiT - 0.3 && t < caiT + 0.4 ? Math.sin(t * 50) * 6 : 0;
  const bs: [number, number, number][] = [[-160, 0, 0.0], [-60, 0.1, 0.12], [60, 0.2, 0.24], [170, 0.05, 0.36], [-230, 0.15, 0.5], [240, 0.1, 0.6]];
  return (
    <Quadro t={t} a={a} n={1} titulo="ME CAIU OS BUTIÁ DO BOLSO" virT={virT} sentido="LEVAR UM SUSTO, FICAR PASMO">
      <rect x={-500} y={160} width={1000} height={340} fill="#D9C29A" />
      {/* perna da bombacha cinza com o bolso */}
      <g transform={`translate(${sacode},0)`}>
        <path d="M-190,-330 L190,-330 Q230,-60 170,170 L-170,170 Q-230,-60 -190,-330 Z" fill="#8C8F93" stroke={TINTA} strokeWidth={6} />
        {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${-150 + i * 75},120 q20,-24 40,0`} stroke="#6E7175" strokeWidth={5} fill="none" />)}
        <path d="M-110,-260 Q0,-200 110,-260 L110,-110 Q0,-80 -110,-110 Z" fill="#7A7D81" stroke={TINTA} strokeWidth={5} />
        <path d="M-110,-260 Q0,-200 110,-260" stroke={TINTA} strokeWidth={8} fill="none" />
      </g>
      {bs.map(([dx, delay, d2], i) => {
        const k = t - caiT - d2;
        if (k < 0) return <circle key={i} cx={-40 + i * 16} cy={-240} r={0} />;
        const x = lerp(0, dx, clamp(k / 0.9));
        const yUp = -240 - 260 * Math.sin(Math.PI * clamp(k / 0.55));
        const quica = k > 0.55 ? 230 - Math.abs(Math.sin((k - 0.55) * 7)) * 90 * Math.exp(-(k - 0.55) * 2.5) : lerp(-240, 230, clamp((k - 0.28) / 0.27));
        const y = k < 0.28 ? yUp : quica + delay * 20;
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            <ellipse cx={0} cy={0} rx={30} ry={26} fill={BUTIA} stroke="#B96E12" strokeWidth={4} />
            <ellipse cx={-9} cy={-9} rx={9} ry={6} fill="#FFD38A" />
          </g>
        );
      })}
      {t > caiT + 0.2 && <text x={300} y={-200} fontFamily={F} fontWeight={900} fontSize={70} fill="#E2541B" transform={`rotate(12 300 -200) scale(${pop(t, caiT + 0.2)})`}>POC!</text>}
    </Quadro>
  );
};

/* 2 · o Lauro espremido dentro da capa da gaita, só o chapéu pra fora */
export const StageCapaGaita: React.FC<{ t: number; a: number; entraT: number; virT: number }> = ({ t, a, entraT, virT }) => {
  const k = easeOut(clamp((t - entraT) / 0.5));
  const respira = 1 + Math.sin(t * 3) * 0.02;
  return (
    <Quadro t={t} a={a} n={2} titulo="TÁ NA CAPA DA GAITA" virT={virT} sentido="EXAUSTO, NO LIMITE">
      <rect x={-500} y={210} width={1000} height={300} fill="#C9A676" />
      <g transform={`translate(0,40) scale(${respira},${1 / respira})`}>
        {/* capa (estojo) da gaita */}
        <rect x={-250} y={-200} width={500} height={380} rx={40} fill="#3E2A1C" stroke={TINTA} strokeWidth={8} />
        <rect x={-230} y={-180} width={460} height={340} rx={30} fill="none" stroke="#6B4A30" strokeWidth={6} strokeDasharray="18 12" />
        <path d="M-70,-200 Q0,-270 70,-200" stroke="#2A1C10" strokeWidth={18} fill="none" />
        {[-180, 180].map((x, i) => <rect key={i} x={x - 22} y={-30} width={44} height={60} rx={8} fill="#C9A24A" />)}
        {/* chapéu preto saindo pela tampa entreaberta */}
        <g transform={`translate(30,${lerp(-120, -215, k)}) rotate(-8)`}>
          <ellipse cx={0} cy={0} rx={170} ry={30} fill="#141414" />
          <path d="M-90,0 Q-80,-110 0,-115 Q80,-110 90,0 Z" fill="#1E1E1E" />
          <rect x={-88} y={-26} width={176} height={18} fill={MUST} />
        </g>
        {/* bota escapando embaixo */}
        <path d={`M180,${150} l70,40 l40,-10 l-10,-40 l-70,-20 Z`} fill="#111" opacity={k} />
      </g>
      {t > entraT + 0.4 && ['Z', 'z', 'z'].map((z, i) => {
        const l = ((t - entraT) * 0.6 + i * 0.33) % 1;
        return <text key={i} x={260 + l * 80} y={-150 - l * 150} fontFamily={F} fontWeight={900} fontSize={60 - i * 10} fill="#5B7FA6" opacity={1 - l}>{z}</text>;
      })}
      {/* bateria quase vazia */}
      <g transform="translate(-330,-230)" opacity={clamp((t - entraT - 0.3) / 0.3)}>
        <rect x={-60} y={-30} width={120} height={60} rx={10} fill="#fff" stroke={TINTA} strokeWidth={6} />
        <rect x={60} y={-12} width={12} height={24} fill={TINTA} />
        <rect x={-50} y={-20} width={20 * (0.5 + 0.5 * Math.abs(Math.sin(t * 4)))} height={40} fill="#C62828" />
      </g>
    </Quadro>
  );
};

/* 3 · o Cusco se finge de morto e de repente pula e briga com uma meia */
export const StagePeleia: React.FC<{ t: number; a: number; pulaT: number; virT: number }> = ({ t, a, pulaT, virT }) => {
  const vivo = t >= pulaT;
  const salto = vivo ? Math.sin(Math.PI * clamp((t - pulaT) / 0.35)) * 120 : 0;
  const puxa = vivo ? Math.sin(t * 16) * 10 : 0;
  return (
    <Quadro t={t} a={a} n={3} titulo="NÃO TÁ MORTO QUEM PELEIA" virT={virT} sentido="ENQUANTO TEM LUTA, TEM CHANCE">
      <rect x={-500} y={200} width={1000} height={300} fill="#9CC27A" />
      {/* placar genérico: 0 x 2 */}
      <g transform="translate(0,-250)">
        <rect x={-150} y={-50} width={300} height={100} rx={18} fill="#1E1B18" />
        <text x={0} y={22} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#FFD84A">0 × 2</text>
      </g>
      {!vivo ? (
        <g transform={`translate(0,${-40 + Math.sin(t * 2) * 3}) rotate(180) scale(0.62)`}>
          <CuscoSit t={t} chew={false} tiltHead={0} paw={0} />
        </g>
      ) : (
        <g transform={`translate(${-40 + puxa},${210 - salto}) rotate(${puxa * 0.6}) scale(0.62)`}>
          <CuscoSit t={t} chew={false} tiltHead={-12} paw={0} />
          {/* meia na boca */}
          <g transform={`translate(-6,-262) rotate(${-25 + Math.sin(t * 16) * 8})`}>
            <path d="M0,0 L-30,0 L-40,120 Q-40,170 20,170 L90,170 L90,120 L20,120 L20,0 Z" fill="#E8E2D6" stroke={TINTA} strokeWidth={6} />
            <rect x={-30} y={0} width={50} height={24} fill="#C62828" />
          </g>
        </g>
      )}
      {!vivo && t > a + 0.3 && <text x={0} y={292} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill={TINTA} opacity={0.6}>(fingindo de morto)</text>}
      {vivo && <text x={170} y={-60} fontFamily={F} fontWeight={900} fontSize={84} fill="#C62828" transform={`rotate(-10 170 -60) scale(${pop(t, pulaT)})`}>GRRR!</text>}
    </Quadro>
  );
};

/* 4 · o Piá obedece e deita no pelego, com travesseiro e tudo */
export const StageDeitar: React.FC<{ t: number; a: number; deitaT: number; virT: number }> = ({ t, a, deitaT, virT }) => {
  const k = easeInOut(clamp((t - deitaT) / 0.5));
  return (
    <Quadro t={t} a={a} n={4} titulo="VAI TE DEITAR" virT={virT} sentido="ME DEIXA, DEIXA DE BOBAGEM" fundo="#E9F2FA">
      <rect x={-500} y={180} width={1000} height={320} fill="#C9A676" />
      {/* pelego (pele de ovelha) e travesseiro */}
      <path d="M-380,200 q30,-40 70,-10 q30,-40 70,-10 q30,-40 70,-10 q30,-40 70,-10 q30,-40 70,-10 q30,-40 70,-10 q40,-30 60,10 q20,40 -10,60 l-480,10 q-40,-20 -20,-50 Z" fill="#F4EFE4" stroke="#B9AE98" strokeWidth={5} />
      <rect x={180} y={110} width={170} height={80} rx={36} fill="#fff" stroke="#B9AE98" strokeWidth={5} />
      <g transform={`translate(${lerp(-40, 0, k)},${lerp(210, 150, k)}) rotate(${lerp(0, -90, k)}) scale(0.42)`}>
        <Pia t={t} talk={0} expr={k > 0.9 ? 'smile' : 'shock'} arms="down" walk={0} hop={0} />
      </g>
      {k > 0.9 && ['Z', 'z', 'z'].map((z, i) => {
        const l = ((t - deitaT) * 0.6 + i * 0.33) % 1;
        return <text key={i} x={200 + l * 60} y={-20 - l * 160} fontFamily={F} fontWeight={900} fontSize={60 - i * 10} fill="#5B7FA6" opacity={1 - l}>{z}</text>;
      })}
    </Quadro>
  );
};

/* 5 · a Guria puxa as brasas pro espeto dela; o espeto do Piá fica sem fogo */
export const StageBrasa: React.FC<{ t: number; a: number; puxaT: number; virT: number }> = ({ t, a, puxaT, virT }) => {
  const k = easeInOut(clamp((t - puxaT) / 1.6));
  const N = 10;
  return (
    <Quadro t={t} a={a} n={5} titulo="PUXAR A BRASA PRO MEU ASSADO" virT={virT} sentido="PUXAR PRO PRÓPRIO LADO">
      <rect x={-500} y={170} width={1000} height={330} fill="#B49A78" />
      {/* vala da churrasqueira de chão */}
      <rect x={-400} y={150} width={800} height={70} rx={30} fill="#3A2A1E" />
      {Array.from({ length: N }).map((_, i) => {
        const x0 = -360 + i * 80;
        const destino = -330 + (i % 5) * 45 + Math.floor(i / 5) * 20;
        const x = lerp(x0, Math.min(x0, destino), clamp(k * 1.4 - (i / N) * 0.4));
        return <circle key={i} cx={x} cy={180 - (i % 2) * 14} r={24} fill={i % 3 ? '#E2541B' : '#FFB347'} opacity={0.8 + 0.2 * Math.sin(t * 7 + i)} />;
      })}
      {/* espetos com nome: o da Guria (esquerda) chia; o do Piá (direita) esfria */}
      {[[-240, 'GURIA', 1], [240, 'PIÁ', 1 - k]].map(([ex, nome, calor], i) => (
        <g key={i} transform={`translate(${ex},0)`}>
          <rect x={-6} y={-260} width={12} height={420} fill="#9AA0A6" transform={`rotate(${i ? 8 : -8})`} />
          <rect x={-60} y={-200} width={120} height={150} rx={40} fill={Number(calor) > 0.5 ? '#8B3A22' : '#C98A78'} />
          <rect x={-80} y={-320} width={160} height={56} rx={14} fill="#fff" stroke={TINTA} strokeWidth={5} />
          <text x={0} y={-282} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={TINTA}>{nome as string}</text>
          {Number(calor) > 0.3 && [0, 1, 2].map((j) => {
            const l = (t * 0.8 + j * 0.33) % 1;
            return <path key={j} d={`M${-30 + j * 30},${-210 - l * 90} q10,-20 0,-40`} stroke="#fff" strokeWidth={8} fill="none" opacity={(1 - l) * 0.7 * Number(calor)} strokeLinecap="round" />;
          })}
        </g>
      ))}
      {/* pinça puxando as brasas */}
      <g transform={`translate(${lerp(300, -300, k)},${120}) rotate(-30)`} opacity={t > puxaT - 0.3 ? 1 : 0}>
        <rect x={0} y={-12} width={260} height={14} rx={6} fill="#6B6F74" />
        <rect x={0} y={4} width={260} height={14} rx={6} fill="#83878C" transform="rotate(6)" />
        <rect x={220} y={-16} width={70} height={38} rx={10} fill="#5A3A22" />
      </g>
      {t > puxaT + 0.4 && <text x={0} y={-90} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={56} fill="#E2541B" opacity={0.85}>TSSSS…</text>}
    </Quadro>
  );
};

/* contador "QUANTAS TU CONHECE?" 0/5 → 5/5 */
export const Contador: React.FC<{ t: number; a: number; marcas: number[] }> = ({ t, a, marcas }) => {
  const n = marcas.filter((m) => t >= m).length;
  const ult = marcas.filter((m) => t >= m).slice(-1)[0] ?? -9;
  const s = pop(t, a, 0.3) * (1 + 0.25 * Math.max(0, 1 - (t - ult) / 0.3));
  return (
    <div style={{ position: 'absolute', left: 40, top: 300, transform: `scale(${s})`, transformOrigin: 'left top', fontFamily: F, opacity: t < a ? 0 : 1 }}>
      <div style={{ background: 'rgba(20,16,12,.9)', border: `5px solid ${MUST}`, borderRadius: 26, padding: '12px 22px', color: '#fff', fontWeight: 900, textAlign: 'center' }}>
        <div style={{ fontSize: 24, color: MUST }}>EXPRESSÕES</div>
        <div style={{ fontSize: 58, lineHeight: 1 }}>{n}<span style={{ fontSize: 34, color: '#bbb' }}>/5</span></div>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 6 }}>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: i < n ? '#4CAF50' : '#555' }} />)}
        </div>
      </div>
    </div>
  );
};
export { easeOut };
