import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c07a/falas.json';
import falasYt from './data/t1c07a_yt/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 7 🅰️ "O Ensaio Geral" =======================
 * Abre com o Piá desistindo na porta do CTG (pág. 9) e o grito nos 3 primeiros segundos; depois resumo do cap. 6,
 * "Vocês escolheram…" e título (fala 2 do Lauro); volta em ordem (págs. 1 a 8), reencontra a porta (pág. 9, com a
 * fala 1 repetida) e corta na Guria chamando o Piá. Molde: ReelT1C06B.tsx.
 * Imagens do Muse em public/img/hq/t1c07a/qN.jpg (1408×1760; a q5 teve a faixa roxa recortada e fica 1408×1608).
 * Coordenadas do "mundo" = slide 1080×1350. Câmera {x, y, z}. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C07A = E(15) + 1.8;
// versão YouTube Shorts: fala 15 "E já te inscreve…" (reaproveitada do cap. 5) e botão vermelho
export const DUR_T1C07A_YT = falasYt[falasYt.length - 1].e + 1.8;

// a q5 perdeu a faixa roxa (1408×1608): desenhada com a proporção certa, encostada embaixo
const topo = (n: number | string) => (n === 5 ? Math.round(CH - (1608 * CW) / 1408) : 0);
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; ate?: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number | string; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[] };

const ABERTA = (t: number, y = 675): Cam => ({ t, x: 540, y, z: 0.7 });
const R2 = (o: number) => S(2) + o / 1.1; // tempo dentro da fala 2 (áudio original acelerado 1,1x)
const RESUMO_FIM = R2(4.3), TAG = R2(8.7), TIT = R2(11.1);
const VOLTA = E(12) + 0.5; // a fala 1 do Piá se repete aqui, de volta à pág. 9
const R14 = (o: number) => o / 1.1 + 0.5; // tempo dentro da fala 14, contado do início do card

