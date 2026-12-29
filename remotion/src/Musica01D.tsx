import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut } from './lib';
import { HUD, SeloCusco } from './ui/Overlays';
import { Letra } from './Musica01B';
import TL from './data/m01/timeline.json';
import LETRA from './data/m01/letra.json';
import { Boneco, CuscoC, QueroQueroC, LAURO_C, PIA_C, GURIA_C, PEAO_C, PRENDA_C, GAITEIRO_C, TURISTA_H_C, TURISTA_M_C, OL, BandeiraRS, Pose, Cara, Look } from './chars/Chapado';
import { Nuvem, Morros, Araucaria, Umbu, Cerca, Tufo, Flor, Vaca, Sol, Onom, Cena1, Cena2, Cena3, BPM_F } from './Musica01C';

/* "Bah, que música!" #01 · Céu, Sol, Sul, Terra e Cor · VERSÃO DESENHO CHAPADO, música inteira (28/12/2026).
   Estilo do perfil de referência: cores lisas, contorno grosso, câmera deslizando, cada verso vira uma cena ao pé da letra.
   Personagens com esqueleto (Chapado.tsx). Regra de composição: cada personagem tem a sua faixa na cena; quem está
   mais perto (mais embaixo) é desenhado por último; nada atrás do título, do HUD nem da letra. */
