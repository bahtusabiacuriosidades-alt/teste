import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c08a/falas.json';
import falasYt from './data/t1c08a_yt/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 8 🅰️ "Pé na Estrada" =======================
 * Abre com a turma atolada na chuva (pág. 10) e a Guria dando o dilema nos 3 primeiros segundos; resumo do cap. 7,
 * "Vocês escolheram…" e título (fala 2); volta em ordem: a conversa do Lauro com o Piá na porteira (págs. 1 a 4,
 * com a lembrança do avô em sépia), os gêmeos, a caminhonete, a estrada, a chuva, o atoleiro, e de novo a pág. 10.
 * Molde: ReelT1C07A.tsx. Imagens do Muse em public/img/hq/t1c08a/qN.jpg (1408×1760; a q8 espelhada pro motorista
 * ficar do lado certo; o barro das q9 e q10 puxado pro marrom). Coordenadas do "mundo" = slide 1080×1350. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C08A = E(20) + 1.8;
export const DUR_T1C08A_YT = falasYt[falasYt.length - 1].e + 1.8;
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; ate?: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[]; sepia?: boolean };

const ABERTA = (t: number, y = 675): Cam => ({ t, x: 540, y, z: 0.7 });
// tempos medidos no áudio (WhisperX)
const TROCA = 6.0, RESUMO_FIM = 7.45, TAG = 10.85, TIT = 12.87;
const NINGUEM = 41.1;
const VOLTA = E(17) + 0.5; // a fala 1 da Guria se repete aqui, de volta à pág. 10
const OPA = 90.53, OPB = 93.59, COMENTA = 96.32;

