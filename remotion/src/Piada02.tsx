import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeInOut, easeOut } from './lib';
import { HUD } from './ui/Overlays';
import falasV from './data/piada02/falas.json';
import wordsV from './data/piada02/words.json';
import { Boneco, OL, Look, PIA_C } from './chars/Chapado';
import { Onom } from './Musica01C';

/* Piada animada #02 · "O pato" (piada popular; versão nossa, baseada no vídeo que o usuário mandou em 1º/1/2027). Estilo chapado.
 * O Zezinho vai vender o pato, fica preso no armário da Dona Zuleica junto com a "visita", vende o pato por mil pila,
 * pede o pato de volta e, no fim, descobre na igreja que a visita era o padre. Sem palavrão.
 * Vozes: Lauro (narra), Zezinho = Luan +3 semitons, Mãe = Karine, Zuleica = Roberta, marido = Dr. Horwards, visita/padre = Francisco Goulart
 * (flow ElevenLabs yRiwnLxPqPTs3l0Evjf3). */
type Fala = { n: number; quem: string; s: number; e: number };
type Wd = { w: string; s: number; e: number; n: number; q: string };
const FALAS = falasV as Fala[];
const WORDS = wordsV as Wd[];
const S = (n: number) => FALAS.find((f) => f.n === n)!.s;
const E = (n: number) => FALAS.find((f) => f.n === n)!.e;
const W = (txt: string, n: number) => (WORDS.find((w) => w.n === n && w.w.toLowerCase().startsWith(txt.toLowerCase())) ?? { s: S(n) }).s;
const falando = (t: number, n: number) => t >= S(n) && t <= E(n) - 0.1;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1500;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const DURATION_P02 = E(24) + 1.2;
export const POPUPS_P02 = [S(2) + 0.5, S(24) + 0.4];
const T_PAGA = W('pagou', 15), T_PATO = T_PAGA + 1.4, T_VOLTA = E(18) - 0.7;

/* o guri é o Piá dos vídeos do Bah, tu sabia? (pedido do usuário) */
const ZE_C: Look = PIA_C;
const MAE_C: Look = { pele: '#E8B48A', camisa: '#6A8FC8', calca: '#6A8FC8', vestido: '#6A8FC8', cabelo: '#C8A050', coque: true, sapato: '#6A4A2A' };
const ZUL_C: Look = { pele: '#C98F62', camisa: '#D8342C', bolinhas: '#FFFFFF', calca: '#D8342C', vestido: '#D8342C', cabelo: '#2A1A10', sapato: '#D8342C' };
const VIS_C: Look = { pele: '#D9A07A', camisa: '#4A7AC8', calca: '#C8B48A', bigode: true, cabelo: '#D9A07A', descalco: true };
const PADRE_C: Look = { pele: '#D9A07A', camisa: '#1C1C22', lenco: '#FFFFFF', calca: '#1C1C22', bigode: true, cabelo: '#D9A07A', sapato: '#111' };
const ARI_C: Look = { pele: '#B87A52', camisa: '#C8342C', xadrez: '#F2E0D8', calca: '#3A5A9A', bigode: true, cabelo: '#1A1A1A', bota: '#3A2616' };

