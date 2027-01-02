import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c11a/falas.json';
import falasYt from './data/t1c11a_yt/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 10 🅰️ "No Tablado" (A Prova de Laço) =======================
 * Abre na gaita que parou no meio da chula (pág. 10), com a Guria dando o susto nos 3 primeiros segundos; resumo do cap. 9 (inscrição e caneta),
 * "Vocês escolheram…" e título (fala 2); volta em ordem: a cuia com a Dona Cota, as três armadas do laço, o medo do Bento, a volta do herói,
 * o lenço do avô, a subida no tablado, a chula e a gaita que para (pág. 10 de novo, com a fala 1 repetida).
 * Molde: ReelT1C09A.tsx. Imagens do Muse em public/img/hq/t1c11a/qN.jpg (1408×1760). Coordenadas do "mundo" = slide 1080×1350. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C11A = E(18) + 1.8;
export const DUR_T1C11A_YT = falasYt[falasYt.length - 1].e + 1.8;
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; ate?: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[]; sepia?: boolean; extra?: (tg: number) => React.ReactNode };

const ABERTA = (t: number, y = 675): Cam => ({ t, x: 540, y, z: 0.7 });
// tempos medidos nas palavras do ElevenLabs (fala 2: "a gaita" 1,4 · "E vocês" 3,7 · "Rumo" 7,5 · "O Resultado" 9,7)
const TROCA = S(2) + 1.4, RESUMO_FIM = S(2) + 3.55, TAG = S(2) + 7.45, TIT = S(2) + 9.65;
const PA = E(5) - 0.45; // "PÁ!" final do Piá
const SEG = S(12) + 1.1, PRI = S(12) + 4.95; // "segundo lugar" e "Primeiro"
const OPA = S(17) + 1.15, OPB = S(17) + 3.6, COMENTA = S(17) + 6.2;

