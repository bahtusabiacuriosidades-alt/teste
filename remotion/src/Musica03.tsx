import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, easeInOut } from './lib';
import { HUD } from './ui/Overlays';
import TL from './data/m03/timeline.json';
import { Boneco, CuscoC, LAURO_C, PIA_C, GURIA_C, OL, Look } from './chars/Chapado';
import { CavaloC, Ceu, Chao, Estrelas, Fogueira, Galpao, Bandeirinhas, Ovelha } from './Musica01D';
import { Nuvem, Morros, Araucaria, Umbu, Cerca, Tufo, Sol, Onom, Vaca } from './Musica01C';
import { QueroQueroC } from './chars/Chapado';

/* "Bah, que música!" #03 · Veterano · estilo chapado (Musica02), 1 minuto: começa direto em "Está findando meu tempo"
 * (sem a introdução), primeiro verso e refrão duas vezes. O veterano é o Lauro já velho (bigode branco); no refrão
 * "se lembro o tempo de quebra, a vida volta pra trás" a cena volta no tempo: o Lauro jovem domando um bagual.
 * Áudio: public/audio/m03_musica.mp3 (17,6–69,4 s da gravação). */
type W = { w: string; s: number };
const LIN = TL.linhas as { s: number; e: number; w: W[] }[];
const BEATS = TL.beats as number[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1220;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const L = (i: number) => LIN[i].s;
const FIM = 50.6;
export const DURATION_M03 = FIM + 5.2;
export const POPUPS_M03 = [10.4, FIM + 0.5];
const VELHO_C: Look = { ...LAURO_C, cabelo: '#ECECEC', pele: '#E0A57C', chapeu: '#3A3A3A', lenco: '#F4F4F4', colete: '#5A3A22' };

const Cavaleiro: React.FC<{ x: number; y: number; t: number; s?: number; galope?: number; vel?: number; rot?: number; look?: Look; cara?: 'sorri' | 'espanto' | 'canta' | 'ri' | 'triste'; aceno?: number }> = ({ x, y, t, s = 1, galope = 0.5, vel = 5, rot = 0, look = VELHO_C, cara = 'sorri', aceno = 0 }) => {
  const hs = 1.3 * s;
  const bob = -Math.abs(Math.sin(t * vel)) * 14 * galope * hs;
  const r = (rot * Math.PI) / 180;
  const sx = -20 * hs, sy = -236 * hs, px = -90 * hs, py = -60 * hs;
  const rx = px + (sx - px) * Math.cos(r) - (sy - py) * Math.sin(r), ry = py + (sx - px) * Math.sin(r) + (sy - py) * Math.cos(r);
  const bx0 = 261 * hs, by0 = -275 * hs;
  const bx = px + (bx0 - px) * Math.cos(r) - (by0 - py) * Math.sin(r) - rx, byy = py + (bx0 - px) * Math.sin(r) + (by0 - py) * Math.cos(r) - ry;
  const hx = 126 * s, hy = -62 * s;
  return (
    <g transform={`translate(${x},${y})`}>
      <CavaloC x={0} y={0} t={t} s={hs} cor="#6B4226" crina="#2A1A10" galope={galope} vel={vel} rot={rot} arreio />
      <g transform={`translate(${rx},${ry + bob})`}>
        <Boneco t={t} look={look} s={0.82 * s} pose="monta" fase={t * vel} andar={galope} cara={cara} aceno={aceno} />
        <path d={`M${hx},${hy} Q${(bx + hx) / 2},${Math.max(byy, hy) + 40 * s} ${bx},${byy}`} stroke="#3A2418" strokeWidth={6 * s} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
const Varanda: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-260} y={-420} width={520} height={420} fill="#B07A48" stroke={OL} strokeWidth={7} />
    {[-220, -150, -80, -10, 60, 130, 200].map((lx) => <line key={lx} x1={lx} y1={-418} x2={lx} y2={-2} stroke="#93623A" strokeWidth={4} />)}
    <path d="M-320,-410 L0,-560 L320,-410 Z" fill="#8A3A2A" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
    <rect x={120} y={-300} width={90} height={300} fill="#5A3A22" stroke={OL} strokeWidth={6} />
    <rect x={-200} y={-300} width={110} height={90} fill="#FFD27A" stroke={OL} strokeWidth={6} />
  </g>
);

const Palanque: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}><rect x={-12} y={-160} width={24} height={160} fill="#7A5232" stroke={OL} strokeWidth={5} /><rect x={-60} y={-150} width={120} height={18} rx={4} fill="#8A6038" stroke={OL} strokeWidth={4} /></g>
);
const Varal: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}>
    <line x1={0} y1={0} x2={0} y2={-220} stroke="#7A5232" strokeWidth={10} /><line x1={300} y1={0} x2={300} y2={-220} stroke="#7A5232" strokeWidth={10} />
    <path d="M0,-210 Q150,-180 300,-210" stroke={OL} strokeWidth={3} fill="none" />
    {[40, 130, 220].map((px, i) => <path key={i} transform={`rotate(${Math.sin(t * 2 + i) * 3} ${px} -200)`} d={`M${px - 34},-200 L${px + 34},-200 L${px + 30},-120 C${px},-108 ${px - 20},-112 ${px - 30},-120 Z`} fill={['#F2E6CC', '#3A2A20', '#E8D8B8'][i]} stroke={OL} strokeWidth={4} />)}
  </g>
);
const Chaleira: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}><ellipse cx={0} cy={-30} rx={38} ry={30} fill="#3A3A3A" stroke={OL} strokeWidth={5} /><path d="M30,-38 L62,-58" stroke="#3A3A3A" strokeWidth={10} strokeLinecap="round" /><path d="M-22,-58 Q0,-86 22,-58" stroke={OL} strokeWidth={5} fill="none" />{[0, 1].map((i) => { const p = (t * 0.7 + i / 2) % 1; return <path key={i} d={`M${62 + p * 10},${-62 - p * 70} q10,-14 0,-28`} stroke="#fff" strokeWidth={5} fill="none" opacity={1 - p} />; })}</g>
);
const Lampiao: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}><circle r={60} fill="#FFD27A" opacity={0.2 + 0.05 * Math.sin(t * 7)} /><rect x={-16} y={-24} width={32} height={44} rx={6} fill="#FFE08A" stroke={OL} strokeWidth={4} /><line x1={0} y1={-24} x2={0} y2={-50} stroke={OL} strokeWidth={4} /></g>
);
const Arquibancada: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}>
    {[0, 1, 2].map((r) => <rect key={r} x={-560} y={-90 - r * 70} width={1120} height={22} fill="#A8703E" stroke={OL} strokeWidth={4} />)}
    {Array.from({ length: 30 }).map((_, i) => { const r = i % 3, cx = -520 + (i * 37) % 1060, cy = -110 - r * 70 - Math.abs(Math.sin(t * 6 + i)) * 10; return <g key={i}><circle cx={cx} cy={cy} r={18} fill={['#E7B286', '#C98F62', '#F0C29C'][i % 3]} stroke={OL} strokeWidth={3} /><ellipse cx={cx} cy={cy - 14} rx={26} ry={6} fill={['#262224', '#8A5A2E', '#F1E2B0'][i % 3]} stroke={OL} strokeWidth={2} /></g>; })}
  </g>
);