/* o pato */
const Pato: React.FC<{ x: number; y: number; t: number; s?: number; flip?: boolean; quack?: boolean }> = ({ x, y, t, s = 1, flip, quack }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={48} fill="#fff" stroke={OL} strokeWidth={6} />
    <path d={`M-20,-10 q30,${-20 + Math.sin(t * 9) * 8} 60,0`} fill="#EEE" stroke={OL} strokeWidth={5} />
    <g transform={`translate(52,-52) rotate(${Math.sin(t * 2.2) * 8})`}>
      <ellipse cx={0} cy={0} rx={30} ry={28} fill="#fff" stroke={OL} strokeWidth={6} />
      <path d={`M24,-4 L62,${quack ? -14 : 0} L26,10 Z`} fill="#F28C28" stroke={OL} strokeWidth={5} />
      {quack && <path d="M24,8 L58,16 L26,14 Z" fill="#F28C28" stroke={OL} strokeWidth={4} />}
      <circle cx={8} cy={-8} r={5} fill={OL} />
    </g>
    <path d="M-70,-6 l-22,-16 l6,22 Z" fill="#fff" stroke={OL} strokeWidth={5} />
  </g>
);
const Dinheiro: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 8},${-i * 8})`}><rect x={-60} y={-30} width={120} height={60} rx={6} fill="#7CC07A" stroke={OL} strokeWidth={4} /><circle cx={0} cy={0} r={16} fill="#5AA05A" stroke={OL} strokeWidth={3} /></g>)}
  </g>
);
type C = React.FC<{ t: number; a: number; d: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const Parede: React.FC<{ c: string; chao?: string }> = ({ c, chao = '#C8A878' }) => <g><rect width={1080} height={1920} fill={c} /><rect y={G - 80} width={1080} height={1920 - G + 80} fill={chao} /><line x1={0} y1={G - 80} x2={1080} y2={G - 80} stroke={OL} strokeWidth={5} /></g>;
const Armario: React.FC<{ x: number; y: number; abre?: number; s?: number }> = ({ x, y, abre = 0, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-210} y={-620} width={420} height={620} fill="#3A2818" stroke={OL} strokeWidth={7} />
    {[-1, 1].map((sx) => <g key={sx} transform={`translate(${sx * 210},0) scale(${Math.max(0.05, 1 - abre)},1)`}><rect x={sx < 0 ? 0 : -210} y={-620} width={210} height={620} fill="#C8965A" stroke={OL} strokeWidth={7} />{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={sx < 0 ? 30 : -180} y1={-580 + i * 44} x2={sx < 0 ? 180 : -30} y2={-580 + i * 44} stroke="#8A6438" strokeWidth={5} />)}<circle cx={sx < 0 ? 190 : -190} cy={-300} r={9} fill={MUST} stroke={OL} strokeWidth={3} /></g>)}
  </g>
);
const Janela: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x},${y})`}><rect x={-110} y={-130} width={220} height={260} fill="#BFE3FF" stroke={OL} strokeWidth={7} /><line x1={0} y1={-130} x2={0} y2={130} stroke={OL} strokeWidth={6} /><line x1={-110} y1={0} x2={110} y2={0} stroke={OL} strokeWidth={6} /></g>;

