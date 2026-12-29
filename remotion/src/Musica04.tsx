import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, easeInOut } from './lib';
import { HUD } from './ui/Overlays';
import TL from './data/m04/timeline.json';
import { Boneco, CuscoC, LAURO_C, PIA_C, GURIA_C, PEAO_C, PRENDA_C, GAITEIRO_C, OL, Look } from './chars/Chapado';
import { CavaloC, Ceu, Chao, Estrelas, Galpao, Bandeirinhas } from './Musica01D';
import { Nuvem, Morros, Araucaria, Cerca, Tufo, Sol, Onom } from './Musica01C';

/* "Bah, que música!" #04 · Tordilho Negro (Teixeirinha; gravação d'Os Serranos) · estilo chapado, 1 minuto.
 * Três trechos da história com emendas suaves: o desafio (estância do Paredão, o redomão, o presente), a montaria
 * ("Saltei do lombo… por vinte horas ninguém mais nos viu") e a volta ("ouviram um tropel… eu vinha vindo no tordilho negro").
 * O "eu" da música é o Lauro; o dono do pingo é um peão de chapéu marrom. */
type W = { w: string; s: number };
const LIN = TL.linhas as { s: number; e: number; w: W[] }[];
const J = TL.joins as number[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1220;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const L = (i: number) => LIN[i].s;
const FIM = TL.dur - 0.3;
export const DURATION_M04 = FIM + 5.2;
export const POPUPS_M04 = [10.0, FIM + 0.5];
const TORD = '#3C3F4A', MANCHA = '#9AA0AE';

const Cavaleiro: React.FC<{ x: number; y: number; t: number; s?: number; galope?: number; vel?: number; rot?: number; look?: Look; cara?: 'sorri' | 'espanto' | 'canta' | 'ri'; aceno?: number }> = ({ x, y, t, s = 1, galope = 0.5, vel = 5, rot = 0, look = LAURO_C, cara = 'sorri', aceno = 0 }) => {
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
      <CavaloC x={0} y={0} t={t} s={hs} cor={TORD} crina="#15161A" manchas={MANCHA} galope={galope} vel={vel} rot={rot} arreio />
      <g transform={`translate(${rx},${ry + bob})`}>
        <Boneco t={t} look={look} s={0.82 * s} pose="monta" fase={t * vel} andar={galope} cara={cara} aceno={aceno} />
        <path d={`M${hx},${hy} Q${(bx + hx) / 2},${Math.max(byy, hy) + 40 * s} ${bx},${byy}`} stroke="#3A2418" strokeWidth={6 * s} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
const Paredao: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-420,0 L-380,-420 L-250,-520 L-120,-470 L20,-560 L180,-500 L300,-540 L420,-380 L460,0 Z" fill="#8A8178" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-300,-380 L-260,-120 M-120,-430 L-160,-200 M60,-500 L30,-260 M240,-470 L280,-200" stroke="#6E665E" strokeWidth={10} />
    <path d="M-420,0 C-300,-60 300,-60 460,0 Z" fill="#6E8A40" />
  </g>
);
const Povo: React.FC<{ t: number; y: number; n?: number; x0?: number; dx?: number; s?: number; vela?: boolean; vibra?: boolean }> = ({ t, y, n = 5, x0 = 80, dx = 120, s = 0.6, vela, vibra }) => {
  const looks: Look[] = [PEAO_C, PRENDA_C, GAITEIRO_C, PEAO_C, PRENDA_C, GAITEIRO_C];
  return <g>{Array.from({ length: n }).map((_, i) => {
    const x = x0 + i * dx;
    return <g key={i} transform={`translate(${x},${y})`}>
      <Boneco t={t + i * 0.4} look={looks[i % looks.length]} s={s} pose={vibra ? 'bracos' : 'normal'} beat={t * 2 + i} cara={vibra ? 'ri' : 'espanto'} flip={i % 2 === 1} />
      {vela && <g transform={`translate(${i % 2 ? -50 : 50},${-330 * s})`}><circle r={40} fill="#FFD27A" opacity={0.25 + 0.05 * Math.sin(t * 8 + i)} /><rect x={-6} y={0} width={12} height={40} fill="#F5EFE0" stroke={OL} strokeWidth={2} /><ellipse cx={0} cy={-6 - Math.sin(t * 9 + i) * 2} rx={6} ry={11} fill="#FFB020" /></g>}
    </g>;
  })}</g>;
};

type C = React.FC<{ t: number; a: number; d: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const Dia: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <>
    <Ceu id={id} a="#5AA8E8" b="#D2EEFF" />
    <Sol x={880} y={380} r={80} t={t} c="#FFD54F" />
    <g transform={`translate(${t * 10},0)`}><Nuvem x={200} y={400} /><Nuvem x={760} y={540} s={0.8} /></g>
    <Morros y={1000} c="#8CC46A" amp={110} per={900} ph={0.8} />
    <Morros y={1080} c="#72B54C" amp={80} per={700} ph={2.3} line="#56923A" />
  </>
);
const Noite: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <>
    <Ceu id={id} a="#0E1838" b="#2B3E6E" />
    <Estrelas t={t} />
    <circle cx={820} cy={420} r={110} fill="#FFF4C2" /><circle cx={820} cy={420} r={180} fill="#FFF4C2" opacity={0.12} />
    <Morros y={1000} c="#22344F" amp={110} per={900} ph={0.8} />
    <Morros y={1080} c="#2A4630" amp={80} per={700} ph={2.3} />
  </>
);

