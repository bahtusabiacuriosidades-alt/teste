import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c06b/falas.json';
import falasYt from './data/t1c06b_yt/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 6 🅱️ "O Segredo da Dona Cota" =======================
 * Abre com o recorte de jornal (pág. 8, versão com raios) e o dilema nos 3 primeiros segundos; depois resumo do cap. 5,
 * "Vocês escolheram…" e título (tudo na fala 2 do Lauro); volta em ordem (págs. 1 a 7), reencontra o recorte
 * (pág. 8b, versão calma, com a fala 1 repetida) e corta na Dona Cota na porta (pág. 9). Molde: ReelT1C05B.tsx.
 * Imagens do Muse em public/img/hq/t1c06b/qN.jpg (1408×1760, sem faixa; originais em orig/).
 * Coordenadas do "mundo" = slide 1080×1350. Câmera {x, y, z}. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C06B = E(17) + 1.8;
// versão YouTube Shorts: fala 17 "E já te inscreve…" (reaproveitada do cap. 5) e botão vermelho
export const DUR_T1C06B_YT = falasYt[falasYt.length - 1].e + 1.8;

const topo = (_n: number | string) => 0;
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number | string; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[] };

const ABERTA = (t: number, y = 675): Cam => ({ t, x: 540, y, z: 0.7 });
const R2 = (o: number) => S(2) + o / 1.1; // tempo dentro da fala 2 (áudio original acelerado 1,1x)
const RESUMO_FIM = R2(5.15), TAG = R2(9.26), TIT = R2(11.69);
const VOLTA = E(13) + 0.6; // a fala 1 da Guria se repete aqui, já na pág. 8b

