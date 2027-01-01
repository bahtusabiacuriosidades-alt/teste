import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeInOut, easeOut } from './lib';
import { HUD } from './ui/Overlays';
import TL from './data/m07/timeline.json';
import { Boneco, CuscoC, LAURO_C, PIA_C, GURIA_C, PEAO_C, PRENDA_C, GAITEIRO_C, OL, Look, BandeiraRS } from './chars/Chapado';
import { Ceu, Chao, Estrelas, Galpao, Bandeirinhas, Notas, CavaloC, Ovelha, Fogueira, Bando } from './Musica01D';
import { Nuvem, Morros, Araucaria, Umbu, Tufo, Sol, Onom, Vaca, Cerca } from './Musica01C';
import { QueroQueroC } from './chars/Chapado';

/* "Bah, que música!" #07 · Querência Amada (Teixeirinha; gravação de Sidnei Lima, "Homenagem aos Imortais") · estilo chapado, cerca de 1 min.
 * O cantor de violão é uma homenagem ao Teixeirinha (chapéu preto, cabelo crespo, bigode, lenço vermelho, poncho colorido; foto de referência do usuário).
 * Três trechos com emendas suaves: "Quem quiser saber quem sou… Viva o Rio Grande do Sul", o refrão "Oh, meu Rio Grande… bondade nunca é demais"
 * e o final "Deus é gaúcho… mais uma estrela brilhante na bandeira do Brasil". */
type W = { w: string; s: number };
const LIN = TL.linhas as { s: number; e: number; w: W[] }[];
const J = TL.joins as number[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1220;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const L = (i: number) => LIN[i].s;
const FIM = TL.dur - 0.3;
export const DURATION_M07 = FIM + 5.2;
export const POPUPS_M07 = [10.2, FIM + 0.5];
const TEIX_C: Look = { pele: '#E3A77C', camisa: '#FFFFFF', colete: '#8A2A1E', lenco: '#D32F2F', calca: '#2E2E33', bombacha: true, bota: '#141414', chapeu: '#141414', bigode: true, cabelo: '#2A1A10' };
const CHIMANGO_C: Look = { ...PEAO_C, lenco: '#FFFFFF', chapeu: '#3A3A3A', colete: '#4A4E58' };
const MARAGATO_C: Look = { ...PEAO_C, lenco: '#D32F2F', chapeu: '#8A5A2E' };

/* poncho colorido por cima do ombro do cantor (faixas em zigue-zague) */
const Poncho: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`}>
    <path d="M-70,-300 L-20,-330 L10,-180 L-80,-150 Z" fill="#6B2A1E" stroke={OL} strokeWidth={5} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-72 + i * 6},${-290 + i * 45} l18,-12 l18,12 l18,-12`} stroke={['#F2C14A', '#E8E0CC', '#F2C14A'][i]} strokeWidth={6} fill="none" />)}
  </g>
);
const Cantor: React.FC<{ x: number; y: number; t: number; s?: number; cara?: 'sorri' | 'canta' | 'ri' }> = ({ x, y, t, s = 1, cara = 'canta' }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-70 * s} y={-40 * s} width={140 * s} height={50 * s} rx={16 * s} fill="#8A6038" stroke={OL} strokeWidth={5} />
    <Boneco t={t} look={TEIX_C} s={s} pose="violao" cara={cara} beat={t * 2} />
    <g transform={`translate(${-10 * s},0)`}><Poncho s={s} /></g>
  </g>
);
const BandeiraBR: React.FC<{ x: number; y: number; w: number; t: number; k?: number }> = ({ x, y, w, t, k = 1 }) => {
  const h = w * 0.7, onda = (i: number) => Math.sin(t * 4 + i) * 6;
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <rect x={-8} y={-h - 40} width={12} height={h + 380} fill="#8A6038" stroke={OL} strokeWidth={4} />
      <path d={`M4,${-h - 40} Q${w / 2},${-h - 40 + onda(0)} ${w},${-h - 40} L${w},${-40} Q${w / 2},${-40 + onda(1)} 4,-40 Z`} fill="#1E8E3E" stroke={OL} strokeWidth={5} />
      <path d={`M${w * 0.12},${-h / 2 - 40} L${w / 2},${-h - 40 + h * 0.1} L${w * 0.88},${-h / 2 - 40} L${w / 2},${-40 - h * 0.1} Z`} fill="#F7C600" stroke={OL} strokeWidth={4} />
      <circle cx={w / 2} cy={-h / 2 - 40} r={h * 0.24} fill="#1F3F8F" stroke={OL} strokeWidth={4} />
      <path d={`M${w / 2 - h * 0.24},${-h / 2 - 44} Q${w / 2},${-h / 2 - 60} ${w / 2 + h * 0.24},${-h / 2 - 36}`} stroke="#fff" strokeWidth={7} fill="none" />
      {[[-0.1, 0.08], [0.08, 0.1], [0.02, 0.16], [-0.06, 0.17], [0.12, 0.02]].map(([dx, dy], i) => <circle key={i} cx={w / 2 + dx * h} cy={-h / 2 - 40 + dy * h * 0.6} r={3.5} fill="#fff" />)}
    </g>
  );
};
const Parreiral: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <g>
    {[0, 1, 2, 3].map((r) => {
      const yy = y + r * 90, sc = 0.6 + r * 0.22;
      return <g key={r}>
        <line x1={-40} y1={yy - 120 * sc} x2={1120} y2={yy - 120 * sc} stroke="#6B4A2E" strokeWidth={5 * sc} />
        {Array.from({ length: 9 }).map((_, i) => { const x = i * 135 + (r % 2) * 60; return <g key={i}>
          <rect x={x - 5 * sc} y={yy - 130 * sc} width={10 * sc} height={130 * sc} fill="#6B4A2E" />
          <ellipse cx={x + 30 * sc} cy={yy - 125 * sc} rx={60 * sc} ry={30 * sc} fill={r % 2 ? '#4E8A34' : '#5E9A3E'} stroke={OL} strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5].map((g) => <circle key={g} cx={x + 20 * sc + (g % 3) * 9 * sc} cy={yy - 100 * sc + Math.floor(g / 3) * 10 * sc + Math.sin(t * 2 + i) * 1.5} r={6 * sc} fill="#5B2A6E" stroke={OL} strokeWidth={1.5} />)}
        </g>; })}
      </g>;
    })}
  </g>
);