/* 1 · "Correu notícia de um gaúcho / Lá da estância do paredão" */
const Noticia: C = ({ t, a }) => {
  const px = lerp(-120, 1180, clamp((t - a - 2.6) / 3.2));
  const Fofoca: React.FC<{ x: number; y: number; fala: Look; ouve: Look; s: number; at: number; txt: string }> = ({ x, y, fala, ouve, s, at, txt }) => (
    <g>
      <g transform={`translate(${x},${y})`}><Boneco t={t} look={fala} s={s} pose="cochicho" inclina={10} cara="canta" /></g>
      <g transform={`translate(${x + 200 * s},${y})`}><Boneco t={t + 0.5} look={ouve} s={s} cara={t > at + 0.6 ? 'espanto' : 'sorri'} flip /></g>
      {t > at && <g transform={`translate(${x + 60 * s},${y - 700 * s}) scale(${pop(t, at, 0.25) * s})`}><ellipse rx={130} ry={70} fill="#fff" stroke={OL} strokeWidth={6} /><path d="M-30,60 L-60,110 L10,66 Z" fill="#fff" stroke={OL} strokeWidth={6} /><text y={16} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={42} fill="#2B1D14">{txt}</text></g>}
    </g>
  );
  return (
    <Svg>
      <Dia t={t} id="t1" />
      <Paredao x={720} y={1110} s={0.9} />
      <Galpao x={180} y={1110} s={0.5} />
      <Chao c="#7FB04A" y={1110} />
      <Cerca x0={-40} x1={1120} y={1180} />
      <Fofoca x={110} y={G + 40} fala={PRENDA_C} ouve={PEAO_C} s={0.7} at={a + 0.5} txt="Psiu…" />
      <Fofoca x={640} y={G + 40} fala={GAITEIRO_C} ouve={PRENDA_C} s={0.7} at={a + 1.2} txt="Tu sabia?" />
      <Fofoca x={300} y={G + 190} fala={GURIA_C} ouve={LAURO_C} s={0.95} at={a + 1.9} txt="Bah!" />
      <g transform={`translate(${px},${G + 230})`}><Boneco t={t} look={PIA_C} s={0.85} correr={1} fase={t * 9} cara="ai" /></g>
      {[60, 980].map((tx, i) => <Tufo key={i} x={tx} y={1420} t={t} s={1.3} c="#5E8A34" />)}
    </Svg>
  );
};

