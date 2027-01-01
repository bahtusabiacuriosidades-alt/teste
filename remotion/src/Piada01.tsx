import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeInOut, easeOut } from './lib';
import { HUD } from './ui/Overlays';
import falasV from './data/piada01/falas.json';
import wordsV from './data/piada01/words.json';
import { Boneco, OL, Look, CuscoC } from './chars/Chapado';
import { Ceu, Chao, Estrelas, Fogueira } from './Musica01D';
import { Nuvem, Morros, Araucaria, Tufo, Sol, Onom, Cerca } from './Musica01C';

/* Piada animada #01 · "A barraca" (piada gaúcha enviada pelo usuário, 1º/1/2027). Estilo chapado.
 * O Juca (esperto, lenço verde) e o Tonho (barbudo e filósofo, poncho vinho) acampam no rio Pelotas, em Vacaria. Enquanto dormem, um graxaim
 * leva a barraca (o público vê antes deles). Vozes: Lauro (narra), Juca = "Dr. Horwards", Tonho = "Francisco Goulart" (flow 6q6j38KQTnqznuIj9uCg). */
type Fala = { n: number; quem: string; s: number; e: number };
type Wd = { w: string; s: number; e: number; n: number; q: string };
const FALAS = falasV as Fala[];
const WORDS = wordsV as Wd[];
const S = (n: number) => FALAS.find((f) => f.n === n)!.s;
const E = (n: number) => FALAS.find((f) => f.n === n)!.e;
const W = (txt: string, n: number) => WORDS.find((w) => w.n === n && w.w.toLowerCase().startsWith(txt.toLowerCase()))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1220;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const DURATION_P01 = E(8) + 1.2;
export const POPUPS_P01 = [S(3) + 0.3, S(8) + 0.4];
const JUCA_C: Look = { pele: '#E8B48A', camisa: '#D8342C', xadrez: '#F6E2DA', lenco: '#B01E1E', calca: '#7A5230', bombacha: true, bota: '#1A1A1A', chapeu: '#1C1C1C', bigode: true, cabelo: '#1E140C' };
const TONHO_C: Look = { pele: '#E3A982', camisa: '#3E8E4A', lenco: '#1F5FBF', calca: '#8A8E96', bombacha: true, bota: '#1A1A1A', chapeu: '#1C1C1C', barba: '#4A3424', cabelo: '#2A1A10', gordo: true };
const T_PAR = W('Vacaria', 1) - 0.2, T_RIO = W('Armaram', 1) - 0.2, T_FOGO = W('assaram', 1) - 0.2, T_COME = W('fogo', 1) - 0.1, T_DORME = W('dormir', 1) - 0.3;
const T_ROUBO = E(1) + 0.8; // o graxaim entra
const T_ASTRO = W('astronomia', 6), T_METEO = W('meteorologia', 6), T_TEO = W('teologia', 6), T_PQ = W('Mas', 6);
const T_ROUB = W('roubaram', 7), T_ANIMAL = W('animal', 7), T_REV = T_ANIMAL + 0.3;

/* barraca (lona verde) */
const Barraca: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) scale(${k},${k})`}>
    <path d="M-170,0 L0,-190 L170,0 Z" fill="#C9A870" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
    <path d="M0,-190 L0,0 M-30,0 L0,-120 L30,0" stroke={OL} strokeWidth={4} fill="#6E5A38" />
    <line x1={-170} y1={0} x2={-210} y2={14} stroke="#8A6038" strokeWidth={4} /><line x1={170} y1={0} x2={210} y2={14} stroke="#8A6038" strokeWidth={4} />
  </g>
);
/* graxaim (cachorro-do-mato): anda na ponta dos pés */
const Graxaim: React.FC<{ x: number; y: number; t: number; s?: number; tenda?: boolean; flip?: boolean; aceno?: boolean }> = ({ x, y, t, s = 1, tenda, flip, aceno }) => {
  const ph = t * 9;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      {[-30, 30].map((lx, i) => <rect key={i} x={lx - 6} y={-48 - Math.max(0, Math.sin(ph + i * Math.PI)) * 14} width={12} height={48} rx={5} fill="#5A5048" stroke={OL} strokeWidth={3} />)}
      <path d="M-55,-70 C-110,-100 -130,-40 -95,-40" stroke={OL} strokeWidth={5} fill="#8A7E70" />
      <ellipse cx={0} cy={-72} rx={62} ry={30} fill="#8A7E70" stroke={OL} strokeWidth={5} />
      <g transform={`translate(62,-96) rotate(${Math.sin(ph * 0.5) * 6})`}>
        <path d="M-20,-10 L-8,-46 L6,-14 Z M4,-14 L20,-44 L26,-8 Z" fill="#8A7E70" stroke={OL} strokeWidth={4} />
        <ellipse cx={6} cy={0} rx={28} ry={22} fill="#8A7E70" stroke={OL} strokeWidth={4} />
        <path d="M26,0 L54,8 L26,14 Z" fill="#8A7E70" stroke={OL} strokeWidth={4} /><circle cx={54} cy={8} r={5} fill={OL} />
        <circle cx={12} cy={-6} r={4} fill={OL} />
        <path d="M2,-16 q8,-4 16,0" stroke={OL} strokeWidth={3} fill="none" />
      </g>
      {tenda && <g transform={`translate(0,-96) rotate(${Math.sin(ph) * 3})`}><path d="M-120,0 L-10,-130 L110,0 Z" fill="#C9A870" stroke={OL} strokeWidth={5} /></g>}
      {aceno && <path d={`M70,-140 l${20 + Math.sin(t * 10) * 10},-50`} stroke="#8A7E70" strokeWidth={12} strokeLinecap="round" />}
    </g>
  );
};
/* saco de dormir com a cabeça de fora (cabeça desenhada à parte, olhando pro céu) */
const Saco: React.FC<{ x: number; y: number; t: number; look: Look; cor: string; cara?: 'dorme' | 'sorri' | 'espanto' | 'ai' | 'ri' | 'canta'; flip?: boolean; s?: number }> = ({ x, y, t, look, cor, cara = 'dorme', flip, s = 1 }) => {
  const olho = cara === 'dorme' ? 'fechado' : cara === 'espanto' || cara === 'ai' ? 'arregalado' : 'aberto';
  const resp = cara === 'dorme' ? Math.sin(t * 2) * 3 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <rect x={-20} y={-60 + resp} width={300} height={84} rx={42} fill={cor} stroke={OL} strokeWidth={6} />
      <path d="M60,-52 q16,28 0,66 M140,-52 q16,28 0,66 M220,-52 q16,28 0,66" stroke="rgba(0,0,0,.18)" strokeWidth={6} fill="none" />
      <g transform="translate(-50,-30)">
        <ellipse cx={-18} cy={-6} rx={16} ry={44} fill={look.chapeu ?? '#333'} stroke={OL} strokeWidth={4} />
        <circle cx={0} cy={0} r={38} fill={look.pele} stroke={OL} strokeWidth={5} />
        {look.barba && <path d="M-10,30 C10,44 34,40 40,18 C30,30 10,32 -10,30 Z" fill={look.barba} stroke={OL} strokeWidth={3} />}
        {olho === 'fechado' ? <><path d="M4,-14 q8,6 16,0" stroke={OL} strokeWidth={4} fill="none" /><path d="M4,6 q8,6 16,0" stroke={OL} strokeWidth={4} fill="none" /></>
          : <><circle cx={12} cy={-12} r={olho === 'arregalado' ? 8 : 5} fill="#fff" stroke={OL} strokeWidth={2} /><circle cx={14} cy={-12} r={3} fill={OL} /><circle cx={12} cy={8} r={olho === 'arregalado' ? 8 : 5} fill="#fff" stroke={OL} strokeWidth={2} /><circle cx={14} cy={8} r={3} fill={OL} /></>}
        {look.bigode && <path d="M26,-10 q10,8 0,22" stroke={OL} strokeWidth={6} fill="none" />}
        {cara === 'espanto' || cara === 'ai' ? <ellipse cx={30} cy={0} rx={5} ry={9} fill="#5A1A1A" /> : cara === 'canta' || cara === 'ri' ? <ellipse cx={30} cy={0} rx={4} ry={3 + 5 * Math.abs(Math.sin(t * 14))} fill="#5A1A1A" /> : null}
      </g>
    </g>
  );
};
const Vara: React.FC<{ x1: number; y1: number; x2: number; y2: number }> = ({ x1, y1, x2, y2 }) => <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8A6038" strokeWidth={7} strokeLinecap="round" /><path d={`M${x2},${y2} q20,40 0,90`} stroke="#ccc" strokeWidth={2} fill="none" /></g>;
const Geada: React.FC<{ y: number }> = ({ y }) => <g>{Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 97) % 1080} cy={y + ((i * 53) % 300)} r={3 + (i % 3)} fill="#fff" opacity={0.7} />)}</g>;
const Rio: React.FC<{ y: number; t: number; noite?: boolean }> = ({ y, t, noite }) => (
  <g>
    <path d={`M-60,${y} C300,${y - 30} 700,${y + 30} 1140,${y} L1140,${y + 170} C700,${y + 200} 300,${y + 140} -60,${y + 170} Z`} fill={noite ? '#1E3A5A' : '#4A8ABF'} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${((t * 40 + i * 230) % 1300) - 100},${y + 50 + (i % 3) * 35} q30,-10 60,0`} stroke={noite ? '#4A6A8A' : '#BFE3FF'} strokeWidth={5} fill="none" />)}
  </g>
);