type C = React.FC<{ t: number; a: number; d: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const Fundo: React.FC<{ t: number; id: string; a: string; b: string; sol?: [number, number, number] }> = ({ t, id, a, b, sol }) => (
  <>
    <Ceu id={id} a={a} b={b} />
    {sol && <Sol x={sol[0]} y={sol[1]} r={sol[2]} t={t} c="#FFC46A" />}
    <g transform={`translate(${t * 8},0)`}><Nuvem x={200} y={380} c="#FFD2B0" /><Nuvem x={780} y={520} s={0.8} c="#FFDCC4" /></g>
    <Morros y={990} c="#9A7A5A" amp={110} per={900} ph={0.6} />
    <Morros y={1080} c="#B8875A" amp={80} per={700} ph={2.1} line="#8A603A" />
  </>
);

/* 1 · "Está findando meu tempo / A tarde encerra mais cedo": o sol desce depressa; o veterano na varanda, de cuia na mão */
const Varandinha: C = ({ t, a, d }) => {
  const k = clamp((t - a) / d);
  return (
    <Svg>
      <Fundo t={t} id="v1" a={`rgb(${Math.round(lerp(120, 50, k))},${Math.round(lerp(90, 40, k))},${Math.round(lerp(150, 110, k))})`} b="#FFA868" sol={[800, lerp(760, 1060, k), 120]} />
      <Chao c="#8A9A4A" y={1120} />
      {[90, 990].map((ax, i) => <Araucaria key={i} x={ax} y={1140} s={0.6} c="#3E5A3A" />)}
      <Varal x={760} y={1150} t={t} />
      <Varanda x={560} y={1200} />
      <Lampiao x={380} y={830} t={t} />
      <CavaloC x={980} y={G + 40} t={t} s={0.8} cor="#6B4226" galope={0} arreio cabeca={0.6} />
      <Palanque x={900} y={G + 40} />
      <Fogueira x={720} y={G + 120} t={t} s={0.7} />
      <Chaleira x={640} y={G + 120} t={t} />
      <g transform={`translate(330,${G - 10})`}><rect x={-80} y={-110} width={160} height={110} rx={10} fill="#7A5232" stroke={OL} strokeWidth={6} /></g>
      <g transform={`translate(330,${G - 100})`}><Boneco t={t} look={{ ...VELHO_C, cuia: true }} s={1.05} pose="sentado" cara="sorri" inclina={4} /></g>
      <g transform={`translate(520,${G + 170})`}><CuscoC t={t} s={0.8} /></g>
      {[60, 980].map((tx, i) => <Tufo key={i} x={tx} y={1400} t={t} s={1.3} c="#6A8A34" />)}
      <rect width={1080} height={1920} fill="#2A1A4A" opacity={0.25 * k} />
    </Svg>
  );
};

/* 2 · "Meu mundo ficou pequeno / E eu sou menor do que penso": a câmera abre e ele fica pequenininho no campo enorme */
const Pequeno: C = ({ t, a, d }) => {
  const k = easeInOut(clamp((t - a) / d));
  const s = lerp(1.0, 0.32, k);
  return (
    <Svg>
      <Fundo t={t} id="v2" a="#3E3270" b="#FF9A62" sol={[540, 1060, 150]} />
      <Chao c="#7E8A44" y={1120} />
      {[120, 300, 820, 960].map((ax, i) => <Araucaria key={i} x={ax} y={1130} s={0.6} c="#3E5A3A" />)}
      <Galpao x={860} y={1150} s={0.45} />
      <Vaca x={220} y={1170} s={0.4} t={t} /><Vaca x={330} y={1185} s={0.38} t={t + 1} />
      <path d="M380,1920 C460,1500 520,1300 600,1150" stroke="#C9985E" strokeWidth={60} fill="none" opacity={0.8} />
      {[0, 1].map((i) => <g key={i} transform={`translate(${200 + i * 90 + (t * 40) % 300},${700 + i * 40})`}><QueroQueroC t={t + i} voa={1} s={0.5} /></g>)}
      <g transform={`translate(540,${G + 160})`}><Boneco t={t} look={VELHO_C} s={s} andar={1} fase={t * 3} cara="sorri" /></g>
    </Svg>
  );
};

/* 3 · "O bagual tá mais ligeiro / O braço fraqueja às vezes / Demoro mais do que quero / Mas alço a perna sem medo" */
const Mangueira: C = ({ t }) => {
  const montado = t >= L(7) - 0.1;
  const treme = t >= L(5) && t < L(6) ? Math.sin(t * 40) * 4 : 0;
  return (
    <Svg>
      <Fundo t={t} id="v3" a="#5A6FB0" b="#FFC28A" sol={[200, 820, 100]} />
      <Chao c="#8DA24A" y={1120} />
      <Galpao x={860} y={1110} s={0.6} />
      <Palanque x={120} y={1170} />
      <g transform="translate(120,1030)"><circle r={36} fill="none" stroke="#8A6038" strokeWidth={8} /></g>
      <Cerca x0={-40} x1={1120} y={1170} />
      {[0, 1, 2].map((i) => <Ovelha key={i} x={600 + i * 110} y={1150} t={t + i} s={0.45} />)}
      {!montado ? (
        <>
          <CavaloC x={lerp(780, 640, clamp((t - L(4)) / 2))} y={G + 90} t={t} s={1.25} cor="#C9B28A" crina="#6B4A2E" galope={t < L(5) ? 0.8 : 0.15} vel={t < L(5) ? 8 : 3} rot={t < L(5) ? 6 * Math.sin(t * 6) : 0} arreio />
          <g transform={`translate(${260 + treme},${G + 110})`}><Boneco t={t} look={VELHO_C} s={1.0} pose={t >= L(5) ? 'aponta' : 'normal'} cara={t >= L(6) ? 'triste' : 'espanto'} /></g>
        </>
      ) : (
        <Cavaleiro x={520} y={G + 100} t={t} s={1.0} galope={0} cara="ri" />
      )}
      {montado && <Onom t={t} at={L(7)} dur={1.6} x={540} y={430} txt="UPA!" c={MUST} size={120} />}
      {[60, 520, 1000].map((tx, i) => <Tufo key={i} x={tx} y={1410} t={t} s={1.3} c="#6A8A34" />)}
    </Svg>
  );
};

/* 4 · "Encilho o cavalo manso / Mas boto o laço nos tentos / Se a força falta no braço / Na coragem me sustento" */
const Encilha: C = ({ t }) => {
  const coragem = clamp((t - L(10) - 0.6) / 0.4);
  return (
    <Svg>
      <Fundo t={t} id="v4" a="#6A5AA8" b="#FFB37A" sol={[860, 860, 110]} />
      <Chao c="#8DA24A" y={1120} />
      <Umbu x={150} y={1150} s={0.8} t={t} />
      <Galpao x={920} y={1130} s={0.55} />
      <Varal x={460} y={1150} t={t} />
      <Fogueira x={180} y={G + 150} t={t} s={0.6} />
      <Chaleira x={100} y={G + 150} t={t} />
      <CavaloC x={700} y={G + 80} t={t} s={1.25} cor="#C9B28A" crina="#6B4A2E" galope={0} arreio />
      {/* o laço enrolado nos tentos */}
      <g transform={`translate(650,${G - 150})`} opacity={t >= L(9) - 0.2 ? 1 : 0}><circle r={46} fill="none" stroke="#8A6038" strokeWidth={9} /><circle r={32} fill="none" stroke="#A8783E" strokeWidth={7} /></g>
      <g transform={`translate(360,${G + 110})`}><Boneco t={t} look={VELHO_C} s={1.02} pose={coragem > 0 ? 'forca' : 'aponta'} cara={coragem > 0 ? 'ri' : 'sorri'} inclina={coragem > 0 ? -6 : 0} /></g>
      {coragem > 0 && [0, 1, 2, 3, 4].map((i) => { const a2 = -1.2 + i * 0.45, r1 = 150, r2 = 200 + 20 * Math.sin(t * 10 + i); return <line key={i} x1={520 + Math.cos(a2) * r1} y1={G - 470 + Math.sin(a2) * r1} x2={520 + Math.cos(a2) * r2} y2={G - 470 + Math.sin(a2) * r2} stroke={MUST} strokeWidth={9} strokeLinecap="round" opacity={coragem} />; })}
      {[60, 980].map((tx, i) => <Tufo key={i} x={tx} y={1410} t={t} s={1.3} c="#6A8A34" />)}
    </Svg>
  );
};

/* 5 · refrão 1: "Se lembro o tempo de quebra / A vida volta pra trás / Sou bagual que não se entrega" → o Lauro jovem domando */
const Quebra: C = ({ t }) => {
  const volta = clamp((t - L(13)) / 0.8);
  const jovem = t >= L(13) + 0.4;
  const pulo = jovem ? Math.sin(t * 7) : 0;
  return (
    <Svg>
      <Fundo t={t} id="v5" a="#4F7FD0" b="#FFD49A" sol={[880, 700, 100]} />
      <Chao c="#8DBA4A" y={1120} />
      {jovem && <Bandeirinhas y={600} t={t} />}
      {jovem && <Arquibancada x={540} y={1120} t={t} />}
      <Cerca x0={-40} x1={1120} y={1170} />
      {jovem && [0, 1, 2, 3].map((i) => <ellipse key={i} cx={420 + i * 70 + Math.sin(t * 5 + i) * 20} cy={G + 100 - ((t * 60 + i * 30) % 90)} rx={50} ry={26} fill="#D9B07A" opacity={0.45} />)}
      {jovem ? (
        <Cavaleiro x={540} y={G + 110 - Math.max(0, pulo) * 50} t={t} s={1.0} galope={0.6} vel={7} rot={-20 * pulo} look={LAURO_C} cara={t > L(14) ? 'ri' : 'espanto'} aceno={t > L(14) ? 1 : 0} />
      ) : (
        <g transform={`translate(540,${G + 110})`}><Boneco t={t} look={VELHO_C} s={1.0} cara="sorri" olharY={-4} /></g>
      )}
      {jovem && <Onom t={t} at={L(13) + 0.5} dur={1.4} x={300} y={440} txt="IÚPI!" c={MUST} size={100} />}
      {/* efeito de voltar no tempo */}
      {volta > 0 && volta < 1 && <g opacity={Math.sin(volta * Math.PI)}><rect width={1080} height={1920} fill="#fff" opacity={0.5} />{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={0} y={(i * 170 + t * 2000) % 1920} width={1080} height={18} fill="#000" opacity={0.25} />)}</g>}
      {jovem && <rect width={1080} height={1920} fill="#C8A060" opacity={0.18} style={{ mixBlendMode: 'multiply' }} />}
    </Svg>
  );
};

