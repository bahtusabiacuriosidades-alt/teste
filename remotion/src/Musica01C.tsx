import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, easeOut, easeInOut } from './lib';
import { HUD } from './ui/Overlays';
import { Letra } from './Musica01B';
import { Boneco, CuscoC, QueroQueroC, LAURO_C, PIA_C, GURIA_C, OL } from './chars/Chapado';

/* Teste (28/12/2026): as 3 primeiras cenas do "Céu, Sol, Sul" no estilo desenho chapado do perfil de referência,
   com caminhada de verdade, câmera deslizando com paralaxe e a letra embaixo. */
export const DURATION_M01C = 19.9;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
export const S1 = 6.75, S2 = 13.05;
export const BPM_F = (112 / 60) * Math.PI; // um passo por batida
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const GY = 1520; // linha do chão

/* ---------- peças do cenário (chapado) ---------- */
export const Nuvem: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#FFFFFF' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-90,20 C-110,20 -110,-10 -86,-14 C-84,-44 -44,-52 -28,-30 C-16,-62 34,-62 44,-28 C70,-40 100,-20 90,6 C108,10 104,20 90,20 Z" fill={c} stroke="#C9D3DE" strokeWidth={5} strokeLinejoin="round" />
  </g>
);
export const Morros: React.FC<{ y: number; c: string; amp: number; per: number; ph: number; w?: number; line?: string }> = ({ y, c, amp, per, ph, w = 4000, line }) => {
  let d = `M-400,${y + 600} L-400,${y}`;
  for (let x = -400; x <= w; x += 40) d += ` L${x},${y - amp * (0.6 + 0.4 * Math.sin((x / per) * Math.PI * 2 + ph)) * (0.7 + 0.3 * Math.sin(x / (per * 0.37) + ph * 2))}`;
  d += ` L${w},${y + 600} Z`;
  return <path d={d} fill={c} stroke={line} strokeWidth={line ? 5 : 0} />;
};
export const Araucaria: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#2E6B3E' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-7} y={-230} width={14} height={230} fill="#5A3A22" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-110 + i * 18},${-200 - i * 40} Q0,${-250 - i * 40} ${110 - i * 18},${-200 - i * 40} Q0,${-226 - i * 40} ${-110 + i * 18},${-200 - i * 40} Z`} fill={c} />)}
  </g>
);
export const Umbu: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-40,0 C-30,-80 -50,-160 -20,-240 L20,-240 C40,-160 30,-80 44,0 Z" fill="#7A5232" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
    <g transform={`rotate(${Math.sin(t * 1.2) * 1.2} 0 -240)`}>
      {[[-120, -300, 110], [0, -360, 130], [120, -300, 110], [-60, -250, 100], [70, -250, 100]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={['#3F8E3A', '#4C9C42', '#3F8E3A', '#468F3D', '#4C9C42'][i]} stroke={OL} strokeWidth={7} />)}
      {[[-70, -330], [40, -390], [110, -280], [-20, -270]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={22} fill="#5DB352" />)}
    </g>
  </g>
);
export const Cerca: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => {
  const posts = []; for (let x = x0; x <= x1; x += 150) posts.push(x);
  return (
    <g>
      <line x1={x0} y1={y - 70} x2={x1} y2={y - 70} stroke="#6B4A2E" strokeWidth={6} /><line x1={x0} y1={y - 40} x2={x1} y2={y - 40} stroke="#6B4A2E" strokeWidth={6} />
      {posts.map((x) => <rect key={x} x={x - 9} y={y - 100} width={18} height={100} rx={3} fill="#8A6038" stroke={OL} strokeWidth={5} />)}
    </g>
  );
};
export const Tufo: React.FC<{ x: number; y: number; t: number; s?: number; c?: string; alto?: number }> = ({ x, y, t, s = 1, c = '#4E9A3A', alto = 1 }) => {
  const sw = Math.sin(t * 2.3 + x * 0.01) * 10;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {[-24, -10, 4, 18, 30].map((dx, i) => <path key={i} d={`M${dx - 8},0 Q${dx + sw * 0.4},${-50 * alto} ${dx + sw + (i - 2) * 8},${-(70 + (i % 2) * 30) * alto} Q${dx + sw * 0.3 + 6},${-40 * alto} ${dx + 8},0 Z`} fill={c} stroke={OL} strokeWidth={4} strokeLinejoin="round" />)}
    </g>
  );
};
export const Flor: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={0} y2={-30} stroke="#3E7A2E" strokeWidth={4} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={9 * Math.cos((a * Math.PI) / 180)} cy={-30 + 9 * Math.sin((a * Math.PI) / 180)} r={7} fill={c} stroke={OL} strokeWidth={2.5} />)}<circle cx={0} cy={-30} r={5} fill="#FFD54F" /></g>
);
export const Vaca: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-50, -30, 30, 50].map((lx) => <rect key={lx} x={lx - 7} y={-50} width={14} height={50} fill="#F4EFE6" stroke={OL} strokeWidth={4} />)}
    <rect x={-70} y={-110} width={140} height={70} rx={30} fill="#F4EFE6" stroke={OL} strokeWidth={5} />
    <path d="M-40,-108 C-20,-90 -40,-70 -60,-78 Z M20,-100 C40,-90 30,-60 10,-62 Z" fill={OL} />
    <g transform={`translate(78,${-96 + Math.sin(t * 1.5) * 4})`}><rect x={-20} y={-22} width={46} height={40} rx={14} fill="#F4EFE6" stroke={OL} strokeWidth={5} /><rect x={6} y={2} width={24} height={18} rx={8} fill="#F2A7B4" stroke={OL} strokeWidth={4} /></g>
  </g>
);
export const Roseta: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>{Array.from({ length: 10 }).map((_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={0} y1={-6} x2={16 * Math.cos(a)} y2={-6 + 16 * Math.sin(a)} stroke="#7A6A2A" strokeWidth={4} strokeLinecap="round" />; })}<circle cx={0} cy={-6} r={9} fill="#B8A040" stroke={OL} strokeWidth={3} /></g>
);
export const Sol: React.FC<{ x: number; y: number; r: number; t: number; raios?: boolean; c?: string }> = ({ x, y, r, t, raios, c = '#FFD23F' }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r * 1.9} fill={c} opacity={0.18} /><circle r={r * 1.45} fill={c} opacity={0.28} />
    {raios && <g transform={`rotate(${t * 20})`}>{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${-r * 0.16},${-r * 1.15} L0,${-r * 1.7} L${r * 0.16},${-r * 1.15} Z`} fill={c} stroke={OL} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${i * 30})`} />)}</g>}
    <circle r={r} fill={c} stroke={raios ? OL : 'none'} strokeWidth={6} />
    {raios && <><circle cx={-r * 0.35} cy={-r * 0.1} r={r * 0.08} fill={OL} /><circle cx={r * 0.35} cy={-r * 0.1} r={r * 0.08} fill={OL} /><path d={`M${-r * 0.35},${r * 0.25} Q0,${r * 0.55} ${r * 0.35},${r * 0.25}`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" /></>}
  </g>
);

/* cartela de onomatopeia */
export const Onom: React.FC<{ t: number; at: number; dur: number; x: number; y: number; txt: string; c: string; size?: number }> = ({ t, at, dur, x, y, txt, c, size = 120 }) => {
  if (t < at || t > at + dur) return null;
  const k = clamp((t - at) / 0.18); const s = k < 1 ? 0.4 + 0.8 * easeOut(k) - 0.2 * Math.sin(k * Math.PI) : 1;
  return <div style={{ position: 'absolute', left: x - 400, width: 800, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size, color: c, WebkitTextStroke: '14px #2B1D14', paintOrder: 'stroke fill', transform: `scale(${s}) rotate(-6deg)` }}>{txt}</div>;
};

/* ---------- cena 1: amanhecer, o Lauro chega pela trilha ---------- */
export const Cena1: React.FC<{ t: number }> = ({ t }) => {
  const lx = lerp(-160, 1640, t / S1);
  const cam = clamp(lx - 470, 0, 1500);
  const f = t * BPM_F;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs><linearGradient id="ceuA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6C8FD1" /><stop offset=".5" stopColor="#F6A97A" /><stop offset="1" stopColor="#FFD9A0" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#ceuA)" />
      <g transform="translate(0,-300)">
      <g transform={`translate(${-cam * 0.1},0)`}><Sol x={700} y={1080 - t * 18} r={110} t={t} c="#FFE08A" /></g>
      <g transform={`translate(${-cam * 0.15 + t * 12},0)`}><Nuvem x={200} y={420} s={1.1} c="#FFE9DA" /><Nuvem x={900} y={560} s={0.8} c="#FFE2CF" /><Nuvem x={1500} y={380} c="#FFE9DA" /></g>
      <g transform={`translate(${-cam * 0.3},0)`}><Morros y={1170} c="#9AB86C" amp={130} per={900} ph={0.4} />{[300, 520, 1450, 1900].map((x, i) => <Araucaria key={i} x={x} y={1080} s={0.55} c="#557A48" />)}</g>
      <rect x={0} y={1060} width={1080} height={60} fill="#FFFFFF" opacity={0.35} />
      <g transform={`translate(${-cam * 0.55},0)`}><Morros y={1290} c="#7FAE4E" amp={110} per={700} ph={2} line="#5C8C38" /><Vaca x={1500} y={1225} s={0.5} t={t} /><Vaca x={1640} y={1235} s={0.45} t={t + 1} /></g>
      <g transform={`translate(${-cam},0)`}>
        <rect x={-400} y={1300} width={3200} height={1300} fill="#6DAA45" />
        <path d={`M-400,${GY + 90} C200,${GY - 10} 900,${GY + 40} 1500,${GY + 10} S2400,${GY + 60} 2800,${GY + 20} L2800,${GY + 160} C2000,${GY + 200} 900,${GY + 150} -400,${GY + 230} Z`} fill="#D9A86A" stroke="#B88848" strokeWidth={5} />
        <Cerca x0={-200} x1={2600} y={1360} />
        <Umbu x={2050} y={1380} s={0.9} t={t} />
        {[-100, 150, 420, 700, 980, 1250, 1520, 1800, 2100, 2350].map((x, i) => <Tufo key={i} x={x} y={1440 + (i % 3) * 8} t={t} s={0.8} c="#5B9E3E" />)}
        <g transform={`translate(${lx - 300},${GY + 40})`}><CuscoC t={t} fase={f * 1.4} trote={1} s={1.15} /></g>
        <g transform={`translate(${lx},${GY + 50})`}><Boneco t={t} look={LAURO_C} fase={f} andar={1} s={1.3} /></g>
        {[60, 380, 760, 1100, 1430, 1760, 2050].map((x, i) => <Tufo key={i} x={x} y={1800 + (i % 2) * 40} t={t} s={1.4} c="#4E9A3A" />)}
        {[200, 560, 900, 1300, 1650].map((x, i) => <Flor key={i} x={x} y={1760 + (i % 2) * 50} c={['#FFD54F', '#FFFFFF', '#FF8AB0'][i % 3]} />)}
      </g>
      {/* pássaros ao longe */}
      {[0, 1, 2].map((i) => { const x = ((t * 60 + i * 140) % 1300) - 100, y = 760 + i * 40; return <path key={i} d={`M${x - 18},${y} q9,${-10 - Math.sin(t * 10 + i) * 6} 18,0 q9,${-10 - Math.sin(t * 10 + i) * 6} 18,0`} stroke={OL} strokeWidth={4} fill="none" />; })}
      </g>
      <rect width={1080} height={1920} fill="#FF9A50" opacity={0.08 * (1 - t / S1)} />
    </svg>
  );
};