const T = TERRA;
const PAGS: Pg[] = [
  { n: 1, img: 1, ini: 0, cams: [{ t: 0, x: 460, y: 560, z: 0.95 }, { t: S(1) + 1.6, x: 440, y: 520, z: 1.05 }],
    bal: [{ id: 'g1', t: S(1), cx: 470, cy: 115, rx: 330, ry: 85, tip: [330, 330], size: 24, grito: true, txt: <>Bate palma, gente! <span style={{ color: T }}>Ele não vai parar!</span></> }],
    fx: [{ t: S(1) + 1.9, text: 'CLAP! CLAP!', x: 600, y: 300, size: 44, rot: 6, fill: MUST }] },
  { n: 2, img: 2, ini: E(2) + 0.2, cams: [ABERTA(0), { t: S(3) - 0.1, x: 360, y: 420, z: 1.05 }],
    bal: [{ id: 'c3', t: S(3), cx: 400, cy: 105, rx: 320, ry: 82, tip: [230, 300], size: 24, grito: true, txt: <>Pá, pá, pá! <span style={{ color: T }}>No compasso, guri!</span></> }],
    fx: [{ t: S(3) + 0.1, text: 'TOC! TOC!', x: 120, y: 1060, size: 46, rot: -8, fill: MUST }, { t: S(3) + 1.6, text: 'FIIIU!', x: 640, y: 300, size: 44, rot: 8, fill: GELO }] },
  { n: 3, img: 3, ini: S(4) - 0.4, cams: [ABERTA(0), { t: S(4) + 2.2, x: 560, y: 520, z: 1.0 }],
    bal: [{ id: 'x4', t: S(4), cx: 540, cy: 110, rx: 340, ry: 82, tip: [1100, -40], size: 24, grito: true, txt: <>A arquibancada <span style={{ color: T }}>virou a gaita!</span></> }],
    fx: [{ t: S(4) + 0.4, text: 'CLAP! CLAP! CLAP!', x: 380, y: 860, size: 44, rot: -5, fill: MUST }] },
  { n: 4, img: 4, ini: S(5) - 1.2, cams: [ABERTA(0), { t: S(5) - 0.1, x: 560, y: 430, z: 1.0 }, { t: S(6) - 0.05, x: 560, y: 560, z: 0.9 }],
    bal: [
      { id: 'p5', t: S(5), ate: S(6) - 0.05, cx: 360, cy: 120, rx: 200, ry: 78, tip: [470, 230], size: 30, grito: true, txt: <>…E <span style={{ color: T }}>PÁ!</span></> },
      { id: 'l6', t: S(6), cx: 720, cy: 120, rx: 300, ry: 80, tip: [1150, 520], size: 24, grito: true, txt: <>Esse é o <span style={{ color: T }}>meu sobrinho!</span></> },
    ],
    fx: [{ t: PA, text: 'PÁ!', x: 700, y: 640, size: 80, rot: -10, fill: MUST }] },
  { n: 5, img: 5, ini: S(7) - 1.3, cams: [ABERTA(0), { t: S(7) - 0.1, x: 400, y: 430, z: 1.05 }, { t: S(8) - 0.05, x: 640, y: 470, z: 1.05 }],
    bal: [
      { id: 'b7', t: S(7), ate: S(8) - 0.05, cx: 380, cy: 105, rx: 320, ry: 82, tip: [330, 260], size: 22, txt: <>Eu não consigo, Piá. <span style={{ color: T }}>Minhas pernas não param.</span></> },
      { id: 'p8', t: S(8), cx: 680, cy: 110, rx: 330, ry: 92, tip: [700, 360], size: 21, txt: <>O meu vô dizia: quem cai, levanta. <span style={{ color: T }}>E tu nem caiu ainda.</span></> },
    ] },
  { n: 6, img: 6, ini: S(9) - 0.6, cams: [ABERTA(0), { t: S(9) + 1.8, x: 500, y: 600, z: 0.95 }],
    bal: [{ id: 'x9', t: S(9), cx: 540, cy: 105, rx: 300, ry: 78, tip: [1100, -40], size: 24, grito: true, txt: <>Bento, do <span style={{ color: T }}>CTG Querência!</span></> }],
    fx: [{ t: S(9) + 0.6, text: 'TAC TAC!', x: 560, y: 1080, size: 44, rot: -6, fill: MUST }] },
  { n: 7, img: 7, ini: S(10) - 2.7, cams: [ABERTA(0), { t: S(10) - 0.1, x: 720, y: 450, z: 1.05 }, { t: S(11) - 0.05, x: 420, y: 470, z: 1.05 }],
    bal: [
      { id: 'c10', t: S(10), ate: S(11) - 0.05, cx: 700, cy: 105, rx: 330, ry: 88, tip: [860, 330], size: 22, txt: <>Eu não aguento ver resultado. <span style={{ color: T }}>Vou pro acampamento.</span></> },
      { id: 'g11', t: S(11), cx: 400, cy: 110, rx: 250, ry: 74, tip: [500, 400], size: 24, txt: <>Mas, <span style={{ color: T }}>Dona Cota…!</span></> },
    ] },
  { n: 8, img: 8, ini: S(12) - 1.3, cams: [ABERTA(0), { t: S(12) - 0.1, x: 540, y: 600, z: 0.9 }, { t: SEG + 0.7, x: 540, y: 560, z: 0.92 }, { t: PRI, x: 540, y: 540, z: 0.92 }],
    bal: [{ id: 'x12', t: S(12), cx: 540, cy: 115, rx: 400, ry: 100, tip: [1100, -40], size: 21, grito: true, txt: <>Chula mirim… segundo lugar: <span style={{ color: T }}>Piá, do CTG Mate Amargo!</span> Primeiro: Bento, do CTG Querência!</> }],
    fx: [{ t: SEG + 0.9, text: 'PRATA!', x: 380, y: 720, size: 56, rot: -8, fill: '#D8DCE2' }, { t: PRI + 0.6, text: 'OURO!', x: 120, y: 520, size: 50, rot: 6, fill: MUST }] },
  { n: 9, img: 9, ini: S(13) - 1.5, cams: [ABERTA(0), { t: S(13) - 0.1, x: 640, y: 420, z: 1.0 }, { t: S(14) - 0.05, x: 420, y: 400, z: 1.0 }],
    bal: [
      { id: 'b13', t: S(13), ate: S(14) - 0.05, cx: 840, cy: 360, rx: 230, ry: 120, tip: [620, 230], size: 21, txt: <>Tu dançou sem música… <span style={{ color: T }}>Eu tava morrendo de medo.</span></> },
      { id: 'p14', t: S(14), cx: 330, cy: 105, rx: 280, ry: 76, tip: [470, 220], size: 24, txt: <>Eu também, Bento. <span style={{ color: T }}>Eu também.</span></> },
    ],
    extra: () => <div style={{ position: 'absolute', left: 930, top: 180, width: 160, height: 320, background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(255,170,90,.0))' }} /> },
  { n: 10, img: 10, ini: S(15) - 1.5, cams: [ABERTA(0), { t: S(15) - 0.1, x: 480, y: 430, z: 1.0 }, { t: S(16) - 0.05, x: 300, y: 500, z: 1.15 }],
    bal: [
      { id: 'e15', t: S(15), ate: S(16) - 0.05, cx: 560, cy: 110, rx: 330, ry: 82, tip: [290, 300], size: 23, txt: <>Vem comemorar no nosso galpão! <span style={{ color: T }}>Tem churrasco!</span></> },
      { id: 'p16', t: S(16), cx: 360, cy: 120, rx: 260, ry: 80, tip: [130, 380], size: 24, txt: <>A Dona Cota… <span style={{ color: T }}>ela nem sabe!</span></> },
    ] },
];
for (const p of PAGS) {
  const k0 = H / CH;
  for (const c of p.cams) {
    if (c.z < 1) continue;
    const b = p.bal.find((x) => x.t >= c.t - 0.05 && x.t - c.t < 0.6);
    if (!b) continue;
    const hw = W / 2 / (k0 * c.z), up = (H / 2 - 270) / (k0 * c.z);
    c.x = Math.min(Math.max(c.x, b.cx + b.rx + 30 - hw), b.cx - b.rx - 30 + hw);
    c.y = Math.min(c.y, b.cy - b.ry * 1.25 - 10 + up);
  }
}
const CARD = S(17) - 0.5;
const fimPag = (i: number) => (i === 0 ? S(2) + 0.2 : i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

const NARR: { a: number; b: number; txt: string; nota?: boolean }[] = [
  { a: S(4) + 2.3, b: S(5) - 1.25, txt: 'CHULA: dança de sapateio em volta de uma lança deitada no chão, sem encostar nela', nota: true },
  { a: S(7) - 1.25, b: S(7) + 0.8, txt: 'Atrás do tablado…' },
  { a: S(10) - 2.6, b: S(10) - 0.2, txt: 'A hora do resultado' },
  { a: S(15) - 1.45, b: S(15) + 0.5, txt: 'E agora…' },
]
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const camAt = (cams: Cam[], t: number) => {
  let c = cams[0];
  for (let i = 1; i < cams.length; i++) {
    const a = cams[i - 1], b = cams[i];
    if (t < b.t) break;
    const k = ease(Math.min(1, (t - b.t) / 0.7));
    c = { t: b.t, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
    if (k < 1) break;
  }
  // deriva lenta (respiração) dentro do plano
  return { ...c, z: c.z * (1 + 0.012 * Math.sin(t * 0.7)) };
};

const Pagina: React.FC<{ p: Pg; tg: number }> = ({ p, tg }) => {
  const t = tg - p.ini;
  const k0 = H / CH;
  const c = camAt(p.cams.map((x, i) => (i === 0 && x.t === 0 ? x : { ...x, t: x.t - p.ini })), t);
  const punch = (p.fx || []).reduce((acc, f) => { const d = tg - f.t; return d >= 0 && d < 0.35 ? acc + 0.05 * Math.sin((d / 0.35) * Math.PI) : acc; }, 0);
  const z = c.z * (1 + punch);
  const s = k0 * z;
  const tx = W / 2 - c.x * s, ty = H / 2 - c.y * s;
  const shake = punch > 0 ? Math.sin(tg * 90) * 6 : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c11a/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c11a/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
        {p.extra && p.extra(tg)}
        {p.bal.filter((b) => tg >= b.t - 0.05 && tg < (b.ate ?? 1e9)).map((b) => {
          const d = tg - (b.t - 0.05);
          const sc = interpolate(d, [0, 0.12, 0.22], [0.2, 1.08, 1], { extrapolateRight: 'clamp' });
          return (
            <div key={b.id} style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: `${b.cx}px ${b.cy}px`, transform: `scale(${sc})` }}>
              <Balao id={b.id} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} tip={b.tip} size={b.size} grito={b.grito}>{b.txt}</Balao>
            </div>
          );
        })}
        {(p.fx || []).filter((f) => tg >= f.t).map((f, i) => {
          const d = tg - f.t;
          const sc = interpolate(d, [0, 0.1, 0.2], [0.3, 1.2, 1], { extrapolateRight: 'clamp' });
          return (
            <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: `${f.x + 80}px ${f.y + 30}px`, transform: `scale(${sc})` }}>
              <Sfx text={f.text} x={f.x} y={f.y} size={f.size} rot={f.rot} fill={f.fill} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Recordatorio: React.FC<{ tg: number }> = ({ tg }) => {
  const r = NARR.find((x) => tg >= x.a && tg < x.b);
  if (!r) return null;
  const o = Math.min(1, (tg - r.a) / 0.2, (r.b - tg) / 0.2);
  const emo = r.txt.startsWith('🎄');
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: r.nota ? 1520 : 1470, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ background: r.nota ? 'rgba(20,14,10,.88)' : MUST, color: r.nota ? GELO : INK, border: `${r.nota ? 4 : 6}px solid ${r.nota ? MUST : INK}`, borderRadius: r.nota ? 14 : 0, boxShadow: r.nota ? 'none' : `7px 8px 0 ${INK}`, padding: r.nota ? '10px 18px' : '14px 24px', fontFamily: 'Montserrat', fontWeight: r.nota ? 800 : 900, fontSize: r.nota ? 28 : 40, lineHeight: 1.2, textTransform: r.nota ? 'none' : 'uppercase', textAlign: 'center' }}>
        {emo ? <><span style={{ fontFamily: EMOJI }}>🎄</span>{r.txt.slice(2)}</> : r.nota ? <><span style={{ fontFamily: EMOJI }}>💬</span> <span style={{ color: MUST }}>{r.txt.split(':')[0]}</span>{r.txt.slice(r.txt.indexOf(':'))}</> : r.txt}
      </div>
    </div>
  );
};

// resumo do capítulo anterior (começo da fala 2), com as páginas 9 e 10 do cap. 10
const Resumo: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(2) - 0.25, b = RESUMO_FIM + 0.25, troca = TROCA;
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < troca ? 9 : 10;
  const d = tg - (tg < troca ? a : troca);
  const k = interpolate(tg, [troca - 0.15, troca, troca + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c10a/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 9 ? <>O Piá subiu no tablado pra dançar a chula…</> : <>…e a gaita <span style={{ color: MUST }}>PAROU!</span></>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// comentários reais de quem votou 🅰️ no cap. 10 (recortes dos prints do Instagram e do TikTok do usuário)
const COMENTS = [
  { src: 'benicio', top: 650, left: 40, w: 900, rot: -3, bg: '#22242B' },
  { src: 'p', top: 860, left: 130, w: 900, rot: 2, bg: '#ffffff' },
  { src: 'jullya', top: 1080, left: 60, w: 860, rot: -2, bg: '#22242B' },
]

const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const a = RESUMO_FIM - 0.1, b = E(2) + 0.2;
  const o = interpolate(tg, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [a + 0.2, a + 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tgi = interpolate(tg, [TAG, TAG + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ti = interpolate(tg, [TIT, TIT + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, backgroundColor: INK }}>
      <Img src={staticFile('img/hq/t1c11a/q3.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${0.4 + 0.2 * ti}) blur(${3 - 2 * ti}px)` }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban * (1 - tgi), transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: AZUL, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span><br />CONTINUAR SEM MÚSICA!
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = a + 0.6 + i * 0.45;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [TAG - 0.3, TAG], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: c.bg, borderRadius: 26, padding: '10px 14px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c11/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: VERM, border: `5px solid ${GELO}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: '#fff', borderRadius: 30 }}>
          <span style={{ fontFamily: EMOJI }}>🏅</span> A HORA DA VERDADE
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 11
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 104, lineHeight: 1, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [TIT, TIT + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        O<br /><span style={{ color: MUST }}>RESULTADO</span>
      </div>
    </div>
  );
};

const Opcao: React.FC<{ letra: string; cor: string; children: React.ReactNode; o: number }> = ({ letra, cor, children, o }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: GELO, border: `7px solid ${INK}`, borderRadius: 28, padding: '22px 28px', boxShadow: `9px 10px 0 ${INK}`, opacity: o, transform: `translateX(${(1 - o) * 200}px) scale(${0.9 + 0.1 * o})` }}>
    <div style={{ flex: 'none', width: 116, height: 116, borderRadius: 60, background: cor, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 72, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill' }}>{letra}</div>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, lineHeight: 1.1, color: INK }}>{children}</div>
  </div>
);
const Seguir: React.FC<{ tg: number; yt?: boolean }> = ({ tg, yt }) => {
  const a = S(18) - 0.15, clique = S(18) + 0.55;
  const o = interpolate(tg, [a, a + 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const feito = tg >= clique;
  const toque = interpolate(tg, [clique - 0.5, clique - 0.1, clique, clique + 0.15], [60, 0, -8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulso = 1 + 0.08 * Math.max(0, Math.sin(((tg - clique) / 0.3) * Math.PI)) * (tg >= clique && tg < clique + 0.3 ? 1 : 0);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1420, opacity: o, transform: `translateY(${(1 - o) * 40}px)`, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: GELO, border: `6px solid ${INK}`, borderRadius: 30, padding: '16px 22px', boxShadow: `8px 9px 0 ${INK}` }}>
        <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, color: INK, lineHeight: 1.1 }}>{yt ? 'TE INSCREVE NO' : 'SEGUE O'}<br />BAH, TU SABIA?</div>
        <div style={{ position: 'relative', background: feito ? '#E8E8E8' : (yt ? '#FF0000' : '#1877F2'), color: feito ? INK : '#fff', borderRadius: 18, padding: '16px 28px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, transform: `scale(${pulso})`, border: `4px solid ${INK}` }}>
          {yt ? (feito ? 'Inscrito ✓' : 'Inscrever-se') : (feito ? 'Seguindo ✓' : 'Seguir')}
          <span style={{ position: 'absolute', right: -16, bottom: -54, fontSize: 64, fontFamily: EMOJI, transform: `translateY(${toque}px)`, opacity: tg < clique + 0.8 ? 1 : 0 }}>👆</span>
        </div>
      </div>
    </div>
  );
};

const CardFinal: React.FC<{ tg: number; yt?: boolean }> = ({ tg, yt }) => {
  const t = tg - CARD;
  const ap = (a: number) => interpolate(t, [a, a + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const k = 1.0 + 0.5 * interpolate(t, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: INK, opacity: ap(0) }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '640px 1500px', transform: `scale(${k})` }}>
        <Img src={staticFile('img/hq/t1c11a/q10.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.38) blur(2px)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 11
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E <span style={{ color: MUST }}>AGORA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 680, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(OPA - CARD)}>Comemorar com os gêmeos</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(OPB - CARD)}>Correr contar pra Dona Cota</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: ap(COMENTA - CARD), transform: `scale(${0.85 + 0.15 * ap(COMENTA - CARD)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até quarta, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O último capítulo sai na quinta!</div>
      </div>
      <Seguir tg={tg} yt={yt} />
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number; dur?: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ at: S(1) + 1.6 + i * 0.27, name: 'passo', vol: 0.4 })),
  { at: S(2) - 0.35, name: 'scratch', vol: 0.45 }, { at: TROCA, name: 'whoosh', vol: 0.35 }, { at: TROCA + 0.1, name: 'erro', vol: 0.35 }, { at: RESUMO_FIM - 0.1, name: 'whoosh', vol: 0.35 },
  ...[0, 1, 2].map((i) => ({ at: RESUMO_FIM + 0.5 + i * 0.45, name: 'pop', vol: 0.3 })),
  { at: TAG, name: 'chocalho', vol: 0.3 }, { at: TIT, name: 'boom', vol: 0.3 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ at: S(3) + i * 0.54, name: 'passo', vol: 0.45 })),
  { at: S(3) + 1.6, name: 'apito', vol: 0.2 },
  { at: S(4) - 0.3, name: 'aplauso', vol: 0.3, dur: 4 }, ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ({ at: S(4) + i * 0.27, name: 'passo', vol: 0.35 })),
  { at: PA, name: 'boom', vol: 0.45 }, { at: PA + 0.05, name: 'aplauso', vol: 0.45 },
  { at: S(7) - 1.3, name: 'vento', vol: 0.12 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ at: S(9) - 0.5 + i * 0.4, name: 'passo', vol: 0.3 })), { at: E(9) + 0.3, name: 'aplauso', vol: 0.3 },
  { at: S(10) - 2.6, name: 'tictac', vol: 0.3 }, { at: S(11) + 0.6, name: 'ganido', vol: 0.25 },
  { at: S(12) - 1.0, name: 'riser', vol: 0.3 }, { at: S(12) + 0.6, name: 'tictac', vol: 0.3 }, { at: SEG + 0.9, name: 'plim', vol: 0.45 }, { at: SEG + 1.0, name: 'aplauso', vol: 0.45 },
  { at: PRI + 0.6, name: 'ding', vol: 0.4 }, { at: PRI + 0.7, name: 'aplauso', vol: 0.35 },
  { at: S(14) + 0.6, name: 'sino', vol: 0.15 },
  { at: S(15) - 1.4, name: 'fogo', vol: 0.15 }, { at: E(16) + 0.2, name: 'riser', vol: 0.25 },
  { at: CARD, name: 'whoosh', vol: 0.4 }, { at: OPA, name: 'ding', vol: 0.4 }, { at: OPB, name: 'ding', vol: 0.4 }, { at: COMENTA, name: 'pop', vol: 0.5 },
  { at: S(18) - 0.15, name: 'whoosh', vol: 0.35 }, { at: S(18) + 0.55, name: 'pop', vol: 0.5 }, { at: S(18) + 0.6, name: 'plim', vol: 0.4 },
]

export const ReelT1C11A: React.FC<{ yt?: boolean }> = ({ yt }) => {
  const fr = useCurrentFrame();
  const tg = fr / FPS_R;
  const vis = PAGS.map((p, i) => ({ p, i })).filter(({ p, i }) => tg >= p.ini && tg < fimPag(i) + 0.35);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {vis.map(({ p }) => {
        const d = tg - p.ini;
        const entra = p.n === 1 ? 0 : interpolate(d, [0, 0.35], [W, 0], { extrapolateRight: 'clamp', easing: ease });
        return (
          <AbsoluteFill key={p.n} style={{ transform: `translateX(${entra}px)` }}>
            <Pagina p={p} tg={tg} />
          </AbsoluteFill>
        );
      })}
      {tg > S(2) - 0.3 && tg < RESUMO_FIM + 0.3 && <Resumo tg={tg} />}
      {tg > RESUMO_FIM - 0.2 && tg < E(2) + 0.3 && <Capa tg={tg} />}
      <Recordatorio tg={tg} />
      {tg >= CARD && <CardFinal tg={tg} yt={yt} />}
      <div style={{ position: 'absolute', right: 40, top: 200, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 24, color: GELO, opacity: 0.85, textShadow: '0 2px 6px rgba(0,0,0,.8)' }}>
        BAH, TU SABIA? · HQ
      </div>
      <Audio src={staticFile(yt ? 'audio/t1c11a_yt_voz.wav' : 'audio/t1c11a_voz.wav')} />
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={(f) => { const t = f / FPS_R; return 0.065 * (t < S(6) - 0.2 ? 0 : 1) * (t > S(10) - 2.7 && t < SEG + 0.9 ? 0.5 : 1); }} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.dur ?? (s.name === 'grilos' || s.name === 'tictac' ? 2.5 : s.name === 'chuva' ? 3.5 : 4)) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.dur ? (f: number) => s.vol * interpolate(f, [s.dur! * FPS_R - 9, s.dur! * FPS_R], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
