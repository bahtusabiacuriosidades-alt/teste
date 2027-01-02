import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c09a/falas.json';
import falasYt from './data/t1c09a_yt/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 9 🅰️ "O Parque do Rodeio" (especial de Natal) =======================
 * Abre no Lauro com a caneta (pág. 10, imagem da capa) com a Dona Cota dando o dilema nos 3 primeiros segundos; resumo do cap. 8, "Vocês escolheram…" e título
 * (fala 2); volta em ordem: a porta da fazenda do Seu Tonico, a ceia de Natal, o trator e a placa virada (80 → 3 KM), os gêmeos, a chegada ao
 * parque com luzinhas, a manhã de Natal, a provocação, a placa do laço e a caneta (pág. 10, com a fala 1 repetida).
 * Molde: ReelT1C08A.tsx. Imagens do Muse em public/img/hq/t1c09a/qN.jpg (1408×1760). Coordenadas do "mundo" = slide 1080×1350. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C09A = E(20) + 1.8;
export const DUR_T1C09A_YT = falasYt[falasYt.length - 1].e + 1.8;
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; ate?: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[]; sepia?: boolean; extra?: (tg: number) => React.ReactNode };

const ABERTA = (t: number, y = 675): Cam => ({ t, x: 540, y, z: 0.7 });
// tempos medidos nas palavras do ElevenLabs (fala 2: "atolou" 2,16 · "E vocês" 4,24 · "Rumo" 8,56 · "O Parque" 10,84)
const TROCA = S(2) + 2.1, RESUMO_FIM = S(2) + 4.2, TAG = S(2) + 8.5, TIT = S(2) + 10.8;
const TRES = S(10) + 2.8; // "três" → a placa vira
const VOLTA = E(17) + 0.5; // a fala 1 da Dona Cota se repete aqui, já na pág. 10
const OPA = S(19) + 1.2, OPB = S(19) + 4.6, COMENTA = S(19) + 7.2;

