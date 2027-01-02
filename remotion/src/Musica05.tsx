import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, easeInOut } from './lib';
import { HUD } from './ui/Overlays';
import TL from './data/m05/timeline.json';
import { Boneco, CuscoC, LAURO_C, PIA_C, GURIA_C, PEAO_C, OL, Look } from './chars/Chapado';
import { CavaloC, Ceu, Chao, Estrelas, Galpao } from './Musica01D';
import { Nuvem, Morros, Cerca, Tufo, Umbu, Sol, Onom } from './Musica01C';

/* "Bah, que música!" #05 · Os Homens de Preto (Grupo Caverá) · estilo chapado, cerca de 1 minuto. Pedido da @joo.porto.
 * Três trechos com emendas suaves: o refrão + 1ª estrofe ("trazendo a boiada… Deus, você fez"), o "toca boi, berra boi"
 * e o fim ("o gado coitado… manda a poeira pro rumo de Deus"). A música tem pena do gado: o tom é de estrada e poeira,
 * sem mostrar a charqueada por dentro (só a placa ao longe). */
type W = { w: string; s: number };
const LIN = TL.linhas as { s: number; e: number; w: W[] }[];
const J = TL.joins as number[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1220;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const L = (i: number) => LIN[i].s;
const FIM = TL.dur - 0.4;
export const DURATION_M05 = FIM + 5.2;
export const POPUPS_M05 = [10.6, FIM + 0.5];
const PRETO_C: Look = { ...PEAO_C, camisa: '#2B2B2B', colete: '#141414', lenco: '#F4F4F4', calca: '#1C1C1C', bota: '#0E0E0E', chapeu: '#121212', cabelo: '#141414' };
const PRETO2_C: Look = { ...PRETO_C, pele: '#E2A982', lenco: '#C0392B', bigode: false, barba: '#2A1A10' };

/* boi chapado andando (virado pra direita), com chifres; berra = boca aberta */
const Boi: React.FC<{ x: number; y: number; t: number; s?: number; cor?: string; mancha?: string; fase?: number; anda?: number; berra?: number; olhaCima?: number; triste?: boolean }> = ({ x, y, t, s = 1, cor = '#8A5A34', mancha = '#F2EDE4', fase = 0, anda = 1, berra = 0, olhaCima = 0, triste }) => {
  const ph = t * 6 + fase;
  const leg = (lx: number, p: number) => <g transform={`rotate(${anda * 18 * Math.sin(ph + p)} ${lx} -60)`}><rect x={lx - 9} y={-62} width={18} height={66} rx={6} fill={cor} stroke={OL} strokeWidth={4} /><rect x={lx - 10} y={-2} width={20} height={10} rx={3} fill="#2A1A10" /></g>;
  const bob = anda * Math.abs(Math.sin(ph)) * 4;
  return (
    <g transform={`translate(${x},${y - bob}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={95} ry={12} fill="rgba(0,0,0,.18)" />
      {leg(-55, Math.PI)}{leg(45, 0)}
      <path d={`M-92,-112 C${-130 + Math.sin(ph) * 8},-90 ${-128 + Math.sin(ph) * 10},-60 ${-118 + Math.sin(ph) * 12},-48`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={-100} y={-140} width={190} height={88} rx={40} fill={cor} stroke={OL} strokeWidth={5} />
      <path d="M-60,-136 C-30,-120 -50,-90 -80,-96 Z M20,-130 C50,-118 40,-84 10,-88 Z" fill={mancha} opacity={0.9} />
      {leg(-35, 0)}{leg(65, Math.PI)}
      <g transform={`translate(98,${-112 + Math.sin(ph * 0.5) * 3}) rotate(${-olhaCima * 35})`}>
        <path d="M-6,-30 C-30,-62 -52,-60 -60,-48 M30,-30 C40,-64 62,-66 70,-52" stroke="#F2EAD8" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M-6,-30 C-30,-62 -52,-60 -60,-48 M30,-30 C40,-64 62,-66 70,-52" stroke={OL} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
        <rect x={-14} y={-38} width={58} height={62} rx={22} fill={cor} stroke={OL} strokeWidth={5} />
        <rect x={6} y={6} width={44} height={30} rx={14} fill="#D9A58A" stroke={OL} strokeWidth={4} />
        <circle cx={18} cy={20} r={3.5} fill={OL} /><circle cx={36} cy={20} r={3.5} fill={OL} />
        {[6, 32].map((ex) => <g key={ex}><circle cx={ex} cy={-14} r={6.5} fill="#fff" stroke={OL} strokeWidth={2} /><circle cx={ex + 2} cy={-14 - olhaCima * 2.5} r={3.4} fill={OL} /></g>)}
        {triste && <path d="M-2,-26 L12,-22 M26,-22 L40,-26" stroke={OL} strokeWidth={4} strokeLinecap="round" />}
        {berra > 0 && <ellipse cx={28} cy={40} rx={12} ry={6 + 10 * berra} fill="#5A1A1A" stroke={OL} strokeWidth={3} />}
      </g>
    </g>
  );
};
const Cavaleiro: React.FC<{ x: number; y: number; t: number; s?: number; look?: Look; cor?: string; galope?: number; vel?: number; cara?: 'sorri' | 'ri' | 'canta'; aceno?: number; flip?: boolean }> = ({ x, y, t, s = 1, look = PRETO_C, cor = '#2E2018', galope = 0.4, vel = 5, cara = 'sorri', aceno = 0, flip }) => {
  const hs = 1.3 * s;
  const bob = -Math.abs(Math.sin(t * vel)) * 12 * galope * hs;
  const rx = -20 * hs, ry = -236 * hs;
  const bx = 261 * hs - rx, byy = -275 * hs - ry, hx = 126 * s, hy = -62 * s;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}>
      <CavaloC x={0} y={0} t={t} s={hs} cor={cor} crina="#0E0A08" galope={galope} vel={vel} arreio />
      <g transform={`translate(${rx},${ry + bob})`}>
        <Boneco t={t} look={look} s={0.82 * s} pose="monta" fase={t * vel} andar={galope} cara={cara} aceno={aceno} />
        <path d={`M${hx},${hy} Q${(bx + hx) / 2},${Math.max(byy, hy) + 40 * s} ${bx},${byy}`} stroke="#3A2418" strokeWidth={6 * s} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
const Poeira: React.FC<{ t: number; x0: number; x1: number; y: number; n?: number; o?: number; c?: string }> = ({ t, x0, x1, y, n = 8, o = 0.5, c = '#D9B07A' }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const p = (t * 0.5 + i / n) % 1; const x = lerp(x0, x1, i / Math.max(1, n - 1)) + Math.sin(t + i) * 30; return <ellipse key={i} cx={x} cy={y - p * 120} rx={70 + p * 80} ry={34 + p * 30} fill={c} opacity={o * (1 - p)} />; })}</g>
);
const Placa: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-8} y={-150} width={16} height={150} fill="#6B4A2E" stroke={OL} strokeWidth={4} />
    <path d="M-110,-160 L90,-160 L120,-130 L90,-100 L-110,-100 Z" fill="#E8D6AE" stroke={OL} strokeWidth={5} />
    <text x={-5} y={-120} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={30} fill="#3A2614">CHARQUEADA</text>
  </g>
);
const Estrada: React.FC<{ y: number; c?: string }> = ({ y, c = '#C9A26E' }) => <path d={`M-60,${y + 40} C300,${y - 10} 700,${y + 60} 1140,${y + 10} L1140,${y + 130} C700,${y + 180} 300,${y + 110} -60,${y + 160} Z`} fill={c} />;

type C = React.FC<{ t: number; a: number; d: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const Tarde: React.FC<{ t: number; id: string; sol?: number }> = ({ t, id, sol = 420 }) => (
  <>
    <Ceu id={id} a="#E8794A" b="#FFD9A0" />
    <Sol x={780} y={sol} r={90} t={t} c="#FFE08A" />
    <g transform={`translate(${t * 8},0)`}><Nuvem x={180} y={380} c="#FFE9D2" /><Nuvem x={720} y={560} s={0.7} c="#FFE9D2" /></g>
    <Morros y={1000} c="#B9824E" amp={100} per={900} ph={0.8} />
    <Morros y={1080} c="#8E9A4A" amp={70} per={700} ph={2.3} line="#6E7A36" />
  </>
);

/* 0 · refrão: os homens de preto surgem na coxilha, contra o sol */
const Coxilha: C = ({ t, a }) => {
  const k = easeOut(clamp((t - a) / 4));
  return (
    <Svg>
      <Ceu id="m5a" a="#C2512E" b="#FFC27A" />
      <Sol x={540} y={1180} r={190} t={t} c="#FFD27A" />
      <Morros y={1300} c="#3A2418" amp={60} per={1400} ph={1.2} />
      {[0, 1, 2, 3].map((i) => <g key={i} opacity={clamp((t - a - i * 0.5) / 0.6)}><Cavaleiro x={lerp(-260, 110 + i * 260, k)} y={1330 - (i % 2) * 16} t={t + i * 0.4} s={0.8} cor="#140E0A" look={{ ...PRETO_C, pele: '#1A1210', camisa: '#140E0A', lenco: '#140E0A', colete: '#0A0705' }} galope={0.35} /></g>)}
      <Poeira t={t} x0={-100} x1={900} y={1340} c="#7A4A2A" o={0.35} />
      <Chao c="#2A1A12" y={1340} />
    </Svg>
  );
};
/* 1 · "trazendo a boiada / vem vindo cantando dando gargalhada": a boiada na estrada, a turma na porteira */
const Boiada: C = ({ t, a }) => {
  const off = (t - a) * 70;
  return (
    <Svg>
      <Tarde t={t} id="m5b" />
      <Chao c="#9BAA54" y={1100} />
      <Estrada y={1150} />
      <Umbu x={930} y={1110} s={0.7} t={t} />
      {[0, 1, 2, 3].map((i) => <Boi key={i} x={260 + off + i * 300 - (i % 2) * 40} y={1270 + (i % 2) * 40} t={t} s={1.0} fase={i} cor={['#8A5A34', '#3A2A22', '#C9A27A', '#6B3E22', '#E9E2D4'][i]} mancha={i === 4 ? '#3A2A22' : '#F2EDE4'} />)}
      <Poeira t={t} x0={-200 + off - 200} x1={off + 700} y={1300} o={0.35} />
      <Cavaleiro x={30 + off} y={1290} t={t} s={0.62} cara={t > L(1) ? 'ri' : 'canta'} galope={0.45} />
      <Cavaleiro x={-160 + off} y={1250} t={t + 0.5} s={0.58} look={PRETO2_C} cara={t > L(1) ? 'ri' : 'canta'} galope={0.45} cor="#5A3A22" />
      <Cerca x0={-40} x1={1120} y={1520} />
      <g transform={`translate(160,${G + 400})`}><Boneco t={t} look={LAURO_C} s={0.8} cara={t > L(1) ? 'espanto' : 'sorri'} /></g>
      <g transform={`translate(330,${G + 420})`}><Boneco t={t} look={PIA_C} s={0.68} cara="espanto" flip /></g>
      <g transform={`translate(470,${G + 420})`}><Boneco t={t} look={GURIA_C} s={0.68} cara="sorri" /></g>
      <g transform={`translate(640,${G + 470})`}><CuscoC t={t} s={0.7} late={Math.sin(t * 4) > 0.6 ? 1 : 0} /></g>
    </Svg>
  );
};
/* 2 · "e o bicho coitado não pensa nem nada / só vem pela estrada direito à charqueada" */
const Coitado: C = ({ t, a }) => (
  <Svg>
    <Tarde t={t} id="m5c" sol={600} />
    <Chao c="#9BAA54" y={1100} />
    <Estrada y={1150} />
    <Placa x={lerp(1150, 860, easeOut(clamp((t - L(3)) / 1.2)))} y={1180} s={0.8} />
    <Boi x={460} y={1400} t={t} s={1.2} cor="#8A5A34" triste anda={0.8} />
    <g transform={`translate(180,1420)`}><CuscoC t={t} fase={t * 5} trote={0.6} s={0.8} /></g>
    {[60, 980].map((tx, i) => <Tufo key={i} x={tx} y={1500} t={t} s={1.3} c="#6E7A36" />)}
  </Svg>
);
/* 3 · "Deus, Deus, Deus… você fez": o céu abre, o boi olha pra cima */
const Ceu3: C = ({ t, a }) => {
  const k = easeOut(clamp((t - a) / 1.5));
  return (
    <Svg>
      <Ceu id="m5d" a="#6A84C8" b="#FFE4B0" />
      <g transform={`translate(540,300) rotate(${t * 6})`} opacity={0.35 * k}>{Array.from({ length: 16 }).map((_, i) => <path key={i} d="M0,0 L-50,-1400 L50,-1400 Z" fill="#FFF6D0" transform={`rotate(${i * 22.5})`} />)}</g>
      <circle cx={540} cy={300} r={150 * k} fill="#FFF6D0" opacity={0.8} />
      <Nuvem x={lerp(300, 120, k)} y={360} s={1.2} /><Nuvem x={lerp(780, 960, k)} y={340} s={1.1} />
      <Morros y={1080} c="#8E9A4A" amp={70} per={700} ph={2.3} line="#6E7A36" />
      <Chao c="#9BAA54" y={1120} />
      <Boi x={420} y={1440} t={t} s={1.3} anda={0} olhaCima={k} berra={Math.max(0, Math.sin(t * 3)) * 0.6} />
    </Svg>
  );
};
/* 4 · "os homens de preto / toca boi, berra boi": correria, laço girando */
const TocaBoi: C = ({ t, a }) => {
  const off = (t - a) * 180;
  return (
    <Svg>
      <Tarde t={t} id="m5e" />
      <Chao c="#9BAA54" y={1100} />
      <Estrada y={1150} />
      {[0, 1, 2, 3].map((i) => <Boi key={i} x={420 + off * 0.6 + i * 300 - (i % 2) * 50} y={1270 + (i % 3) * 30} t={t * 1.8} s={1.0} fase={i} berra={t > L(6) ? Math.max(0, Math.sin(t * 8 + i)) : 0} cor={['#8A5A34', '#3A2A22', '#C9A27A', '#6B3E22', '#E9E2D4', '#8A5A34'][i]} />)}
      <Poeira t={t * 1.6} x0={-200 + off - 300} x1={off + 800} y={1300} o={0.5} n={10} />
      <g transform={`translate(${60 + off * 0.6},1300)`}>
        <Cavaleiro x={0} y={0} t={t} s={0.66} galope={1} vel={9} cara="canta" aceno={1} />
        <g transform={`translate(40,-430) scale(1,0.4) rotate(${t * 720})`}><ellipse rx={80} ry={60} fill="none" stroke="#C9A26E" strokeWidth={8} /></g>
      </g>
      <Cavaleiro x={-170 + off * 0.6} y={1250} t={t + 0.3} s={0.6} look={PRETO2_C} galope={1} vel={9} cara="canta" cor="#5A3A22" />
    </Svg>
  );
};
/* 5 · "o gado coitado nasceu foi marcado / aí vai condenado direito à charqueada": a vaca e o terneiro → a boiada sumindo na estrada */
const MARCA = LIN[7].w[5].s; // "marcado"
/* 5a · "o gado coitado nasceu": a vaca lambe o terneiro, que se levanta e dá pulinhos */
const Bezerro: C = ({ t }) => {
  const nasce = LIN[7].w[3].s;
  const pe = easeOut(clamp((t - nasce) / 0.8));
  const pulo = t > nasce + 0.8 ? Math.abs(Math.sin((t - nasce) * 7)) * 30 : 0;
  return (
    <Svg>
      <Ceu id="m5f" a="#5AA8E8" b="#D2EEFF" />
      <Sol x={850} y={380} r={80} t={t} c="#FFD54F" />
      <Morros y={1000} c="#8CC46A" amp={110} per={900} ph={0.8} />
      <Chao c="#7FB04A" y={1100} />
      <Umbu x={880} y={1130} s={0.8} t={t} />
      <Boi x={380} y={1420} t={t} s={1.2} anda={0} cor="#C9A27A" olhaCima={-0.35 + 0.1 * Math.sin(t * 5)} />
      <g transform={`translate(0,${-pulo}) rotate(${(1 - pe) * 20} 660 1450)`}><Boi x={660} y={1450} t={t} s={0.55} anda={pe > 0.9 ? 0.6 : 0} cor="#C9A27A" /></g>
      {t > nasce + 0.8 && [0, 1, 2].map((i) => { const p = ((t - nasce) * 0.7 + i / 3) % 1; return <path key={i} transform={`translate(${700 + i * 40},${1240 - p * 120}) scale(${0.6 + p * 0.4})`} d="M0,10 C-14,-6 -10,-18 0,-10 C10,-18 14,-6 0,10 Z" fill="#E85A7A" opacity={1 - p} />; })}
      {[60, 980].map((tx, i) => <Tufo key={i} x={tx} y={1500} t={t} s={1.3} c="#5E8A34" />)}
    </Svg>
  );
};
/* 5b · "foi marcado": na mangueira, o homem de preto encosta o ferro de marca no boi (fumacinha, sem ferida) */
const Marca: C = ({ t, a }) => {
  const enc = easeOut(clamp((t - (MARCA - 0.5)) / 0.45));
  const marcou = t >= MARCA;
  return (
    <Svg>
      <Ceu id="m5h" a="#8C9AA8" b="#E8E2D2" />
      <g transform={`translate(${t * 6},0)`}><Nuvem x={200} y={380} s={1.2} c="#F4F1EA" /><Nuvem x={760} y={470} c="#F4F1EA" /></g>
      <Morros y={1050} c="#9AA07A" amp={60} per={1100} ph={1.4} />
      <Chao c="#A89470" y={1100} />
      {/* mangueira: tábuas e os peões olhando de cima da cerca */}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-40} y={1050 + i * 34} width={1160} height={14} fill="#7A5A3A" stroke={OL} strokeWidth={3} />)}
      {[80, 330, 600, 860].map((x, i) => <rect key={i} x={x} y={1020} width={22} height={200} fill="#6B4A2E" stroke={OL} strokeWidth={3} />)}
      {[[200, 1060], [460, 1050], [720, 1060]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><Boneco t={t + i} look={i === 1 ? PRETO2_C : PEAO_C} s={0.5} cara="sorri" /></g>)}
      <Boi x={700} y={1600} t={t} s={2.1} anda={0} cor="#D8CBB4" mancha="#BFAE90" berra={marcou ? clamp(1 - (t - MARCA) / 1.2) : 0} olhaCima={marcou ? 0.5 * clamp(1 - (t - MARCA) / 1.5) : 0} />
      {marcou && <g transform="translate(600,1390)" opacity={clamp((t - MARCA) / 0.2)}><circle r={30} fill="none" stroke="#3A2A1A" strokeWidth={7} /><path d="M-18,0 L18,0 M0,-18 L0,18" stroke="#3A2A1A" strokeWidth={7} /></g>}
      {marcou && [0, 1, 2, 3].map((i) => { const p = ((t - MARCA) * 0.8 + i / 4) % 1; return <ellipse key={i} cx={600 + Math.sin(i * 2 + t * 3) * 20} cy={1380 - p * 200} rx={22 + p * 30} ry={16 + p * 20} fill="#EEE" opacity={0.7 * (1 - p) * clamp(1 - (t - MARCA) / 2.5)} />; })}
      {/* homem de preto com o ferro de marca */}
      <g transform={`translate(${lerp(150, 200, enc)},${G + 380})`}><Boneco t={t} look={PRETO_C} s={0.85} pose="normal" cara="sorri" inclina={8 * enc} /></g>
      <path d={`M${lerp(195, 245, enc)},${1392} L${lerp(520, 585, enc)},${1390}`} stroke="#3A3A3A" strokeWidth={10} strokeLinecap="round" />
      <circle cx={lerp(525, 590, enc)} cy={1390} r={13} fill={marcou ? '#FF7A2A' : '#E0602A'} stroke={OL} strokeWidth={3} />
    </Svg>
  );
};
/* 5c · "aí vai condenado direito à charqueada": a boiada some na estrada, ao pôr do sol */
const Longe: C = ({ t }) => (
  <Svg>
    <Ceu id="m5i" a="#C2512E" b="#FFC27A" />
    <Morros y={1000} c="#B9824E" amp={110} per={900} ph={0.8} />
    <Chao c="#8E9A4A" y={1100} />
    <path d="M540,1100 C560,1200 420,1300 300,1920 L780,1920 C660,1300 540,1200 540,1100 Z" fill="#C9A26E" />
    <Placa x={760} y={1180} s={0.5} />
    {[0, 1, 2, 3].map((i) => { const p = clamp((t - L(8)) / 5 + i * 0.08); return <Boi key={i} x={540 + (i - 1.5) * 30 * (1 - p)} y={1500 - p * 380 - i * 20} t={t} s={0.42 * (1 - p * 0.7)} fase={i} cor={['#8A5A34', '#3A2A22', '#C9A27A', '#6B3E22'][i]} />; })}
    <Poeira t={t} x0={380} x1={700} y={1250} o={0.3} n={5} />
    <g transform={`translate(220,${G + 300})`}><Boneco t={t} look={GURIA_C} s={0.7} cara="triste" /></g>
    <g transform={`translate(860,${G + 320})`}><CuscoC t={t} s={0.7} /></g>
  </Svg>
);
/* 6 · "mas manda a poeira pro rumo de Deus / berrando pra ele…": a boiada em disparada levanta uma nuvem de poeira que sobe até o céu */
const PoeiraCeu: C = ({ t, a }) => {
  const k = clamp((t - a) / 5);
  const noite = clamp((t - L(11)) / 3);
  const CORES = ['#ECE6DA', '#D8CBB4', '#5A2E1A', '#ECE6DA', '#B9825A', '#E2DACB', '#8A5A34', '#ECE6DA', '#3A2A22', '#D8CBB4'];
  return (
    <Svg>
      <Ceu id="m5g" a="#C2512E" b="#FFC27A" />
      <rect width={1080} height={1920} fill="#1A2450" opacity={0.7 * noite} />
      {noite > 0.2 && <g opacity={noite}><Estrelas t={t} /></g>}
      <g transform={`translate(540,260) rotate(${t * 5})`} opacity={0.25 + 0.4 * k}>{Array.from({ length: 16 }).map((_, i) => <path key={i} d="M0,0 L-50,-1400 L50,-1400 Z" fill="#FFF0B8" transform={`rotate(${i * 22.5})`} />)}</g>
      <circle cx={540} cy={260} r={110 + 40 * k} fill="#FFF4C8" opacity={0.85} />
      {/* mato ao fundo */}
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={-40 + i * 100} cy={1040 + (i % 3) * 18} r={90 + (i % 2) * 30} fill={i % 2 ? '#3E5A2E' : '#4A6A34'} />)}
      <Chao c="#9A7A52" y={1110} />
      {/* coluna de poeira subindo até o céu */}
      {Array.from({ length: 22 }).map((_, i) => { const p = (t * 0.16 + i / 22) % 1; const xs = lerp(200 + (i % 7) * 100, 540, p * 0.85); return <ellipse key={i} cx={xs + Math.sin(i * 1.7 + t) * (60 + p * 120)} cy={1220 - p * 1000} rx={110 + p * 140} ry={60 + p * 70} fill="#E8CFA2" opacity={0.6 * (1 - p) * (0.4 + 0.6 * k)} />; })}
      {/* boiada em disparada */}
      {CORES.map((c, i) => { const x = ((t * 260 + i * 150) % 1500) - 250; const y = 1280 + (i % 3) * 60; return <Boi key={i} x={x} y={y} t={t * 2.2} s={0.62 + (i % 3) * 0.12} fase={i * 1.3} cor={c} mancha={c === '#ECE6DA' ? '#D8CBB4' : '#F2EDE4'} berra={i === 2 ? Math.max(0, Math.sin(t * 3)) : 0} />; })}
      <Poeira t={t * 1.5} x0={-100} x1={1180} y={1400} o={0.55} n={12} c="#E2C894" />
      <Cavaleiro x={((t * 260 + 300) % 1500) - 420} y={1300} t={t} s={0.55} galope={1} vel={9} cara="canta" />
    </Svg>
  );
};

const ROT: [number, C][] = [[0, Coxilha], [L(0) - 0.3, Boiada], [L(2) - 0.4, Coitado], [L(4) - 0.3, Ceu3], [J[0] - 0.1, TocaBoi], [J[1] - 0.1, Bezerro], [MARCA - 1.2, Marca], [L(8) - 0.3, Longe], [L(9) - 0.3, PoeiraCeu]];
const CAMS: [number, number, number, number][] = [[1.0, 1.12, 0, 30], [1.0, 1.08, 0, -20], [1.08, 1.0, 0, 0], [1.0, 1.1, 0, 40], [1.06, 1.0, 0, 0], [1.0, 1.08, 0, 0], [1.0, 1.12, 0, 30], [1.0, 1.08, 0, 0], [1.0, 1.15, 0, 60]];
const XF = 0.35;
const render = (k: number, t: number) => {
  const [a, Comp] = ROT[k];
  const d = (ROT[k + 1]?.[0] ?? DURATION_M05) - a;
  const [z0, z1, y0, y1] = CAMS[k];
  const e = easeInOut(clamp((t - a) / d));
  return <AbsoluteFill style={{ transform: `translate(0,${y0 + (y1 - y0) * e}px) scale(${z0 + (z1 - z0) * e})`, transformOrigin: '50% 60%' }}><Comp t={t} a={a} d={d} /></AbsoluteFill>;
};

const PED: W[][] = (() => { const o: W[][] = []; for (const l of LIN) { const n = Math.ceil(l.w.length / 4), tam = Math.ceil(l.w.length / n); for (let i = 0; i < l.w.length; i += tam) o.push(l.w.slice(i, i + tam)); } return o; })();
const Letra: React.FC<{ t: number }> = ({ t }) => {
  if (t > FIM - 0.2) return null;
  let k = -1; for (let i = 0; i < PED.length; i++) if (t >= PED[i][0].s - 0.2) k = i;
  if (k < 0) return null;
  const p = PED[k], fim = Math.min(PED[k + 1]?.[0].s ?? 999, p[p.length - 1].s + 2.4) - 0.2;
  if (t > fim) return null;
  const o = Math.min(clamp((t - (p[0].s - 0.2)) / 0.15), clamp((fim + 0.15 - t) / 0.15));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, height: 300, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.45) 40%, rgba(0,0,0,.45))', opacity: o }} />
      <div style={{ position: 'absolute', left: 40, right: 40, top: 1510, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.15, WebkitTextStroke: '11px #2B1D14', paintOrder: 'stroke fill' }}>
        {p.map((w, j) => <span key={j} style={{ display: 'inline-block', margin: '0 12px', color: t >= w.s ? MUST : '#fff', transform: `scale(${t >= w.s && t < w.s + 0.22 ? 1.1 : 1})` }}>{w.w}</span>)}
      </div>
    </>
  );
};

export const Musica05: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < ROT.length && ROT[i + 1][0] <= t) i++;
  const k = clamp((t - ROT[i][0]) / XF);
  const coro = t < L(0) - 0.3;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <AbsoluteFill>{render(i - 1, t)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}>{render(i, t)}</AbsoluteFill>
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {t < 3.4 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: clamp((3.4 - t) / 0.4), fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ fontSize: 118, lineHeight: 0.95, color: '#fff', WebkitTextStroke: '18px #1A0F0A', paintOrder: 'stroke fill', transform: `rotate(-3deg) scale(${pop(t, 0.05, 0.35)})` }}>OS HOMENS<br /><span style={{ color: MUST }}>DE PRETO</span></div>
          <div style={{ marginTop: 18, fontSize: 40, color: '#FFF4DC', WebkitTextStroke: '8px #1A0F0A', paintOrder: 'stroke fill' }}>Grupo Caverá</div>
        </div>
      )}
      {t > 3.5 && t < 7.4 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 250, opacity: Math.min(clamp((t - 3.5) / 0.25), clamp((7.4 - t) / 0.3)), transform: `scale(${pop(t, 3.5, 0.3) * 0.92}) rotate(-1.5deg)` }}>
          <div style={{ textAlign: 'center', marginBottom: 10 }}><span style={{ background: MUST, color: '#2B1D14', border: '5px solid #2B1D14', borderRadius: 30, padding: '6px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 36 }}>🎵 PEDIDO DA @joo.porto</span></div>
          <div style={{ borderRadius: 26, overflow: 'hidden', border: '5px solid #2B1D14', boxShadow: '7px 8px 0 #2B1D14' }}><Img src={staticFile('img/stories/pedido_m05/joo.png')} style={{ width: '100%', display: 'block' }} /></div>
        </div>
      )}
      {coro && t > 0.3 && (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 1510, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: MUST, WebkitTextStroke: '11px #2B1D14', paintOrder: 'stroke fill', transform: `scale(${1 + 0.06 * Math.abs(Math.sin(t * Math.PI * 1.2))})`, opacity: clamp((L(0) - 0.3 - t) / 0.2) }}>Os homens de preto…</div>
      )}
      <Onom t={t} at={L(1) + 0.9} dur={1.4} x={540} y={440} txt="HA HA HA!" c="#fff" size={100} />
      <Onom t={t} at={L(6) + 0.1} dur={1.2} x={540} y={430} txt="TOCA BOI!" c={MUST} size={100} />
      <Onom t={t} at={L(6) + 1.9} dur={1.4} x={540} y={430} txt="MUUUU!" c="#fff" size={110} />
      <Letra t={t} />
      {t >= FIM && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 360, textAlign: 'center', transform: `scale(${pop(t, FIM, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(43,29,20,.92)', borderRadius: 34, padding: '26px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.12 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>QUAL MÚSICA TU QUER</div>
            <div style={{ fontSize: 50 }}>VER ANIMADA?</div>
          </div>
        </div>
      )}
      <Audio src={staticFile('audio/m05_musica.mp3')} />
      <Sequence from={Math.round((FIM + 0.15) * FPS)} durationInFrames={Math.round(5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1} /></Sequence>
    </AbsoluteFill>
  );
};
void Galpao; void Cerca;

/* capa do Reels: os homens de preto tocando a boiada, a poeira subindo pro céu */
export const CapaM05: React.FC = () => {
  const t = L(9) + 2.5;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: 'translate(0px,150px) scale(1.1)', transformOrigin: '50% 65%' }}><PoeiraCeu t={t} a={L(9) - 0.3} d={10} /></AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,12,6,.8) 0%, rgba(40,12,6,.3) 34%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 72%, rgba(20,12,8,.7) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🎵 BAH, QUE MÚSICA!</span>
        <div style={{ marginTop: 40, fontSize: 150, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '22px #1A0F0A', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 0 40px rgba(255,190,60,.55)' }}>OS HOMENS<br /><span style={{ color: MUST }}>DE PRETO</span></div>
        <div style={{ marginTop: 24, fontSize: 42, color: '#FFF4DC', WebkitTextStroke: '8px #1A0F0A', paintOrder: 'stroke fill' }}>“Trazendo a boiada…” 🐂</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>A MÚSICA GAÚCHA <span style={{ color: MUST }}>ANIMADA</span></span>
        <div style={{ marginTop: 18, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '6px #1A0F0A', paintOrder: 'stroke fill' }}>🙌 pedido da @joo.porto</div>
      </div>
    </AbsoluteFill>
  );
};