const GURIA1 = <>A Dona Cota <span style={{ color: TERRA }}>caiu na final</span>… e nunca mais dançou?!</>;
const PAGS: Pg[] = [
  { n: 1, img: 8, ini: 0, cams: [{ t: 0, x: 540, y: 600, z: 0.92 }, { t: S(1) + 2.0, x: 552, y: 760, z: 1.3 }],
    bal: [{ id: 'q8a', t: S(1), cx: 540, cy: 100, rx: 330, ry: 74, tip: [420, 210], size: 25, grito: true, txt: GURIA1 }] },
  { n: 2, img: 1, ini: RESUMO_FIM + 0.1, cams: [ABERTA(0), { t: S(3) - 0.1, x: 400, y: 380, z: 1.1 }, { t: S(4) - 0.05, x: 700, y: 420, z: 1.1 }],
    bal: [
      { id: 'q1a', t: S(3), cx: 320, cy: 165, rx: 250, ry: 78, tip: [410, 300], size: 22, txt: <>Calma, peões! Antes de acusar, a gente segue as <span style={{ color: TERRA }}>pegadas</span>.</> },
      { id: 'q1b', t: S(4), cx: 820, cy: 290, rx: 215, ry: 74, tip: [690, 420], size: 22, txt: 'Pois eu vou junto. Quero ver a cara do ladrão!' },
    ] },
  { n: 3, img: 2, ini: S(5) - 0.45, cams: [ABERTA(0), { t: S(5) - 0.1, x: 330, y: 760, z: 1.1 }, { t: S(6) - 0.05, x: 620, y: 420, z: 1.0 }],
    bal: [
      { id: 'q2a', t: S(5), cx: 230, cy: 690, rx: 200, ry: 72, tip: [330, 800], size: 22, txt: <>Pegada de <span style={{ color: TERRA }}>cachorro</span>… arrastando uma lança?</> },
      { id: 'q2b', t: S(6), cx: 590, cy: 300, rx: 235, ry: 80, tip: [620, 460], size: 22, txt: 'Tio… a gente conhece algum cachorro bagunceiro?' },
    ] },
  { n: 4, img: 3, ini: S(7) - 0.45, cams: [ABERTA(0), { t: S(7) - 0.1, x: 400, y: 380, z: 1.0 }, { t: S(7) + 1.8, x: 880, y: 520, z: 1.2 }],
    bal: [{ id: 'q3a', t: S(7), cx: 230, cy: 130, rx: 205, ry: 72, tip: [330, 260], size: 22, txt: <><i>Shhh…</i> tem alguém roncando ali dentro.</> }],
    fx: [{ t: S(7) - 0.4, text: 'NHÉÉÉC', x: 760, y: 1080, size: 40, rot: -6, fill: MUST }, { t: S(7) + 1.9, text: 'ZZZ…', x: 830, y: 420, size: 54, rot: -10, fill: GELO }] },
  { n: 5, img: 4, ini: S(8) - 0.9, cams: [ABERTA(0), { t: S(8) - 0.75, x: 330, y: 800, z: 1.4 }, { t: S(8) + 0.5, x: 640, y: 520, z: 0.95 }, { t: S(9) - 0.05, x: 420, y: 420, z: 1.05 }],
    bal: [
      { id: 'q4a', t: S(8), cx: 860, cy: 300, rx: 150, ry: 70, tip: [790, 520], size: 34, grito: true, txt: 'CUSCO!' },
      { id: 'q4b', t: S(9), cx: 290, cy: 185, rx: 230, ry: 75, tip: [440, 330], size: 22, txt: <><span style={{ color: TERRA }}>Bah</span>… o ladrão era da casa.</> },
    ],
    fx: [{ t: S(8) - 0.7, text: 'ZZZ…', x: 120, y: 560, size: 50, rot: -10, fill: GELO }] },
  { n: 6, img: 5, ini: S(10) - 0.5, cams: [ABERTA(0), { t: S(10) - 0.1, x: 380, y: 330, z: 1.05 }, { t: S(11) - 0.05, x: 720, y: 300, z: 1.05 }, { t: E(11) + 0.1, x: 540, y: 640, z: 0.8 }],
    bal: [
      { id: 'q5a', t: S(10), cx: 260, cy: 150, rx: 220, ry: 72, tip: [380, 265], size: 22, txt: 'Foi mal, Bento. Te acusei sem prova.' },
      { id: 'q5b', t: S(11), cx: 800, cy: 112, rx: 235, ry: 74, tip: [680, 205], size: 22, txt: <>Tá desculpado. Mas na <span style={{ color: TERRA }}>chula</span> eu te ganho igual!</> },
    ] },
  { n: 7, img: 6, ini: S(12) - 0.5, cams: [ABERTA(0), { t: S(12) - 0.1, x: 420, y: 380, z: 1.05 }, { t: S(12) + 1.9, x: 600, y: 950, z: 1.3 }],
    bal: [{ id: 'q6a', t: S(12), cx: 300, cy: 140, rx: 240, ry: 75, tip: [400, 300], size: 22, txt: <>Gente… o Cusco tava dormindo em cima de um <span style={{ color: TERRA }}>baú</span>.</> }] },
  { n: 8, img: 7, ini: S(13) - 0.5, cams: [ABERTA(0), { t: S(13) - 0.1, x: 600, y: 720, z: 1.1 }, { t: S(13) + 1.6, x: 520, y: 860, z: 1.5 }],
    bal: [{ id: 'q7a', t: S(13), cx: 830, cy: 640, rx: 200, ry: 75, tip: [570, 760], size: 22, txt: <>Um sapato de prenda… com o salto <span style={{ color: TERRA }}>quebrado</span>.</> }] },
  { n: 9, img: '8b', ini: VOLTA - 0.35, cams: [ABERTA(0), { t: VOLTA, x: 470, y: 560, z: 0.9 }, { t: S(14) - 0.05, x: 760, y: 420, z: 1.05 }, { t: E(14) + 0.1, x: 540, y: 820, z: 1.3 }],
    bal: [
      { id: 'q8r', t: VOLTA, cx: 300, cy: 120, rx: 235, ry: 70, tip: [380, 260], size: 22, grito: true, txt: GURIA1 },
      { id: 'q8b', t: S(14), cx: 780, cy: 225, rx: 255, ry: 78, tip: [800, 300], size: 22, txt: <>Minha vó fala dessa final. Diz que ela era <span style={{ color: TERRA }}>a melhor de todas</span>.</> },
    ] },
  { n: 10, img: 9, ini: S(15) - 0.6, cams: [ABERTA(0), { t: S(15) - 0.45, x: 660, y: 430, z: 1.15 }, { t: E(15) + 0.2, x: 540, y: 700, z: 0.8 }],
    bal: [{ id: 'q9a', t: S(15), cx: 660, cy: 140, rx: 250, ry: 78, tip: [700, 380], size: 23, grito: true, txt: <>Quem mandou mexer nas <span style={{ color: TERRA }}>minhas coisas</span>?</> }],
    fx: [{ t: E(15) + 0.15, text: 'TCHAN!', x: 380, y: 1120, size: 64, rot: -6, fill: MUST }] },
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
const CARD = S(16) - 0.5;
const fimPag = (i: number) => (i === 0 ? S(2) + 0.2 : i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

const NARR: { a: number; b: number; txt: string }[] = [
  { a: E(2) + 0.25, b: S(3) + 1.6, txt: 'Um pouco antes…' },
];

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
  const top = topo(p.img), hImg = CH - top;
  const k0 = H / hImg;
  const c = camAt(p.cams.map((x, i) => (i === 0 && x.t === 0 ? x : { ...x, t: x.t - p.ini })), t);
  // punch nas onomatopeias
  const punch = (p.fx || []).reduce((acc, f) => { const d = tg - f.t; return d >= 0 && d < 0.35 ? acc + 0.05 * Math.sin((d / 0.35) * Math.PI) : acc; }, 0);
  const z = c.z * (1 + punch);
  const s = k0 * z;
  const tx = W / 2 - c.x * s, ty = H / 2 - c.y * s;
  const shake = punch > 0 ? Math.sin(tg * 90) * 6 : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c06b/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c06b/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: top, width: CW, height: hImg, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
        {p.bal.filter((b) => tg >= b.t - 0.05).map((b) => {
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
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1470, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, lineHeight: 1.15, textTransform: 'uppercase', textAlign: 'center' }}>{r.txt}</div>
    </div>
  );
};

// resumo do capítulo anterior (começo da fala 2), com as páginas do cap. 5
const Resumo: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(2) - 0.25, b = RESUMO_FIM + 0.25, troca = R2(3.2);
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < troca ? 5 : 9;
  const d = tg - (tg < troca ? a : troca);
  const k = interpolate(tg, [troca - 0.15, troca, troca + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c05b/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 5 ? <>A lança da <span style={{ color: MUST }}>chula</span> sumiu…</> : <>…e o Piá <span style={{ color: MUST }}>acusou</span> os gêmeos!</>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// comentários reais de quem votou 🅱️ no cap. 5 (recortes dos prints do usuário: TikTok e Instagram)
const COMENTS = [
  { src: 'kauany', top: 610, left: 50, w: 600, rot: -3 },
  { src: 'titia', top: 850, left: 400, w: 560, rot: 3 },
  { src: 'carranderson', top: 1090, left: 110, w: 470, rot: -2 },
];

// "Vocês escolheram…" + título (resto da fala 2), sobre a pág. 1 escurecida
const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const a = RESUMO_FIM - 0.1, b = E(2) + 0.2;
  const o = interpolate(tg, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [a + 0.2, a + 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tgi = interpolate(tg, [TAG, TAG + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ti = interpolate(tg, [TIT, TIT + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pata = interpolate(tg, [a + 0.5, TAG - 0.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, backgroundColor: INK }}>
      <Img src={staticFile('img/hq/t1c06b/q2.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.4) blur(3px)' }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban * (1 - tgi * 0.0), transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅱️</span><br />INVESTIGAR AS PEGADAS!
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = a + 0.6 + i * 0.5;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [TAG - 0.3, TAG], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: '#fff', borderRadius: 26, padding: '8px 12px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c5/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 140 + i * 180, top: 1500 - i * 60 - (i % 2) * 40, fontSize: 80, fontFamily: EMOJI, opacity: pata > i / 5 ? 1 - tgi : 0, transform: `rotate(${-20 + i * 8}deg)` }}>🐾</div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 6
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 104, lineHeight: 1, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [TIT, TIT + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        O SEGREDO<br />DA <span style={{ color: MUST }}>DONA COTA</span>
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
// chamada final pra seguir (pedido do usuário, 15/12): fala do Lauro + botão Seguir → Seguindo ✓
const Seguir: React.FC<{ tg: number; yt?: boolean }> = ({ tg, yt }) => {
  const a = S(17) - 0.15, clique = S(17) + 1.0;
  const o = interpolate(tg, [a, a + 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const feito = tg >= clique;
  const toque = interpolate(tg, [clique - 0.5, clique - 0.1, clique, clique + 0.15], [60, 0, -8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulso = 1 + 0.08 * Math.max(0, Math.sin(((tg - clique) / 0.3) * Math.PI)) * (tg >= clique && tg < clique + 0.3 ? 1 : 0);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1420, opacity: o, transform: `translateY(${(1 - o) * 40}px)`, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: GELO, border: `6px solid ${INK}`, borderRadius: 30, padding: '16px 22px', boxShadow: `8px 9px 0 ${INK}` }}>
        <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, color: INK, lineHeight: 1.1 }}>{yt ? 'TE INSCREVE NO' : 'SEGUE O'}<br />BAH, TU SABIA? <span style={{ fontFamily: EMOJI }}>🤠</span></div>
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
  return (
    <AbsoluteFill style={{ backgroundColor: INK, opacity: ap(0) }}>
      <Img src={staticFile('img/hq/t1c06b/q9.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32) blur(4px)', transform: `scale(${1.1 + t * 0.01})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 6
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E <span style={{ color: MUST }}>AGORA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 680, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(1.75)}>Convencer a Dona Cota a ir ao rodeio</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(4.95)}>Preparar uma surpresa pra ela</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: ap(7.4), transform: `scale(${0.85 + 0.15 * ap(7.4)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até sexta, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O capítulo 7 sai no sábado!</div>
      </div>
      <Seguir tg={tg} yt={yt} />
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  { at: 0.05, name: 'boom', vol: 0.45 }, { at: S(1) + 0.2, name: 'riser', vol: 0.2 },
  { at: S(2) - 0.35, name: 'scratch', vol: 0.45 }, { at: R2(3.2), name: 'whoosh', vol: 0.35 }, { at: RESUMO_FIM - 0.1, name: 'whoosh', vol: 0.35 },
  ...[0, 1, 2].map((i) => ({ at: RESUMO_FIM + 0.5 + i * 0.5, name: 'pop', vol: 0.3 })),
  { at: TAG, name: 'plim', vol: 0.35 }, { at: TIT, name: 'boom', vol: 0.3 },
  { at: S(5) - 0.3, name: 'patinhas', vol: 0.3 },
  { at: S(7) - 0.4, name: 'toin', vol: 0.15 }, { at: S(7) + 1.9, name: 'grilos', vol: 0.2 },
  { at: S(8) - 0.05, name: 'boom', vol: 0.4 }, { at: S(9) + 0.1, name: 'boing', vol: 0.3 },
  { at: E(11) + 0.1, name: 'plim', vol: 0.35 },
  { at: S(12) + 1.9, name: 'riser', vol: 0.25 }, { at: S(13) + 1.6, name: 'ding', vol: 0.25 },
  { at: VOLTA - 0.35, name: 'scratch', vol: 0.4 }, { at: VOLTA, name: 'boom', vol: 0.35 },
  { at: S(15) - 0.6, name: 'passo', vol: 0.6 }, { at: S(15) - 0.3, name: 'passo', vol: 0.6 },
  { at: E(15) + 0.15, name: 'boom', vol: 0.5 },
  { at: CARD, name: 'whoosh', vol: 0.4 }, { at: CARD + 1.75, name: 'ding', vol: 0.4 }, { at: CARD + 4.95, name: 'ding', vol: 0.4 }, { at: CARD + 7.4, name: 'pop', vol: 0.5 },
  { at: S(17) - 0.15, name: 'whoosh', vol: 0.35 }, { at: S(17) + 1.0, name: 'pop', vol: 0.5 }, { at: S(17) + 1.05, name: 'plim', vol: 0.4 },
];

export const ReelT1C06B: React.FC<{ yt?: boolean }> = ({ yt }) => {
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
      <Audio src={staticFile(yt ? 'audio/t1c06b_yt_voz.wav' : 'audio/t1c06b_voz.wav')} />
      <Sequence from={Math.round(VOLTA * FPS_R)} durationInFrames={Math.ceil((E(1) - S(1) + 0.2) * FPS_R)} layout="none">
        <Audio src={staticFile('audio/t1c06b_voz.wav')} startFrom={Math.round(S(1) * FPS_R)} />
      </Sequence>
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={0.065} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.name === 'grilos' ? 2.5 : 4) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