/* ---------- cena 2: andar nas coxilhas, sentindo as flexilhas; os quero-queros levantam voo ---------- */
export const Cena2: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - S1, D = S2 - S1;
  const lx = lerp(240, 1900, lt / D);
  const cam = clamp(lx - 420, 0, 1700);
  const f = t * BPM_F;
  const voo = (i: number) => clamp((lx - (1050 + i * 120)) / 300);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs><linearGradient id="ceuB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5DB4F0" /><stop offset="1" stopColor="#BFE6FF" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#ceuB)" />
      <g transform="translate(0,-300)">
      <g transform={`translate(${-cam * 0.05},0)`}><Sol x={880} y={360} r={80} t={t} /></g>
      <g transform={`translate(${-cam * 0.15 + lt * 14},0)`}><Nuvem x={150} y={330} s={1.2} /><Nuvem x={700} y={520} s={0.9} /><Nuvem x={1300} y={300} s={1.1} /><Nuvem x={1900} y={460} /></g>
      <g transform={`translate(${-cam * 0.3},0)`}><Morros y={1080} c="#8CC46A" amp={150} per={1000} ph={1.2} />{[200, 700, 1000, 1700, 2200].map((x, i) => <Araucaria key={i} x={x} y={990} s={0.6} c="#3E7A46" />)}</g>
      <g transform={`translate(${-cam * 0.55},0)`}><Morros y={1220} c="#72B54C" amp={120} per={760} ph={0.3} line="#56923A" /><Vaca x={900} y={1170} s={0.5} t={t} /><Vaca x={2100} y={1180} s={0.5} t={t + 2} /></g>
      <g transform={`translate(${-cam},0)`}>
        <rect x={-400} y={1250} width={3400} height={1300} fill="#62A83F" />
        {[-200, 100, 400, 700, 1000, 1300, 1600, 1900, 2200, 2500].map((x, i) => <Tufo key={i} x={x} y={1330 + (i % 3) * 14} t={t} s={0.9} c="#57A03C" alto={1.2} />)}
        {/* quero-queros no chão; levantam voo quando o Lauro chega */}
        {[0, 1].map((i) => { const v = voo(i); const bx = 1400 + i * 120 + v * 600, by = GY + 30 - v * 900 - Math.sin(v * Math.PI) * 120; return <g key={i} transform={`translate(${bx},${by})`}><QueroQueroC t={t + i} voa={v > 0 ? 1 : 0} s={1.05} /></g>; })}
        <g transform={`translate(${lx - 320},${GY + 70})`}><CuscoC t={t} fase={f * 1.4} trote={1} s={1.15} /></g>
        <g transform={`translate(${lx},${GY + 60})`}><Boneco t={t} look={LAURO_C} fase={f} andar={1} s={1.3} cara={lt > 3.6 && lt < 5 ? 'espanto' : 'sorri'} /></g>
        {/* capim alto na frente (as flexilhas) que balança quando ele passa */}
        {Array.from({ length: 18 }).map((_, i) => { const x = -100 + i * 140; const bate = clamp(1 - Math.abs(lx - x) / 140); return <g key={i} transform={`translate(${x},${1700 + (i % 3) * 30}) rotate(${bate * 18 * Math.sin(t * 9)})`}><Tufo x={0} y={0} t={t} s={1.3} c={i % 2 ? '#5DAE45' : '#6CBC52'} alto={1.2} /></g>; })}
        {[150, 520, 880, 1240, 1600, 1960, 2320].map((x, i) => <Flor key={i} x={x} y={1880} c={['#FFD54F', '#FFFFFF', '#B57BFF'][i % 3]} />)}
      </g>
      </g>
    </svg>
  );
};