type C = React.FC<{ t: number; a: number; d: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const Frio: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <>
    <Ceu id={id} a="#8FB3D6" b="#E6EEF5" />
    <Sol x={820} y={380} r={70} t={t} c="#FFF0C0" />
    <g transform={`translate(${t * 8},0)`}><Nuvem x={200} y={420} c="#F4F8FC" /><Nuvem x={720} y={560} s={0.8} c="#F4F8FC" /></g>
    <Morros y={1000} c="#9AB08A" amp={110} per={900} ph={0.8} />
  </>
);

const Mochila: React.FC = () => <g><rect x={-95} y={-330} width={90} height={150} rx={24} fill="#6B5A3A" stroke={OL} strokeWidth={6} /><rect x={-88} y={-350} width={76} height={34} rx={14} fill="#3E5A3A" stroke={OL} strokeWidth={5} /></g>;
/* 1 · chegando em Vacaria no inverno brabo, de mochila e vara de pescar (ref. c01) */
const Chegada: C = ({ t, a }) => {
  const k = clamp((t - a) / 4.5);
  return (
    <Svg>
      <Frio t={t} id="p1a" />
      {[60, 240, 820, 1000].map((x, i) => <Araucaria key={i} x={x} y={1100} s={0.75 + (i % 2) * 0.2} c="#3E5A3A" />)}
      <Chao c="#B8C8A8" y={1110} />
      <Geada y={1120} />
      <Cerca x0={760} x1={1120} y={1200} />
      {[0, 1].map((i) => <g key={i} transform={`translate(${lerp(-200, 380 + i * 280, easeOut(k))},${G + 180 + i * 30})`}>
        <Mochila />
        <Boneco t={t + i} look={i ? TONHO_C : JUCA_C} s={0.95} andar={k < 1 ? 1 : 0} fase={t * 5 + i} cara={i ? 'ri' : 'sorri'} />
        <Vara x1={30} y1={-250} x2={140} y2={-480} />
      </g>)}
      {Array.from({ length: 8 }).map((_, i) => { const p = ((t * 0.6 + i / 8) % 1); return <circle key={i} cx={lerp(-200, 420 + (i % 2) * 280, easeOut(k)) + 40 + Math.sin(p * 6) * 10} cy={G - 160 - p * 70 + (i % 2) * 30} r={8 + p * 12} fill="#fff" opacity={0.55 * (1 - p)} />; })}
    </Svg>
  );
};
/* 2 · armando a barraca na beira do rio Pelotas, no pôr do sol (ref. c02) */
const Armando: C = ({ t, a }) => {
  const k = easeOut(clamp((t - a - 0.2) / 1.0));
  return (
    <Svg>
      <Ceu id="p1b" a="#5A5AA8" b="#F8A860" />
      <Sol x={620} y={1010} r={90} t={t} c="#FFD27A" />
      {[80, 980].map((x, i) => <Araucaria key={i} x={x} y={1080} s={0.8} c="#2E3E30" />)}
      <Chao c="#8A9A78" y={1090} />
      <Rio y={1110} t={t} />
      <Geada y={1300} />
      <Barraca x={420} y={1330} s={1.3} k={k} />
      <g transform={`translate(330,${G + 200})`}><Boneco t={t} look={JUCA_C} s={0.85} pose="forca" cara="sorri" /></g>
      <g transform={`translate(780,${G + 260})`}><Boneco t={t + 1} look={TONHO_C} s={0.8} pose="planta" cara="ri" flip /></g>
      {Math.sin(t * 9) > 0.7 && <text x={700} y={G + 80} fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#fff" stroke={OL} strokeWidth={6} paintOrder="stroke">toc!</text>}
    </Svg>
  );
};
/* 3 · costela no fogo de chão, no fim da tarde (ref. c03) */
const Fogo: C = ({ t }) => (
  <Svg>
    <Ceu id="p1c" a="#2A3468" b="#F09058" />
    <Morros y={1000} c="#4A5A4A" amp={110} per={900} ph={0.8} />
    <Chao c="#5A6A4A" y={1090} />
    <Rio y={1110} t={t} />
    <Barraca x={230} y={1250} s={1.0} />
    <Fogueira x={540} y={G + 180} t={t} s={1.0} />
    <g transform={`translate(540,${G + 60})`}><line x1={-170} y1={30} x2={170} y2={30} stroke="#6A4A2A" strokeWidth={9} /><rect x={-130} y={-10} width={260} height={46} rx={14} fill="#8E3A1E" stroke={OL} strokeWidth={5} />{[-90, -45, 0, 45, 90].map((x) => <line key={x} x1={x} y1={-8} x2={x} y2={34} stroke="#5A1E0E" strokeWidth={6} />)}</g>
    <g transform={`translate(230,${G + 260})`}><Boneco t={t} look={JUCA_C} s={0.85} pose="sentado" cara="ri" /></g>
    <g transform={`translate(850,${G + 260})`}><Boneco t={t + 1} look={TONHO_C} s={0.85} pose="sentado" cara="ri" flip /></g>
    {Array.from({ length: 10 }).map((_, i) => { const p = ((t * 0.7 + i / 10) % 1); return <circle key={i} cx={540 + Math.sin(p * 7 + i) * 50} cy={G + 20 - p * 300} r={5 * (1 - p) + 2} fill={i % 2 ? '#FFB13B' : '#FF7A1A'} opacity={1 - p} />; })}
  </Svg>
);
/* 4 · comendo a costela, de barriga cheia, com o lampião aceso na barraca (ref. c04) */
const Comendo: C = ({ t }) => (
  <Svg>
    <Ceu id="p1d" a="#0B1230" b="#2A3A6A" />
    <Estrelas t={t} n={30} />
    <Chao c="#3A4A34" y={1090} />
    <Rio y={1110} t={t} noite />
    <Barraca x={300} y={1250} s={1.1} />
    <g transform="translate(300,1130)"><circle r={120} fill="#FFD27A" opacity={0.18} /><rect x={-16} y={-20} width={32} height={44} rx={8} fill="#FFD27A" stroke={OL} strokeWidth={4} /></g>
    <Fogueira x={560} y={G + 300} t={t} s={0.8} />
    {[0, 1].map((i) => <g key={i} transform={`translate(${i ? 820 : 250},${G + 250})`}>
      <Boneco t={t + i} look={i ? TONHO_C : JUCA_C} s={0.9} pose="sentado" cara={i ? 'sorri' : 'ri'} flip={i === 1} />
      <g transform={`translate(${i ? -90 : 90},-60)`}><ellipse rx={70} ry={22} fill="#fff" stroke={OL} strokeWidth={5} /><ellipse cx={0} cy={-6} rx={42} ry={14} fill="#8E3A1E" stroke={OL} strokeWidth={3} /></g>
    </g>)}
    <text x={860} y={G - 140} fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#fff" stroke={OL} strokeWidth={7} paintOrder="stroke" opacity={Math.sin(t * 4) > 0 ? 1 : 0.3}>hummm…</text>
  </Svg>
);
/* 5 · entrando na barraca: visto de dentro, lona bege, os dois sacos de dormir (ref. c05) */
const Entrando: C = ({ t, a }) => {
  const k = easeOut(clamp((t - a) / 1.6));
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#C9A870" />
      <path d="M540,140 L220,1100 L860,1100 Z" fill="#0E1838" />
      <Estrelas t={t} n={12} />
      <circle cx={600} cy={420} r={40} fill="#FFF4C8" />
      <path d="M540,140 L-60,1250 L-60,0 L1140,0 L1140,1250 Z" fill="#C9A870" />
      <path d="M540,140 L220,1100 M540,140 L860,1100 M540,140 L-60,1250 M540,140 L1140,1250" stroke="#8A6A3A" strokeWidth={10} />
      <rect x={0} y={1100} width={1080} height={820} fill="#6E5E3E" />
      <g transform={`translate(${lerp(420, 300, k)},${lerp(1120, 1260, k)}) scale(${lerp(0.55, 0.8, k)})`}><Mochila /><Boneco t={t} look={JUCA_C} s={1} andar={k < 1 ? 1 : 0} fase={t * 5} cara="sorri" /></g>
      <g transform={`translate(${lerp(650, 760, k)},${lerp(1110, 1250, k)}) scale(${lerp(0.55, 0.8, k)})`}><Boneco t={t + 1} look={TONHO_C} s={1} andar={k < 1 ? 1 : 0} fase={t * 5 + 1} cara="ri" flip /></g>
      <g transform="translate(300,1560) rotate(-6)"><rect x={-150} y={-90} width={300} height={400} rx={40} fill="#B8322A" stroke={OL} strokeWidth={6} /><rect x={-150} y={-90} width={300} height={90} rx={30} fill="#EFE3C8" stroke={OL} strokeWidth={5} /></g>
      <g transform="translate(780,1570) rotate(5)"><rect x={-150} y={-90} width={300} height={400} rx={40} fill="#2E5A9A" stroke={OL} strokeWidth={6} /><rect x={-150} y={-90} width={300} height={90} rx={30} fill="#EFE3C8" stroke={OL} strokeWidth={5} /></g>
      <g transform="translate(980,1300)"><circle r={110} fill="#FFD27A" opacity={0.2} /><rect x={-22} y={-30} width={44} height={60} rx={10} fill="#FFD27A" stroke={OL} strokeWidth={5} /></g>
    </Svg>
  );
};
/* 6 · dormindo dentro da barraca, vistos de cima, com a lua entrando pela porta (ref. c06) */
const DormeTenda: C = ({ t }) => (
  <Svg>
    <rect width={1080} height={1920} fill="#8A7650" />
    <path d="M0,0 L1080,0 L900,260 L180,260 Z" fill="#C9A870" stroke="#8A6A3A" strokeWidth={8} />
    <path d="M420,0 L660,0 L600,260 L480,260 Z" fill="#0E1838" /><circle cx={560} cy={90} r={30} fill="#FFF4C8" />
    <path d="M0,0 L180,260 L180,1700 L0,1920 Z M1080,0 L900,260 L900,1700 L1080,1920 Z" fill="#B89860" stroke="#8A6A3A" strokeWidth={8} />
    <path d="M480,260 L600,260 L760,1920 L520,1920 Z" fill="#DDE6FF" opacity={0.18} />
    <g transform="translate(360,620) rotate(-3) scale(0.85)"><rect x={-130} y={-150} width={260} height={120} rx={40} fill="#D8C8A8" stroke={OL} strokeWidth={6} /><Deitado look={JUCA_C} t={t} cara="dorme" coberto="#B8322A" /></g>
    <g transform="translate(730,630) rotate(3) scale(0.85)"><rect x={-130} y={-150} width={260} height={120} rx={40} fill="#D8C8A8" stroke={OL} strokeWidth={6} /><Deitado look={TONHO_C} t={t + 1.3} cara="dorme" flip coberto="#2E5A9A" /></g>
    <g transform="translate(120,1300)"><circle r={90} fill="#FFD27A" opacity={0.15} /><rect x={-20} y={-28} width={40} height={56} rx={9} fill="#FFD27A" stroke={OL} strokeWidth={5} /></g>
    {[[430, 480], [800, 490]].map(([x, y], j) => [0, 1, 2].map((i) => { const p = ((t * 0.45 + i / 3 + j * 0.2) % 1); return <text key={`${j}${i}`} x={x + p * 70} y={y - p * 200} fontFamily="Montserrat" fontWeight={900} fontSize={40 + p * 28} fill="#fff" stroke={OL} strokeWidth={5} paintOrder="stroke" opacity={1 - p}>Z</text>; }))}
  </Svg>
);
/* visão de cima (pedido do usuário, foto de referência): os dois deitados de barriga pra cima, lado a lado, de chapéu, mãos na barriga */
type Cara = 'dorme' | 'sorri' | 'espanto' | 'bravo' | 'orgulho';
const Deitado: React.FC<{ look: Look; t: number; cara: Cara; fala?: boolean; flip?: boolean; aponta?: boolean; coberto?: string }> = ({ look, t, cara, fala, flip, aponta, coberto }) => {
  const bw = look.gordo ? 180 : 150;
  const cid = `tor${look.camisa.slice(1)}`;
  const boca = fala ? 6 + 16 * Math.abs(Math.sin(t * 13)) : 0;
  const pisca = cara !== 'dorme' && (t % 3.7) < 0.12;
  const resp = Math.sin(t * (cara === 'dorme' ? 1.6 : 2.4)) * 4;
  const brow = cara === 'bravo' ? 12 : cara === 'espanto' ? -12 : cara === 'orgulho' ? -6 : 0;
  const arm = (sx: number) => `M${sx * 150},150 Q${sx * 190},330 ${sx * 150},420 Q${sx * 90},450 ${sx * 30},440`;
  return (
    <g transform={`scale(${flip ? -1 : 1},1)`}>
      {/* sombra no chão, pernas e botas apontando pro céu */}
      <ellipse cx={14} cy={420} rx={250} ry={640} fill="#000" opacity={0.22} />
      {[-1, 1].map((sx) => <g key={sx}><rect x={sx * 75 - 62} y={540} width={124} height={430} rx={50} fill={look.calca} stroke={OL} strokeWidth={6} />
        <path d={`M${sx * 75 - 40},640 l10,10 l10,-10 M${sx * 75 - 30},760 l10,10 l10,-10 M${sx * 75 - 20},880 l10,10 l10,-10`} stroke="rgba(0,0,0,.35)" strokeWidth={4} fill="none" />
        <ellipse cx={sx * 80} cy={1000} rx={62} ry={80} fill={look.bota ?? '#222'} stroke={OL} strokeWidth={6} /></g>)}
      {/* tronco */}
      <g transform={`translate(0,${resp})`}>
        <rect x={-bw} y={110} width={bw * 2} height={470} rx={look.gordo ? 110 : 70} fill={look.camisa} stroke={OL} strokeWidth={7} />
        {look.xadrez && <><clipPath id={cid}><rect x={-bw} y={110} width={bw * 2} height={470} rx={70} /></clipPath><g clipPath={`url(#${cid})`} opacity={0.5}>{Array.from({ length: 12 }).map((_, i) => <rect key={"h" + i} x={-bw} y={120 + i * 40} width={bw * 2} height={14} fill={look.xadrez} />)}{Array.from({ length: 9 }).map((_, i) => <rect key={"v" + i} x={-bw + 10 + i * 40} y={110} width={14} height={470} fill={look.xadrez} />)}</g><rect x={-bw} y={110} width={bw * 2} height={470} rx={70} fill="none" stroke={OL} strokeWidth={7} /></>}
        {look.colete && <><path d="M-150,180 Q-150,120 -90,112 L-40,140 L-60,580 L-140,580 Z" fill={look.colete} stroke={OL} strokeWidth={6} /><path d="M150,180 Q150,120 90,112 L40,140 L60,580 L140,580 Z" fill={look.colete} stroke={OL} strokeWidth={6} /></>}
        {[220, 300, 380, 460].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#fff" stroke={OL} strokeWidth={2} />)}
        {/* braços e mãos na barriga (5 dedos) */}
        {[-1, 1].filter((sx) => !(aponta && sx === 1)).map((sx) => <g key={sx}>
          <path d={arm(sx)} stroke={OL} strokeWidth={76} fill="none" strokeLinecap="round" />
          <path d={arm(sx)} stroke={look.camisa} strokeWidth={62} fill="none" strokeLinecap="round" />
          <g transform={`translate(${sx * 20},${sx < 0 ? 400 : 455})`}>
            <ellipse cx={0} cy={0} rx={60} ry={36} fill={look.pele} stroke={OL} strokeWidth={5} />
            {[-30, -10, 10, 30].map((fx) => <path key={fx} d={`M${fx * sx * -1},-30 L${fx * sx * -1 + sx * -12},30`} stroke={OL} strokeWidth={3} opacity={0.6} />)}
            <ellipse cx={sx * 52} cy={-18} rx={14} ry={22} fill={look.pele} stroke={OL} strokeWidth={4} transform={`rotate(${sx * 30},${sx * 52},-18)`} />
          </g>
        </g>)}
        {coberto && <g><rect x={-bw - 30} y={300} width={bw * 2 + 60} height={760} rx={60} fill={coberto} stroke={OL} strokeWidth={7} /><path d={`M${-bw - 30},360 L${bw + 30},360`} stroke="rgba(255,255,255,.35)" strokeWidth={22} />{[480, 600, 720, 840, 960].map((y) => <path key={y} d={`M${-bw},${y} L${bw},${y}`} stroke="rgba(0,0,0,.2)" strokeWidth={6} />)}</g>}
        {aponta && <g>
          <path d="M150,150 Q250,20 260,-250" stroke={OL} strokeWidth={76} fill="none" strokeLinecap="round" />
          <path d="M150,150 Q250,20 260,-250" stroke={look.camisa} strokeWidth={62} fill="none" strokeLinecap="round" />
          <g transform={`translate(262,-300) rotate(${Math.sin(t * 10) * 6})`}>
            <ellipse cx={0} cy={0} rx={44} ry={54} fill={look.pele} stroke={OL} strokeWidth={5} />
            {[-30, -10, 10, 30].map((fx, i) => <rect key={fx} x={fx - 9} y={-110 + (i === 0 || i === 3 ? 18 : 0)} width={18} height={70} rx={9} fill={look.pele} stroke={OL} strokeWidth={4} />)}
            <rect x={36} y={-34} width={18} height={54} rx={9} fill={look.pele} stroke={OL} strokeWidth={4} transform="rotate(35,45,-7)" />
          </g>
        </g>}
      </g>
      {/* chapéu atrás da cabeça */}
      <ellipse cx={0} cy={-60} rx={190} ry={120} fill={look.chapeu ?? '#333'} stroke={OL} strokeWidth={7} />
      <ellipse cx={0} cy={-90} rx={110} ry={72} fill={look.chapeu ?? '#333'} stroke={OL} strokeWidth={6} />
      <ellipse cx={0} cy={-90} rx={110} ry={72} fill="#000" opacity={0.15} />
      {/* pescoço, rosto */}
      <rect x={-36} y={50} width={72} height={70} fill={look.pele} stroke={OL} strokeWidth={6} />
      <ellipse cx={-74} cy={0} rx={16} ry={24} fill={look.pele} stroke={OL} strokeWidth={5} /><ellipse cx={74} cy={0} rx={16} ry={24} fill={look.pele} stroke={OL} strokeWidth={5} />
      <ellipse cx={0} cy={0} rx={74} ry={88} fill={look.pele} stroke={OL} strokeWidth={7} />
      {look.barba && <path d="M-72,10 Q-70,96 0,100 Q70,96 72,10 Q50,60 0,62 Q-50,60 -72,10 Z" fill={look.barba} opacity={0.5} />}
      {[-1, 1].map((sx) => <g key={sx}>
        <path d={`M${sx * 14},${-38 + (sx > 0 ? brow : -brow) * 0} L${sx * 50},${-42 - brow * (sx > 0 ? -1 : -1) * (cara === 'bravo' ? -1 : 1)}`} stroke={look.cabelo} strokeWidth={9} strokeLinecap="round" />
        {cara === 'dorme' || pisca ? <path d={`M${sx * 18},-14 q${sx * 14},10 ${sx * 28},0`} stroke={OL} strokeWidth={5} fill="none" />
          : <g><ellipse cx={sx * 32} cy={-14} rx={cara === 'espanto' ? 16 : 12} ry={cara === 'espanto' ? 18 : 12} fill="#fff" stroke={OL} strokeWidth={3} /><circle cx={sx * 32} cy={-12} r={6} fill={OL} /></g>}
      </g>)}
      <path d="M0,-6 L-10,26 L8,28" stroke={OL} strokeWidth={4} fill="none" />
      {look.bigode && <path d="M-40,44 Q0,24 40,44 Q20,52 0,42 Q-20,52 -40,44 Z" fill={look.cabelo} stroke={OL} strokeWidth={3} />}
      {boca > 0 ? <ellipse cx={0} cy={60} rx={cara === 'espanto' ? 14 : 20} ry={boca / 2 + 3} fill="#5A1A1A" stroke={OL} strokeWidth={3} />
        : cara === 'espanto' ? <ellipse cx={0} cy={60} rx={12} ry={14} fill="#5A1A1A" stroke={OL} strokeWidth={3} />
        : cara === 'bravo' ? <path d="M-22,64 q22,-10 44,0" stroke={OL} strokeWidth={5} fill="none" />
        : <path d={cara === 'dorme' ? 'M-14,60 q14,6 28,0' : 'M-26,56 q26,20 52,0'} stroke={OL} strokeWidth={5} fill="none" />}
      {/* lenço */}
      <path d="M-60,110 L60,110 L0,150 Z" fill={look.lenco ?? '#C62828'} stroke={OL} strokeWidth={5} />
      <circle cx={0} cy={142} r={14} fill={look.lenco ?? '#C62828'} stroke={OL} strokeWidth={4} />
      <path d="M-6,150 L-40,250 L-4,236 Z M6,150 L36,240 L6,232 Z" fill={look.lenco ?? '#C62828'} stroke={OL} strokeWidth={4} />
    </g>
  );
};
/* chão visto de cima, à noite (grama) */
const Grama: React.FC = () => (
  <g>
    <rect x={-3000} y={-3000} width={7000} height={8000} fill="#35502E" />
    {Array.from({ length: 260 }).map((_, i) => { const x = ((i * 397) % 5000) - 2000, y = ((i * 613) % 6000) - 2000; return <path key={i} d={`M${x},${y} l-8,-22 M${x},${y} l4,-26 M${x},${y} l14,-18`} stroke="#4A6A3A" strokeWidth={4} />; })}
    {/* o chão da barraca, igual ao de dentro, ficou pra trás */}
    <rect x={20} y={280} width={1040} height={2200} rx={16} fill="#8A7650" stroke="#5A4A30" strokeWidth={10} />
    {[540].map((x) => <line key={x} x1={x} y1={280} x2={x} y2={2480} stroke="#7A6644" strokeWidth={6} />)}
  </g>
);
/* a dupla vista de cima; z = zoom (1 = close), rev = quanto já revelou */
const DeCima: React.FC<{ t: number; jc: Cara; tc: Cara; jf?: boolean; tf?: boolean; z?: number; rev?: number; aponta?: boolean }> = ({ t, jc, tc, jf, tf, z = 1, rev = 0, aponta }) => (
  <g transform={`translate(540,900) scale(${z}) translate(-540,-900)`}>
    <Grama />
    {/* marca da barraca na grama e estacas (só aparece de longe) */}
    <g opacity={rev}>
      <rect x={-60} y={500} width={1200} height={1500} rx={20} fill="#5A7A48" stroke="#2A3A22" strokeWidth={10} strokeDasharray="40 30" />
      {[[-60, 500], [1140, 500], [-60, 2000], [1140, 2000]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={22} fill="#3A2616" /><line x1={x} y1={y} x2={x + (x < 540 ? -140 : 140)} y2={y + (y < 900 ? -140 : 140)} stroke="#C8B890" strokeWidth={6} strokeDasharray="14 10" /></g>)}
      <g transform="translate(-420,1100)"><Fogueira x={0} y={0} t={t} s={1.6} /></g>
      <rect x={-2000} y={2400} width={5000} height={700} fill="#1E3A5A" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-600 + i * 700 + (t * 60) % 300},${2450 + (i % 2) * 120} q60,-20 120,0`} stroke="#4A6A8A" strokeWidth={14} fill="none" />)}
      <g transform={`translate(${1500 + Math.max(0, t - T_ANIMAL) * 120},${-250}) scale(2.6)`}><Graxaim x={0} y={0} t={t} s={1} tenda aceno /></g>
    </g>
    <g transform="translate(300,760) rotate(-4) scale(0.92)"><Deitado look={JUCA_C} t={t} cara={jc} fala={jf} aponta={aponta} /></g>
    <g transform="translate(790,770) rotate(5) scale(0.92)"><Deitado look={TONHO_C} t={t + 1.3} cara={tc} fala={tf} flip /></g>
  </g>
);
const falando = (t: number, q: string) => FALAS.some((f) => f.quem === q && t >= f.s && t <= f.e - 0.15);
/* 5 · madrugada: o Juca acorda o Tonho */
const Madrugada: C = ({ t }) => (
  <Svg>
    <DeCima t={t} jc={t > S(3) - 0.3 ? 'espanto' : 'dorme'} tc={t > S(4) - 0.2 ? 'sorri' : 'dorme'} jf={falando(t, 'J')} tf={falando(t, 'T')} z={lerp(1.0, 1.08, clamp((t - S(3)) / 10))} />
    {t > S(3) + 0.1 && t < S(3) + 1.4 && <text x={560} y={560} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={64} fill={MUST} stroke={OL} strokeWidth={9} paintOrder="stroke">CUTUCA!</text>}
    {t > S(4) + 0.6 && <g opacity={0.5}>{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={(i * 211) % 1080} cy={300 + ((i * 97) % 260)} r={4} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}</g>}
  </Svg>
);
/* 6 · a explicação do Tonho com balões de pensamento */
const Explica: C = ({ t }) => {
  const bal = t < T_METEO ? 'astro' : t < T_TEO ? 'meteo' : t < T_PQ ? 'teo' : 'pq';
  const kb = pop(t, bal === 'astro' ? T_ASTRO - 0.3 : bal === 'meteo' ? T_METEO - 0.2 : bal === 'teo' ? T_TEO - 0.2 : T_PQ - 0.2, 0.3);
  const irrita = clamp((t - T_METEO) / (T_PQ - T_METEO));
  return (
    <Svg>
      <DeCima t={t} jc={falando(t, 'J') ? 'bravo' : irrita > 0.35 ? 'bravo' : 'sorri'} tc={bal === 'pq' ? 'sorri' : 'orgulho'} jf={falando(t, 'J')} tf={falando(t, 'T')} z={1.08} />
      {irrita > 0.35 && <g transform="translate(200,640)"><path d="M-24,-24 l12,16 l12,-16 M16,-28 l10,18" stroke="#E53935" strokeWidth={9} fill="none" opacity={0.5 + 0.5 * Math.sin(t * 12)} /></g>}
      {bal !== 'pq' && <g transform={`translate(600,430) scale(${kb * 0.9})`}>
        {[[180, 250, 24], [130, 205, 34]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" stroke={OL} strokeWidth={5} />)}
        <ellipse cx={0} cy={0} rx={340} ry={200} fill="#fff" stroke={OL} strokeWidth={7} />
        {bal === 'astro' && <g>{Array.from({ length: 3 }).map((_, k) => <g key={k} transform={`translate(${-150 + k * 150},${k % 2 ? 40 : -30}) rotate(${t * 60 + k * 40})`}>{Array.from({ length: 4 }).map((_, j) => <path key={j} d="M0,0 C40,-20 70,10 80,40" stroke={['#6A4ACB', '#2E6BD0', '#C0408A'][k]} strokeWidth={10} fill="none" transform={`rotate(${j * 90})`} />)}<circle r={14} fill="#FFE066" /></g>)}</g>}
        {bal === 'meteo' && <g><Sol x={-110} y={-10} r={80} t={t} raios c="#FFD23F" /><g transform={`translate(150,${40 - Math.abs(Math.sin(t * 4)) * 80}) rotate(${Math.sin(t * 4) * 30})`}><ellipse rx={60} ry={28} fill="#5AA0D8" stroke={OL} strokeWidth={5} /><path d="M55,0 L90,-26 L90,26 Z" fill="#5AA0D8" stroke={OL} strokeWidth={5} /><circle cx={-32} cy={-6} r={6} fill={OL} /></g></g>}
        {bal === 'teo' && <g><g transform={`rotate(${t * 8})`} opacity={0.6}>{Array.from({ length: 12 }).map((_, j) => <path key={j} d="M0,0 L-18,-180 L18,-180 Z" fill="#FFE8A0" transform={`rotate(${j * 30})`} />)}</g><circle r={60} fill="#FFF3B0" /><g transform="translate(-40,150)"><Boneco t={t} look={JUCA_C} s={0.2} cara="sorri" /></g><g transform="translate(40,150)"><Boneco t={t} look={TONHO_C} s={0.2} cara="sorri" flip /></g></g>}
        <g transform="translate(0,230)"><rect x={-190} y={-38} width={380} height={66} rx={18} fill={MUST} stroke={OL} strokeWidth={5} /><text x={0} y={12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={38} fill={OL}>{bal === 'astro' ? 'ASTRONOMIA' : bal === 'meteo' ? 'METEOROLOGIA' : 'TEOLOGIA'}</text></g>
      </g>}
    </Svg>
  );
};
/* 7 · "Significa que roubaram a nossa barraca, seu animal!" (ref. c09) */
const Punch: C = ({ t }) => {
  const tremor = t > T_ANIMAL - 0.05 ? Math.sin(t * 90) * 12 * clamp(1 - (t - T_ANIMAL) / 0.4) : 0;
  return (
    <Svg>
      <g transform={`translate(${tremor},0)`}><DeCima t={t} jc="bravo" tc={t < T_ROUB + 0.5 ? 'orgulho' : 'espanto'} jf={falando(t, 'J')} z={1.08} aponta /></g>
      {t > T_ROUB && <g transform={`translate(430,330) scale(${pop(t, T_ROUB, 0.2)}) rotate(-4)`}><ellipse rx={360} ry={140} fill="#fff" stroke={OL} strokeWidth={8} /><path d="M-60,130 L-120,250 L20,136 Z" fill="#fff" stroke={OL} strokeWidth={8} /><text x={0} y={-10} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill={OL}>ROUBARAM A</text><text x={0} y={56} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={56} fill="#C62828">NOSSA BARRACA!</text></g>}
    </Svg>
  );
};
/* 8 · a câmera abre: os dois sentados no relento, fogo apagado, só as estacas; o graxaim vai longe com a barraca (ref. c10) */
const Relento: C = ({ t }) => {
  const abre = easeInOut(clamp((t - T_REV) / 1.3));
  const gx = lerp(420, 60, clamp((t - T_REV) / 4.5));
  return (
    <Svg>
      <g transform={`translate(540,1280) scale(${lerp(1.9, 1, abre)}) translate(-540,-1280)`}>
        <Ceu id="p1r" a="#060C24" b="#1E2E5A" />
        <Estrelas t={t} n={70} />
        <circle cx={880} cy={330} r={55} fill="#FFF4C8" />
        <rect x={0} y={960} width={1080} height={120} fill="#1E3A5A" />
        {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={120 + i * 22} cy={955 - (i % 3) * 6} r={4} fill="#FFD27A" opacity={0.8} />)}
        {[40, 200, 700, 880, 1020].map((x, i) => <Araucaria key={i} x={x} y={1010} s={0.9 + (i % 2) * 0.3} c="#0E1A16" />)}
        <Chao c="#7A8C94" y={1060} />
        <Geada y={1080} /><Geada y={1380} />
        <path d="M190,1170 L890,1170 L1010,1500 L70,1500 Z" fill="#8A7650" stroke="#5A4A30" strokeWidth={6} />
        {[[190, 1180], [890, 1180]].map(([x, y], i) => <g key={i}><rect x={x - 8} y={y - 80} width={16} height={90} fill="#6A4A2A" stroke={OL} strokeWidth={4} /><path d={`M${x},${y - 70} q${i ? 60 : -60},60 ${i ? 30 : -30},120`} stroke="#C8B890" strokeWidth={5} fill="none" /></g>)}
        <g transform="translate(540,1660) scale(0.9)">{Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={Math.cos(i / 9 * 6.28) * 110} cy={Math.sin(i / 9 * 6.28) * 40} rx={28} ry={18} fill="#6A6A6A" stroke={OL} strokeWidth={4} />)}<path d="M-60,0 L60,-10 M-50,10 L50,0" stroke="#2A2018" strokeWidth={14} />
          {[0, 1, 2].map((i) => { const p = ((t * 0.3 + i / 3) % 1); return <ellipse key={i} cx={Math.sin(p * 5 + i) * 20} cy={-30 - p * 200} rx={20 + p * 30} ry={10 + p * 14} fill="#ccd" opacity={0.35 * (1 - p)} />; })}</g>
        <ellipse cx={250} cy={1390} rx={170} ry={40} fill="#B8322A" data-j="1" stroke={OL} strokeWidth={5} />
        <ellipse cx={830} cy={1390} rx={170} ry={40} fill="#2E5A9A" stroke={OL} strokeWidth={5} />
        <g transform="translate(250,1390)"><Boneco t={t} look={JUCA_C} s={0.8} pose="sentado" cara="espanto" /></g>
        <g transform="translate(830,1390)"><Boneco t={t + 1} look={TONHO_C} s={0.8} pose="sentado" cara="ai" flip /></g>
        <g opacity={abre}><Graxaim x={gx} y={1000} t={t} s={0.35} tenda aceno /></g>
        {abre > 0.8 && <text x={gx + 20} y={870} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#FFF4C8" stroke={OL} strokeWidth={7} paintOrder="stroke">tchau!</text>}
      </g>
    </Svg>
  );
};
/* 8 · "Bah! Se tu riu, comenta…" */
const Cta: C = ({ t }) => (
  <Svg>
    <Ceu id="p1h" a="#0B1230" b="#24345E" />
    <Estrelas t={t} n={40} />
    <Chao c="#2E3E3A" y={1250} />
    <g transform={`translate(300,${G + 420 - Math.abs(Math.sin(t * 6)) * 20})`}><Boneco t={t} look={JUCA_C} s={1.0} cara="ri" pose="bracos" /></g>
    <g transform={`translate(760,${G + 420 - Math.abs(Math.sin(t * 6 + 1)) * 20})`}><Boneco t={t + 1} look={TONHO_C} s={1.0} cara="ri" pose="bracos" flip /></g>
    <g transform={`translate(540,${G + 470})`}><CuscoC t={t} s={0.8} late={Math.sin(t * 5) > 0.5 ? 1 : 0} /></g>
  </Svg>
);

const ROT: [number, C][] = [[0, Chegada], [T_RIO, Armando], [T_FOGO, Fogo], [T_COME, Comendo], [T_DORME, Entrando], [E(1) + 1.2, DormeTenda], [S(3) - 0.3, Madrugada], [S(6) - 0.4, Explica], [S(7) - 0.3, Punch], [T_REV, Relento], [S(8) - 0.3, Cta]];
const CAMS: [number, number, number, number][] = [[1.05, 1.0, 0, 0], [1.0, 1.06, 0, 0], [1.06, 1.0, 0, 0], [1.0, 1.06, 0, 0], [1.0, 1.05, 0, 0], [1.0, 1.12, 0, 40], [1.0, 1.04, 0, 0], [1.0, 1.0, 0, 0], [1.0, 1.0, 0, 0], [1.0, 1.0, 0, 0], [1.0, 1.05, 0, 0]];
const XF = 0.3;
const render = (k: number, t: number) => {
  const [a, Comp] = ROT[k];
  const d = (ROT[k + 1]?.[0] ?? DURATION_P01) - a;
  const [z0, z1, y0, y1] = CAMS[k];
  const e = easeInOut(clamp((t - a) / d));
  return <AbsoluteFill style={{ transform: `translate(0,${y0 + (y1 - y0) * e}px) scale(${z0 + (z1 - z0) * e})`, transformOrigin: '50% 55%' }}><Comp t={t} a={a} d={d} /></AbsoluteFill>;
};

const PED: Wd[][] = (() => { const o: Wd[][] = []; for (const f of FALAS) { const ws = WORDS.filter((w) => w.n === f.n); for (let i = 0; i < ws.length; i += 4) o.push(ws.slice(i, i + 4)); } return o; })();
const COR: Record<string, string> = { L: MUST, J: '#FF8A7A', T: '#7FD3A0' };
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  let k = -1; for (let i = 0; i < PED.length; i++) if (t >= PED[i][0].s - 0.1) k = i;
  if (k < 0) return null;
  const p = PED[k], fim = Math.min(PED[k + 1]?.[0].s ?? 999, p[p.length - 1].e + 0.5) - 0.05;
  if (t > fim) return null;
  const nome = p[0].q === 'J' ? 'JUCA' : p[0].q === 'T' ? 'TONHO' : '';
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1500, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      {nome && <div style={{ display: 'inline-block', marginBottom: 8, background: COR[p[0].q], color: '#1A1208', borderRadius: 14, padding: '2px 16px', fontSize: 28, border: '4px solid #1A1208' }}>{nome}</div>}
      <div style={{ fontSize: 62, lineHeight: 1.15, WebkitTextStroke: '11px #1A1208', paintOrder: 'stroke fill' }}>
        {p.map((w, j) => <span key={j} style={{ display: 'inline-block', margin: '0 11px', color: t >= w.s ? COR[w.q] : '#fff' }}>{w.w}</span>)}
      </div>
    </div>
  );
};

export const Piada01: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < ROT.length && ROT[i + 1][0] <= t) i++;
  const k = clamp((t - ROT[i][0]) / XF);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <AbsoluteFill>{render(i - 1, t)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}>{render(i, t)}</AbsoluteFill>
      <HUD num="PIADA" cat="😂 PIADA GAÚCHA" />
      {t < 3.0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: clamp((3.0 - t) / 0.3), fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ fontSize: 46, color: '#fff', WebkitTextStroke: '8px #1A1208', paintOrder: 'stroke fill' }}>PIADA GAÚCHA 😂</div>
          <div style={{ fontSize: 130, lineHeight: 1, color: MUST, WebkitTextStroke: '18px #1A1208', paintOrder: 'stroke fill', transform: `rotate(-3deg) scale(${pop(t, 0.1, 0.35)})` }}>A BARRACA</div>
        </div>
      )}
      
      <Onom t={t} at={T_ANIMAL + 0.1} dur={1.8} x={540} y={620} txt="SEU ANIMAL!" c="#FF5A5A" size={110} />
      {t >= S(8) - 0.2 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 380, textAlign: 'center', transform: `scale(${pop(t, S(8) - 0.2, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(26,18,8,.92)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 60, color: MUST }}>SE TU RIU,</div>
            <div style={{ fontSize: 56 }}>COMENTA 😂</div>
          </div>
        </div>
      )}
      <Legenda t={t} />
      <Audio src={staticFile('audio/piada01_voz.wav')} />
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={(f) => { const s = f / FPS; return 0.05 * (s > S(2) - 1 && s < E(7) ? 0.4 : 1); }} />
      {([['vento', 0.2, 0.15], ['passo', 0.8, 0.3], ['passo', 1.3, 0.3], ['passo', 1.8, 0.3], ['agua', T_RIO, 0.15], ['pop', T_RIO + 0.5, 0.3], ['fogo', T_FOGO, 0.2], ['grilos', T_DORME, 0.2], ['grilos', T_DORME + 2.4, 0.2], ['toin', S(3) + 0.1, 0.3], ['plim', T_ASTRO, 0.3], ['ding', T_METEO, 0.3], ['sino', T_TEO, 0.2], ['scratch', T_ROUB - 0.2, 0.35], ['whoosh', T_ROUB + 0.3, 0.4], ['boom', T_ANIMAL, 0.45], ['badumtss', T_ANIMAL + 0.9, 0.7], ['aplauso', S(8), 0.2]] as [string, number, number][]).map(([n, at, v], j) => (
        <Sequence key={j} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
void Tufo; void easeOut;

/* capa do Reels (sem entregar a piada): os dois deitados, o Juca assustado, o Tonho feliz olhando o céu */
export const CapaP01: React.FC = () => {
  const t = S(4) + 1.2;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: 'translate(0px,330px)' }}><Svg><DeCima t={t} jc="espanto" tc="orgulho" z={1.0} /></Svg></AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,12,30,.92) 0%, rgba(8,12,30,.6) 28%, rgba(0,0,0,0) 44%, rgba(0,0,0,0) 78%, rgba(20,12,8,.7) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>😂 PIADA GAÚCHA</span>
        <div style={{ marginTop: 36, fontSize: 160, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '22px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 12px 0 #2B1D14' }}>A<br /><span style={{ color: MUST }}>BARRACA</span></div>
        <div style={{ marginTop: 26, fontSize: 44, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill' }}>“Olha pra cima, compadre…” ✨</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>ESPERA O FINAL <span style={{ color: MUST }}>😂</span></span>
      </div>
    </AbsoluteFill>
  );
};