/* 6 · refrão 2: o veterano a cavalo no fim de tarde, com o Piá, a Guria e o Cusco; no "não mais" ergue o chapéu */
const Juntos: C = ({ t, a }) => {
  const x = lerp(-160, 320, easeOut(clamp((t - a) / 5)));
  return (
    <Svg>
      <Fundo t={t} id="v6" a="#2E2A6A" b="#FF8A5A" sol={[760, 1000, 140]} />
      <Estrelas t={t} n={14} />
      <Chao c="#6E8A40" y={1120} />
      <Varanda x={900} y={1150} />
      <Fogueira x={760} y={G + 40} t={t} s={0.55} />
      <Vaca x={160} y={1150} s={0.4} t={t} />
      <g transform={`translate(${x + 470},${G + 150})`}><Boneco t={t} look={PIA_C} s={0.95} andar={1} fase={t * 6} cara="canta" /></g>
      <g transform={`translate(${x + 620},${G + 160})`}><Boneco t={t + 0.3} look={GURIA_C} s={0.95} andar={1} fase={t * 6 + 1} cara="canta" /></g>
      <Cavaleiro x={x} y={G + 100} t={t} s={1.0} galope={x < 319 ? 0.4 : 0} vel={4} cara="ri" aceno={t > L(19) - 0.3 ? 1 : 0} />
      <g transform={`translate(${x - 280},${G + 190})`}><CuscoC t={t} fase={t * 7} trote={x < 319 ? 1 : 0} s={0.8} /></g>
    </Svg>
  );
};