/* 1 · em casa: a panela vazia e a mãe com o pato */
const Casa: C = ({ t }) => (
  <Svg>
    <Parede c="#F2E6C8" chao="#B8946A" />
    <Janela x={760} y={800} />
    <g transform={`translate(230,${G - 80})`}><rect x={-140} y={-260} width={280} height={260} fill="#E8E0D0" stroke={OL} strokeWidth={6} /><rect x={-150} y={-280} width={300} height={24} fill="#8A8A8A" stroke={OL} strokeWidth={5} /><ellipse cx={0} cy={-300} rx={80} ry={20} fill="#9A9AA0" stroke={OL} strokeWidth={5} /><rect x={-80} y={-350} width={160} height={50} fill="#9A9AA0" stroke={OL} strokeWidth={5} />
      {t < S(2) && <text x={0} y={-390} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#8A8A8A">vazia…</text>}</g>
    <g transform={`translate(520,${G + 40})`}><Boneco t={t} look={MAE_C} s={0.95} pose={falando(t, 2) ? 'aponta' : 'normal'} cara={falando(t, 2) ? 'canta' : 'triste'} /></g>
    <g transform={`translate(830,${G + 60})`}><Boneco t={t + 1} look={ZE_C} s={0.75} cara={t > S(2) ? 'espanto' : 'sorri'} flip /></g>
    <Pato x={t > E(2) - 0.5 ? 790 : 600} y={t > E(2) - 0.5 ? G - 110 : G - 160} t={t} s={0.8} quack={Math.sin(t * 3) > 0.9} />
    {t > S(2) && t < E(2) && <g transform={`translate(560,${G - 650}) scale(${pop(t, S(2) + 0.3, 0.3)})`}><rect x={-160} y={-44} width={320} height={80} rx={20} fill={MUST} stroke={OL} strokeWidth={5} /><text x={0} y={12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill={OL}>VENDE O PATO!</text></g>}
  </Svg>
);
/* 2 · na rua: portas coloridas, uma entreaberta */
const Rua: C = ({ t, a, d }) => {
  const k = clamp((t - a) / (d - 0.6));
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#BFE3FF" />
      {['#F7C8D8', '#BFD8F7', '#F7E3A8', '#C8EBC8'].map((c, i) => <g key={i} transform={`translate(${i * 300 - 60},0)`}>
        <rect x={200} y={640} width={34} height={90} fill="#8A5A3A" stroke={OL} strokeWidth={5} />
        <rect x={10} y={760} width={280} height={G - 840} fill={c} stroke={OL} strokeWidth={5} />
        <path d="M-10,770 L150,600 L310,770 Z" fill={['#B8442E', '#9A3A2A', '#C8542E', '#A8442E'][i]} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        {[0, 1, 2].map((k) => <path key={k} d={`M${30 + k * 20},${750 - k * 45} L${270 - k * 20},${750 - k * 45}`} stroke="rgba(0,0,0,.18)" strokeWidth={4} />)}
        <rect x={170} y={880} width={90} height={90} fill="#BFE3FF" stroke={OL} strokeWidth={5} /><line x1={215} y1={880} x2={215} y2={970} stroke={OL} strokeWidth={4} /><rect x={160} y={968} width={110} height={12} fill="#fff" stroke={OL} strokeWidth={3} />
        <rect x={40} y={G - 420} width={110} height={340} fill={i === 3 ? '#3A2818' : '#A8744A'} stroke={OL} strokeWidth={6} /><circle cx={135} cy={G - 250} r={6} fill={MUST} />
        {i === 3 && <path d={`M40,${G - 420} L${95 - 40 * k},${G - 400} L${95 - 40 * k},${G - 100} L40,${G - 80} Z`} fill="#A8744A" stroke={OL} strokeWidth={6} />}
        {i % 2 === 0 && <g><rect x={270} y={G - 260} width={14} height={180} fill="#6A4A30" /><circle cx={277} cy={G - 280} r={48} fill="#4E9A3E" stroke={OL} strokeWidth={4} /></g>}
      </g>)}
      <rect y={G - 80} width={1080} height={600} fill="#B8B0A0" />
      <g transform={`translate(${lerp(80, 860, easeInOut(k))},${G + 60})`}><Boneco t={t} look={ZE_C} s={0.75} andar={k < 1 ? 1 : 0} fase={t * 6} cara="sorri" /><Pato x={50} y={-140} t={t} s={0.55} /></g>
      {k > 0.95 && <text x={860} y={G - 520} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={48} fill="#fff" stroke={OL} strokeWidth={8} paintOrder="stroke">nheeec…</text>}
    </Svg>
  );
};
/* 3 · na casa da Zuleica: o carro chega, todo mundo pro armário, o marido entra */
const Sala: C = ({ t }) => {
  const empurra = easeInOut(clamp((t - S(5) - 0.4) / 1.0));
  const fecha = clamp((t - S(5) - 1.5) / 0.3);
  const entra = easeOut(clamp((t - S(6) + 0.3) / 0.9));
  return (
    <Svg>
      <Parede c="#F7E8E0" chao="#D8C4A0" />
      <Janela x={830} y={800} />
      <Armario x={320} y={G - 80} abre={t > S(5) + 0.2 ? 1 - fecha : 0} />
      <g transform={`translate(880,${G - 80})`}><rect x={-10} y={-260} width={20} height={260} fill="#8A6438" /><path d="M-70,-260 L70,-260 L40,-340 L-40,-340 Z" fill="#F2D06A" stroke={OL} strokeWidth={5} /></g>
      {fecha < 1 && <>
        <g transform={`translate(${lerp(620, 280, empurra)},${G + 40}) scale(${lerp(1, 0.9, empurra)})`}><Boneco t={t} look={VIS_C} s={0.95} cara={t > W('carro', 4) ? 'espanto' : 'sorri'} /><g transform="translate(70,-230)"><rect x={-30} y={-14} width={60} height={28} rx={12} fill="#3A2616" /><rect x={-24} y={14} width={60} height={28} rx={12} fill="#3A2616" /></g></g>
        <g transform={`translate(${lerp(900, 380, empurra)},${G + 60}) scale(${lerp(1, 0.9, empurra)})`}><Boneco t={t + 1} look={ZE_C} s={0.72} cara={t > S(5) ? 'espanto' : 'sorri'} flip /><Pato x={-50} y={-140} t={t} s={0.5} flip /></g>
      </>}
      <g transform={`translate(${t > S(5) ? lerp(700, 560, empurra) : 740},${G + 40})`}><Boneco t={t + 2} look={ZUL_C} s={0.95} pose={t > S(5) ? 'bracos' : 'normal'} cara={falando(t, 5) ? 'espanto' : 'sorri'} flip={t < S(5)} /></g>
      {t > S(6) - 0.3 && <g transform={`translate(${lerp(1250, 900, entra)},${G + 40})`}><Boneco t={t} look={ARI_C} s={1.0} andar={entra < 1 ? 1 : 0} fase={t * 6} cara="ri" pose={entra >= 1 ? 'bracos' : 'normal'} flip /></g>}
      {t > W('carro', 4) && t < S(5) + 0.4 && <text x={900} y={560} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={64} fill="#E53935" stroke="#fff" strokeWidth={10} paintOrder="stroke" transform={`rotate(-8,900,560)`}>VRUUUM! 🚗</text>}
    </Svg>
  );
};
/* 4 · dentro do armário: no escuro, só uma frestinha de luz nos dois rostos */
const Dentro: C = ({ t }) => {
  const vCara = falando(t, 9) || falando(t, 11) || falando(t, 13) || falando(t, 17) ? 'canta' : t > S(10) ? 'ai' : 'espanto';
  const zCara = [8, 10, 12, 14, 16, 18].some((n) => falando(t, n)) ? 'canta' : t > S(14) ? 'sorri' : 'sorri';
  const grita = t > S(10) + 1.0 && t < E(10);
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#120C08" />
      {[120, 330, 760, 960].map((x, i) => <path key={i} d={`M${x},200 l-80,40 l0,700 l160,0 l0,-700 Z`} fill={['#2A2A4A', '#3A2A1A', '#2A3A2A', '#3A1A1A'][i]} opacity={0.9} />)}
      <line x1={0} y1={200} x2={1080} y2={200} stroke="#5A4A3A" strokeWidth={10} />
      <g transform={`translate(360,${G + 380})`}><Boneco t={t} look={VIS_C} s={1.7} cara={vCara} pose={t > T_PATO + 0.5 && t < T_VOLTA ? 'bracos' : 'normal'} /></g>
      <g transform={`translate(800,${G + 380 - (grita ? 20 : 0)})`}><Boneco t={t + 1} look={ZE_C} s={1.35} cara={zCara} flip /></g>
      {(() => { const ida = easeInOut(clamp((t - T_PATO) / 0.7)), volta = easeInOut(clamp((t - T_VOLTA) / 0.7)); const k = ida * (1 - volta); const salto = Math.sin(Math.PI * (ida > 0 && ida < 1 ? ida : volta > 0 && volta < 1 ? volta : 0)) * 160; return <Pato x={lerp(680, 500, k)} y={lerp(1650, 1580, k) - salto} t={t} s={1.0} flip={k < 0.5} quack={(ida > 0 && ida < 1) || (volta > 0 && volta < 1) || Math.sin(t * 2) > 0.95} />; })()}
      {t > T_PAGA && (() => { const m = easeInOut(clamp((t - T_PAGA) / 1.0)); return <g>{m < 1 && <Dinheiro x={lerp(500, 880, m)} y={lerp(1380, 1690, m) - Math.sin(Math.PI * m) * 160} s={lerp(1.2, 0.6, m)} r={m * 40} />}{m >= 1 && <g transform="translate(885,1690) rotate(70)"><rect x={-40} y={-18} width={80} height={36} rx={5} fill="#7CC07A" stroke={OL} strokeWidth={4} /></g>}</g>; })()}
      {t > T_PAGA + 1 && t < T_PAGA + 3.2 && <text x={800} y={1000} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={60} fill="#8FE0A8" stroke={OL} strokeWidth={9} paintOrder="stroke">pro bolso! 😏</text>}
      <rect x={520} y={0} width={40} height={1920} fill="#FFE8A0" opacity={0.18} />
      <rect width={1080} height={1920} fill="url(#vinh2)" />
      <defs><radialGradient id="vinh2" cx="55%" cy="55%" r="65%"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.9" /></radialGradient></defs>
      {grita && <text x={820} y={820} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill={MUST} stroke={OL} strokeWidth={8} paintOrder="stroke">*enche o peito*</text>}
      {t > W('Mil', 12) && t < E(14) + 0.5 && <g transform={`translate(780,700) rotate(8) scale(${pop(t, W('Mil', 12), 0.3)})`}><path d="M-150,-60 L120,-60 L170,0 L120,60 L-150,60 Z" fill="#F2E6C8" stroke={OL} strokeWidth={6} /><circle cx={120} cy={0} r={12} fill={OL} /><text x={-20} y={20} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={60} fill="#C62828">R$ 1.000</text></g>}
    </Svg>
  );
};
/* 5 · a fuga: o armário abre e o guri sai correndo com o pato e o dinheiro */
const Fuga: C = ({ t, a }) => {
  const abre = easeOut(clamp((t - W('porta', 19) + 0.1) / 0.4));
  const corre = clamp((t - W('porta', 19) - 0.3) / 2.2);
  return (
    <Svg>
      <Parede c="#F7E8E0" chao="#D8C4A0" />
      <Janela x={830} y={800} />
      <Armario x={320} y={G - 80} abre={abre} />
      {abre > 0.3 && <g transform={`translate(${lerp(320, 1300, corre)},${G + 60 - Math.abs(Math.sin(t * 14)) * 20})`}><Boneco t={t} look={ZE_C} s={0.75} andar={1} fase={t * 14} cara="ri" /><Pato x={50} y={-140} t={t} s={0.55} quack /><Dinheiro x={-40} y={-200} s={0.5} /></g>}
      {abre > 0.3 && <g transform={`translate(300,${G + 40})`}><Boneco t={t} look={VIS_C} s={0.9} cara="ai" /></g>}
      <g transform={`translate(760,${G + 40})`}><Boneco t={t + 1} look={ARI_C} s={1.0} cara={abre > 0.3 ? 'espanto' : 'sorri'} flip /></g>
      <g transform={`translate(600,${G + 40})`}><Boneco t={t + 2} look={ZUL_C} s={0.95} cara={abre > 0.3 ? 'espanto' : 'sorri'} flip /></g>
      {abre > 0.5 && <text x={760} y={G - 560} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={90} fill="#E53935" stroke="#fff" strokeWidth={10} paintOrder="stroke">?!</text>}
      {a < 0 && null}
    </Svg>
  );
};
/* 6 · em casa: a mãe feliz com o dinheiro */
const Feliz: C = ({ t }) => (
  <Svg>
    <Parede c="#F2E6C8" chao="#B8946A" />
    <Janela x={760} y={800} />
    <g transform={`translate(420,${G + 40 - Math.abs(Math.sin(t * 6)) * 24})`}><Boneco t={t} look={MAE_C} s={0.95} pose={falando(t, 21) ? 'aponta' : 'bracos'} cara={falando(t, 21) ? 'canta' : 'ri'} /></g>
    <g transform={`translate(780,${G + 60})`}><Boneco t={t + 1} look={ZE_C} s={0.75} cara="ri" flip /><Pato x={-50} y={-140} t={t} s={0.55} flip /></g>
    {Array.from({ length: 10 }).map((_, i) => { const p = (t * 0.4 + i / 10) % 1; return <Dinheiro key={i} x={80 + (i * 97) % 920} y={200 + p * 1200} s={0.5} r={p * 200 + i * 30} />; })}
  </Svg>
);
/* 7 · a igreja: o confessionário, e quem abre a janelinha é… ele */
const Igreja: C = ({ t }) => {
  const abre = easeOut(clamp((t - S(23) + 0.1) / 0.35));
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#E8D8C0" />
      {[200, 880].map((x, i) => <g key={i} transform={`translate(${x},620)`}><path d="M-90,200 L-90,-120 Q0,-230 90,-120 L90,200 Z" fill="#6A9ACB" stroke={OL} strokeWidth={7} />{[[-40, -60, '#E0402A'], [40, -60, MUST], [-40, 60, '#3E9E5A'], [40, 60, '#8A4AC8']].map(([cx, cy, c], j) => <rect key={j} x={(cx as number) - 35} y={(cy as number) - 50} width={70} height={100} fill={c as string} opacity={0.8} />)}</g>)}
      <rect y={G - 80} width={1080} height={600} fill="#A8744A" />
      <g transform={`translate(560,${G - 80})`}>
        <rect x={-260} y={-820} width={520} height={820} fill="#7A4A2A" stroke={OL} strokeWidth={8} />
        <path d="M-280,-820 L0,-940 L280,-820 Z" fill="#5A3418" stroke={OL} strokeWidth={8} />
        <path d="M-20,-780 l40,0 M0,-800 l0,60" stroke={MUST} strokeWidth={10} />
        <rect x={-180} y={-640} width={360} height={360} fill="#2A1A0A" stroke={OL} strokeWidth={6} />
        {abre > 0 && <g transform="translate(0,-170)"><Boneco t={t} look={PADRE_C} s={0.9} cara={t > S(23) + 0.3 ? 'ai' : 'espanto'} /></g>}
        <g>{[-1, 1].map((sx) => <rect key={sx} x={sx < 0 ? -180 : 180 - 180 * (1 - abre)} y={-640} width={180 * (1 - abre)} height={360} fill="#8A2A2A" stroke={OL} strokeWidth={5} transform={sx < 0 ? '' : ''} />)}</g>
        <rect x={-260} y={-280} width={520} height={280} fill="#7A4A2A" stroke={OL} strokeWidth={8} />
      </g>
      <g transform={`translate(880,${G + 60})`}><Boneco t={t} look={ZE_C} s={0.75} cara={t > S(23) ? 'espanto' : 'sorri'} flip /><Pato x={-50} y={-140} t={t} s={0.55} flip /></g>
      {t > S(22) + 1.5 && t < S(23) && <text x={880} y={G - 480} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={48} fill="#fff" stroke={OL} strokeWidth={8} paintOrder="stroke">toc toc</text>}
      {t > S(23) + 0.2 && <g transform={`translate(560,520) scale(${pop(t, S(23) + 0.2, 0.25)})`}><rect x={-300} y={-60} width={600} height={110} rx={28} fill={OL} stroke={MUST} strokeWidth={6} /><text x={0} y={16} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill="#fff">ERA O <tspan fill={MUST}>PADRE!</tspan> 😱</text></g>}
    </Svg>
  );
};
/* 8 · "Se tu riu, comenta" */
const Cta: C = ({ t }) => (
  <Svg>
    <rect width={1080} height={1920} fill="#F2E6C8" />
    <rect y={G - 80} width={1080} height={600} fill="#B8946A" />
    <g transform={`translate(540,${G + 60 - Math.abs(Math.sin(t * 6)) * 24})`}><Boneco t={t} look={ZE_C} s={0.9} cara="ri" pose="bracos" /></g>
    <Pato x={760} y={G - 60 - Math.abs(Math.sin(t * 6 + 1)) * 30} t={t} s={0.8} quack={Math.sin(t * 5) > 0} />
    <Dinheiro x={320} y={G - 40} s={0.8} />
  </Svg>
);