export const DURATION_M01D = TL.dur + 0.3;
const BEATS = TL.beats as number[];
type W = { w: string; s: number };
const LET = LETRA as { s: number; e: number; l: W[][] }[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1220; // linha do chão
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const beatN = (t: number) => { let i = 0; while (i + 1 < BEATS.length && BEATS[i + 1] <= t) i++; const a = BEATS[i], b = BEATS[i + 1] ?? a + 0.536; return i + clamp((t - a) / (b - a)); };
const palavra = (txt: string, depois: number) => { for (const v of LET) for (const l of v.l) for (const w of l) if (w.s >= depois - 0.05 && w.w.toLowerCase().replace(/[,.]/g, '') === txt) return w.s; return depois; };

/* ---------- apoio ---------- */
const B: React.FC<{ x: number; y?: number; t: number; look: Look; s?: number; pose?: Pose; cara?: Cara; flip?: boolean; andar?: number; correr?: number; fase?: number; aceno?: number }> = ({ x, y = G, t, ...p }) => (
  <g transform={`translate(${x},${y})`}><Boneco t={t} beat={beatN(t)} fase={p.fase ?? t * BPM_F} {...p} /></g>
);
const Cus: React.FC<{ x: number; y?: number; t: number; s?: number; flip?: boolean; trote?: number; pula?: number; late?: number }> = ({ x, y = G, t, s = 1, ...p }) => (
  <g transform={`translate(${x},${y})`}><CuscoC t={t} fase={t * BPM_F * 1.4} s={s} {...p} /></g>
);
export const Ceu: React.FC<{ id: string; a: string; b: string }> = ({ id, a, b }) => (
  <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /></>
);
export const Chao: React.FC<{ c?: string; y?: number }> = ({ c = '#66AC42', y = G - 60 }) => <rect x={-50} y={y} width={1200} height={1000} fill={c} />;
export const Notas: React.FC<{ t: number; x: number; y: number; n?: number }> = ({ t, x, y, n = 4 }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const p = (t * 0.45 + i / n) % 1; return <text key={i} x={x + Math.sin(p * 6 + i) * 40 + i * 14} y={y - p * 300} fontSize={60} fontFamily={FONT} fontWeight={900} fill="#2B1D14" opacity={Math.sin(p * Math.PI)}>{i % 2 ? '♪' : '♫'}</text>; })}</g>
);
export const Coracoes: React.FC<{ t: number; x: number; y: number; n?: number; desde?: number }> = ({ t, x, y, n = 5, desde = -1 }) => (
  <g>{t > desde && Array.from({ length: n }).map((_, i) => { const p = ((t - desde) * 0.5 + i / n) % 1; const cx = x + Math.sin(p * 5 + i * 2) * 50, cy = y - p * 280, sc = 0.6 + 0.6 * Math.sin(p * Math.PI);
    return <path key={i} transform={`translate(${cx},${cy}) scale(${sc})`} d="M0,12 C-30,-10 -18,-34 0,-20 C18,-34 30,-10 0,12 Z" fill="#FF4D6D" stroke={OL} strokeWidth={4} opacity={Math.sin(p * Math.PI)} />; })}</g>
);
export const Borboleta: React.FC<{ t: number; x: number; y: number; c: string }> = ({ t, x, y, c }) => {
  const a = Math.abs(Math.sin(t * 14)) * 0.8 + 0.2;
  return <g transform={`translate(${x},${y})`}><ellipse cx={-14 * a} cy={-6} rx={16 * a} ry={14} fill={c} stroke={OL} strokeWidth={3} /><ellipse cx={14 * a} cy={-6} rx={16 * a} ry={14} fill={c} stroke={OL} strokeWidth={3} /><rect x={-3} y={-16} width={6} height={24} rx={3} fill={OL} /></g>;
};
export const Ovelha: React.FC<{ x: number; y: number; t: number; s?: number; flip?: boolean }> = ({ x, y, t, s = 1, flip }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    {[-34, -14, 18, 38].map((lx) => <rect key={lx} x={lx - 6} y={-40} width={12} height={40} fill={OL} />)}
    {[[-40, -70], [-10, -84], [24, -78], [44, -62], [-20, -56], [16, -52]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={28} fill="#FBF8F0" stroke={OL} strokeWidth={5} />)}
    {[[-40, -70], [-10, -84], [24, -78], [44, -62], [-20, -56], [16, -52]].map(([cx, cy], i) => <circle key={'f' + i} cx={cx} cy={cy} r={24} fill="#FBF8F0" />)}
    <g transform={`translate(66,${-74 + Math.max(0, Math.sin(t * 1.3)) * 14})`}><ellipse rx={20} ry={26} fill="#3A3330" stroke={OL} strokeWidth={4} /><circle cx={8} cy={-6} r={4} fill="#fff" /></g>
  </g>
);
export const CavaloC: React.FC<{ x: number; y: number; t: number; s?: number; cor: string; crina?: string; galope?: number; flip?: boolean; vel?: number; rot?: number; cabeca?: number; arreio?: boolean; manchas?: string; laco?: boolean }> = ({ x, y, t, s = 1, cor, crina = '#2A1A10', galope = 1, flip, vel = 9, rot = 0, cabeca = 0, arreio = false, manchas, laco = false }) => {
  const f = t * vel;
  const perna = (lx: number, ph: number, tras: boolean) => {
    const a = galope * 34 * Math.sin(f + ph), k = galope * 50 * Math.max(0, Math.cos(f + ph));
    const r = (d: number) => (d * Math.PI) / 180;
    const kx = lx + 70 * Math.sin(r(a)), ky = -140 + 70 * Math.cos(r(a));
    const t2 = tras ? a + k : a - k;
    const fx = kx + 70 * Math.sin(r(t2)), fy = ky + 70 * Math.cos(r(t2));
    return <g><path d={`M${lx},-140 L${kx},${ky} L${fx},${fy}`} stroke={OL} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={`M${lx},-140 L${kx},${ky} L${fx},${fy}`} stroke={cor} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" /><rect x={fx - 14} y={fy - 6} width={28} height={14} rx={4} fill={OL} /></g>;
  };
  const bob = -Math.abs(Math.sin(f)) * 14 * galope;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={14} fill="rgba(0,0,0,.18)" />
      <g transform={`translate(0,${bob}) rotate(${rot} -90 -60)`}>
        {perna(-80, 3.4, true)}{perna(90, 0.4, false)}
        <path d={`M-140,-190 C-190,-170 -200,-120 -190,-90`} stroke={OL} strokeWidth={30} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 6) * 12} -140 -190)`} />
        <path d={`M-140,-190 C-190,-170 -200,-120 -190,-90`} stroke={crina} strokeWidth={18} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 6) * 12} -140 -190)`} />
        <ellipse cx={0} cy={-180} rx={150} ry={62} fill={cor} stroke={OL} strokeWidth={7} />
        {manchas && [[-90, -190], [-60, -160], [-30, -200], [10, -170], [40, -195], [70, -165], [100, -190], [-110, -165], [-20, -150], [60, -145]].map(([mx, my], i) => <circle key={i} cx={mx} cy={my} r={9 + (i % 3) * 3} fill={manchas} opacity={0.55} />)}
        {laco && <g><path d="M90,-230 C60,-190 40,-170 70,-150 C100,-130 130,-160 120,-200 Z" fill="#E53935" stroke={OL} strokeWidth={5} /><path d="M120,-205 C150,-240 170,-200 140,-190 Z M120,-205 C150,-170 165,-150 135,-160 Z" fill="#E53935" stroke={OL} strokeWidth={5} /></g>}
        {arreio && <g>
          {/* pelego e arreio */}
          <path d="M-95,-236 C-90,-262 60,-264 70,-236 L64,-170 C20,-160 -60,-160 -92,-172 Z" fill="#F2E6CC" stroke={OL} strokeWidth={5} />
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${-88 + i * 21},-172 q6,14 0,26`} stroke="#E0D2B0" strokeWidth={8} fill="none" strokeLinecap="round" />)}
          <path d="M-70,-250 C-60,-276 40,-276 52,-250 L46,-214 C10,-206 -40,-206 -66,-214 Z" fill="#5A3A22" stroke={OL} strokeWidth={5} />
          <line x1={-8} y1={-214} x2={-8} y2={-130} stroke="#3A2418" strokeWidth={8} />
          <rect x={-22} y={-132} width={28} height={16} rx={4} fill="#C9CDD2" stroke={OL} strokeWidth={4} />
        </g>}
        <path d="M100,-210 L170,-320 L215,-300 L150,-170 Z" fill={cor} stroke={OL} strokeWidth={7} strokeLinejoin="round" />
        <g transform={`translate(205,${-318 + cabeca * 90}) rotate(${28 + cabeca * 40})`}><ellipse cx={20} cy={0} rx={62} ry={30} fill={cor} stroke={OL} strokeWidth={7} /><circle cx={0} cy={-8} r={6} fill={OL} /><path d="M-30,-26 L-22,-56 L-8,-28 Z" fill={cor} stroke={OL} strokeWidth={5} />{arreio && <g><path d="M-12,-26 L-12,24 M-12,-10 C20,-16 56,-10 74,0 M-12,18 C20,22 50,22 70,16" stroke="#3A2418" strokeWidth={7} fill="none" strokeLinecap="round" /><circle cx={72} cy={12} r={9} fill="#C9CDD2" stroke={OL} strokeWidth={4} /></g>}</g>
        <path d="M110,-220 C130,-260 150,-300 175,-330 L160,-336 C130,-300 110,-260 96,-224 Z" fill={crina} stroke={OL} strokeWidth={4} />
        {perna(-60, 3.0, true)}{perna(110, 0.0, false)}
      </g>
    </g>
  );
};
export const Galpao: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-170} y={-220} width={340} height={220} fill="#C48A52" stroke={OL} strokeWidth={7} />
    {[-130, -90, -50, -10, 30, 70, 110, 150].map((lx) => <line key={lx} x1={lx} y1={-218} x2={lx} y2={-2} stroke="#A8703E" strokeWidth={4} />)}
    <path d="M-210,-210 L0,-330 L210,-210 Z" fill="#D9B45A" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-40} y={-140} width={80} height={140} fill="#6B4226" stroke={OL} strokeWidth={6} />
  </g>
);
export const Bandeirinhas: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <g><path d={`M-20,${y} Q540,${y + 70} 1100,${y}`} stroke={OL} strokeWidth={4} fill="none" />
    {Array.from({ length: 14 }).map((_, i) => { const x = i * 80 + 10, yy = y + 70 * (1 - ((x - 540) / 560) ** 2) * 0.9; return <path key={i} d={`M${x - 24},${yy} L${x + 24},${yy} L${x},${yy + 46 + Math.sin(t * 3 + i) * 4} Z`} fill={['#E53935', '#FDD835', '#43A047', '#1E88E5', '#FB8C00'][i % 5]} stroke={OL} strokeWidth={3} strokeLinejoin="round" />; })}</g>
);
export const Fogueira: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const f = (k: number) => 1 + 0.12 * Math.sin(t * 13 + k);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r={190} cy={-60} fill="#FF9A3C" opacity={0.18 + 0.05 * Math.sin(t * 9)} />
      {Array.from({ length: 9 }).map((_, i) => { const a = (i / 9) * Math.PI * 2; return <ellipse key={i} cx={Math.cos(a) * 90} cy={Math.sin(a) * 24} rx={26} ry={16} fill="#B5A898" stroke={OL} strokeWidth={4} />; })}
      <path d={`M-70,0 C-80,${-90 * f(0)} -20,${-120 * f(1)} 0,${-190 * f(2)} C20,${-120 * f(3)} 80,${-90 * f(4)} 70,0 Z`} fill="#FF7A1A" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M-40,0 C-44,${-60 * f(5)} -10,${-80 * f(6)} 0,${-120 * f(7)} C10,${-80 * f(8)} 44,${-60 * f(9)} 40,0 Z`} fill="#FFD23F" />
      {[0, 1, 2, 3].map((i) => { const p = (t * 0.8 + i / 4) % 1; return <circle key={i} cx={Math.sin(i * 3 + p * 5) * 40} cy={-180 - p * 260} r={6} fill="#FFD23F" opacity={1 - p} />; })}
    </g>
  );
};
export const Estrelas: React.FC<{ t: number; n?: number }> = ({ t, n = 40 }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const x = (i * 211) % 1080, y = 240 + ((i * 97) % 700), o = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); return <path key={i} transform={`translate(${x},${y}) scale(${0.6 + (i % 3) * 0.3})`} d="M0,-14 L3,-3 L14,0 L3,3 L0,14 L-3,3 L-14,0 L-3,-3 Z" fill="#FFF6C8" opacity={o} />; })}</g>
);
const Fogos: React.FC<{ t: number; desde: number }> = ({ t, desde }) => (
  <g>{BEATS.filter((b) => b > desde && b < t && b > t - 1.6).filter((_, i) => i % 1 === 0).map((b) => {
    const k = (t - b) / 1.6, i = Math.round(b * 10), cx = 150 + ((i * 173) % 780), cy = 300 + ((i * 89) % 420), c = ['#FFD23F', '#FF4D6D', '#4FC3F7', '#7CFC8A', '#FFFFFF'][i % 5];
    return <g key={b} opacity={1 - k}>{Array.from({ length: 12 }).map((_, j) => { const a = (j / 12) * Math.PI * 2, r = 30 + easeOut(k) * 140; return <line key={j} x1={cx + Math.cos(a) * r * 0.55} y1={cy + Math.sin(a) * r * 0.55 + k * 30} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r + k * 40} stroke={c} strokeWidth={7} strokeLinecap="round" />; })}</g>;
  })}</g>
);
const Arcoiris: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => (
  <g opacity={k}>{['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA'].map((c, i) => <path key={c} d={`M${x - r + i * 22},${y} A${r - i * 22},${r - i * 22} 0 0 1 ${x + r - i * 22},${y}`} stroke={c} strokeWidth={22} fill="none" strokeDasharray={`${Math.PI * (r - i * 22) * k} 4000`} />)}</g>
);