const ROT: [number, C][] = [[0, Varandinha], [L(2) - 0.3, Pequeno], [L(4) - 0.4, Mangueira], [L(8) - 0.4, Encilha], [L(12) - 0.4, Quebra], [L(16) - 0.4, Juntos]];
const CAMS: [number, number, number, number][] = [[1.0, 1.1, 0, 30], [1.12, 1.0, 0, 0], [1.0, 1.1, 0, 20], [1.04, 1.14, -20, 20], [1.0, 1.08, 0, 0], [1.08, 1.0, 20, 0]];
const XF = 0.35;
const render = (k: number, t: number) => {
  const [a, Comp] = ROT[k];
  const d = (ROT[k + 1]?.[0] ?? DURATION_M03) - a;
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

export const Musica03: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < ROT.length && ROT[i + 1][0] <= t) i++;
  const k = clamp((t - ROT[i][0]) / XF);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <AbsoluteFill>{render(i - 1, t)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}>{render(i, t)}</AbsoluteFill>
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {t < 4.6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: clamp((4.6 - t) / 0.4), fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ fontSize: 140, lineHeight: 0.98, color: MUST, WebkitTextStroke: '20px #2B1D14', paintOrder: 'stroke fill', transform: `rotate(-3deg) scale(${pop(t, 0.05, 0.35)})`, textShadow: '0 0 40px rgba(255,190,60,.5)' }}>VETERANO</div>
        </div>
      )}
      {t > L(13) - 0.1 && t < L(13) + 1.6 && <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: '#fff', WebkitTextStroke: '10px #2B1D14', paintOrder: 'stroke fill', opacity: Math.min(clamp((t - L(13) + 0.1) / 0.2), clamp((L(13) + 1.6 - t) / 0.3)) }}>⏪ ANOS ATRÁS…</div>}
      {t > 4.8 && t < 8.8 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 250, opacity: Math.min(clamp((t - 4.8) / 0.25), clamp((8.8 - t) / 0.3)), transform: `scale(${pop(t, 4.8, 0.3) * 0.92}) rotate(-1.5deg)` }}>
          <div style={{ textAlign: 'center', marginBottom: 10 }}><span style={{ background: MUST, color: '#2B1D14', border: '5px solid #2B1D14', borderRadius: 30, padding: '6px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 36 }}>🎵 PEDIDO DO @deterslucas</span></div>
          <div style={{ borderRadius: 26, overflow: 'hidden', border: '5px solid #2B1D14', boxShadow: '7px 8px 0 #2B1D14' }}><Img src={staticFile('img/stories/pedido_m03/deterslucas.png')} style={{ width: '100%', display: 'block' }} /></div>
        </div>
      )}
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
      <Audio src={staticFile('audio/m03_musica.mp3')} />
      <Sequence from={Math.round((FIM + 0.15) * FPS)} durationInFrames={Math.round(5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1} /></Sequence>
      <Sequence from={Math.round((L(13) - 0.1) * FPS)} durationInFrames={Math.round(2 * FPS)} layout="none"><Audio src={staticFile('sfx/scratch.wav')} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
void Cerca; void BEATS;

/* capa do Reels: o veterano a cavalo no fim de tarde, com o Piá, a Guria e o Cusco */
export const CapaM03: React.FC = () => {
  const t = L(19) + 0.6;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: 'translate(0px,140px) scale(1.12)', transformOrigin: '45% 65%' }}><Juntos t={t} a={L(16) - 0.4} d={10} /></AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,12,40,.8) 0%, rgba(20,12,40,.25) 34%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 72%, rgba(20,12,8,.7) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🎵 BAH, QUE MÚSICA!</span>
        <div style={{ marginTop: 50, fontSize: 168, lineHeight: 0.95, color: MUST, WebkitTextStroke: '22px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 0 44px rgba(255,190,60,.6)' }}>VETERANO</div>
        <div style={{ marginTop: 26, fontSize: 44, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill' }}>“Sou bagual que não se entrega”</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>A MÚSICA GAÚCHA <span style={{ color: MUST }}>ANIMADA</span></span>
        <div style={{ marginTop: 18, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '6px #2B1D14', paintOrder: 'stroke fill' }}>🙌 pedido do @deterslucas</div>
      </div>
    </AbsoluteFill>
  );
};