const G1 = <>Atolou de vez! E o rodeio é <span style={{ color: TERRA }}>amanhã cedo!</span></>;
const PAGS: Pg[] = [
  { n: 1, img: 10, ini: 0, cams: [{ t: 0, x: 560, y: 620, z: 0.9 }, { t: S(1) + 1.6, x: 540, y: 640, z: 0.98 }],
    bal: [{ id: 'g1', t: S(1), cx: 560, cy: 130, rx: 300, ry: 86, tip: [620, 640], size: 25, grito: true, txt: G1 }],
    fx: [{ t: 0.1, text: 'CRAAACK!', x: 560, y: 230, size: 58, rot: -8, fill: MUST }] },
  { n: 2, img: 1, ini: RESUMO_FIM + 0.1, cams: [ABERTA(0), { t: S(3) - 0.1, x: 320, y: 420, z: 1.05 }, { t: E(3) + 0.1, x: 560, y: 760, z: 0.8 }],
    bal: [{ id: 'p3', t: S(3), cx: 330, cy: 110, rx: 300, ry: 82, tip: [210, 300], size: 22, txt: <>Pode me xingar, tio. Eu sei que <span style={{ color: TERRA }}>estraguei tudo.</span></> }] },
  { n: 3, img: 2, ini: S(4) - 0.45, cams: [ABERTA(0), { t: S(4) - 0.1, x: 420, y: 330, z: 1.0 }, { t: S(5) - 0.05, x: 720, y: 400, z: 1.05 }],
    bal: [
      { id: 'l4', t: S(4), ate: S(5) - 0.05, cx: 300, cy: 110, rx: 280, ry: 98, tip: [470, 300], size: 20, txt: <>Xingar? Eu vim te contar um segredo. Sabia que o teu avô <span style={{ color: TERRA }}>caiu na primeira chula</span> dele?</> },
      { id: 'p5', t: S(5), cx: 790, cy: 140, rx: 260, ry: 88, tip: [740, 360], size: 21, txt: <>O vô? Mas o vô era o <span style={{ color: TERRA }}>melhor dançador</span> do CTG!</> },
    ] },
  { n: 4, img: 3, sepia: true, ini: S(6) - 0.45, cams: [ABERTA(0), { t: S(6) + 1.0, x: 560, y: 900, z: 1.0 }, { t: S(7) - 0.05, x: 560, y: 760, z: 1.15 }, { t: S(7) + 3.5, x: 540, y: 675, z: 0.75 }],
    bal: [
      { id: 'l6', t: S(6), ate: S(7) - 0.05, cx: 540, cy: 1235, rx: 470, ry: 88, tip: [1000, 1420], size: 22, txt: <>Era. Mas na primeira vez, tropeçou na lança, foi de cara no chão… e o <span style={{ color: TERRA }}>salão inteiro riu.</span></> },
      { id: 'l7', t: S(7), cx: 540, cy: 1235, rx: 470, ry: 88, tip: [1000, 1420], size: 22, txt: <>Sabe o que ele fez? <span style={{ color: TERRA }}>Levantou</span>, bateu a poeira da bombacha… e dançou até o fim.</> },
    ],
    fx: [{ t: S(6) + 3.0, text: 'HA HA HA!', x: 60, y: 120, size: 46, rot: -8, fill: MUST }] },
  { n: 5, img: 2, ini: NINGUEM - 0.4, cams: [{ t: 0, x: 440, y: 420, z: 1.0 }, { t: S(8) - 0.1, x: 360, y: 620, z: 0.95 }, { t: S(8) + 1.0, x: 260, y: 900, z: 1.2 }],
    bal: [
      { id: 'l7b', t: NINGUEM, ate: S(8) - 0.05, cx: 300, cy: 110, rx: 280, ry: 92, tip: [470, 300], size: 21, txt: <>Ninguém lembra do tombo. Todo mundo lembra que ele <span style={{ color: TERRA }}>levantou.</span></> },
      { id: 'l8', t: S(8), cx: 300, cy: 560, rx: 240, ry: 72, tip: [470, 340], size: 23, txt: <>Esse aqui era dele. <span style={{ color: TERRA }}>Agora é teu.</span></> },
    ] },
  { n: 6, img: 4, ini: S(9) - 0.45, cams: [ABERTA(0), { t: S(9) - 0.1, x: 600, y: 500, z: 1.0 }, { t: E(9) + 0.1, x: 600, y: 760, z: 0.85 }],
    bal: [{ id: 'p9', t: S(9), cx: 790, cy: 140, rx: 270, ry: 95, tip: [540, 560], size: 22, grito: true, txt: <>Então me ensina, tio! Hoje a gente treina <span style={{ color: TERRA }}>até a lua sair!</span></> }],
    fx: [{ t: E(9) + 0.1, text: 'AU AU!', x: 760, y: 800, size: 60, rot: 8, fill: MUST }] },
  { n: 7, img: 5, ini: S(10) - 1.2, cams: [ABERTA(0), { t: S(10) - 0.1, x: 330, y: 420, z: 1.05 }, { t: S(11) - 0.05, x: 720, y: 330, z: 1.05 }, { t: S(11) + 2.2, x: 790, y: 440, z: 1.45 }],
    bal: [
      { id: 'e10', t: S(10), cx: 260, cy: 240, rx: 220, ry: 66, tip: [300, 390], size: 23, txt: <>Tu tá <span style={{ color: TERRA }}>nervoso</span>, Bento?</> },
      { id: 'b11', t: S(11), cx: 740, cy: 110, rx: 290, ry: 76, tip: [640, 260], size: 23, txt: <>Eu? Nervoso? Bah, eu sou <span style={{ color: TERRA }}>campeão…</span></> },
    ] },
  { n: 8, img: 6, ini: S(12) - 1.2, cams: [ABERTA(0), { t: S(12) - 0.1, x: 280, y: 420, z: 1.0 }, { t: S(13) - 0.05, x: 560, y: 420, z: 0.95 }, { t: E(13) + 0.05, x: 540, y: 700, z: 0.75 }],
    bal: [
      { id: 'c12', t: S(12), ate: S(13) - 0.05, cx: 290, cy: 140, rx: 270, ry: 110, tip: [110, 650], size: 20, txt: <>Lauro, me diz com sinceridade: essa <span style={{ color: TERRA }}>lata velha</span> chega até Coxilha Bonita?</> },
      { id: 'l13', t: S(13), cx: 700, cy: 110, rx: 340, ry: 100, tip: [250, 460], size: 20, txt: <>Chega, Dona Cota! Essa aqui já foi até Uruguaiana e voltou! …<span style={{ color: TERRA }}>Rebocada</span>, mas voltou.</> },
    ],
    fx: [{ t: E(13) + 0.1, text: 'BIBI!', x: 760, y: 880, size: 60, rot: -6, fill: MUST }] },
  { n: 9, img: 7, ini: E(13) + 0.45, cams: [{ t: 0, x: 540, y: 700, z: 0.72 }, { t: E(13) + 0.9, x: 640, y: 800, z: 1.0 }, { t: E(13) + 2.0, x: 860, y: 980, z: 1.25 }, { t: E(13) + 3.1, x: 760, y: 360, z: 1.0 }],
    bal: [] },
  { n: 10, img: 8, ini: S(15) - 0.45, cams: [ABERTA(0), { t: S(15) - 0.1, x: 620, y: 480, z: 1.05 }, { t: S(16) - 0.05, x: 300, y: 520, z: 1.05 }],
    bal: [
      { id: 'p15', t: S(15), ate: S(16) - 0.05, cx: 660, cy: 110, rx: 300, ry: 80, tip: [640, 470], size: 22, txt: <>Olha, tio! Tac, tac, tac! Agora eu <span style={{ color: TERRA }}>não erro mais!</span></> },
      { id: 'c16', t: S(16), cx: 330, cy: 330, rx: 260, ry: 78, tip: [220, 560], size: 21, txt: <>Ai, ai… joelho doendo assim é <span style={{ color: TERRA }}>chuva grossa.</span></> },
    ],
    fx: [{ t: S(15) + 1.0, text: 'TAC TAC TAC', x: 360, y: 1010, size: 46, rot: -5, fill: MUST }, { t: E(16) + 0.05, text: 'CABRUM!', x: 80, y: 150, size: 58, rot: -8, fill: MUST }] },
  { n: 11, img: 9, ini: S(17) - 0.45, cams: [ABERTA(0), { t: S(17) - 0.1, x: 700, y: 420, z: 1.0 }, { t: S(17) + 1.3, x: 640, y: 560, z: 0.85 }],
    bal: [{ id: 'l17', t: S(17), cx: 650, cy: 120, rx: 290, ry: 80, tip: [880, 500], size: 23, grito: true, txt: <>Segura firme, pessoal! <span style={{ color: TERRA }}>Vamo, velhinha, vamo!</span></> }],
    fx: [{ t: S(17) + 0.2, text: 'VRRRUUUM!', x: 60, y: 880, size: 54, rot: -6, fill: MUST }, { t: S(17) + 1.6, text: 'SPLASH!', x: 560, y: 1160, size: 60, rot: 6, fill: MUST }] },
  { n: 12, img: 10, ini: VOLTA - 0.35, cams: [ABERTA(0), { t: VOLTA, x: 560, y: 620, z: 0.95 }, { t: S(18) - 0.05, x: 560, y: 520, z: 1.05 }, { t: E(18) + 0.05, x: 200, y: 360, z: 1.3 }],
    bal: [
      { id: 'g1r', t: VOLTA, ate: S(18) - 0.1, cx: 560, cy: 130, rx: 300, ry: 86, tip: [620, 640], size: 25, grito: true, txt: G1 },
      { id: 'p18', t: S(18), cx: 560, cy: 120, rx: 310, ry: 80, tip: [480, 620], size: 23, grito: true, txt: <>E agora, tio? A gente <span style={{ color: TERRA }}>não pode chegar atrasado!</span></> },
    ],
    fx: [{ t: E(18) + 0.6, text: 'AU!', x: 860, y: 760, size: 60, rot: 8, fill: MUST }] },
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
const CARD = S(19) - 0.5;
const fimPag = (i: number) => (i === 0 ? S(2) + 0.2 : i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

const NARR: { a: number; b: number; txt: string }[] = [
  { a: E(2) + 0.25, b: S(3) + 1.6, txt: 'Um dia antes…' },
  { a: S(10) - 1.1, b: S(10) + 0.8, txt: 'Enquanto isso, na casa dos gêmeos…' },
  { a: S(12) - 1.1, b: S(12) + 0.6, txt: 'No dia seguinte…' },
  { a: E(13) + 0.6, b: S(15) - 0.6, txt: 'Rumo a Coxilha Bonita…' },
  { a: VOLTA, b: VOLTA + 1.5, txt: 'Agora.' },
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
  const top = 0, hImg = CH;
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
      <Img src={staticFile(`img/hq/t1c08a/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c08a/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: top, width: CW, height: hImg, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1470, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, lineHeight: 1.15, textTransform: 'uppercase', textAlign: 'center' }}>{r.txt}</div>
    </div>
  );
};

// resumo do capítulo anterior (começo da fala 2), com as páginas do cap. 6
const Resumo: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(2) - 0.25, b = RESUMO_FIM + 0.25, troca = TROCA;
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < troca ? 7 : 9;
  const d = tg - (tg < troca ? a : troca);
  const k = interpolate(tg, [troca - 0.15, troca, troca + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c07a/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 7 ? <>No ensaio geral, o Piá <span style={{ color: MUST }}>caiu</span>…</> : <>…e <span style={{ color: MUST }}>desistiu</span> da dança!</>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// comentários reais de quem votou 🅰️ no cap. 6 (recortes do print do Instagram do usuário; fundo escuro do app)
const COMENTS = [
  { src: 'kauany', top: 660, left: 40, w: 860, rot: -3, bg: '#212328' },
  { src: 'meiolele', top: 900, left: 220, w: 760, rot: 3, bg: '#212328' },
  { src: 'titia', top: 1130, left: 80, w: 760, rot: -2, bg: '#ffffff' },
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
      <Img src={staticFile('img/hq/t1c08a/q1.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.4) blur(3px)' }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban * (1 - tgi * 0.0), transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: AZUL, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span> (89%)<br />O TIO LAURO CONVERSA COM ELE!
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = a + 0.6 + i * 0.5;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [TAG - 0.3, TAG], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: c.bg, borderRadius: 26, padding: '10px 14px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c7/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 140 + i * 180, top: 1500 - i * 60 - (i % 2) * 40, fontSize: 80, fontFamily: EMOJI, opacity: pata > i / 5 ? 1 - tgi : 0, transform: `rotate(${-20 + i * 8}deg)` }}>{i % 2 ? '🛻' : '❤️'}</div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 8
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 104, lineHeight: 1, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [TIT, TIT + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        PÉ NA<br /><span style={{ color: MUST }}>ESTRADA</span>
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
  const a = S(20) - 0.15, clique = S(20) + 1.0;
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
      {(() => {
        // zoom na fazenda lá no alto: base = imagem na altura da tela (1536×1920, centrada); casa em (207, 393) da base
        const z = interpolate(tg, [OPA - 0.2, OPA + 1.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
        const k = 1 + 2.0 * z + 0.25 * interpolate(tg, [OPA + 1.6, OPA + 9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const hx = 207, hy = 393, alvoX = 540, alvoY = 1640;
        const tx = interpolate(z, [0, 1], [-228, alvoX - hx * k]);
        const ty = interpolate(z, [0, 1], [0, alvoY - hy * k]);
        const luz = 0.55 + 0.45 * Math.sin(tg * 5) ** 2;
        return (
          <>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1536, height: 1920, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
            <Img src={staticFile('img/hq/t1c08a/q10.jpg')} style={{ width: 1536, height: 1920, filter: `brightness(${0.32 + 0.33 * z}) blur(${4 - 3.5 * z}px)` }} />
            <div style={{ position: 'absolute', left: hx - 70, top: hy - 50, width: 140, height: 100, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,196,90,.75), rgba(255,170,60,0))', opacity: z * luz, mixBlendMode: 'screen' }} />
            </div>
            {ty > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: ty + 260, background: `linear-gradient(180deg, ${INK} 0%, ${INK} ${Math.round(ty / (ty + 260) * 100)}%, rgba(20,20,30,0) 100%)` }} />}
          </>
        );
      })()}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 8
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E <span style={{ color: MUST }}>AGORA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 680, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(OPA - CARD)}>Pedir ajuda na fazenda lá no alto</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(OPB - CARD)}>Seguir a pé com o Cusco na frente</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: ap(COMENTA - CARD), transform: `scale(${0.85 + 0.15 * ap(COMENTA - CARD)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até quarta, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O capítulo 9 sai na quinta!</div>
      </div>
      <Seguir tg={tg} yt={yt} />
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number; dur?: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  ...PAGS.flatMap((p) => (p.fx || []).filter((f) => f.text.startsWith('CR') || f.text.startsWith('CAB')).map((f) => ({ at: f.t - 0.05, name: 'trovao', vol: 0.5 }))),
  { at: 0, name: 'chuva', vol: 0.3 }, { at: S(2) - 0.35, name: 'scratch', vol: 0.45 }, { at: TROCA, name: 'whoosh', vol: 0.35 }, { at: RESUMO_FIM - 0.1, name: 'whoosh', vol: 0.35 },
  ...[0, 1, 2].map((i) => ({ at: RESUMO_FIM + 0.5 + i * 0.5, name: 'pop', vol: 0.3 })),
  { at: TAG, name: 'plim', vol: 0.35 }, { at: TIT, name: 'boom', vol: 0.3 },
  { at: S(3) - 0.6, name: 'ganido', vol: 0.25 }, { at: S(3) - 0.3, name: 'vento', vol: 0.15 },
  { at: S(6) - 0.4, name: 'riser', vol: 0.15 }, { at: S(6) + 3.0, name: 'aplauso', vol: 0.15 }, { at: S(6) + 2.2, name: 'boom', vol: 0.25 },
  { at: E(9) + 0.1, name: 'latido_cusco2', vol: 0.5 },
  { at: S(10) - 1.1, name: 'grilos', vol: 0.25 }, { at: S(11) + 2.0, name: 'tictac', vol: 0.15 },
  { at: E(13) + 0.1, name: 'buzina', vol: 0.3 }, { at: E(13) + 0.4, name: 'carro_estrada', vol: 0.55, dur: S(15) - 0.45 - (E(13) + 0.4) }, { at: E(13) + 2.6, name: 'trovao', vol: 0.25 },
  { at: S(15) - 0.5, name: 'chuva', vol: 0.3 }, ...[0, 1, 2].map((i) => ({ at: S(15) + 1.0 + i * 0.22, name: 'passo', vol: 0.5 })),
  { at: S(17) - 0.5, name: 'chuva', vol: 0.35 }, { at: S(17) + 0.2, name: 'caminhao', vol: 0.45 }, { at: S(17) + 1.6, name: 'agua', vol: 0.5 },
  { at: VOLTA - 0.35, name: 'scratch', vol: 0.4 }, { at: VOLTA, name: 'chuva', vol: 0.3 }, { at: E(18) + 0.6, name: 'latido_cusco2', vol: 0.45 }, { at: E(18) + 0.2, name: 'riser', vol: 0.25 },
  { at: CARD, name: 'whoosh', vol: 0.4 }, { at: OPA, name: 'ding', vol: 0.4 }, { at: OPB, name: 'ding', vol: 0.4 }, { at: COMENTA, name: 'pop', vol: 0.5 },
  { at: S(20) - 0.15, name: 'whoosh', vol: 0.35 }, { at: S(20) + 1.0, name: 'pop', vol: 0.5 }, { at: S(20) + 1.05, name: 'plim', vol: 0.4 },
];

export const ReelT1C08A: React.FC<{ yt?: boolean }> = ({ yt }) => {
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
      <Audio src={staticFile(yt ? 'audio/t1c08a_yt_voz.wav' : 'audio/t1c08a_voz.wav')} />
      <Sequence from={Math.round(VOLTA * FPS_R)} durationInFrames={Math.ceil((E(1) - S(1) + 0.2) * FPS_R)} layout="none">
        <Audio src={staticFile('audio/t1c08a_voz.wav')} startFrom={Math.round(S(1) * FPS_R)} />
      </Sequence>
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={0.065} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.dur ?? (s.name === 'grilos' || s.name === 'tictac' ? 2.5 : s.name === 'chuva' ? 3.5 : 4)) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.dur ? (f: number) => s.vol * interpolate(f, [s.dur! * FPS_R - 9, s.dur! * FPS_R], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