export const Bando: React.FC<{ t: number; desde: number; y: number; n?: number }> = ({ t, desde, y, n = 6 }) => {
  if (t < desde) return null;
  const lt = t - desde;
  return <g>{Array.from({ length: n }).map((_, i) => { const x = -120 + lt * 260 - (i % 3) * 90 - Math.floor(i / 3) * 40, yy = y + (i % 3) * 50 + Math.floor(i / 3) * 70 + Math.sin(lt * 3 + i) * 10; return <g key={i} transform={`translate(${x},${yy})`}><QueroQueroC t={t + i * 0.3} voa={1} s={0.55} /></g>; })}</g>;
};
export const Brotam: React.FC<{ t: number; desde: number; y0: number; y1: number }> = ({ t, desde, y0, y1 }) => (
  <g>{Array.from({ length: 26 }).map((_, i) => { const k = clamp((t - desde - (i % 9) * 0.06) / 0.35); const fx = (i * 83) % 1080, fy = y0 + ((i * 47) % (y1 - y0)); return <g key={i} transform={`translate(${fx},${fy}) scale(${k < 1 ? easeOut(k) * 1.2 : 1})`}><Flor x={0} y={0} c={['#FF8AB0', '#FFD54F', '#FFFFFF', '#B57BFF', '#FF7043'][i % 5]} /></g>; })}</g>
);

