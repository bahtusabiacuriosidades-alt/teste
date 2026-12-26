import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c10a/falas.json';
import falasYt from './data/t1c10a_yt/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 10 🅰️ "No Tablado" (A Prova de Laço) =======================
 * Abre na gaita que parou no meio da chula (pág. 10), com a Guria dando o susto nos 3 primeiros segundos; resumo do cap. 9 (inscrição e caneta),
 * "Vocês escolheram…" e título (fala 2); volta em ordem: a cuia com a Dona Cota, as três armadas do laço, o medo do Bento, a volta do herói,
 * o lenço do avô, a subida no tablado, a chula e a gaita que para (pág. 10 de novo, com a fala 1 repetida).
 * Molde: ReelT1C09A.tsx. Imagens do Muse em public/img/hq/t1c10a/qN.jpg (1408×1760). Coordenadas do "mundo" = slide 1080×1350. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C10A = E(20) + 1.8;
export const DUR_T1C10A_YT = falasYt[falasYt.length - 1].e + 1.8;
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; ate?: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[]; sepia?: boolean; extra?: (tg: number) => React.ReactNode };

const ABERTA = (t: number, y = 675): Cam => ({ t, x: 540, y, z: 0.7 });
// tempos medidos nas palavras do ElevenLabs (fala 2: "caneta" 2,5 · "E vocês" 3,7 · "Rumo" 7,3 · "No Tablado" 9,6)
const TROCA = S(2) + 1.7, RESUMO_FIM = S(2) + 3.6, TAG = S(2) + 7.25, TIT = S(2) + 9.55;
const LACOU = S(9) + 1.3; // "LAÇOU!" do locutor
const PAROU = E(17) + 0.35; // a alça da gaita arrebenta
const VOLTA = E(17) + 0.5; // a fala 1 da Guria se repete aqui, já na pág. 10
const OPA = S(19) + 1.2, OPB = S(19) + 4.7, COMENTA = S(19) + 7.6;

