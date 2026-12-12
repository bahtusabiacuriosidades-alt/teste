import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c04b/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 4 🅱️ "O Vestido" =======================
 * As páginas do Muse (public/img/hq/t1c04b/qN.jpg) viram cenas com câmera; os balões entram com as falas
 * (dubladas no ElevenLabs: Lauro, Piá +3 semitons, Guria, Dona Cota (voz criada), Bento e Bela).
 * Coordenadas do "mundo" = coordenadas do slide do carrossel (1080×1350; a imagem começa em `topo`).
 * Câmera: {x, y, z} = centro em coordenadas do slide e zoom (z = 1: a imagem ocupa a altura toda da tela). */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C04B = E(29) + 1.6;

const ALT: Record<number, number> = { 1: 1610, 2: 1620, 3: 1630, 4: 1615, 5: 1613, 6: 1611, 7: 1615, 8: 1614, 9: 1614, 10: 1617 };
const topo = (n: number) => CH - Math.round((ALT[n] * CW) / 1408);
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[] };

// câmera "aberta": a página inteira na tela (o resto é o fundo desfocado)
const ABERTA = (t: number, y = 730): Cam => ({ t, x: 540, y, z: 0.66 });

const PAGS: Pg[] = [
  { n: 1, ini: 0, cams: [{ t: 0, x: 540, y: 520, z: 0.66 }, { t: S(1) + 1.2, x: 560, y: 560, z: 0.72 }, { t: S(2) - 0.3, x: 800, y: 600, z: 1.15 }, { t: S(3) - 0.2, x: 450, y: 600, z: 1.1 }, { t: S(4) - 0.2, x: 250, y: 650, z: 1.1 }],
    bal: [
      { id: 'q1a', t: S(2), cx: 870, cy: 255, rx: 160, ry: 58, tip: [860, 390], size: 24, txt: '…Tu assinou mesmo.' },
      { id: 'q1b', t: S(3), cx: 400, cy: 190, rx: 195, ry: 64, tip: [480, 370], size: 23, txt: 'Te vejo no tablado, guri do lenço.' },
      { id: 'q1c', t: S(4), cx: 150, cy: 330, rx: 135, ry: 55, tip: [80, 375], size: 22, txt: 'Essa eu quero ver.' },
    ],
    fx: [{ t: S(1) + 1.6, text: 'RISC RISC', x: 560, y: 600, size: 40, rot: -8, fill: MUST }] },
  { n: 2, ini: S(5) - 0.5, cams: [ABERTA(0), { t: S(5) - 0.1, x: 380, y: 650, z: 1.1 }, { t: S(6) - 0.2, x: 760, y: 650, z: 1.1 }, { t: S(7) - 0.2, x: 330, y: 650, z: 1.1 }, { t: S(8) - 0.1, x: 800, y: 620, z: 1.25 }],
    bal: [
      { id: 'q2a', t: S(5), cx: 300, cy: 220, rx: 200, ry: 72, tip: [400, 380], size: 24, grito: true, txt: <>E o <span style={{ color: TERRA }}>NOSSO</span> pezinho? Tu prometeu!</> },
      { id: 'q2b', t: S(6), cx: 790, cy: 190, rx: 220, ry: 86, tip: [740, 290], size: 21, txt: <>E vou cumprir! Pezinho <span style={{ color: TERRA }}>E</span> chula. Palavra de honra!</> },
      { id: 'q2c', t: S(7), cx: 190, cy: 420, rx: 160, ry: 78, tip: [320, 470], size: 20, txt: 'Então amanhã, sete da manhã, no galpão.' },
      { id: 'q2d', t: S(8), cx: 930, cy: 580, rx: 100, ry: 55, tip: [840, 500], size: 30, grito: true, txt: 'SETE?!' },
    ] },
  { n: 3, ini: S(9) - 0.5, cams: [ABERTA(0, 760), { t: S(10) + 1.5, x: 330, y: 650, z: 1.1 }, { t: S(10) + 5.2, x: 470, y: 880, z: 1.05 }, { t: S(11) - 0.15, x: 560, y: 620, z: 1.15 }, { t: S(12) - 0.1, x: 540, y: 760, z: 0.72 }, { t: S(12) + 3.6, x: 820, y: 780, z: 1.25 }],
    bal: [
      { id: 'q3a', t: S(10) + 1.75, cx: 230, cy: 260, rx: 205, ry: 82, tip: [270, 400], size: 21, txt: '♪ Ai, bota aqui, ai, bota ali o teu pezinho… ♪' },
      { id: 'q3b', t: S(11), cx: 600, cy: 260, rx: 140, ry: 55, tip: [520, 380], size: 23, txt: 'Bah… acertei!' },
    ],
    fx: [{ t: S(12) + 3.9, text: 'ZZZ…', x: 730, y: 380, size: 46, rot: -10, fill: GELO }] },
  { n: 4, ini: S(13) - 0.5, cams: [ABERTA(0), { t: S(13) - 0.1, x: 330, y: 650, z: 1.1 }, { t: S(14) - 0.15, x: 480, y: 600, z: 1.15 }, { t: S(15) - 0.1, x: 480, y: 1020, z: 1.3 }],
    bal: [
      { id: 'q4a', t: S(13), cx: 215, cy: 255, rx: 200, ry: 105, tip: [240, 420], size: 19, txt: 'Era da minha vó. A mãe ajustou pra mim. É pro ensaio com a invernada inteira, amanhã!' },
      { id: 'q4b', t: S(14), cx: 570, cy: 205, rx: 130, ry: 50, tip: [470, 330], size: 22, txt: 'Bah… que lindo.' },
    ] },
  { n: 5, ini: S(16) - 0.5, cams: [ABERTA(0), { t: S(17) - 0.15, x: 720, y: 600, z: 1.15 }, { t: S(18) - 0.15, x: 300, y: 650, z: 1.1 }],
    bal: [
      { id: 'q5a', t: S(17), cx: 760, cy: 215, rx: 210, ry: 70, tip: [720, 310], size: 23, grito: true, txt: <>Ele <span style={{ color: TERRA }}>ASSINOU</span>, Bela. Assinou!</> },
      { id: 'q5b', t: S(18), cx: 190, cy: 340, rx: 175, ry: 80, tip: [210, 450], size: 20, txt: 'Relaxa. Eles nem têm roupa pra dançar.' },
    ] },
  { n: 6, ini: S(19) - 0.5, cams: [ABERTA(0), { t: S(19) - 0.1, x: 760, y: 600, z: 1.15 }, { t: S(20) - 0.1, x: 640, y: 820, z: 1.2 }, { t: S(20) + 2.4, x: 420, y: 640, z: 1.0 }],
    bal: [{ id: 'q6a', t: S(19), cx: 800, cy: 260, rx: 180, ry: 60, tip: [830, 385], size: 23, txt: '…Esse aqui eu nunca usei.' }] },
  { n: 7, ini: S(21) - 0.5, cams: [ABERTA(0), { t: S(21) - 0.1, x: 760, y: 620, z: 1.15 }, { t: S(22) - 0.1, x: 360, y: 960, z: 1.35 }],
    bal: [{ id: 'q7a', t: S(21), cx: 760, cy: 300, rx: 170, ry: 60, tip: [800, 420], size: 24, txt: 'Cusco. Nem pensa.' }] },
  { n: 8, ini: S(23) - 0.5, cams: [ABERTA(0), { t: S(23) + 0.6, x: 330, y: 880, z: 1.3 }],
    bal: [],
    fx: [{ t: S(23) + 1.0, text: 'NHAC!', x: 110, y: 730, size: 56, rot: -12, fill: MUST }] },
  { n: 9, ini: S(24) - 0.5, cams: [ABERTA(0), { t: S(24) - 0.1, x: 330, y: 620, z: 1.1 }, { t: S(25) - 0.1, x: 600, y: 560, z: 1.1 }, { t: S(26) - 0.1, x: 860, y: 1150, z: 1.4 }],
    bal: [
      { id: 'q9a', t: S(24), cx: 220, cy: 240, rx: 180, ry: 60, tip: [300, 380], size: 23, txt: 'Bom dia, vestid…' },
      { id: 'q9b', t: S(25), cx: 520, cy: 235, rx: 100, ry: 48, tip: [560, 370], size: 24, txt: 'Cadê…?' },
    ] },
  { n: 10, ini: S(27) - 0.7, cams: [ABERTA(0), { t: S(27) - 0.1, x: 330, y: 650, z: 1.1 }, { t: S(28) - 0.1, x: 780, y: 600, z: 1.15 }],
    bal: [
      { id: 'q10a', t: S(27), cx: 220, cy: 250, rx: 190, ry: 70, tip: [240, 380], size: 26, grito: true, txt: 'MEU VESTIDO!' },
      { id: 'q10b', t: S(28), cx: 800, cy: 215, rx: 130, ry: 60, tip: [790, 330], size: 30, grito: true, txt: 'CUSCO!' },
    ],
    fx: [{ t: S(27) - 0.5, text: 'RRRASG!', x: 170, y: 1130, size: 58, rot: -8, fill: MUST }] },
];
// ajusta cada plano fechado para o balão da fala caber na tela (longe dos 250 px de cima e das bordas)
for (const p of PAGS) {
  const k0 = H / (CH - topo(p.n));
  for (const c of p.cams) {
    if (c.z < 1) continue;
    const b = p.bal.find((x) => x.t >= c.t - 0.05 && x.t - c.t < 0.6);
    if (!b) continue;
    const hw = W / 2 / (k0 * c.z), up = (H / 2 - 270) / (k0 * c.z);
    c.x = Math.min(Math.max(c.x, b.cx + b.rx + 30 - hw), b.cx - b.rx - 30 + hw);
    c.y = Math.min(c.y, b.cy - b.ry * 1.25 - 10 + up);
  }
}
const CARD = S(29) - 0.5;
const fimPag = (i: number) => (i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

// recordatórios do narrador (Lauro), na tela
const NARR: { n: number; txt: string; small?: boolean }[] = [
  { n: 9, txt: 'No outro dia, sete da manhã em ponto.' },
  { n: 12, small: true, txt: '* Pezinho: dança tradicional de par, recolhida por Paixão Côrtes e Barbosa Lessa. E o tio aqui… dormiu.' },
  { n: 15, txt: 'Alguém mais tinha gostado muito… das fitas.' },
  { n: 16, txt: 'Enquanto isso, no CTG Laço Firme…' },
  { n: 20, small: true, txt: 'A Bela tinha vestido sobrando. E uma ideia… que nem ela entendia.' },
  { n: 22, txt: 'O Cusco pensou.' },
  { n: 23, txt: '3h12 da madrugada…' },
  { n: 26, txt: 'Só sobrou um pedacinho de renda.' },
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
  const top = topo(p.n), hImg = CH - top;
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
      <Img src={staticFile(`img/hq/t1c04b/q${p.n}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c04b/q${p.n}.jpg`)} style={{ position: 'absolute', left: 0, top: top, width: CW, height: hImg, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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
  const r = NARR.find((x) => tg >= S(x.n) - 0.1 && tg < E(x.n) + 0.6);
  if (!r) return null;
  const d = tg - (S(r.n) - 0.1), out = E(r.n) + 0.6 - tg;
  const o = Math.min(1, d / 0.2, out / 0.2);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 270, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -20}px)` }}>
      <div style={{ background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: r.small ? 32 : 40, lineHeight: 1.15, textTransform: 'uppercase', textAlign: 'center' }}>{r.txt}</div>
    </div>
  );
};

const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const o = interpolate(tg, [0.1, 0.5, S(2) - 0.6, S(2) - 0.2], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [0.35, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 4
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 110, lineHeight: 1, color: GELO, WebkitTextStroke: `20px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [0.2, 0.5], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        O <span style={{ color: MUST }}>VESTIDO</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1630, textAlign: 'center', opacity: ban, transform: `scale(${0.8 + 0.2 * ban})` }}>
        <span style={{ background: VERM, color: '#fff', border: `5px solid ${INK}`, borderRadius: 16, padding: '10px 22px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, boxShadow: `5px 6px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅱️</span> A CHULA CONTRA O BENTO! (78%)
        </span>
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
const CardFinal: React.FC<{ tg: number }> = ({ tg }) => {
  const t = tg - CARD;
  const ap = (a: number) => interpolate(t, [a, a + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: INK, opacity: ap(0) }}>
      <Img src={staticFile('img/hq/t1c04b/q10.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32) blur(4px)', transform: `scale(${1.1 + t * 0.01})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 4
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 130, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E AGORA,<br /><span style={{ color: MUST }}>GURIA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 740, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(1.85)}>Pede um vestido emprestado pra Bela</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(4.3)}>Costura tudo de novo com a Dona Cota</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', opacity: ap(6.95), transform: `scale(${0.85 + 0.15 * ap(6.95)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até segunda, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O capítulo 5 sai na terça!</div>
      </div>
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  { at: 0.15, name: 'whoosh', vol: 0.5 }, { at: 0.35, name: 'plim', vol: 0.35 },
  { at: S(1) + 1.6, name: 'scratch', vol: 0.25 },
  { at: S(8), name: 'boing', vol: 0.5 },
  { at: S(9) - 0.3, name: 'sino', vol: 0.3 },
  { at: S(12) + 3.9, name: 'toin', vol: 0.35 },
  { at: S(15) + 0.3, name: 'patinhas', vol: 0.4 },
  { at: S(17) - 0.4, name: 'passo', vol: 0.7 }, { at: S(17) - 0.15, name: 'passo', vol: 0.7 },
  { at: S(22) + 0.2, name: 'toin', vol: 0.4 },
  { at: PAGS[7].ini, name: 'grilos', vol: 0.3 }, { at: PAGS[7].ini, name: 'riser', vol: 0.25 },
  { at: S(23) + 1.0, name: 'scratch', vol: 0.45 },
  { at: S(25) + 0.4, name: 'erro', vol: 0.3 },
  { at: S(27) - 0.5, name: 'scratch', vol: 0.6 }, { at: S(27) - 0.45, name: 'latido_cusco2', vol: 0.55 }, { at: S(28) + 0.4, name: 'boing', vol: 0.4 },
  { at: CARD, name: 'boom', vol: 0.45 }, { at: CARD + 1.85, name: 'ding', vol: 0.4 }, { at: CARD + 4.3, name: 'ding', vol: 0.4 }, { at: CARD + 6.95, name: 'pop', vol: 0.5 },
];

export const ReelT1C04B: React.FC = () => {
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
      {tg < S(2) && <Capa tg={tg} />}
      <Recordatorio tg={tg} />
      {tg >= CARD && <CardFinal tg={tg} />}
      <div style={{ position: 'absolute', right: 40, top: 200, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 24, color: GELO, opacity: 0.85, textShadow: '0 2px 6px rgba(0,0,0,.8)' }}>
        BAH, TU SABIA? · HQ
      </div>
      <Audio src={staticFile('audio/t1c04b_voz.wav')} />
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={(f) => { const t = f / FPS_R; return 0.13 * interpolate(t, [S(10) - 0.6, S(10), E(10) - 0.2, E(10) + 0.6], [1, 0, 0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); }} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.name === 'grilos' ? S(24) - PAGS[7].ini : 4) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