/* ---------- cenas ---------- */
type C = React.FC<{ t: number; a: number; d: number; v?: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;

/* 4 · "Fazer versos cantando as belezas desta natureza sem par" */
const Versos: C = ({ t, a }) => {
  const lt = t - a;
  return (
    <Svg>
      <Ceu id="cv" a="#5DB4F0" b="#C8EBFF" />
      <Sol x={170} y={360} r={70} t={t} />
      <g transform={`translate(${lt * 12},0)`}><Nuvem x={500} y={330} s={1.1} /><Nuvem x={900} y={480} s={0.8} /></g>
      <Morros y={950} c="#8CC46A" amp={120} per={800} ph={0.7} />
      <Morros y={1060} c="#72B54C" amp={90} per={600} ph={2.1} line="#56923A" />
      <Chao />
      <Cerca x0={480} x1={1120} y={1150} />
      <Ovelha x={640} y={1135} t={t} s={0.75} /><Ovelha x={830} y={1125} t={t + 1} s={0.7} flip /><Ovelha x={990} y={1140} t={t + 2} s={0.75} />
      <Umbu x={140} y={1120} s={0.8} t={t} />
      {/* toco e o Lauro escrevendo */}
      <g><rect x={300} y={G - 104} width={150} height={104} rx={10} fill="#8A6038" stroke={OL} strokeWidth={6} /><ellipse cx={375} cy={G - 104} rx={75} ry={18} fill="#C9A06A" stroke={OL} strokeWidth={6} /></g>
      <B x={350} y={G - 96} t={t} look={LAURO_C} s={1.15} pose="escreve" cara="canta" />
      <Notas t={t} x={560} y={700} />
      <Cus x={820} y={G + 110} t={t} s={1.0} flip />
      <Borboleta t={t} x={640 + Math.sin(t * 1.3) * 160} y={820 + Math.sin(t * 2.1) * 80} c="#FF8AB0" />
      {[60, 360, 700, 1000].map((x, i) => <Tufo key={i} x={x} y={1300} t={t} s={1.2} c="#4E9A3A" />)}
    </Svg>
  );
};

/* 5 · "E mostrar para quem quiser ver um lugar pra viver sem chorar" (os turistas chegam e tiram foto) */
const Mostrar: C = ({ t, a, v = 0 }) => {
  const lt = t - a;
  const chega = clamp(lt / 3);
  const foto = lt > 3.4;
  return (
    <Svg>
      <Ceu id="cm" a="#4FA9EE" b="#CDEBFF" />
      <g transform={`translate(${-lt * 14},0)`}><Nuvem x={200} y={330} /><Nuvem x={760} y={420} s={0.9} /><Nuvem x={1200} y={300} /></g>
      <Morros y={900} c="#6FA35A" amp={260} per={700} ph={1.6} />
      {[90, 260, 420, 640, 820, 980].map((x, i) => <Araucaria key={i} x={x} y={860 + (i % 2) * 30} s={0.8} c="#2E6B3E" />)}
      <Morros y={1060} c="#7CB955" amp={80} per={500} ph={0.2} line="#56923A" />
      <Chao />
      {v === 0 ? (
        <>
          <B x={180} t={t} look={LAURO_C} s={1.1} pose={lt > 0.6 ? 'aponta' : 'normal'} cara="canta" />
          <Cus x={420} y={G + 90} t={t} s={0.9} pula={foto ? Math.abs(Math.sin(t * 6)) * 30 : 0} />
          <B x={lerp(1250, 650, chega)} t={t} look={TURISTA_M_C} s={1.05} andar={chega < 1 ? 1 : 0} flip={chega < 1} pose={foto ? 'bracos' : 'normal'} cara={foto ? 'ri' : 'espanto'} />
          <B x={lerp(1400, 900, chega)} t={t} look={TURISTA_H_C} s={1.1} andar={chega < 1 ? 1 : 0} flip={chega < 1} pose={foto ? 'foto' : 'normal'} cara="sorri" />
        </>
      ) : (
        <>
          {/* volta: selfie dos turistas com o Cusco e o Lauro */}
          <B x={200} t={t} look={LAURO_C} s={1.1} pose="bracos" cara="ri" />
          <Cus x={470} y={G + 90} t={t} s={0.95} late={lt > 3.4 && lt < 4 ? 1 : 0} />
          <B x={720} t={t} look={TURISTA_M_C} s={1.05} flip pose="danca" cara="ri" />
          <B x={930} t={t} look={TURISTA_H_C} s={1.1} flip pose="foto" cara="ri" />
        </>
      )}
      {[60, 520, 1000].map((x, i) => <Tufo key={i} x={x} y={1310} t={t} s={1.2} c="#4E9A3A" />)}
    </Svg>
  );
};

/* 6 · repetição: todo mundo dança no pátio do galpão */
const Danca: C = ({ t, a }) => {
  const lt = t - a;
  return (
    <Svg>
      <Ceu id="cd" a="#58B0F0" b="#D2EEFF" />
      <Sol x={900} y={340} r={70} t={t} />
      <Morros y={930} c="#8CC46A" amp={110} per={700} ph={0.2} />
      <Galpao x={760} y={1060} s={0.95} />
      <Chao c="#D9B07A" y={1060} />
      <Bandeirinhas y={560} t={t} />
      {/* fila de trás (cabeças entre as da frente) */}
      <B x={120} y={G - 120} t={t} look={GAITEIRO_C} s={0.85} pose="gaita" cara="canta" />
      <B x={360} y={G - 120} t={t} look={PEAO_C} s={0.85} pose="danca" cara="ri" />
      <B x={540} y={G - 120} t={t} look={PRENDA_C} s={0.85} pose="danca" cara="ri" flip />
      <B x={800} y={G - 120} t={t} look={LAURO_C} s={0.85} pose="danca" cara="canta" flip />
      <Coracoes t={t} x={450} y={520} n={4} desde={a + 4} />
      {/* fila da frente */}
      <B x={240} y={G + 90} t={t} look={PIA_C} s={1.0} pose="danca" cara="canta" />
      <B x={660} y={G + 90} t={t} look={GURIA_C} s={1.0} pose="danca" cara="canta" flip />
      <Cus x={920} y={G + 150} t={t} s={0.8} flip pula={Math.abs(Math.sin(beatN(t) * Math.PI)) * 40} />
      <Notas t={t} x={200} y={700} n={3} />
      <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={0} />
      {lt < 0 && null}
    </Svg>
  );
};

/* 7 · "É o meu Rio Grande do Sul / Céu, sol, sul, terra e cor" */
const Bandeira: C = ({ t, a }) => {
  const sol = palavra('sol', a), cor = palavra('cor', a);
  return (
    <Svg>
      <Ceu id="cb" a="#3FA6EE" b="#BFE6FF" />
      <g transform={`translate(900,${640}) scale(${t > sol ? pop(t, sol, 0.35) : 0.001})`}><Sol x={0} y={0} r={80} t={t} raios /></g>
      <Bando t={t} desde={palavra('céu', a) - 0.2} y={560} n={6} />
      <Morros y={1000} c="#8CC46A" amp={100} per={900} ph={1.1} />
      <path d="M-50,1240 C200,1010 880,1010 1130,1240 L1130,1920 L-50,1920 Z" fill="#6DB548" stroke="#4E8F33" strokeWidth={6} />
      {[80, 980].map((x, i) => <Araucaria key={i} x={x} y={1150} s={0.7} c="#2E6B3E" />)}
      <Brotam t={t} desde={palavra('terra', a) - 0.1} y0={1150} y1={1330} />
      <B x={300} y={G - 10} t={t} look={PIA_C} s={1.0} pose="bracos" cara="canta" />
      <B x={560} y={G - 60} t={t} look={LAURO_C} s={0.95} pose="bandeira" cara="canta" />
      <B x={900} y={G - 10} t={t} look={GURIA_C} s={1.0} pose="bracos" cara="canta" flip />
      <Cus x={130} y={G + 120} t={t} s={0.85} pula={Math.abs(Math.sin(beatN(t) * Math.PI)) * 30} />
      {t > cor && Array.from({ length: 24 }).map((_, i) => { const p = ((t - cor) * 0.6 + i / 24) % 1; return <rect key={i} x={(i * 47) % 1080} y={200 + p * 900} width={14} height={22} rx={3} fill={['#E53935', '#FDD835', '#43A047', '#1E88E5', '#FF80AB'][i % 5]} transform={`rotate(${t * 200 + i * 30} ${(i * 47) % 1080} ${200 + p * 900})`} />; })}
    </Svg>
  );
};
const PalavrasRS: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const ws: [string, number, string][] = [['CÉU', palavra('céu', a), '#FFFFFF'], ['SOL', palavra('sol', a), '#FFD23F'], ['SUL', palavra('sul', a + 2), '#7FD3FF'], ['TERRA', palavra('terra', a), '#8BD36A'], ['E COR!', palavra('cor', a), '#FF6B4A']];
  let cur = -1; ws.forEach((w, i) => { if (t >= w[1] - 0.05) cur = i; });
  if (cur < 0 || t > ws[4][1] + 1.6) return null;
  const [w, at, c] = ws[cur];
  return <div style={{ position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 130, color: c, WebkitTextStroke: '18px #2B1D14', paintOrder: 'stroke fill', transform: `scale(${pop(t, at, 0.25)}) rotate(-4deg)` }}>{w}</div>;
};