const C1 = <>A gaita parou… e o Piá tá no <span style={{ color: TERRA }}>meio da chula!</span></>;
const PAGS: Pg[] = [
  { n: 1, img: 10, ini: 0, cams: [{ t: 0, x: 560, y: 640, z: 0.9 }, { t: S(1) + 1.5, x: 560, y: 600, z: 1.02 }],
    bal: [{ id: 'g1', t: S(1), cx: 520, cy: 120, rx: 330, ry: 85, tip: [730, 500], size: 24, txt: C1 }] },
  { n: 2, img: 1, ini: E(2) + 0.2, cams: [ABERTA(0), { t: S(3) - 0.1, x: 400, y: 380, z: 1.05 }, { t: S(4) - 0.1, x: 700, y: 420, z: 1.05 }],
    bal: [
      { id: 'l3', t: S(3), ate: S(4) - 0.05, cx: 360, cy: 110, rx: 300, ry: 82, tip: [370, 330], size: 23, txt: <>Segura a cuia, Cota. Hoje o tio <span style={{ color: TERRA }}>vai laçar!</span></> },
      { id: 'c4', t: S(4), cx: 720, cy: 120, rx: 300, ry: 82, tip: [660, 450], size: 23, txt: <>Se cair do cavalo, <span style={{ color: TERRA }}>eu não te levanto</span>, hein!</> },
    ] },
  { n: 3, img: 2, ini: S(5) - 0.9, cams: [ABERTA(0), { t: S(5) - 0.1, x: 420, y: 420, z: 1.0 }, { t: S(5) + 4.6, x: 680, y: 520, z: 1.05 }],
    bal: [{ id: 'x5', t: S(5), ate: S(5) + 4.45, cx: 380, cy: 110, rx: 330, ry: 88, tip: [1100, -40], size: 22, grito: true, txt: <>Laçador Lauro, do CTG Mate Amargo! Primeira armada… <span style={{ color: TERRA }}>errou!</span></> }],
    fx: [{ t: S(5) + 4.9, text: 'HA HA HA!', x: 600, y: 300, size: 46, rot: 6, fill: MUST }] },
  { n: 4, img: 3, ini: S(6) - 0.5, cams: [ABERTA(0), { t: S(6) - 0.1, x: 700, y: 420, z: 1.0 }, { t: S(7) - 0.05, x: 860, y: 560, z: 1.15 }],
    bal: [
      { id: 'b6', t: S(6), ate: S(7) - 0.05, cx: 830, cy: 290, rx: 230, ry: 80, tip: [860, 620], size: 22, txt: <>Laçou o chapéu! Esse aí <span style={{ color: TERRA }}>só toma mate</span> mesmo!</> },
      { id: 'p7', t: S(7), cx: 850, cy: 300, rx: 210, ry: 70, tip: [960, 650], size: 22, txt: <>Tio… ele tá ficando <span style={{ color: TERRA }}>vermelho.</span></> },
    ],
    fx: [{ t: S(6) - 0.4, text: 'TÓIM!', x: 420, y: 60, size: 50, rot: -8, fill: MUST }] },
  { n: 5, img: 4, ini: S(8) - 0.4, cams: [{ t: 0, x: 500, y: 830, z: 1.0 }, { t: S(9) - 0.2, x: 600, y: 560, z: 0.95 }, { t: LACOU, x: 640, y: 520, z: 1.0 }],
    bal: [
      { id: 'p8', t: S(8), ate: S(9) - 0.1, cx: 520, cy: 1230, rx: 300, ry: 80, tip: [230, 1010], size: 23, grito: true, txt: <>Tio! O vô dizia: quem cai… <span style={{ color: TERRA }}>LEVANTA!</span></> },
      { id: 'x9', t: S(9), cx: 760, cy: 230, rx: 240, ry: 90, tip: [1100, -40], size: 24, grito: true, txt: <>Última armada… <span style={{ color: TERRA }}>LAÇOU!</span> Pelos chifres!</> },
    ],
    fx: [{ t: LACOU, text: 'LAÇOU!', x: 300, y: 600, size: 64, rot: -10, fill: MUST }] },
  { n: 6, img: 5, ini: S(10) - 1.2, cams: [ABERTA(0), { t: S(10) - 0.1, x: 400, y: 480, z: 1.05 }, { t: S(11) - 0.05, x: 620, y: 440, z: 1.1 }],
    bal: [
      { id: 'b10', t: S(10), ate: S(11) - 0.05, cx: 340, cy: 120, rx: 300, ry: 82, tip: [380, 540], size: 23, txt: <>Bela… e se no tablado <span style={{ color: TERRA }}>quem errar for eu?</span></> },
      { id: 'e11', t: S(11), cx: 760, cy: 130, rx: 260, ry: 74, tip: [650, 440], size: 23, txt: <>Tu nunca erra, Bento. <span style={{ color: TERRA }}>…Né?</span></> },
    ] },
  { n: 7, img: 6, ini: S(12) - 0.9, cams: [ABERTA(0), { t: S(12) - 0.1, x: 400, y: 420, z: 1.0 }, { t: S(13) - 0.05, x: 760, y: 460, z: 1.05 }],
    bal: [
      { id: 'l12', t: S(12), ate: S(13) - 0.05, cx: 360, cy: 100, rx: 320, ry: 82, tip: [400, 300], size: 22, txt: <>Não ganhei… mas lacei o boi <span style={{ color: TERRA }}>e o meu chapéu!</span></> },
      { id: 'c13', t: S(13), cx: 760, cy: 130, rx: 290, ry: 86, tip: [820, 440], size: 22, txt: <>Vinte anos e ainda tem pulso. <span style={{ color: TERRA }}>Mas não te acostuma!</span></> },
    ] },
  { n: 8, img: 7, ini: S(14) - 1.2, cams: [ABERTA(0), { t: S(14) - 0.1, x: 700, y: 420, z: 1.05 }, { t: S(15) - 0.05, x: 500, y: 460, z: 1.15 }],
    bal: [
      { id: 'g14', t: S(14), ate: S(15) - 0.05, cx: 760, cy: 110, rx: 290, ry: 80, tip: [860, 400], size: 22, txt: <>Pronto. O vô ia ficar <span style={{ color: TERRA }}>orgulhoso de ti.</span></> },
      { id: 'p15', t: S(15), cx: 420, cy: 110, rx: 260, ry: 74, tip: [500, 330], size: 23, txt: <>Minha mão tá <span style={{ color: TERRA }}>tremendo</span>, Guria.</> },
    ] },
  { n: 9, img: 8, ini: S(16) - 0.9, cams: [ABERTA(0), { t: S(16) - 0.1, x: 520, y: 560, z: 0.95 }, { t: E(16) - 0.8, x: 500, y: 900, z: 1.1 }],
    bal: [{ id: 'x16', t: S(16), cx: 420, cy: 300, rx: 280, ry: 88, tip: [690, 140], size: 22, grito: true, txt: <>Com vocês… a invernada mirim do <span style={{ color: TERRA }}>CTG Mate Amargo!</span></> }] },
  { n: 10, img: 9, ini: S(17) - 1.4, cams: [ABERTA(0), { t: S(17) - 0.6, x: 540, y: 760, z: 1.05 }, { t: S(17) + 1.8, x: 460, y: 1000, z: 1.25 }],
    bal: [{ id: 'c17', t: S(17), cx: 330, cy: 120, rx: 300, ry: 82, tip: [-60, 320], size: 22, txt: <>Isso, guri… <span style={{ color: TERRA }}>um pé de cada lado</span> da lança.</> }],
    fx: [{ t: S(17) - 1.0, text: 'TAC TAC!', x: 640, y: 1180, size: 46, rot: -6, fill: MUST }] },
  { n: 11, img: 10, ini: PAROU - 0.1, cams: [{ t: 0, x: 900, y: 700, z: 1.35 }, { t: VOLTA + 0.2, x: 560, y: 640, z: 0.95 }, { t: S(18) - 0.05, x: 440, y: 560, z: 1.1 }, { t: E(18) + 0.05, x: 420, y: 520, z: 1.35 }],
    bal: [
      { id: 'g1r', t: VOLTA, ate: S(18) - 0.1, cx: 520, cy: 120, rx: 330, ry: 85, tip: [730, 500], size: 24, txt: C1 },
      { id: 'p18', t: S(18), cx: 380, cy: 160, rx: 200, ry: 72, tip: [420, 410], size: 28, grito: true, txt: <>E <span style={{ color: TERRA }}>agora?!</span></> },
    ],
    fx: [{ t: PAROU, text: 'FÓÓÓN…', x: 560, y: 960, size: 50, rot: 8, fill: MUST }] },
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
  { a: E(2) + 0.25, b: S(3) + 1.2, txt: 'Mais cedo…' },
  { a: S(10) - 1.1, b: S(10) + 0.9, txt: 'Atrás da arquibancada…' },
  { a: S(14) - 1.1, b: S(14) + 0.9, txt: 'A hora das danças' },
  { a: S(17) + 0.2, b: E(17) + 0.2, txt: 'CHULA: dança de sapateio em que o peão faz passos em volta de uma lança deitada no chão, sem encostar nela', nota: true },
  { a: VOLTA, b: VOLTA + 1.4, txt: 'Agora.' },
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
      <Img src={staticFile(`img/hq/t1c10a/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c10a/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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

// resumo do capítulo anterior (começo da fala 2), com as páginas 9 e 10 do cap. 9
const Resumo: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(2) - 0.25, b = RESUMO_FIM + 0.25, troca = TROCA;
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < troca ? 9 : 10;
  const d = tg - (tg < troca ? a : troca);
  const k = interpolate(tg, [troca - 0.15, troca, troca + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c09a/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 9 ? <>O tio Lauro parou na inscrição do laço…</> : <>…e ficou com a <span style={{ color: MUST }}>caneta na mão!</span></>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// comentários reais de quem votou 🅰️ no cap. 9 (recortes do print do TikTok do usuário)
const COMENTS = [
  { src: 'costa', top: 650, left: 50, w: 820, rot: -3, bg: '#ffffff' },
  { src: 'ray', top: 880, left: 200, w: 800, rot: 2, bg: '#ffffff' },
  { src: 'titia', top: 1110, left: 70, w: 820, rot: -2, bg: '#ffffff' },
]

const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const a = RESUMO_FIM - 0.1, b = E(2) + 0.2;
  const o = interpolate(tg, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [a + 0.2, a + 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tgi = interpolate(tg, [TAG, TAG + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ti = interpolate(tg, [TIT, TIT + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, backgroundColor: INK }}>
      <Img src={staticFile('img/hq/t1c10a/q8.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${0.4 + 0.2 * ti}) blur(${3 - 2 * ti}px)` }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban * (1 - tgi), transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: AZUL, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span> (80%)<br />ENTRAR NA PROVA DE LAÇO!
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = a + 0.6 + i * 0.45;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [TAG - 0.3, TAG], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: c.bg, borderRadius: 26, padding: '10px 14px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c10/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: VERM, border: `5px solid ${GELO}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: '#fff', borderRadius: 30 }}>
          <span style={{ fontFamily: EMOJI }}>🔥</span> A HORA DA DANÇA
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 10
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 104, lineHeight: 1, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [TIT, TIT + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        NO<br /><span style={{ color: MUST }}>TABLADO</span>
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
  const a = S(20) - 0.15, clique = S(20) + 0.55;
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
        <Img src={staticFile('img/hq/t1c10a/q10.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.38) blur(2px)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 10
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E <span style={{ color: MUST }}>AGORA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 680, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(OPA - CARD)}>Continuar dançando sem música</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(OPB - CARD)}>Parar e pedir pra recomeçar</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: ap(COMENTA - CARD), transform: `scale(${0.85 + 0.15 * ap(COMENTA - CARD)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até segunda, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O resultado sai na terça!</div>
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
  ...[0, 1, 2].map((i) => ({ at: RESUMO_FIM + 0.5 + i * 0.45, name: 'pop', vol: 0.3 })),
  { at: TAG, name: 'chocalho', vol: 0.3 }, { at: TIT, name: 'boom', vol: 0.3 },
  { at: S(3) + 0.3, name: 'latido_cusco2', vol: 0.3 }, { at: E(4) - 0.2, name: 'aplauso', vol: 0.12 },
  { at: S(5) - 0.9, name: 'galope', vol: 0.4 }, { at: S(5) + 4.6, name: 'toin', vol: 0.4 }, { at: S(5) + 4.9, name: 'aplauso', vol: 0.15 },
  { at: S(6) - 0.45, name: 'boing', vol: 0.4 }, { at: S(6) + 0.3, name: 'whoosh', vol: 0.25 },
  { at: S(8) - 0.4, name: 'galope', vol: 0.45 }, { at: S(9) - 0.3, name: 'riser', vol: 0.3 }, { at: LACOU, name: 'boom', vol: 0.35 }, { at: LACOU + 0.05, name: 'aplauso', vol: 0.4 },
  { at: S(10) - 1.2, name: 'vento', vol: 0.12 }, { at: E(11) + 0.2, name: 'tictac', vol: 0.12 },
  { at: S(12) - 0.9, name: 'aplauso', vol: 0.2 }, { at: S(12) + 0.3, name: 'latido_cusco2', vol: 0.3 }, { at: S(13) + 0.4, name: 'ding', vol: 0.25 },
  { at: S(14) - 1.1, name: 'sino', vol: 0.15 },
  { at: S(16) - 0.9, name: 'riser', vol: 0.2 }, { at: E(16) - 0.4, name: 'aplauso', vol: 0.35 },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ at: S(17) - 1.3 + i * 0.42, name: 'passo', vol: 0.35 })),
  { at: PAROU, name: 'erro', vol: 0.45 }, { at: PAROU + 0.05, name: 'scratch', vol: 0.35 },
  { at: VOLTA + 1.6, name: 'tictac', vol: 0.35 }, { at: E(18) + 0.2, name: 'riser', vol: 0.25 },
  { at: CARD, name: 'whoosh', vol: 0.4 }, { at: OPA, name: 'ding', vol: 0.4 }, { at: OPB, name: 'ding', vol: 0.4 }, { at: COMENTA, name: 'pop', vol: 0.5 },
  { at: S(20) - 0.15, name: 'whoosh', vol: 0.35 }, { at: S(20) + 0.55, name: 'pop', vol: 0.5 }, { at: S(20) + 0.6, name: 'plim', vol: 0.4 },
]

export const ReelT1C10A: React.FC<{ yt?: boolean }> = ({ yt }) => {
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
      <Audio src={staticFile(yt ? 'audio/t1c10a_yt_voz.wav' : 'audio/t1c10a_voz.wav')} />
      <Sequence from={Math.round(VOLTA * FPS_R)} durationInFrames={Math.ceil((E(1) - S(1) + 0.2) * FPS_R)} layout="none">
        <Audio src={staticFile('audio/t1c10a_voz.wav')} startFrom={Math.round(S(1) * FPS_R)} />
      </Sequence>
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={(f) => { const t = f / FPS_R; return 0.065 * (t < S(2) - 0.3 ? 0.35 : 1) * (t > PAROU && t < CARD ? 0 : 1) * (t > S(17) - 1.4 && t < PAROU ? 1.9 : 1); }} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.dur ?? (s.name === 'grilos' || s.name === 'tictac' ? 2.5 : s.name === 'chuva' ? 3.5 : 4)) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.dur ? (f: number) => s.vol * interpolate(f, [s.dur! * FPS_R - 9, s.dur! * FPS_R], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