/* ---------- cena 3: pés roseteados; o Piá pisa na roseta; sol de verão ---------- */
export const AI_T = 15.3;
export const Cena3: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - S2;
  const run = (x0: number, v: number, stop?: number) => (stop !== undefined && t > stop ? x0 + v * (stop - S2) : x0 + v * lt);
  const px = run(-60, 210, AI_T), gx = run(-330, 190);
  const ai = t > AI_T && t < AI_T + 1.4 ? 1 : 0;
  const piaX = t > AI_T + 1.4 ? px + (t - AI_T - 1.4) * 210 : px;
  const f = t * BPM_F * 1.5;
  const tri = clamp(lt / 6); // o Lauro vai ficando trigueiro
  const pele = `rgb(${Math.round(lerp(231, 196, tri))},${Math.round(lerp(178, 134, tri))},${Math.round(lerp(134, 96, tri))})`;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs><linearGradient id="ceuC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3FA6EE" /><stop offset="1" stopColor="#B5E2FF" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#ceuC)" />
      <g transform="translate(0,-300)">
      <Sol x={800} y={430} r={120 + 10 * Math.sin(t * 4)} t={t} raios />
      <g transform={`translate(${lt * 10},0)`}><Nuvem x={160} y={340} s={1.1} /><Nuvem x={420} y={620} s={0.7} /></g>
      <Morros y={1100} c="#8CC46A" amp={130} per={900} ph={2.4} />
      {[120, 330, 950].map((x, i) => <Araucaria key={i} x={x} y={1020} s={0.55} c="#3E7A46" />)}
      <Morros y={1230} c="#74B84E" amp={90} per={700} ph={1.1} line="#56923A" />
      <rect x={0} y={1260} width={1080} height={1300} fill="#68AE42" />
      <Cerca x0={-40} x1={1120} y={1330} />
      {[40, 260, 520, 760, 1000].map((x, i) => <Tufo key={i} x={x} y={1400 + (i % 2) * 10} t={t} s={0.9} c="#57A03C" />)}
      <Roseta x={run(-60, 210, AI_T) + 70} y={GY + 72} />
      {[90, 330, 600, 900].map((x, i) => <Roseta key={i} x={x} y={GY + 120 + (i % 2) * 40} />)}
      {/* o Lauro, parado à direita, suando no sol; abana o chapéu */}
      <g transform={`translate(880,${GY - 40})`}><Boneco t={t} look={LAURO_C} s={1.05} flip cara={t > AI_T && t < AI_T + 2 ? 'ri' : 'sorri'} aceno={clamp((t - S2 - 0.5) / 0.4)} pele={pele} /></g>
      {[0, 1, 2].map((i) => { const p = (lt * 1.1 + i / 3) % 1; return <path key={i} d={`M${790 + i * 26},${GY - 640 + p * 90} q-8,14 0,22 q8,-8 0,-22 Z`} fill="#7CC7FF" stroke={OL} strokeWidth={3} opacity={1 - p} />; })}
      <g transform={`translate(${gx},${GY + 120})`}><Boneco t={t + 0.2} look={GURIA_C} fase={f + 1} correr={1} s={1.4} cara={t > AI_T ? 'ri' : 'sorri'} /></g>
      <g transform={`translate(${piaX},${GY + 70})`}><Boneco t={t} look={PIA_C} fase={f} correr={ai ? 0 : 1} ai={ai} s={1.4} cara={ai ? 'ai' : 'ri'} /></g>
      <g transform={`translate(${gx - 260},${GY + 150})`}><CuscoC t={t} fase={f * 1.1} trote={1} s={1.1} /></g>
      {[60, 330, 640, 960].map((x, i) => <Tufo key={i} x={x} y={1880} t={t} s={1.5} c="#4E9A3A" />)}
      </g>
    </svg>
  );
};