type C = React.FC<{ t: number; a: number; d: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const Dia: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <>
    <Ceu id={id} a="#3E8EE0" b="#CFEBFF" />
    <Sol x={850} y={360} r={85} t={t} c="#FFD54F" />
    <g transform={`translate(${t * 10},0)`}><Nuvem x={180} y={420} /><Nuvem x={700} y={560} s={0.8} /></g>
    <Morros y={1000} c="#8CC46A" amp={110} per={900} ph={0.8} />
    <Morros y={1080} c="#72B54C" amp={80} per={700} ph={2.3} line="#56923A" />
  </>
);

/* 0 · "Quem quiser saber quem sou / olha para o céu azul": o cantor de violão na coxilha; no "céu azul" a câmera sobe */
const Coxilha: C = ({ t }) => (
  <Svg>
    <Dia t={t} id="m7a" />
    <Galpao x={760} y={1080} s={0.5} />
    <Umbu x={930} y={1120} s={0.8} t={t} />
    <Araucaria x={120} y={1100} s={0.7} />
    <Chao c="#7FB04A" y={1110} />
    <Cerca x0={-40} x1={1120} y={1170} />
    {[0, 1, 2].map((i) => <Ovelha key={i} x={560 + i * 90} y={1160} t={t + i} s={0.4} />)}
    <CavaloC x={900} y={G + 110} t={t} s={0.75} cor="#6B4226" galope={0} arreio cabeca={0.5} />
    {[0, 1].map((i) => <g key={i} transform={`translate(${(t * 70 + i * 160) % 1300 - 150},${620 + i * 50})`}><QueroQueroC t={t + i} voa={1} s={0.55} /></g>)}
    <Cantor x={470} y={G + 200} t={t} s={1.15} cara={t > L(1) ? 'sorri' : 'canta'} />
    <Notas t={t} x={640} y={G - 240} />
    <g transform={`translate(780,${G + 260})`}><CuscoC t={t} s={0.8} /></g>
    {[60, 980].map((tx, i) => <Tufo key={i} x={tx} y={1420} t={t} s={1.3} c="#5E8A34" />)}
  </Svg>
);
/* 1 · "E grita junto comigo / Viva o Rio Grande do Sul": a turma grita com a bandeira do RS */
const Viva: C = ({ t }) => {
  const vivo = t > L(3) - 0.2;
  const looks: Look[] = [PEAO_C, PRENDA_C, LAURO_C, GAITEIRO_C, PRENDA_C];
  return (
    <Svg>
      <Dia t={t} id="m7b" />
      <Bandeirinhas y={520} t={t} />
      <Galpao x={860} y={1090} s={0.5} />
      <Chao c="#7FB04A" y={1110} />
      {vivo && [0, 1, 2].map((i) => { const p = clamp((t - L(3) - i * 0.25) / 1.4); return <g key={i} transform={`translate(${200 + i * 330},${G - 200 - p * 600}) rotate(${p * 540})`} opacity={1 - p * 0.6}><ellipse rx={60} ry={14} fill="#1A1A1A" /><path d="M-30,0 C-30,-34 30,-34 30,0 Z" fill="#1A1A1A" /></g>; })}
      <g transform="translate(540,760)"><BandeiraRS t={t} x={0} y={0} w={420} h={290} /></g>
      {looks.map((lk, i) => <g key={i} transform={`translate(${110 + i * 215},${G + 120 - (vivo ? Math.abs(Math.sin(t * 8 + i)) * 40 : 0)})`}><Boneco t={t + i} look={lk} s={0.78} pose={vivo ? 'bracos' : 'normal'} beat={t * 2 + i} cara={vivo ? 'ri' : 'canta'} flip={i % 2 === 1} /></g>)}
      <g transform={`translate(330,${G + 330 - (vivo ? Math.abs(Math.sin(t * 9)) * 40 : 0)})`}><Boneco t={t} look={PIA_C} s={0.7} pose={vivo ? 'bracos' : 'normal'} cara={vivo ? 'ri' : 'sorri'} /></g>
      <g transform={`translate(720,${G + 330 - (vivo ? Math.abs(Math.sin(t * 9 + 1)) * 40 : 0)})`}><Boneco t={t} look={GURIA_C} s={0.7} pose={vivo ? 'bracos' : 'normal'} cara={vivo ? 'ri' : 'sorri'} flip /></g>
    </Svg>
  );
};
/* 2 · "Oh, meu Rio Grande de encantos mil / disposto a tudo pelo Brasil": as duas bandeiras lado a lado no alto da coxilha */
const Bandeiras: C = ({ t, a }) => {
  const k = easeOut(clamp((t - L(5) + 0.2) / 0.8));
  return (
    <Svg>
      <Dia t={t} id="m7c" />
      <Bando t={t} desde={a} y={640} n={5} />
      <Chao c="#7FB04A" y={1110} />
      {[0, 1, 2].map((i) => <CavaloC key={i} x={((t - a) * 160 + i * 260) % 1500 - 250} y={1150 + i * 14} t={t + i} s={0.32} cor={['#6B4226', '#E8E0D0', '#2A1A10'][i]} galope={1} vel={10} />)}
      <Vaca x={880} y={1200} s={0.5} t={t} /><Vaca x={760} y={1215} s={0.45} t={t + 1} />
      <g transform="translate(120,770)"><BandeiraRS t={t} x={0} y={0} w={380} h={260} /></g>
      <g opacity={k}><BandeiraBR x={600} y={1020} w={360} t={t} k={0.6 + 0.4 * k} /></g>
      <Cantor x={540} y={G + 240} t={t} s={1.0} cara="canta" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${160 + i * 80 + ((t - a) * 60) % 900},${560 + i * 30})`} />)}
    </Svg>
  );
};
/* 3 · "Querência amada dos parreirais": o parreiral da Serra, a Guria colhendo uva */
const Parreirais: C = ({ t }) => (
  <Svg>
    <Ceu id="m7d" a="#5AA8E8" b="#D8F0FF" />
    <Sol x={830} y={360} r={80} t={t} c="#FFD54F" />
    <Morros y={940} c="#6E9A4A" amp={140} per={800} ph={1.1} />
    {[150, 330, 760, 930].map((ax, i) => <Araucaria key={i} x={ax} y={1000} s={0.55} c="#3E5A3A" />)}
    <Chao c="#7FA84A" y={1000} />
    <g transform="translate(860,1000)"><rect x={-110} y={-150} width={220} height={150} fill="#E8D6AE" stroke={OL} strokeWidth={5} /><path d="M-130,-150 L0,-240 L130,-150 Z" fill="#A63A2B" stroke={OL} strokeWidth={5} /><rect x={-20} y={-80} width={40} height={80} fill="#6B4A2E" /><rect x={-80} y={-120} width={36} height={30} fill="#9FD3FF" stroke={OL} strokeWidth={3} /><rect x={44} y={-120} width={36} height={30} fill="#9FD3FF" stroke={OL} strokeWidth={3} /></g>
    {[0, 1].map((i) => <g key={i} transform={`translate(${(t * 60 + i * 200) % 1300 - 120},${520 + i * 40})`}><QueroQueroC t={t + i} voa={1} s={0.5} /></g>)}
    <Parreiral y={1160} t={t} />
    {[0, 1].map((i) => <g key={i} transform={`translate(${130 + i * 110},${G + 360})`}><ellipse cx={0} cy={0} rx={50} ry={62} fill="#8A5A2E" stroke={OL} strokeWidth={5} /><path d="M-48,-25 L48,-25 M-48,25 L48,25" stroke="#3A2A1A" strokeWidth={7} /></g>)}
    <g transform={`translate(560,${G + 420})`}><Boneco t={t} look={GURIA_C} s={0.9} pose="aponta" cara="ri" /></g>
    <rect x={660} y={G + 300} width={110} height={80} rx={10} fill="#A8703E" stroke={OL} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((g) => <circle key={g} cx={685 + (g % 3) * 30} cy={G + 300 - Math.floor(g / 3) * 20} r={14} fill="#5B2A6E" stroke={OL} strokeWidth={3} />)}
  </Svg>
);
/* 4 · "Da uva vem o vinho / do povo vem o carinho / bondade nunca é demais": a mesa no galpão, todo mundo junto */
const Mesa: C = ({ t }) => (
  <Svg>
    <Ceu id="m7e" a="#E8794A" b="#FFD9A0" />
    <Morros y={1000} c="#B9824E" amp={100} per={900} ph={0.8} />
    <Galpao x={540} y={1060} s={1.2} />
    <Bandeirinhas y={600} t={t} />
    <Chao c="#9A7A52" y={1100} />
    <rect x={150} y={G + 90} width={780} height={40} rx={10} fill="#8A6038" stroke={OL} strokeWidth={6} />
    <rect x={190} y={G + 130} width={20} height={150} fill="#6B4A2E" /><rect x={870} y={G + 130} width={20} height={150} fill="#6B4A2E" />
    <g transform={`translate(540,${G + 90})`}><rect x={-30} y={-110} width={60} height={110} rx={14} fill="#5B1A2E" stroke={OL} strokeWidth={5} /><rect x={-10} y={-140} width={20} height={34} fill="#5B1A2E" stroke={OL} strokeWidth={4} /></g>
    {[[300, 0], [420, 1], [660, 2], [780, 3]].map(([x, i]) => <g key={i} transform={`translate(${x},${G + 90})`}><path d="M-14,-50 L14,-50 L10,-6 L-10,-6 Z" fill="#8E1B3A" stroke={OL} strokeWidth={3} opacity={0.9} /></g>)}
    {([[220, LAURO_C], [380, PRENDA_C], [700, PEAO_C], [860, GAITEIRO_C]] as [number, Look][]).map(([x, lk], i) => <g key={i} transform={`translate(${x},${G + 60})`}><Boneco t={t + i} look={lk} s={0.78} cara={t > L(8) ? 'ri' : 'sorri'} flip={x > 540} /></g>)}
    {[250, 830].map((x, i) => <g key={i} transform={`translate(${x},880)`}><circle r={48} fill="#FFD27A" opacity={0.25 + 0.05 * Math.sin(t * 7 + i)} /><rect x={-14} y={-22} width={28} height={40} rx={6} fill="#FFE08A" stroke={OL} strokeWidth={4} /></g>)}
    <g transform={`translate(980,${G + 280})`}><Boneco t={t} look={GAITEIRO_C} s={0.62} pose="gaita" cara="canta" beat={t * 2} flip /></g>
    <Notas t={t} x={930} y={G - 60} />
    <g transform={`translate(300,${G + 320})`}><Boneco t={t} look={PIA_C} s={0.66} cara="ri" /></g>
    <g transform={`translate(780,${G + 320})`}><Boneco t={t} look={GURIA_C} s={0.66} cara="ri" flip /></g>
    <g transform={`translate(540,${G + 360})`}><CuscoC t={t} s={0.7} /></g>
  </Svg>
);
/* 5 · "Deus é gaúcho de espora e mango / foi maragato ou foi chimango": o maragato (lenço vermelho) e o chimango (lenço branco) se apertam a mão */
const Lencos: C = ({ t }) => {
  const aperto = easeOut(clamp((t - L(12) + 0.2) / 0.8));
  return (
    <Svg>
      <Ceu id="m7f" a="#2F6FC8" b="#FFE8B8" />
      <g transform={`translate(540,330) rotate(${t * 6})`} opacity={0.4}>{Array.from({ length: 16 }).map((_, i) => <path key={i} d="M0,0 L-50,-1400 L50,-1400 Z" fill="#FFF6D0" transform={`rotate(${i * 22.5})`} />)}</g>
      <circle cx={540} cy={330} r={120} fill="#FFF3C0" opacity={0.9} />
      <Morros y={1060} c="#72B54C" amp={80} per={700} ph={2.3} line="#56923A" />
      <Chao c="#7FB04A" y={1100} />
      <CavaloC x={120} y={G + 20} t={t} s={0.6} cor="#A0522D" galope={0} arreio cabeca={0.5} />
      <CavaloC x={960} y={G + 20} t={t} s={0.6} cor="#2A1A10" galope={0} arreio cabeca={0.5} flip />
      {[0, 1].map((i) => <g key={i} transform={`translate(${(t * 70 + i * 250) % 1300 - 150},${700 + i * 40})`}><QueroQueroC t={t + i} voa={1} s={0.5} /></g>)}
      <g transform={`translate(${lerp(200, 390, aperto)},${G + 160})`}><Boneco t={t} look={MARAGATO_C} s={1.0} pose={aperto > 0.9 ? 'aponta' : 'normal'} cara="ri" /></g>
      <g transform={`translate(${lerp(880, 690, aperto)},${G + 160})`}><Boneco t={t + 1} look={CHIMANGO_C} s={1.0} pose={aperto > 0.9 ? 'aponta' : 'normal'} cara="ri" flip /></g>
      {t > L(12) - 0.1 && <g transform={`translate(${lerp(200, 390, aperto)},${G - 520}) scale(${pop(t, L(12) - 0.1, 0.25)})`}><rect x={-120} y={-34} width={240} height={60} rx={14} fill="#C62828" stroke={OL} strokeWidth={5} /><text x={0} y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={32} fill="#fff">MARAGATO</text></g>}
      {t > L(13) - 0.1 && <g transform={`translate(${lerp(880, 690, aperto)},${G - 520}) scale(${pop(t, L(13) - 0.1, 0.25)})`}><rect x={-120} y={-34} width={240} height={60} rx={14} fill="#FFFFFF" stroke={OL} strokeWidth={5} /><text x={0} y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={32} fill="#1A1208">CHIMANGO</text></g>}
    </Svg>
  );
};
/* 6 · "Querência amada, meu céu de anil / este Rio Grande gigante é mais uma estrela brilhante na bandeira do Brasil" */
const Estrela: C = ({ t }) => {
  const noite = clamp((t - L(15) + 0.3) / 1.5);
  const sobe = easeInOut(clamp((t - L(17)) / 2.2));
  const brilho = clamp((t - L(18)) / 0.6);
  const sx = lerp(540, 540, sobe), sy = lerp(1060, 720, sobe);
  return (
    <Svg>
      <Ceu id="m7g" a="#2A6AD0" b="#A8D8FF" />
      <rect width={1080} height={1920} fill="#0E1838" opacity={0.85 * noite} />
      {noite > 0.2 && <g opacity={noite}><Estrelas t={t} n={50} /></g>}
      <Morros y={1080} c="#2A4630" amp={80} per={700} ph={2.3} />
      <Chao c="#2E4A2E" y={1120} />
      <Galpao x={900} y={1100} s={0.45} />
      <Fogueira x={460} y={G + 330} t={t} s={0.6} />
      {noite > 0.3 && Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={(i * 113 + Math.sin(t + i) * 40) % 1080} cy={1150 + (i % 4) * 60 + Math.cos(t * 1.3 + i) * 20} r={5} fill="#FFF59D" opacity={(0.5 + 0.5 * Math.sin(t * 5 + i)) * noite} />)}
      {brilho > 0 && <g opacity={brilho}><BandeiraBR x={360} y={900} w={400} t={t} k={1} /></g>}
      <g transform={`translate(${sx},${sy}) scale(${1 + brilho * 0.3}) rotate(${t * 40})`}>
        <circle r={70} fill="#FFF3B0" opacity={0.35 + 0.15 * Math.sin(t * 6)} />
        <path d="M0,-46 L13,-14 L46,-14 L20,6 L30,40 L0,20 L-30,40 L-20,6 L-46,-14 L-13,-14 Z" fill="#FFE066" stroke={OL} strokeWidth={4} />
      </g>
      <Cantor x={230} y={G + 300} t={t} s={0.95} cara="sorri" />
      <g transform={`translate(660,${G + 300})`}><Boneco t={t} look={PIA_C} s={0.7} pose="aponta" cara="ri" flip /></g>
      <g transform={`translate(820,${G + 300})`}><Boneco t={t} look={GURIA_C} s={0.7} cara="ri" flip /></g>
      <g transform={`translate(950,${G + 330})`}><CuscoC t={t} s={0.7} /></g>
    </Svg>
  );
};

const ROT: [number, C][] = [[0, Coxilha], [L(2) - 0.3, Viva], [J[0] - 0.1, Bandeiras], [L(6) - 0.3, Parreirais], [L(7) - 0.3, Mesa], [J[1] - 0.1, Lencos], [L(14) - 0.3, Estrela]];
const CAMS: [number, number, number, number][] = [[1.14, 1.14, -90, 90], [1.0, 1.1, 0, 0], [1.06, 1.0, 0, 0], [1.0, 1.08, 0, 30], [1.06, 1.0, 0, 0], [1.0, 1.1, 0, 30], [1.0, 1.12, 0, 60]];
const XF = 0.35;
const render = (k: number, t: number) => {
  const [a, Comp] = ROT[k];
  const d = (ROT[k + 1]?.[0] ?? DURATION_M07) - a;
  const [z0, z1, y0, y1] = CAMS[k];
  const e = easeInOut(clamp((t - a) / d));
  return <AbsoluteFill style={{ transform: `translate(0,${y0 + (y1 - y0) * e}px) scale(${z0 + (z1 - z0) * e})`, transformOrigin: '50% 55%' }}><Comp t={t} a={a} d={d} /></AbsoluteFill>;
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

export const Musica07: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < ROT.length && ROT[i + 1][0] <= t) i++;
  const k = clamp((t - ROT[i][0]) / XF);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <AbsoluteFill>{render(i - 1, t)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}>{render(i, t)}</AbsoluteFill>
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {t < 3.6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: clamp((3.6 - t) / 0.4), fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ fontSize: 120, lineHeight: 0.95, color: '#fff', WebkitTextStroke: '18px #2B1D14', paintOrder: 'stroke fill', transform: `rotate(-3deg) scale(${pop(t, 0.05, 0.35)})` }}>QUERÊNCIA<br /><span style={{ color: MUST }}>AMADA</span></div>
          <div style={{ marginTop: 18, fontSize: 40, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill', opacity: clamp((t - 0.6) / 0.3) }}>homenagem ao Teixeirinha</div>
        </div>
      )}
      <Onom t={t} at={L(3) + 0.3} dur={1.6} x={540} y={420} txt="VIVA!" c={MUST} size={140} />
      <Onom t={t} at={L(18) + 0.3} dur={1.8} x={540} y={400} txt="⭐ BRASIL!" c="#FFE066" size={90} />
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
      <Audio src={staticFile('audio/m07_musica.mp3')} />
      <Sequence from={Math.round((FIM + 0.15) * FPS)} durationInFrames={Math.round(5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1} /></Sequence>
    </AbsoluteFill>
  );
};

/* capa do Reels (1080×1920): a turma gritando "Viva o Rio Grande do Sul!" com a bandeira do RS */
export const CapaM07: React.FC = () => {
  const t = L(3) + 0.55;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: 'translate(0px,150px) scale(1.2)', transformOrigin: '50% 60%' }}><Viva t={t} a={L(2) - 0.3} d={6} /></AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,40,20,.85) 0%, rgba(20,40,20,.35) 30%, rgba(0,0,0,0) 44%, rgba(0,0,0,0) 76%, rgba(20,12,8,.72) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🎵 BAH, QUE MÚSICA!</span>
        <div style={{ marginTop: 36, fontSize: 150, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '22px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 12px 0 #2B1D14' }}>QUERÊNCIA<br /><span style={{ color: MUST }}>AMADA</span></div>
        <div style={{ marginTop: 26, fontSize: 44, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill' }}>“Viva o Rio Grande do Sul!” 💚❤️💛</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1540, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>A MÚSICA GAÚCHA <span style={{ color: MUST }}>ANIMADA</span></span>
        <div style={{ marginTop: 18, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '6px #2B1D14', paintOrder: 'stroke fill' }}>homenagem ao Teixeirinha</div>
      </div>
    </AbsoluteFill>
  );
};