/* 8 · "Onde tudo que se planta cresce / e o que mais floresce é o amor" */
const Planta: C = ({ t, a, v = 0 }) => {
  const cresce = palavra('cresce', a), amor = palavra('amor', a);
  const g = clamp((t - cresce + 0.4) / 1.0), g2 = clamp((t - cresce) / 1.0);
  const sem = clamp((t - a - 0.4) / 0.8);
  return (
    <Svg>
      <Ceu id="cp" a="#58B0F0" b="#D2EEFF" />
      <Sol x={170} y={360} r={70} t={t} />
      <Morros y={980} c="#8CC46A" amp={110} per={700} ph={2.6} />
      <Chao c="#6AAE45" />
      <rect x={-50} y={G - 20} width={1200} height={60} fill="#8A5A34" />
      {/* a semente cai */}
      {t < cresce && <ellipse cx={540} cy={lerp(G - 300, G - 10, sem)} rx={10} ry={14} fill="#C9A045" stroke={OL} strokeWidth={4} />}
      {/* milho gigante (ou o girassol, na volta) */}
      <g transform={`translate(${v ? 500 : 540},${G}) scale(1,${Math.max(0.01, easeOut(g) * (1 + 0.05 * Math.sin(t * 2)))})`}>
        <rect x={-14} y={-760} width={28} height={760} fill="#4E9A3A" stroke={OL} strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M0,${-120 - i * 130} Q${(i % 2 ? -1 : 1) * 160},${-200 - i * 130} ${(i % 2 ? -1 : 1) * 220},${-120 - i * 130} Q${(i % 2 ? -1 : 1) * 120},${-150 - i * 130} 0,${-100 - i * 130} Z`} fill="#5DAE45" stroke={OL} strokeWidth={5} strokeLinejoin="round" />)}
        {v ? <g transform="translate(0,-790)">{Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={0} cy={-70} rx={22} ry={60} fill="#FFC21A" stroke={OL} strokeWidth={4} transform={`rotate(${i * (360 / 14) + t * 10})`} />)}<circle r={52} fill="#6B3E1E" stroke={OL} strokeWidth={6} /></g>
          : [[-40, -560], [44, -430]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) rotate(${i ? 20 : -20})`}><ellipse rx={30} ry={78} fill="#F6C945" stroke={OL} strokeWidth={5} />{[-40, -14, 12, 38].map((yy) => <line key={yy} x1={-24} y1={yy} x2={24} y2={yy} stroke="#D8A825" strokeWidth={4} />)}<path d="M-30,30 Q0,110 30,30" fill="#6DB04A" stroke={OL} strokeWidth={4} /></g>)}
      </g>
      {/* árvore de ossos do Cusco */}
      <g transform={`translate(880,${G}) scale(${Math.max(0.01, easeOut(g2))})`}>
        <rect x={-10} y={-330} width={20} height={330} fill="#EDE3CC" stroke={OL} strokeWidth={5} />
        {[[-80, -300, -20], [70, -340, 25], [-60, -400, 15], [60, -260, -30], [0, -440, 0]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r + Math.sin(t * 2 + i) * 5})`}><rect x={-36} y={-9} width={72} height={18} rx={9} fill="#FBF5E6" stroke={OL} strokeWidth={4} />{[-36, 36].map((cx) => [-9, 9].map((cy) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={12} fill="#FBF5E6" stroke={OL} strokeWidth={4} />))}</g>)}
      </g>
      <B x={220} t={t} look={LAURO_C} s={1.1} pose={t < cresce ? 'planta' : 'bracos'} cara={t > cresce - 0.2 && t < cresce + 1.4 ? 'espanto' : 'ri'} />
      <Cus x={720} y={G + 100} t={t} s={0.95} pula={t > cresce + 0.6 ? Math.abs(Math.sin(beatN(t) * Math.PI)) * 40 : 0} late={t > cresce + 0.3 && t < cresce + 1 ? 1 : 0} />
      <Coracoes t={t} x={v ? 500 : 540} y={420} n={6} desde={amor - 0.3} />
      {t > amor - 0.3 && <g transform={`translate(${v ? 500 : 540},360) scale(${pop(t, amor - 0.3, 0.4)})`}><path d="M0,40 C-90,-30 -50,-110 0,-60 C50,-110 90,-30 0,40 Z" fill="#FF4D6D" stroke={OL} strokeWidth={7} /></g>}
      {[60, 380, 1000].map((x, i) => <Tufo key={i} x={x} y={1320} t={t} s={1.2} c="#4E9A3A" />)}
    </Svg>
  );
};

/* 9 · repetição do refrão: cavalos galopando pela coxilha, bandeira no alto e arco-íris */
const Cavalos: C = ({ t, a }) => {
  const lt = t - a;
  const run = (x0: number, v: number) => ((x0 + lt * v) % 1700) - 300;
  return (
    <Svg>
      <Ceu id="cc" a="#3FA6EE" b="#C7EAFF" />
      <Sol x={330} y={600} r={80} t={t} raios />
      <Bando t={t} desde={a + 0.8} y={520} n={9} />
      <Morros y={980} c="#8CC46A" amp={140} per={900} ph={0.3} />
      <g transform="translate(860,860)"><line x1={0} y1={0} x2={0} y2={-300} stroke="#6B4A2E" strokeWidth={12} /><BandeiraRS t={t} x={6} y={-296} w={170} h={110} /></g>
      <Chao c="#6AB045" y={1020} />
      <Cerca x0={-40} x1={1120} y={1080} />
      <CavaloC x={run(200, 260)} y={1110} t={t} s={0.55} cor="#C9B28A" crina="#6B4A2E" />
      <CavaloC x={run(900, 300)} y={1180} t={t + 0.3} s={0.75} cor="#7A4A26" />
      <CavaloC x={run(500, 340)} y={1270} t={t + 0.6} s={0.9} cor="#F2F0EA" crina="#B9B4AA" />
      <B x={200} y={G + 110} t={t} look={PIA_C} s={0.95} pose="bracos" cara="canta" />
      <B x={420} y={G + 110} t={t} look={GURIA_C} s={0.95} pose="bracos" cara="canta" />
      <Cus x={880} y={G + 150} t={t} s={0.85} flip pula={Math.abs(Math.sin(beatN(t) * Math.PI)) * 30} />
    </Svg>
  );
};

/* 10 · "o que mais floresce é o amor": o casal passeando no campo florido */
const Casal: C = ({ t, a }) => {
  const lt = t - a;
  const x = lerp(-120, 700, clamp(lt / 6));
  return (
    <Svg>
      <Ceu id="cl" a="#FF9E80" b="#FFE0B2" />
      <Sol x={820} y={760} r={110} t={t} c="#FFE08A" />
      <Morros y={1000} c="#9CC46A" amp={110} per={800} ph={1.9} />
      <Chao c="#7CBF55" />
      {Array.from({ length: 22 }).map((_, i) => { const fx = (i * 97) % 1080, fy = 1090 + ((i * 53) % 260); const k = clamp((x + 200 - fx) / 200); return <g key={i} transform={`translate(${fx},${fy}) scale(${0.3 + 0.9 * k})`}><Flor x={0} y={0} c={['#FF8AB0', '#FFD54F', '#FFFFFF', '#B57BFF'][i % 4]} /></g>; })}
      <B x={x} y={G - 30} t={t} look={PEAO_C} s={1.05} andar={1} cara="ri" />
      <B x={x + 190} y={G + 40} t={t} look={PRENDA_C} s={1.0} andar={1} cara="ri" fase={t * BPM_F + Math.PI} />
      <Coracoes t={t} x={x + 100} y={600} n={6} desde={a + 0.5} />
      <Cus x={x - 230} y={G + 120} t={t} s={0.85} trote={1} />
    </Svg>
  );
};

/* 11 · baile no galpão */
const Baile: C = ({ t }) => (
  <Svg>
    <rect width={1080} height={1920} fill="#8A5A34" />
    {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={i * 80} y1={0} x2={i * 80} y2={1100} stroke="#76492A" strokeWidth={6} />)}
    <rect x={0} y={1060} width={1080} height={900} fill="#A8703E" />
    {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={0} y1={1080 + i * 40} x2={1080} y2={1080 + i * 40} stroke="#946036" strokeWidth={3} />)}
    <g transform="translate(140,560)"><rect x={-90} y={-110} width={180} height={220} fill="#1A2A55" stroke={OL} strokeWidth={8} /><circle cx={30} cy={-50} r={32} fill="#FFF2B0" /><line x1={0} y1={-110} x2={0} y2={110} stroke={OL} strokeWidth={6} /><line x1={-90} y1={0} x2={90} y2={0} stroke={OL} strokeWidth={6} /></g>
    <g transform="translate(880,520)"><circle r={60} fill="#F4E6C8" stroke={OL} strokeWidth={7} /><line x1={0} y1={0} x2={0} y2={-40} stroke={OL} strokeWidth={6} /><line x1={0} y1={0} x2={30} y2={10} stroke={OL} strokeWidth={6} /></g>
    {[300, 540, 780].map((x) => <g key={x}><line x1={x} y1={0} x2={x} y2={300} stroke={OL} strokeWidth={4} /><circle cx={x} cy={318} r={22} fill="#FFE27A" stroke={OL} strokeWidth={5} /><circle cx={x} cy={318} r={70} fill="#FFE27A" opacity={0.18} /></g>)}
    <Bandeirinhas y={420} t={t} />
    <B x={110} y={G - 110} t={t} look={GAITEIRO_C} s={0.82} pose="gaita" cara="canta" />
    <B x={320} y={G - 110} t={t} look={PEAO_C} s={0.82} pose="danca" cara="ri" />
    <B x={490} y={G - 110} t={t} look={PRENDA_C} s={0.82} pose="danca" cara="ri" flip />
    <B x={720} y={G - 110} t={t} look={TURISTA_M_C} s={0.82} pose="danca" cara="ri" />
    <B x={930} y={G - 110} t={t} look={LAURO_C} s={0.82} pose="danca" cara="canta" flip />
    <B x={220} y={G + 90} t={t} look={PIA_C} s={1.0} pose="danca" cara="canta" />
    <B x={620} y={G + 90} t={t} look={GURIA_C} s={1.0} pose="danca" cara="canta" flip />
    <Cus x={880} y={G + 160} t={t} s={0.75} flip pula={Math.abs(Math.sin(beatN(t) * Math.PI)) * 34} />
    <Notas t={t} x={160} y={760} n={3} />
  </Svg>
);

/* 12 · "Eu quero me banhar nas fontes / e olhar horizontes com Deus" */
const Arroio: C = ({ t, a }) => {
  const hor = palavra('horizontes', a) - 0.3;
  if (t < hor) {
    return (
      <Svg>
        <Ceu id="ca" a="#4FA9EE" b="#CDEBFF" />
        <Sol x={880} y={360} r={70} t={t} />
        <Morros y={950} c="#8CC46A" amp={140} per={800} ph={0.9} />
        <Chao c="#6AB045" y={1000} />
        <path d="M-50,1120 C300,1080 700,1160 1130,1110 L1130,1330 C700,1370 300,1300 -50,1340 Z" fill="#4FB3E8" stroke="#2F86B8" strokeWidth={6} />
        {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${((i * 160 + t * 120) % 1200) - 60},${1180 + (i % 3) * 40} q30,-12 60,0`} stroke="#BFE8FF" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <B x={380} y={1250 - Math.abs(Math.sin(beatN(t) * Math.PI)) * 60} t={t} look={PIA_C} s={1.0} pose="bracos" cara="ri" />
        <B x={650} y={1250 - Math.abs(Math.sin(beatN(t) * Math.PI + 1.5)) * 60} t={t} look={GURIA_C} s={1.0} pose="bracos" cara="ri" flip />
        {Array.from({ length: 14 }).map((_, i) => { const p = (beatN(t) + i / 14) % 1; const x0 = i % 2 ? 380 : 650; return <circle key={i} cx={x0 + Math.cos(i * 2.3) * (40 + p * 140)} cy={1240 - Math.sin(p * Math.PI) * 160} r={10 - p * 6} fill="#BFE8FF" stroke="#2F86B8" strokeWidth={2} opacity={1 - p} />; })}
        <Cus x={900} y={1290} t={t} s={0.85} flip pula={Math.abs(Math.sin(beatN(t) * Math.PI)) * 30} />
        <Tufo x={80} y={1060} t={t} s={1.2} /><Tufo x={1000} y={1050} t={t} s={1.1} />
      </Svg>
    );
  }
  return (
    <Svg>
      <Ceu id="ch" a="#6A5ACD" b="#FFB37A" />
      <Sol x={760} y={980} r={140} t={t} c="#FFD27A" />
      <Morros y={1020} c="#7A6A9A" amp={90} per={600} ph={0.5} />
      <Morros y={1090} c="#5E8A4A" amp={60} per={500} ph={2.2} line="#3E6A32" />
      <Chao c="#4E8A3A" y={1100} />
      <path d="M120,1240 C140,1150 330,1140 380,1240 Z" fill="#9A9088" stroke={OL} strokeWidth={6} />
      <B x={240} y={1150} t={t} look={LAURO_C} s={1.0} pose="sentado" cara="sorri" />
      <Cus x={480} y={1250} t={t} s={0.85} />
    </Svg>
  );
};