/* 2 · "Tinha um cavalo tordilho negro / Foi mal domado, ficou redomão": o tordilho corcoveia sozinho na mangueira */
const Redomao: C = ({ t }) => {
  const pulo = Math.sin(t * 6);
  return (
    <Svg>
      <Dia t={t} id="t2" />
      <Chao c="#9BB85A" y={1110} />
      <ellipse cx={540} cy={1330} rx={520} ry={120} fill="#D9B07A" />
      <CavaloC x={560} y={G + 120 - Math.max(0, pulo) * 60} t={t} s={1.35} cor={TORD} crina="#15161A" manchas={MANCHA} galope={0.7} vel={7} rot={-22 * pulo} />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={420 + i * 90 + Math.sin(t * 5 + i) * 20} cy={G + 110 - ((t * 70 + i * 30) % 90)} rx={60} ry={28} fill="#D9B07A" opacity={0.5} />)}
      <Cerca x0={-40} x1={1120} y={1420} />
    </Svg>
  );
};

/* 3 · "Este gaúcho dono do pingo / Desafiava qualquer peão" */
const Desafio: C = ({ t }) => (
  <Svg>
    <Dia t={t} id="t3" />
    <Chao c="#7FB04A" y={1110} />
    <Cerca x0={-40} x1={1120} y={1180} />
    <CavaloC x={860} y={G + 40} t={t} s={0.9} cor={TORD} crina="#15161A" manchas={MANCHA} galope={0} rot={Math.sin(t * 3) * 3} />
    <g transform={`translate(560,${G + 90})`}><Boneco t={t} look={PEAO_C} s={1.05} pose="aponta" cara="ri" flip /></g>
    <Povo t={t} y={G + 170} n={3} x0={90} dx={140} s={0.75} />
  </Svg>
);

/* 4 · "Dava o tordilho negro de presente / Pra quem montasse sem cair no chão": laço de presente; o Lauro se apresenta */
const Presente: C = ({ t }) => {
  const vem = t >= L(7) - 0.2;
  return (
    <Svg>
      <Dia t={t} id="t4" />
      <Chao c="#7FB04A" y={1110} />
      <Cerca x0={-40} x1={1120} y={1180} />
      <CavaloC x={720} y={G + 80} t={t} s={1.15} cor={TORD} crina="#15161A" manchas={MANCHA} galope={0} laco />
      <g transform={`translate(${vem ? 330 : 220},${G + 120})`}><Boneco t={t} look={LAURO_C} s={1.0} pose={vem ? 'forca' : 'normal'} cara={vem ? 'ri' : 'sorri'} andar={vem ? 0 : 1} fase={t * 5} /></g>
    </Svg>
  );
};

/* 5 · "Saltei do lombo e gritei pro povo / Este será o último desafio": o tordilho corcoveia com o Lauro em cima */
const Montaria: C = ({ t }) => {
  const pulo = Math.sin(t * 7);
  return (
    <Svg>
      <Dia t={t} id="t5" />
      <Bandeirinhas y={560} t={t} />
      <Chao c="#9BB85A" y={1110} />
      <Povo t={t} y={1120} n={7} x0={40} dx={165} s={0.55} vibra />
      <Cerca x0={-40} x1={1120} y={1180} />
      <ellipse cx={540} cy={1360} rx={520} ry={110} fill="#D9B07A" />
      <Cavaleiro x={540} y={G + 140 - Math.max(0, pulo) * 60} t={t} s={1.0} galope={0.7} vel={7} rot={-22 * pulo} cara={t > L(9) ? 'canta' : 'espanto'} aceno={t > L(9) ? 1 : 0} />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={420 + i * 80 + Math.sin(t * 5 + i) * 20} cy={G + 130 - ((t * 70 + i * 30) % 90)} rx={60} ry={28} fill="#D9B07A" opacity={0.5} />)}
    </Svg>
  );
};