const PIA1 = <>EU <span style={{ color: TERRA }}>DESISTO!</span> Dança não é pra mim!</>;
const PAGS: Pg[] = [
  { n: 1, img: 9, ini: 0, cams: [{ t: 0, x: 600, y: 560, z: 0.95 }, { t: S(1) + 1.6, x: 420, y: 760, z: 1.15 }],
    bal: [{ id: 'q9a', t: S(1), cx: 640, cy: 120, rx: 330, ry: 74, tip: [770, 285], size: 27, grito: true, txt: PIA1 }],
    fx: [{ t: S(1) + 1.1, text: 'PLAFT!', x: 230, y: 1150, size: 62, rot: -8, fill: MUST }] },
  { n: 2, img: 1, ini: RESUMO_FIM + 0.1, cams: [ABERTA(0), { t: S(3) - 0.1, x: 330, y: 420, z: 1.05 }, { t: S(3) + 3.2, x: 380, y: 600, z: 0.95 }],
    bal: [{ id: 'q1a', t: S(3), cx: 195, cy: 150, rx: 185, ry: 128, tip: [300, 440], size: 20, txt: <>Eu tinha <span style={{ color: TERRA }}>vinte e cinco</span> anos. Escorreguei na última volta… e nunca mais dancei.</> }] },
  { n: 3, img: 2, ini: S(4) - 0.45, cams: [ABERTA(0), { t: S(4) - 0.1, x: 330, y: 320, z: 1.05 }, { t: S(5) - 0.05, x: 700, y: 760, z: 0.9 }],
    bal: [
      { id: 'q2a', t: S(4), cx: 230, cy: 100, rx: 210, ry: 72, tip: [330, 215], size: 22, txt: 'Vem com a gente no rodeio, Dona Cota!' },
      { id: 'q2b', t: S(5), cx: 770, cy: 1200, rx: 255, ry: 72, tip: [840, 980], size: 22, txt: <>Eu não piso mais num <span style={{ color: TERRA }}>tablado</span>, guria.</> },
    ] },
  { n: 4, img: 3, ini: S(6) - 0.45, cams: [ABERTA(0), { t: S(6) - 0.1, x: 640, y: 330, z: 1.0 }, { t: S(7) - 0.05, x: 330, y: 340, z: 1.0 }],
    bal: [
      { id: 'q3a', t: S(6), cx: 770, cy: 85, rx: 270, ry: 75, tip: [520, 170], size: 22, txt: <>Mas foi a senhora que ensinou: <span style={{ color: TERRA }}>quem cai, levanta!</span></> },
      { id: 'q3b', t: S(7), cx: 235, cy: 100, rx: 220, ry: 82, tip: [230, 205], size: 21, txt: <>E quem vai arrumar a minha <span style={{ color: TERRA }}>faixa</span>, se a senhora não for?</> },
    ] },
  { n: 5, img: 4, ini: S(8) - 0.45, cams: [ABERTA(0), { t: S(8) - 0.1, x: 300, y: 700, z: 1.0 }, { t: E(8) + 0.1, x: 540, y: 640, z: 0.78 }],
    bal: [{ id: 'q4a', t: S(8), cx: 170, cy: 830, rx: 165, ry: 112, tip: [150, 560], size: 23, txt: <>Tá bom… mas só pra <span style={{ color: TERRA }}>assistir!</span></> }],
    fx: [{ t: E(8) + 0.15, text: 'IUPIII!', x: 640, y: 60, size: 66, rot: -6, fill: MUST }] },
  { n: 6, img: 5, ini: S(9) - 1.2, cams: [ABERTA(0), { t: S(9) - 0.95, x: 380, y: 1000, z: 1.15 }, { t: S(9) - 0.1, x: 540, y: 330, z: 1.0 }],
    bal: [{ id: 'q5a', t: S(9), cx: 560, cy: 175, rx: 280, ry: 60, tip: [560, 235], size: 22, txt: <>Tua vez, Piá! Quero ver essa <span style={{ color: TERRA }}>chula!</span></> }],
    fx: [{ t: S(9) - 0.95, text: 'TAC TAC TAC', x: 250, y: 1150, size: 46, rot: -5, fill: MUST }] },
  { n: 7, img: 6, ini: S(10) - 0.5, cams: [ABERTA(0), { t: S(10) - 0.1, x: 330, y: 330, z: 1.05 }, { t: E(10) + 0.1, x: 420, y: 700, z: 0.9 }],
    bal: [{ id: 'q6a', t: S(10), cx: 270, cy: 95, rx: 245, ry: 68, tip: [230, 190], size: 23, txt: 'Respira, guri. Um pé de cada vez.' }] },
  { n: 8, img: 7, ini: S(11) - 0.5, cams: [ABERTA(0), { t: S(11) - 0.1, x: 700, y: 360, z: 1.0 }, { t: S(11) + 1.2, x: 540, y: 700, z: 0.85 }],
    bal: [{ id: 'q7a', t: S(11), cx: 830, cy: 175, rx: 210, ry: 72, tip: [660, 270], size: 30, grito: true, txt: 'Ai, ai, ai, AI!' }],
    fx: [{ t: S(11) + 1.2, text: 'CATAPLOFT!', x: 420, y: 1130, size: 66, rot: -7, fill: MUST }] },
  { n: 9, img: 8, ini: S(12) - 0.9, cams: [ABERTA(0), { t: S(12) - 0.7, x: 300, y: 450, z: 1.1 }, { t: S(12) - 0.05, x: 800, y: 320, z: 1.05 }, { t: E(12) + 0.05, x: 560, y: 900, z: 1.1 }],
    bal: [{ id: 'q8a', t: S(12), cx: 860, cy: 80, rx: 205, ry: 62, tip: [960, 170], size: 24, grito: true, txt: 'Bento! Para de rir!' }],
    fx: [{ t: S(12) - 0.8, text: 'HA HA HA!', x: 40, y: 140, size: 50, rot: -8, fill: MUST }] },
  { n: 10, img: 9, ini: VOLTA - 0.35, cams: [ABERTA(0), { t: VOLTA, x: 620, y: 560, z: 0.95 }, { t: S(13) - 0.05, x: 330, y: 560, z: 1.05 }],
    bal: [
      { id: 'q9r', t: VOLTA, ate: S(13) - 0.1, cx: 640, cy: 120, rx: 330, ry: 74, tip: [770, 285], size: 27, grito: true, txt: PIA1 },
      { id: 'q9b', t: S(13), cx: 300, cy: 150, rx: 250, ry: 70, tip: [400, 370], size: 27, grito: true, txt: 'Piá! Volta aqui!' },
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
const CARD = S(14) - 0.5;
const fimPag = (i: number) => (i === 0 ? S(2) + 0.2 : i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

const NARR: { a: number; b: number; txt: string }[] = [
  { a: E(2) + 0.25, b: S(3) + 1.6, txt: 'Um dia antes…' },
  { a: S(9) - 1.1, b: S(9) + 0.6, txt: 'No ensaio geral…' },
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
      <Img src={staticFile(`img/hq/t1c07a/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c07a/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: top, width: CW, height: hImg, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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
  const a = S(2) - 0.25, b = RESUMO_FIM + 0.25, troca = R2(2.0);
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < troca ? 8 : 9;
  const d = tg - (tg < troca ? a : troca);
  const k = interpolate(tg, [troca - 0.15, troca, troca + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c06b/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 8 ? <>Um recorte de jornal <span style={{ color: MUST }}>antigo</span>…</> : <>…revelou o segredo da <span style={{ color: MUST }}>Dona Cota</span>!</>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// comentários reais de quem votou 🅰️ no cap. 6 (recortes do print do Instagram do usuário; fundo escuro do app)
const COMENTS = [
  { src: 'kauany', top: 680, left: 40, w: 880, rot: -3 },
  { src: 'almeida', top: 960, left: 300, w: 700, rot: 3 },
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
      <Img src={staticFile('img/hq/t1c07a/q1.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.4) blur(3px)' }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban * (1 - tgi * 0.0), transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: AZUL, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span> (100%)<br />CONVENCER A DONA COTA!
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = a + 0.6 + i * 0.5;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [TAG - 0.3, TAG], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: '#212328', borderRadius: 26, padding: '10px 14px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c6/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 140 + i * 180, top: 1500 - i * 60 - (i % 2) * 40, fontSize: 80, fontFamily: EMOJI, opacity: pata > i / 5 ? 1 - tgi : 0, transform: `rotate(${-20 + i * 8}deg)` }}>{i % 2 ? '💃' : '❤️'}</div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 7
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 104, lineHeight: 1, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [TIT, TIT + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        O ENSAIO<br /><span style={{ color: MUST }}>GERAL</span>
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
  const a = S(15) - 0.15, clique = S(15) + 1.0;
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
      <Img src={staticFile('img/hq/t1c07a/q9.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32) blur(4px)', transform: `scale(${1.1 + t * 0.01})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 7
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E <span style={{ color: MUST }}>AGORA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 680, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(R14(1.35))}>O tio Lauro conversa com ele</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(R14(4.28))}>A Guria dá uma bronca no Piá</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: ap(R14(7.03)), transform: `scale(${0.85 + 0.15 * ap(R14(7.03))})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até segunda, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O capítulo 8 sai na terça!</div>
      </div>
      <Seguir tg={tg} yt={yt} />
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  { at: 0.05, name: 'boom', vol: 0.45 }, { at: S(1) + 1.1, name: 'boom', vol: 0.35 },
  { at: S(2) - 0.35, name: 'scratch', vol: 0.45 }, { at: R2(2.0), name: 'whoosh', vol: 0.35 }, { at: RESUMO_FIM - 0.1, name: 'whoosh', vol: 0.35 },
  ...[0, 1].map((i) => ({ at: RESUMO_FIM + 0.5 + i * 0.5, name: 'pop', vol: 0.3 })),
  { at: TAG, name: 'plim', vol: 0.35 }, { at: TIT, name: 'boom', vol: 0.3 },
  { at: S(5) - 0.1, name: 'toin', vol: 0.12 },
  { at: E(8) + 0.1, name: 'aplauso', vol: 0.3 }, { at: E(8) + 0.3, name: 'latido_cusco2', vol: 0.45 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ at: S(9) - 0.95 + i * 0.14, name: 'passo', vol: 0.55 })),
  { at: S(10) + 0.2, name: 'tictac', vol: 0.18 },
  { at: S(11) + 0.2, name: 'boing', vol: 0.35 }, { at: S(11) + 1.2, name: 'boom', vol: 0.55 },
  { at: S(12) - 0.8, name: 'aplauso', vol: 0.2 }, { at: S(12) - 0.4, name: 'patinhas', vol: 0.35 },
  { at: VOLTA - 0.35, name: 'scratch', vol: 0.4 }, { at: VOLTA, name: 'riser', vol: 0.25 },
  { at: E(13) + 0.1, name: 'boom', vol: 0.45 },
  { at: CARD, name: 'whoosh', vol: 0.4 }, { at: CARD + R14(1.35), name: 'ding', vol: 0.4 }, { at: CARD + R14(4.28), name: 'ding', vol: 0.4 }, { at: CARD + R14(7.03), name: 'pop', vol: 0.5 },
  { at: S(15) - 0.15, name: 'whoosh', vol: 0.35 }, { at: S(15) + 1.0, name: 'pop', vol: 0.5 }, { at: S(15) + 1.05, name: 'plim', vol: 0.4 },
];

export const ReelT1C07A: React.FC<{ yt?: boolean }> = ({ yt }) => {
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
      <Audio src={staticFile(yt ? 'audio/t1c07a_yt_voz.wav' : 'audio/t1c07a_voz.wav')} />
      <Sequence from={Math.round(VOLTA * FPS_R)} durationInFrames={Math.ceil((E(1) - S(1) + 0.2) * FPS_R)} layout="none">
        <Audio src={staticFile('audio/t1c07a_voz.wav')} startFrom={Math.round(S(1) * FPS_R)} />
      </Sequence>
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={0.065} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.name === 'grilos' || s.name === 'tictac' ? 2.5 : 4) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