/* 13 · "E sentir que as cantigas nativas continuam vivas pros filhos meus": violão no fogo de chão */
const Fogo: C = ({ t }) => (
  <Svg>
    <Ceu id="cf" a="#0E1838" b="#2B3E6E" />
    <Estrelas t={t} />
    <circle cx={880} cy={360} r={60} fill="#FFF4C2" /><circle cx={900} cy={350} r={60} fill="#0E1838" opacity={0} />
    <Morros y={980} c="#23344F" amp={100} per={800} ph={1.4} />
    <Chao c="#2E4A2E" y={1040} />
    <B x={190} y={G} t={t} look={LAURO_C} s={1.0} pose="violao" cara="canta" />
    <Fogueira x={530} y={G + 10} t={t} s={0.95} />
    <B x={800} y={G - 10} t={t} look={GURIA_C} s={0.88} pose="sentado" cara="canta" flip />
    <B x={985} y={G + 50} t={t} look={PIA_C} s={0.9} pose="sentado" cara="canta" flip />
    <Notas t={t} x={260} y={600} />
    <Cus x={400} y={G + 175} t={t} s={0.78} />
    <rect width={1080} height={1920} fill="#FF8A3C" opacity={0.05 + 0.02 * Math.sin(t * 9)} />
  </Svg>
);