/* 6 · "Tordilho negro berrava na espora / Por vinte horas ninguém mais nos viu": some no horizonte e o dia vira noite */
const Sumiu: C = ({ t, a, d }) => {
  const k = clamp((t - a) / d);
  const noite = clamp((t - L(11)) / 2.2);
  const x = lerp(400, 1250, easeInOut(clamp((t - a) / 4)));
  const s = lerp(0.9, 0.35, clamp((t - a) / 4));
  return (
    <Svg>
      <Dia t={t} id="t6" />
      <rect width={1080} height={1920} fill="#0E1838" opacity={0.85 * noite} />
      {noite > 0.3 && <Estrelas t={t} />}
      <Chao c="#7FB04A" y={1110} />
      <rect x={-50} y={1110} width={1200} height={1000} fill="#0E1838" opacity={0.6 * noite} />
      <Cavaleiro x={x} y={1150 + (1 - s) * 40} t={t} s={s} galope={1} vel={9} cara="espanto" />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={x - 160 * s - i * 70} cy={1140 - i * 10} rx={90 * s + i * 20} ry={40 * s + i * 8} fill="#D9B07A" opacity={(0.5 - i * 0.12) * (1 - noite)} />)}
      <rect width={1080} height={1920} fill="#000" opacity={0} />
      {k < 0 && null}
    </Svg>
  );
};

/* 7 · "Dali a pouco ouviram um tropel / Olharam o campo, noite enluarada": o povo com velas procurando */
const Tropel: C = ({ t }) => (
  <Svg>
    <Noite t={t} id="t7" />
    <Chao c="#2E4A2E" y={1110} />
    <Povo t={t} y={G + 120} n={5} x0={110} dx={210} s={0.72} vela />
    <g opacity={clamp((t - L(13)) / 1.5)}><Cavaleiro x={900} y={1100} t={t} s={0.3} galope={0.5} vel={6} /></g>
  </Svg>
);

/* 8 · "Eu vinha vindo no tordilho negro / Feliz, saboreando uma marcha troteada" */
const Chegada: C = ({ t, a }) => {
  const x = lerp(1250, 600, easeOut(clamp((t - a) / 4.5)));
  return (
    <Svg>
      <Noite t={t} id="t8" />
      <Chao c="#2E4A2E" y={1110} />
      <Povo t={t} y={1150} n={6} x0={40} dx={180} s={0.55} vela vibra />
      <g transform={`translate(${x},${G + 130}) scale(-1,1)`}><Cavaleiro x={0} y={0} t={t} s={1.0} galope={x > 601 ? 0.45 : 0} vel={5} cara="ri" aceno={x < 700 ? 1 : 0} /></g>
      <g transform={`translate(${x + 300},${G + 200}) scale(-1,1)`}><CuscoC t={t} fase={t * 7} trote={x > 601 ? 1 : 0} s={0.8} /></g>
    </Svg>
  );
};