export const Musica01C: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cena = t < S1 ? 1 : t < S2 ? 2 : 3;
  const xf = (a: number) => clamp((t - a) / 0.3);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {cena === 1 && <Cena1 t={t} />}
      {cena === 2 && <><AbsoluteFill style={{ opacity: 1 - xf(S1) }}><Cena1 t={t} /></AbsoluteFill><AbsoluteFill style={{ opacity: xf(S1) }}><Cena2 t={t} /></AbsoluteFill></>}
      {cena === 3 && <><AbsoluteFill style={{ opacity: 1 - xf(S2) }}><Cena2 t={t} /></AbsoluteFill><AbsoluteFill style={{ opacity: xf(S2) }}><Cena3 t={t} /></AbsoluteFill></>}
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {t < 4.8 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 330, textAlign: 'center', opacity: clamp((4.8 - t) / 0.4), fontFamily: FONT, fontWeight: 900, lineHeight: 0.98, transform: `rotate(-2deg) scale(${0.9 + 0.1 * easeOut(clamp(t / 0.5))})` }}>
          <div style={{ fontSize: 112, color: '#fff', WebkitTextStroke: '16px #2B1D14', paintOrder: 'stroke fill' }}>CÉU, SOL, SUL,</div>
          <div style={{ fontSize: 112, color: MUST, WebkitTextStroke: '16px #2B1D14', paintOrder: 'stroke fill' }}>TERRA E COR</div>
        </div>
      )}
      {t > 4.5 && t < 8.6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: Math.min(clamp((t - 4.5) / 0.3), clamp((8.6 - t) / 0.3)), fontFamily: FONT }}>
          <div style={{ display: 'inline-block', background: 'rgba(43,29,20,.85)', border: `4px solid ${MUST}`, borderRadius: 24, padding: '14px 30px' }}>
            <div style={{ fontWeight: 900, fontSize: 48, color: '#fff' }}>🎵 Leonardo</div>
            <div style={{ fontWeight: 700, fontSize: 28, color: MUST }}>Céu, Sol, Sul, Terra e Cor</div>
          </div>
        </div>
      )}
      <Onom t={t} at={10.6} dur={1.4} x={640} y={460} txt="QUERO-QUERO!" c="#fff" size={84} />
      <Onom t={t} at={AI_T} dur={1.3} x={420} y={520} txt="AI!" c="#FF3B3B" size={170} />
      <Letra t={t} />
      <Audio src={staticFile('audio/m01_musica.mp3')} volume={(f) => clamp((DURATION_M01C - f / FPS) / 1.2)} />
    </AbsoluteFill>
  );
};
void easeInOut;