/* 14 · "Ver os campos florindo e crianças sorrindo felizes a cantar" */
const Flores: C = ({ t, a }) => {
  const lt = t - a;
  const x = lerp(-80, 760, clamp(lt / 6.5));
  return (
    <Svg>
      <Ceu id="cfl" a="#5DB4F0" b="#D8F0FF" />
      <Sol x={170} y={360} r={70} t={t} />
      <g transform={`translate(${lt * 10},0)`}><Nuvem x={600} y={330} /><Nuvem x={960} y={460} s={0.8} /></g>
      <Morros y={980} c="#9CCB6A" amp={110} per={800} ph={0.4} />
      <Chao c="#7CBF55" />
      {Array.from({ length: 40 }).map((_, i) => { const fx = (i * 83) % 1100, fy = 1040 + ((i * 47) % 320); const k = clamp((lt * 1.5 - (i % 10) * 0.2)); return <g key={i} transform={`translate(${fx},${fy}) scale(${0.2 + 0.9 * easeOut(k)})`}><Flor x={0} y={0} c={['#FF8AB0', '#FFD54F', '#FFFFFF', '#B57BFF', '#FF7043'][i % 5]} /></g>; })}
      <B x={x} y={G - 10} t={t} look={GURIA_C} s={1.05} correr={1} cara="canta" fase={t * BPM_F * 1.3} />
      <B x={x - 260} y={G + 70} t={t} look={PIA_C} s={1.05} correr={1} cara="canta" fase={t * BPM_F * 1.3 + 1} />
      <Cus x={x + 260} y={G + 110} t={t} s={0.85} trote={1} />
      {[0, 1, 2].map((i) => <Borboleta key={i} t={t + i} x={((lt * 90 + i * 300) % 1200) - 60} y={640 + i * 90 + Math.sin(t * 2 + i) * 50} c={['#FFB300', '#FF6B8A', '#7CC7FF'][i]} />)}
      <Notas t={t} x={x - 40} y={560} n={3} />
    </Svg>
  );
};