const ROT: [number, C][] = [[0, Casa], [S(3) - 0.2, Rua], [S(4) - 0.2, Sala], [S(7) - 0.2, Dentro], [S(19) - 0.2, Fuga], [S(20) - 0.2, Feliz], [S(22) - 0.2, Igreja], [S(24) - 0.2, Cta]];
const CAMS: [number, number, number, number][] = [[1.0, 1.06, 0, 0], [1.0, 1.0, 0, 0], [1.0, 1.04, 0, 0], [1.0, 1.0, 0, 0], [1.0, 1.0, 0, 0], [1.0, 1.05, 0, 0], [1.0, 1.0, 0, 0], [1.0, 1.04, 0, 0]];
const XF = 0.3;
/* no armário, a câmera vai em quem fala */
const camDentro = (t: number) => {
  const q = FALAS.find((f) => t >= f.s - 0.2 && t <= f.e + 0.2)?.quem;
  return q === 'V' ? { z: 1.15, x: 90 } : q === 'P' ? { z: 1.15, x: -90 } : { z: 1.0, x: 0 };
};
const render = (k: number, t: number) => {
  const [a, Comp] = ROT[k];
  const d = (ROT[k + 1]?.[0] ?? DURATION_P02) - a;
  let [z0, z1, y0, y1] = CAMS[k];
  let z = z0 + (z1 - z0) * easeInOut(clamp((t - a) / d)), x = 0;
  if (Comp === Dentro) { const c = camDentro(t); z = c.z; x = c.x; }
  if (Comp === Igreja && t > S(23)) { z = lerp(1, 1.35, easeOut(clamp((t - S(23)) / 0.4))); }
  const y = y0 + (y1 - y0) * easeInOut(clamp((t - a) / d)) + (Comp === Igreja && t > S(23) ? 260 : 0);
  return <AbsoluteFill style={{ transform: `translate(${x}px,${y}px) scale(${z})`, transformOrigin: '50% 45%', transition: 'none' }}><Comp t={t} a={a} d={d} /></AbsoluteFill>;
};