const C1 = <>Lauro, tu não laça faz <span style={{ color: TERRA }}>vinte anos!</span> Larga essa caneta!</>;
// placa da estrada (pág. 4): "80 KM" de cabeça pra baixo, que vira "3 KM" no "três"
const Placa = (tg: number) => {
  const v = interpolate(tg, [TRES - 0.15, TRES + 0.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const rot = 180 * (1 - v) + 9;
  const sx = Math.abs(Math.cos(v * Math.PI)) * 0.9 + 0.1;
  return (
    <div style={{ position: 'absolute', left: 925, top: 318, width: 120, height: 66, transform: `rotate(${rot}deg) scaleX(${sx})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', fontFamily: 'Montserrat', fontWeight: 900, color: '#3A2412', lineHeight: 0.95, textShadow: '0 1px 0 rgba(255,230,190,.5)' }}>
      <div style={{ fontSize: 11 }}>COXILHA BONITA</div>
      <div style={{ fontSize: 30, color: v > 0.5 ? '#B71C1C' : '#3A2412' }}>{v > 0.5 ? '3 KM' : '80 KM'}</div>
    </div>
  );
};
const PAGS: Pg[] = [
  { n: 1, img: 10, ini: 0, cams: [{ t: 0, x: 560, y: 640, z: 0.9 }, { t: S(1) + 1.6, x: 540, y: 690, z: 0.98 }],
    bal: [{ id: 'c1', t: S(1), cx: 540, cy: 125, rx: 340, ry: 88, tip: [330, -40], size: 23, grito: true, txt: C1 }] },
  { n: 2, img: 1, ini: E(2) + 0.2, cams: [ABERTA(0), { t: S(3) - 0.1, x: 760, y: 380, z: 1.05 }, { t: S(4) - 0.1, x: 330, y: 380, z: 1.05 }, { t: E(4) + 0.05, x: 540, y: 700, z: 0.8 }],
    bal: [
      { id: 't3', t: S(3), ate: S(4) - 0.05, cx: 740, cy: 105, rx: 310, ry: 92, tip: [860, 240], size: 21, txt: <>Quem é que bate na minha porta em <span style={{ color: TERRA }}>noite de Natal</span>, com um temporal desses?</> },
      { id: 'l4', t: S(4), cx: 340, cy: 100, rx: 320, ry: 88, tip: [270, 190], size: 21, txt: <>Boa noite, seu! A caminhonete atolou lá embaixo. A gente só precisa de <span style={{ color: TERRA }}>uma ajudinha.</span></> },
    ],
    fx: [{ t: S(3) - 0.7, text: 'SPLASH!', x: 40, y: 1040, size: 50, rot: -8, fill: MUST }] },
  { n: 3, img: 2, ini: S(5) - 0.45, cams: [ABERTA(0), { t: S(5) - 0.1, x: 440, y: 380, z: 1.05 }, { t: S(6) - 0.05, x: 720, y: 440, z: 1.1 }],
    bal: [
      { id: 't5', t: S(5), ate: S(6) - 0.05, cx: 420, cy: 110, rx: 340, ry: 95, tip: [440, 250], size: 21, txt: <>Espera aí… Cota? A Cota do CTG Mate Amargo? <span style={{ color: TERRA }}>A prenda da final de 76!</span></> },
      { id: 'c6', t: S(6), cx: 720, cy: 110, rx: 300, ry: 80, tip: [780, 330], size: 22, txt: <>Bah… faz <span style={{ color: TERRA }}>cinquenta anos</span> que ninguém me chama assim.</> },
    ] },
  { n: 4, img: 3, ini: S(7) - 1.0, cams: [ABERTA(0), { t: S(7) - 0.1, x: 300, y: 380, z: 1.0 }, { t: S(8) - 0.05, x: 760, y: 700, z: 1.05 }, { t: S(9) - 0.05, x: 300, y: 400, z: 1.1 }, { t: E(9) - 1.5, x: 540, y: 675, z: 0.78 }],
    bal: [
      { id: 't7', t: S(7), ate: S(8) - 0.05, cx: 420, cy: 105, rx: 360, ry: 100, tip: [200, 240], size: 20, txt: <>Eu tava naquele salão. Tu caiu, sim. Mas quando levantou… o salão inteiro <span style={{ color: TERRA }}>te aplaudiu de pé.</span></> },
      { id: 'g8', t: S(8), ate: S(9) - 0.05, cx: 820, cy: 560, rx: 220, ry: 66, tip: [900, 700], size: 23, txt: <>Igualzinho o <span style={{ color: TERRA }}>vô do Piá!</span></> },
      { id: 't9', t: S(9), cx: 420, cy: 105, rx: 360, ry: 100, tip: [200, 240], size: 20, txt: <>Faz dez anos que eu passo o Natal sozinho. Esse ano, <span style={{ color: TERRA }}>Deus mandou visita.</span></> },
    ],
    fx: [{ t: E(9) + 0.1, text: 'NHAC!', x: 60, y: 1080, size: 48, rot: -6, fill: MUST }] },
  { n: 5, img: 4, ini: S(10) - 1.15, extra: Placa, cams: [ABERTA(0), { t: S(10) - 0.1, x: 360, y: 420, z: 1.0 }, { t: TRES - 0.6, x: 820, y: 380, z: 1.25 }, { t: S(11) - 0.05, x: 720, y: 420, z: 1.0 }],
    bal: [
      { id: 't10', t: S(10), ate: S(11) - 0.05, cx: 360, cy: 160, rx: 330, ry: 105, tip: [230, 680], size: 21, txt: <>Coxilha Bonita? Mas fica a <span style={{ color: TERRA }}>três quilômetros</span> daqui! Aquela placa tá de cabeça pra baixo faz anos!</> },
      { id: 'p11', t: S(11), cx: 720, cy: 150, rx: 300, ry: 82, tip: [860, 620], size: 22, grito: true, txt: <>Três?! A gente quase foi a pé até <span style={{ color: TERRA }}>Uruguaiana!</span></> },
    ],
    fx: [{ t: S(10) - 0.6, text: 'VRUM VRUM!', x: 40, y: 860, size: 46, rot: -6, fill: MUST }] },
  { n: 6, img: 5, ini: S(12) - 1.3, cams: [ABERTA(0), { t: S(12) - 0.1, x: 700, y: 400, z: 1.05 }, { t: S(13) - 0.05, x: 880, y: 560, z: 1.25 }],
    bal: [
      { id: 'e12', t: S(12), ate: S(13) - 0.05, cx: 780, cy: 120, rx: 280, ry: 80, tip: [640, 460], size: 22, txt: <>Amanhã o pai ganha o laço <span style={{ color: TERRA }}>de novo</span>, né, Bento?</> },
      { id: 'b13', t: S(13), cx: 820, cy: 360, rx: 230, ry: 70, tip: [930, 640], size: 23, txt: <>Claro… o pai <span style={{ color: TERRA }}>sempre ganha.</span></> },
    ],
    fx: [{ t: S(12) - 0.9, text: 'FIU FIU!', x: 60, y: 120, size: 46, rot: -8, fill: MUST }] },
  { n: 7, img: 6, ini: S(14) - 1.0, cams: [{ t: 0, x: 540, y: 700, z: 0.72 }, { t: S(14) - 0.6, x: 540, y: 280, z: 0.95 }, { t: S(14) + 0.6, x: 380, y: 560, z: 1.0 }],
    bal: [{ id: 'g14', t: S(14), cx: 300, cy: 450, rx: 270, ry: 74, tip: [440, 600], size: 23, txt: <>Olha, Piá! Tá tudo cheio de <span style={{ color: TERRA }}>luzinha!</span></> }] },
  { n: 8, img: 7, ini: S(15) - 1.2, cams: [ABERTA(0), { t: S(15) - 0.1, x: 420, y: 420, z: 1.0 }, { t: E(15) + 0.05, x: 540, y: 700, z: 0.8 }],
    bal: [{ id: 'l15', t: S(15), cx: 440, cy: 150, rx: 390, ry: 95, tip: [360, 430], size: 22, grito: true, txt: <>Feliz Natal, pessoal! E bem-vindos ao <span style={{ color: TERRA }}>Rodeio de Coxilha Bonita!</span></> }] },
  { n: 9, img: 8, ini: S(16) - 0.45, cams: [ABERTA(0), { t: S(16) - 0.1, x: 760, y: 400, z: 1.0 }, { t: E(16) - 1.2, x: 300, y: 500, z: 1.1 }],
    bal: [{ id: 'b16', t: S(16), cx: 740, cy: 150, rx: 330, ry: 105, tip: [920, 500], size: 22, txt: <>Chegaram de trator, é? E tu, Lauro? Ainda laça, ou <span style={{ color: TERRA }}>só toma mate?</span></> }],
    fx: [{ t: E(16) - 0.6, text: 'GRRR…', x: 70, y: 1060, size: 48, rot: -6, fill: MUST }] },
  { n: 10, img: 9, ini: S(17) - 0.45, cams: [ABERTA(0), { t: S(17) - 0.1, x: 340, y: 420, z: 1.05 }, { t: S(17) + 2.2, x: 760, y: 360, z: 1.05 }],
    bal: [{ id: 'l17', t: S(17), cx: 360, cy: 115, rx: 330, ry: 98, tip: [250, 240], size: 21, txt: <>Laço é a prova de pegar o boi com a corda… e eu <span style={{ color: TERRA }}>já fui bom nisso</span>, sabia?</> }] },
  { n: 11, img: 10, ini: VOLTA - 0.35, cams: [ABERTA(0), { t: VOLTA, x: 540, y: 620, z: 0.95 }, { t: S(18) - 0.05, x: 760, y: 560, z: 1.05 }, { t: E(18) + 0.05, x: 470, y: 900, z: 1.35 }],
    bal: [
      { id: 'c1r', t: VOLTA, ate: S(18) - 0.1, cx: 540, cy: 125, rx: 340, ry: 88, tip: [330, -40], size: 23, grito: true, txt: C1 },
      { id: 'p18', t: S(18), cx: 875, cy: 420, rx: 190, ry: 80, tip: [745, 610], size: 24, grito: true, txt: <>Vai, tio! …<span style={{ color: TERRA }}>Ou não vai?</span></> },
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
const CARD = S(19) - 0.5;
const fimPag = (i: number) => (i === 0 ? S(2) + 0.2 : i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

const NARR: { a: number; b: number; txt: string; nota?: boolean }[] = [
  { a: E(2) + 0.25, b: S(3) + 1.4, txt: 'Na noite anterior…' },
  { a: S(7) - 0.9, b: S(7) + 1.2, txt: '🎄 Natal na fazenda' },
  { a: S(10) - 1.05, b: S(10) + 0.8, txt: 'De madrugada…' },
  { a: S(12) - 1.2, b: S(12) + 0.8, txt: 'Enquanto isso, no parque…' },
  { a: S(15) - 1.1, b: S(15) + 0.8, txt: 'Manhã de Natal' },
  { a: S(17) + 0.3, b: E(17) + 0.3, txt: 'LAÇO: prova em que o laçador, a cavalo, joga a corda de couro pra pegar o boi', nota: true },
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
  const k0 = H / CH;
  const c = camAt(p.cams.map((x, i) => (i === 0 && x.t === 0 ? x : { ...x, t: x.t - p.ini })), t);
  const punch = (p.fx || []).reduce((acc, f) => { const d = tg - f.t; return d >= 0 && d < 0.35 ? acc + 0.05 * Math.sin((d / 0.35) * Math.PI) : acc; }, 0);
  const z = c.z * (1 + punch);
  const s = k0 * z;
  const tx = W / 2 - c.x * s, ty = H / 2 - c.y * s;
  const shake = punch > 0 ? Math.sin(tg * 90) * 6 : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c09a/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c09a/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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
        {emo ? <><span style={{ fontFamily: EMOJI }}>🎄</span>{r.txt.slice(2)}</> : r.nota ? <><span style={{ fontFamily: EMOJI }}>💬</span> <span style={{ color: MUST }}>LAÇO</span>{r.txt.slice(4)}</> : r.txt}
      </div>
    </div>
  );
};

// resumo do capítulo anterior (começo da fala 2), com as páginas 9 e 10 do cap. 8
const Resumo: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(2) - 0.25, b = RESUMO_FIM + 0.25, troca = TROCA;
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < troca ? 6 : 9;
  const d = tg - (tg < troca ? a : troca);
  const k = interpolate(tg, [troca - 0.15, troca, troca + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c08a/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 6 ? <>A turma pegou a estrada pro rodeio…</> : <>…e a caminhonete <span style={{ color: MUST }}>atolou!</span></>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// comentários reais de quem votou 🅰️ no cap. 8 (recortes dos prints do usuário: Instagram e TikTok)
const COMENTS = [
  { src: 'manuelly', top: 640, left: 40, w: 860, rot: -3, bg: '#212328' },
  { src: 'lima', top: 830, left: 200, w: 760, rot: 2, bg: '#212328' },
  { src: 'kauany', top: 1010, left: 60, w: 800, rot: -2, bg: '#212328' },
  { src: 'titia', top: 1200, left: 180, w: 760, rot: 3, bg: '#ffffff' },
];

const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const a = RESUMO_FIM - 0.1, b = E(2) + 0.2;
  const o = interpolate(tg, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [a + 0.2, a + 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tgi = interpolate(tg, [TAG, TAG + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ti = interpolate(tg, [TIT, TIT + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, backgroundColor: INK }}>
      <Img src={staticFile('img/hq/t1c09a/q6.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${0.4 + 0.2 * ti}) blur(${3 - 2 * ti}px)` }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban * (1 - tgi), transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: AZUL, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span> (93%)<br />PEDIR AJUDA NA FAZENDA!
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = a + 0.6 + i * 0.45;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [TAG - 0.3, TAG], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: c.bg, borderRadius: 26, padding: '10px 14px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c9/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: VERM, border: `5px solid ${GELO}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: '#fff', borderRadius: 30 }}>
          <span style={{ fontFamily: EMOJI }}>🎄</span> ESPECIAL DE NATAL
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 9
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 104, lineHeight: 1, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [TIT, TIT + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        O PARQUE<br /><span style={{ color: MUST }}>DO RODEIO</span>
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
  const a = S(20) - 0.15, clique = S(20) + 1.9;
  const o = interpolate(tg, [a, a + 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const feito = tg >= clique;
  const toque = interpolate(tg, [clique - 0.5, clique - 0.1, clique, clique + 0.15], [60, 0, -8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulso = 1 + 0.08 * Math.max(0, Math.sin(((tg - clique) / 0.3) * Math.PI)) * (tg >= clique && tg < clique + 0.3 ? 1 : 0);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1420, opacity: o, transform: `translateY(${(1 - o) * 40}px)`, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: GELO, border: `6px solid ${INK}`, borderRadius: 30, padding: '16px 22px', boxShadow: `8px 9px 0 ${INK}` }}>
        <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, color: INK, lineHeight: 1.1 }}>{yt ? 'TE INSCREVE NO' : 'SEGUE O'}<br />BAH, TU SABIA? <span style={{ fontFamily: EMOJI }}>🎄</span></div>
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
        <Img src={staticFile('img/hq/t1c09a/q10.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.38) blur(2px)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 9
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E <span style={{ color: MUST }}>AGORA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 680, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(OPA - CARD)}>O Lauro entra na prova de laço</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(OPB - CARD)}>Desiste e fica de torcedor</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: ap(COMENTA - CARD), transform: `scale(${0.85 + 0.15 * ap(COMENTA - CARD)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até sábado, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>Feliz Natal! <span style={{ fontFamily: EMOJI }}>🎄</span></div>
      </div>
      <Seguir tg={tg} yt={yt} />
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number; dur?: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  { at: 0, name: 'tictac', vol: 0.2 }, { at: S(2) - 0.35, name: 'scratch', vol: 0.45 }, { at: TROCA, name: 'whoosh', vol: 0.35 }, { at: RESUMO_FIM - 0.1, name: 'whoosh', vol: 0.35 },
  ...[0, 1, 2, 3].map((i) => ({ at: RESUMO_FIM + 0.5 + i * 0.45, name: 'pop', vol: 0.3 })),
  { at: TAG, name: 'sino', vol: 0.35 }, { at: TIT, name: 'boom', vol: 0.3 },
  { at: E(2) + 0.2, name: 'chuva', vol: 0.35, dur: S(5) - (E(2) + 0.2) }, { at: S(3) - 0.9, name: 'trovao', vol: 0.3 }, { at: S(3) - 0.7, name: 'latido_cusco2', vol: 0.3 },
  { at: S(5) + 0.4, name: 'plim', vol: 0.35 },
  { at: S(7) - 1.0, name: 'fogo', vol: 0.3, dur: E(9) + 0.3 - (S(7) - 1.0) }, { at: S(7) - 0.9, name: 'sino', vol: 0.2 }, { at: E(9) + 0.1, name: 'latido_cusco2', vol: 0.3 },
  { at: S(10) - 1.15, name: 'caminhao', vol: 0.4 }, { at: TRES - 0.1, name: 'boing', vol: 0.4 }, { at: TRES + 0.05, name: 'ding', vol: 0.35 }, { at: E(11) - 0.4, name: 'latido_cusco2', vol: 0.4 },
  { at: S(12) - 1.3, name: 'grilos', vol: 0.25 }, { at: S(12) - 0.9, name: 'whoosh', vol: 0.25 }, { at: S(13) + 1.0, name: 'tictac', vol: 0.12 },
  { at: S(14) - 1.0, name: 'sino', vol: 0.4 }, { at: S(14) - 0.9, name: 'riser', vol: 0.2 },
  { at: S(15) - 1.2, name: 'aplauso', vol: 0.12 }, { at: S(16) + 0.2, name: 'scratch', vol: 0.15 }, { at: E(16) - 0.6, name: 'ganido', vol: 0.25 },
  { at: S(17) + 1.0, name: 'galope', vol: 0.25 },
  { at: VOLTA - 0.35, name: 'scratch', vol: 0.4 }, { at: S(18) + 0.4, name: 'tictac', vol: 0.3 }, { at: E(18) + 0.2, name: 'riser', vol: 0.25 },
  { at: CARD, name: 'whoosh', vol: 0.4 }, { at: OPA, name: 'ding', vol: 0.4 }, { at: OPB, name: 'ding', vol: 0.4 }, { at: COMENTA, name: 'pop', vol: 0.5 },
  { at: S(20) - 0.15, name: 'whoosh', vol: 0.35 }, { at: S(20) + 1.9, name: 'pop', vol: 0.5 }, { at: S(20) + 1.95, name: 'plim', vol: 0.4 },
];

export const ReelT1C09A: React.FC<{ yt?: boolean }> = ({ yt }) => {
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
      <Audio src={staticFile(yt ? 'audio/t1c09a_yt_voz.wav' : 'audio/t1c09a_voz.wav')} />
      <Sequence from={Math.round(VOLTA * FPS_R)} durationInFrames={Math.ceil((E(1) - S(1) + 0.2) * FPS_R)} layout="none">
        <Audio src={staticFile('audio/t1c09a_voz.wav')} startFrom={Math.round(S(1) * FPS_R)} />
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