const ROT: [number, C][] = [[0, Noticia], [L(2) - 0.3, Redomao], [L(4) - 0.3, Desafio], [L(6) - 0.3, Presente], [J[0] - 0.1, Montaria], [L(10) - 0.3, Sumiu], [J[1] - 0.1, Tropel], [L(14) - 0.3, Chegada]];
const CAMS: [number, number, number, number][] = [[1.0, 1.08, 0, 20], [1.06, 1.14, 0, 0], [1.0, 1.1, 0, 0], [1.08, 1.0, 0, 0], [1.0, 1.1, 0, 20], [1.04, 1.0, 0, 0], [1.1, 1.0, 0, 0], [1.0, 1.1, 0, 20]];
const XF = 0.35;
const render = (k: number, t: number) => {
  const [a, Comp] = ROT[k];
  const d = (ROT[k + 1]?.[0] ?? DURATION_M04) - a;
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

export const Musica04: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < ROT.length && ROT[i + 1][0] <= t) i++;
  const k = clamp((t - ROT[i][0]) / XF);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <AbsoluteFill>{render(i - 1, t)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}>{render(i, t)}</AbsoluteFill>
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {t < 4.4 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', opacity: clamp((4.4 - t) / 0.4), fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ fontSize: 120, lineHeight: 0.95, color: '#fff', WebkitTextStroke: '18px #2B1D14', paintOrder: 'stroke fill', transform: `rotate(-3deg) scale(${pop(t, 0.05, 0.35)})` }}>TORDILHO<br /><span style={{ color: MUST }}>NEGRO</span></div>
        </div>
      )}
      <Onom t={t} at={L(2) + 0.6} dur={1.4} x={540} y={420} txt="IIIIH!" c="#fff" size={110} />
      <Onom t={t} at={L(6) + 0.8} dur={1.6} x={700} y={430} txt="PRESENTE!" c={MUST} size={100} />
      <Onom t={t} at={L(9) + 0.2} dur={1.6} x={540} y={400} txt="O ÚLTIMO DESAFIO!" c={MUST} size={78} />
      {t > L(11) - 0.2 && t < J[1] - 0.2 && <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#fff', WebkitTextStroke: '12px #2B1D14', paintOrder: 'stroke fill', opacity: Math.min(clamp((t - L(11) + 0.2) / 0.3), clamp((J[1] - 0.2 - t) / 0.3)) }}>⏳ {Math.min(20, Math.max(1, Math.round((t - L(11) + 0.2) / 3.2 * 20)))} HORAS…</div>}
      <Onom t={t} at={L(12) + 0.4} dur={1.5} x={540} y={420} txt="TROPEL!" c="#FFF4C2" size={110} />
      {t > 4.6 && t < 8.6 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 250, opacity: Math.min(clamp((t - 4.6) / 0.25), clamp((8.6 - t) / 0.3)), transform: `scale(${pop(t, 4.6, 0.3) * 0.92}) rotate(-1.5deg)` }}>
          <div style={{ textAlign: 'center', marginBottom: 10 }}><span style={{ background: MUST, color: '#2B1D14', border: '5px solid #2B1D14', borderRadius: 30, padding: '6px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 36 }}>🎵 PEDIDO DO @gvzero.48</span></div>
          <div style={{ borderRadius: 26, overflow: 'hidden', border: '5px solid #2B1D14', boxShadow: '7px 8px 0 #2B1D14' }}><Img src={staticFile('img/stories/pedido_m04/gvzero.png')} style={{ width: '100%', display: 'block' }} /></div>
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
      <Audio src={staticFile('audio/m04_musica.mp3')} />
      <Sequence from={Math.round((FIM + 0.15) * FPS)} durationInFrames={Math.round(5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1} /></Sequence>
      <Sequence from={Math.round((L(12) + 0.2) * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/galope.wav')} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
void Araucaria; void easeOut;

/* capa do Reels: o Lauro no tordilho negro corcoveando, com o povo vibrando */
export const CapaM04: React.FC = () => {
  const t = J[0] + 1.75;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: 'translate(0px,170px) scale(1.12)', transformOrigin: '50% 65%' }}><Montaria t={t} a={J[0] - 0.1} d={6} /></AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(12,20,50,.82) 0%, rgba(12,20,50,.3) 34%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 72%, rgba(20,12,8,.7) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🎵 BAH, QUE MÚSICA!</span>
        <div style={{ marginTop: 40, fontSize: 150, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '22px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 0 40px rgba(255,190,60,.55)' }}>TORDILHO<br /><span style={{ color: MUST }}>NEGRO</span></div>
        <div style={{ marginTop: 24, fontSize: 42, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill' }}>Será que ele cai do cavalo? 😱</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>A MÚSICA GAÚCHA <span style={{ color: MUST }}>ANIMADA</span></span>
        <div style={{ marginTop: 18, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '6px #2B1D14', paintOrder: 'stroke fill' }}>🙌 pedido do @gvzero.48</div>
      </div>
    </AbsoluteFill>
  );
};