const PED: Wd[][] = (() => { const o: Wd[][] = []; for (const f of FALAS) { const ws = WORDS.filter((w) => w.n === f.n); for (let i = 0; i < ws.length; i += 4) o.push(ws.slice(i, i + 4)); } return o; })();
const COR: Record<string, string> = { L: MUST, P: '#8FE0A8', M: '#9FC4F2', U: '#FF8A8A', A: '#F2B48A', V: '#B8D4FF' };
const NOME: Record<string, string> = { P: 'PIÁ', M: 'MÃE', U: 'ZULEICA', A: 'MARIDO', V: 'MOÇO' };
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  let k = -1; for (let i = 0; i < PED.length; i++) if (t >= PED[i][0].s - 0.1) k = i;
  if (k < 0) return null;
  const p = PED[k], fim = Math.min(PED[k + 1]?.[0].s ?? 999, p[p.length - 1].e + 0.5) - 0.05;
  if (t > fim) return null;
  const nome = p[0].n === 23 ? 'PADRE' : NOME[p[0].q] ?? '';
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1560, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      {nome && <div style={{ display: 'inline-block', marginBottom: 8, background: COR[p[0].q], color: '#1A1208', borderRadius: 14, padding: '2px 16px', fontSize: 28, border: '4px solid #1A1208' }}>{nome}</div>}
      <div style={{ fontSize: 60, lineHeight: 1.15, WebkitTextStroke: '11px #1A1208', paintOrder: 'stroke fill' }}>
        {p.map((w, j) => <span key={j} style={{ display: 'inline-block', margin: '0 11px', color: t >= w.s ? COR[w.q] : '#fff' }}>{w.w}</span>)}
      </div>
    </div>
  );
};