/* final · Guaíba no pôr do sol, fogos e todo mundo junto */
const Final: C = ({ t, a }) => (
  <Svg>
    <Ceu id="cg" a="#3B2A6E" b="#FF9A5A" />
    <Fogos t={t} desde={a} />
    <Sol x={540} y={1010} r={150} t={t} c="#FFC46A" />
    {/* cidade genérica do outro lado do rio */}
    {[[40, 120], [120, 190], [200, 150], [280, 240], [360, 170], [700, 210], [780, 150], [860, 260], [940, 180], [1020, 140]].map(([x, h], i) => <rect key={i} x={x - 36} y={1010 - h} width={72} height={h} fill="#3A2E55" />)}
    <rect x={0} y={1000} width={1080} height={120} fill="#5A7FC0" />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${((i * 130 + t * 40) % 1200) - 60},${1030 + (i % 3) * 30} q30,-8 60,0`} stroke="#FFD9A0" strokeWidth={5} fill="none" strokeLinecap="round" />)}
    <Chao c="#5E9A40" y={1110} />
    <B x={100} y={G - 90} t={t} look={GAITEIRO_C} s={0.76} pose="gaita" cara="canta" />
    <B x={290} y={G - 90} t={t} look={PEAO_C} s={0.76} pose="danca" cara="ri" />
    <B x={450} y={G - 90} t={t} look={PRENDA_C} s={0.76} pose="danca" cara="ri" flip />
    <B x={660} y={G - 90} t={t} look={TURISTA_M_C} s={0.76} pose="bracos" cara="ri" />
    <B x={860} y={G - 90} t={t} look={TURISTA_H_C} s={0.78} pose="foto" cara="ri" flip />
    <B x={190} y={G + 100} t={t} look={PIA_C} s={0.92} pose="bracos" cara="canta" />
    <B x={500} y={G + 90} t={t} look={LAURO_C} s={0.9} pose="bandeira" cara="canta" />
    <B x={890} y={G + 100} t={t} look={GURIA_C} s={0.92} pose="bracos" cara="canta" flip />
    <Cus x={730} y={G + 165} t={t} s={0.72} pula={Math.abs(Math.sin(beatN(t) * Math.PI)) * 34} />
  </Svg>
);

/* ---------- roteiro: cada trecho da letra vira uma cena ---------- */
const CARD = 145.4, SELO = 150.6;
export const POPUPS_M01D = [8.6, CARD + 0.4];
type Item = [number, C | 'c1' | 'c2' | 'c3', number?];
const ROT: Item[] = [
  [0, 'c1'], [6.75, 'c2'], [13.05, 'c3'], [20.3, Versos], [26.0, Mostrar], [32.6, Danca], [41.1, Bandeira], [47.1, Planta], [53.1, Cavalos],
  [60.2, Casal], [66.3, Baile], [73.2, Arroio], [79.9, Fogo], [86.1, Flores], [93.1, Mostrar, 1], [99.2, Danca], [107.3, Bandeira], [113.3, Planta, 1],
  [120.1, Cavalos], [126.2, Baile], [133.2, Final],
];
const XF = 0.3;
/* um movimento de câmera por cena: aproxima, afasta, desliza pros lados ou sobe (sem bordas: escala sempre > 1) */
const CAMS: [number, number, number, number, number, number][] = [
  // [zoom início, zoom fim, x início, x fim, y início, y fim] (x/y em px da tela)
  [1.0, 1.08, 0, 0, 0, 30], [1.04, 1.04, 0, 0, 0, 0], [1.1, 1.0, 0, 0, -30, 0], [1.0, 1.15, 0, 40, 0, 40], [1.15, 1.05, -50, 30, 0, 0],
  [1.05, 1.15, 0, 0, 40, -20], [1.18, 1.02, 0, 0, 60, 0], [1.0, 1.14, 0, 0, 0, 70], [1.12, 1.12, 50, -50, 0, 0], [1.05, 1.16, -40, 20, 0, 20],
  [1.12, 1.02, 30, -30, 30, 0], [1.0, 1.12, 0, -30, 0, 30], [1.15, 1.02, 0, 0, 40, -10], [1.04, 1.14, 40, -40, 0, 0], [1.12, 1.02, -40, 40, 0, 0],
  [1.02, 1.14, 0, 0, 0, 40], [1.2, 1.04, 0, 0, 50, 0], [1.0, 1.12, 30, 0, 0, 60], [1.12, 1.12, -50, 50, 0, 0], [1.02, 1.14, 30, -20, 0, 20], [1.15, 1.0, 0, 0, 40, 0],
];
const render = (it: Item, t: number, d: number, idx: number) => {
  const [a, c, v] = it;
  let el: React.ReactNode;
  if (c === 'c1') el = <Cena1 t={t} />;
  else if (c === 'c2') el = <Cena2 t={t} />;
  else if (c === 'c3') el = <Cena3 t={t} />;
  else { const Comp = c; el = <Comp t={t} a={a} d={d} v={v} />; }
  const [z0, z1, x0, x1, y0, y1] = CAMS[idx % CAMS.length];
  const k = clamp((t - a) / Math.max(1, d));
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const z = z0 + (z1 - z0) * e, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e;
  const mx = (z - 1) * 540, my = (z - 1) * 960;
  return <AbsoluteFill style={{ transform: `translate(${Math.max(-mx, Math.min(mx, x))}px,${Math.max(-my, Math.min(my, y))}px) scale(${z})`, transformOrigin: '50% 55%' }}>{el}</AbsoluteFill>;
};

export const Musica01D: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < ROT.length && ROT[i + 1][0] <= t) i++;
  const a = ROT[i][0], d = (ROT[i + 1]?.[0] ?? DURATION_M01D) - a;
  const k = clamp((t - a) / XF);
  const rsAt = ROT[i][1] === Bandeira ? a : -1;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <AbsoluteFill>{render(ROT[i - 1], t, a - ROT[i - 1][0], i - 1)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}>{render(ROT[i], t, d, i)}</AbsoluteFill>
      {rsAt >= 0 && <PalavrasRS t={t} a={rsAt} />}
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
      <Onom t={t} at={15.3} dur={1.3} x={420} y={520} txt="AI!" c="#FF3B3B" size={170} />
      <Onom t={t} at={29.4} dur={1.3} x={700} y={330} txt="CLICK!" c="#FFD23F" size={110} />
      {t > 29.3 && t < 29.45 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: 0.7 }} />}
      <Onom t={t} at={palavra('cresce', 47) - 0.1} dur={1.3} x={540} y={300} txt="TCHUM!" c="#8BD36A" size={120} />
      <Onom t={t} at={palavra('cresce', 113) - 0.1} dur={1.3} x={540} y={300} txt="TCHUM!" c="#FFD23F" size={120} />
      <Onom t={t} at={74.2} dur={1.3} x={540} y={360} txt="TCHIBUM!" c="#7FD3FF" size={110} />
      {t < CARD - 0.3 && <Letra t={t} />}
      {t >= CARD && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 340, textAlign: 'center', transform: `scale(${pop(t, CARD, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(43,29,20,.92)', borderRadius: 34, padding: '26px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.12 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>QUAL MÚSICA TU QUER</div>
            <div style={{ fontSize: 50 }}>VER ANIMADA?</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="MÚSICA" tema="CÉU, SOL, SUL" cy={900} />
      <Audio src={staticFile('audio/m01_musica.mp3')} />
      <Sequence from={Math.round((SELO - 0.2) * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/latido_cusco2.wav')} volume={0.35} /></Sequence>
      <Sequence from={Math.round(SELO * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/carimbo.wav')} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
void Vaca; void Arcoiris;