export const Piada02: React.FC = () => {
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
          <div style={{ fontSize: 150, lineHeight: 1, color: MUST, WebkitTextStroke: '18px #1A1208', paintOrder: 'stroke fill', transform: `rotate(-3deg) scale(${pop(t, 0.1, 0.35)})` }}>O PATO</div>
        </div>
      )}
      <Onom t={t} at={W('tu', 23) + 0.1} dur={1.5} x={540} y={1430} txt="TU DE NOVO?!" c="#FF5A5A" size={80} />
      {t >= S(24) - 0.2 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 380, textAlign: 'center', transform: `scale(${pop(t, S(24) - 0.2, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(26,18,8,.92)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 60, color: MUST }}>SE TU RIU,</div>
            <div style={{ fontSize: 50 }}>MANDA PRO TEU AMIGO 📲</div>
          </div>
        </div>
      )}
      <Legenda t={t} />
      <Audio src={staticFile('audio/piada02_voz.wav')} />
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={(f) => { const s = f / FPS; return 0.05 * (s > S(7) - 0.5 && s < E(18) ? 0.35 : 1); }} />
      {([['pop', S(2) + 0.3, 0.25], ['passo', S(3) + 0.3, 0.25], ['passo', S(3) + 0.8, 0.25], ['passo', S(3) + 1.3, 0.25], ['passo', S(3) + 1.8, 0.25], ['scratch', E(3) - 0.5, 0.15], ['buzina', W('carro', 4), 0.3], ['caminhao', W('carro', 4) - 0.3, 0.15], ['whoosh', S(5) + 0.4, 0.35], ['pop', S(5) + 1.6, 0.35], ['passo', S(6) - 0.2, 0.25], ['passo', S(6) + 0.3, 0.25],
        ['toin', S(8) + 0.5, 0.25], ['boing', S(11), 0.25], ['ding', W('Mil', 12), 0.3], ['plim', S(15) + 0.6, 0.3], ['toin', S(16) + 0.5, 0.25],
        ['whoosh', W('porta', 19), 0.35], ['passo', W('porta', 19) + 0.4, 0.3], ['passo', W('porta', 19) + 0.7, 0.3], ['passo', W('porta', 19) + 1.0, 0.3], ['aplauso', S(20), 0.15], ['sino', S(22), 0.3],
        ['passo', S(22) + 1.5, 0.3], ['passo', S(22) + 1.8, 0.3], ['scratch', S(23) - 0.1, 0.35], ['boom', S(23) + 0.2, 0.4], ['badumtss', E(23) + 0.3, 0.7], ['aplauso', S(24), 0.2]] as [string, number, number][]).map(([n, at, v], j) => (
        <Sequence key={j} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};


/* capa do Reels (sem entregar o final): o Piá com o pato no armário escuro, a visita apavorada, a etiqueta de R$ 1.000 */
export const CapaP02: React.FC = () => {
  const t = S(8) + 0.9;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: 'translate(-20px,-380px) scale(1.3)', transformOrigin: '50% 60%' }}><Dentro t={t} a={S(7)} d={20} /></AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,6,4,.92) 0%, rgba(8,6,4,.55) 30%, rgba(0,0,0,0) 46%, rgba(0,0,0,0) 80%, rgba(8,6,4,.6) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>😂 PIADA GAÚCHA</span>
        <div style={{ marginTop: 36, fontSize: 190, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '24px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 12px 0 #2B1D14' }}>O <span style={{ color: MUST }}>PATO</span></div>
        <div style={{ marginTop: 26, fontSize: 50, color: '#FFF4DC', WebkitTextStroke: '9px #2B1D14', paintOrder: 'stroke fill' }}>“Moço… quer comprar um pato?” 🦆</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.92)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 42, color: '#fff' }}>ESPERA O FINAL <span style={{ color: MUST }}>😂</span></span>
      </div>
    </AbsoluteFill>
  );
};
