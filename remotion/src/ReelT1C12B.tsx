import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c12b/falas.json';
import falasYt from './data/t1c12b_yt/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 12 🅱️ "O Baile" (FINAL) =======================
 * Abre com o Piá correndo pelo acampamento atrás da Dona Cota; resumo do cap. 11, "Vocês escolheram 🅱️" (75%, comentários reais) e título;
 * a medalha ("é tua também"), o baile, o Seu Tonico, a Dona Cota dança de novo, a amizade com os gêmeos, a foto da turma.
 * FINAL com trilha misteriosa e PLOT TWIST: o homem da viola na porteira é o mesmo que aparece no fundo da foto da final de 1976 da Dona Cota…
 * e não envelheceu nada (gancho da Temporada 2 "O Convidado do Fandango"). Molde: ReelT1C11A.tsx. Imagens do Muse em public/img/hq/t1c12b/. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C12B = E(22) + 2.4;
export const DUR_T1C12B_YT = falasYt[falasYt.length - 1].e + 2.4;
const VERM = '#C62828', AZUL = '#1F6FA8';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; ate?: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[]; extra?: (tg: number) => React.ReactNode };

const ABERTA = (t: number, y = 675): Cam => ({ t, x: 540, y, z: 0.7 });
// fala 2 (medida): "e a Dona Cota" 3,1 · "E vocês" 5,9 · "Rumo" 8,7 · "baile" 11,4
const TROCA = S(2) + 3.1, RESUMO_FIM = S(2) + 5.75, TAG = S(2) + 8.6, TIT = S(2) + 11.3;
const MIST = S(18) - 1.6; // começa a trilha misteriosa
const VIOLA = S(20) + 2.4, F76 = S(20) + 4.9; // "viola" e "76"
const TWIST = S(20) - 0.3, TWIST_FIM = E(21) + 0.4;
const CARD = E(21) + 0.5;
const T = TERRA;
const PAGS: Pg[] = [
  { n: 1, img: 1, ini: 0, cams: [{ t: 0, x: 520, y: 600, z: 0.95 }, { t: S(1) + 2.0, x: 520, y: 560, z: 1.05 }],
    bal: [{ id: 'p1', t: S(1), cx: 540, cy: 110, rx: 400, ry: 88, tip: [520, 330], size: 24, grito: true, txt: <>Dona Cota! Segundo lugar! <span style={{ color: T }}>Cadê a Dona Cota?!</span></> }],
    fx: [{ t: S(1) + 1.2, text: 'TUM TUM TUM!', x: 560, y: 1040, size: 40, rot: -6, fill: MUST }] },
  { n: 2, img: 2, ini: E(2) + 0.2, cams: [ABERTA(0), { t: S(3) + 2.2, x: 420, y: 760, z: 1.25 }, { t: S(4) - 0.1, x: 400, y: 560, z: 1.0 }],
    bal: [{ id: 'c4', t: S(4), cx: 420, cy: 110, rx: 360, ry: 90, tip: [300, 330], size: 22, txt: <>Segundo lugar? Bah, guri… <span style={{ color: T }}>eu nem terminei a minha chula.</span></> }] },
  { n: 3, img: 3, ini: S(5) - 0.4, cams: [ABERTA(0), { t: S(5) - 0.1, x: 480, y: 520, z: 1.0 }, { t: S(7) - 0.05, x: 680, y: 520, z: 1.0 }],
    bal: [
      { id: 'p5', t: S(5), ate: S(6) - 0.05, cx: 360, cy: 110, rx: 320, ry: 84, tip: [300, 260], size: 23, txt: <>Então essa medalha é tua também, <span style={{ color: T }}>Dona Cota.</span></> },
      { id: 'c6', t: S(6), ate: S(7) - 0.05, cx: 440, cy: 110, rx: 250, ry: 74, tip: [500, 300], size: 26, txt: <>Ai, meu <span style={{ color: T }}>Deus do céu…</span></> },
      { id: 'e7', t: S(7), cx: 680, cy: 110, rx: 330, ry: 82, tip: [880, 300], size: 23, grito: true, txt: <>Vem, Dona Cota! <span style={{ color: T }}>O baile já vai começar!</span></> },
    ],
    fx: [{ t: S(5) + 1.6, text: 'PLIM!', x: 460, y: 560, size: 48, rot: -8, fill: '#D8DCE2' }] },
  { n: 4, img: 4, ini: S(8) - 0.3, cams: [ABERTA(0), { t: S(9) - 0.1, x: 420, y: 560, z: 1.0 }],
    bal: [{ id: 'g9', t: S(9), cx: 420, cy: 110, rx: 260, ry: 76, tip: [430, 330], size: 26, grito: true, txt: <>Tio! <span style={{ color: T }}>Olha quem chegou!</span></> }] },
  { n: 5, img: 5, ini: S(10) - 0.6, cams: [ABERTA(0), { t: S(10) - 0.1, x: 400, y: 520, z: 1.05 }],
    bal: [{ id: 't10', t: S(10), cx: 420, cy: 110, rx: 360, ry: 88, tip: [330, 260], size: 22, txt: <>Cota… eu prometi que vinha. <span style={{ color: T }}>Me concede essa dança?</span></> }] },
  { n: 6, img: 6, ini: S(11) - 0.4, cams: [ABERTA(0), { t: S(11) - 0.1, x: 700, y: 520, z: 1.05 }, { t: S(12) - 0.05, x: 540, y: 620, z: 0.85 }],
    bal: [
      { id: 'c11', t: S(11), ate: S(12) - 0.05, cx: 680, cy: 110, rx: 340, ry: 84, tip: [820, 330], size: 22, txt: <>Faz cinquenta anos que eu não danço, <span style={{ color: T }}>Tonico…</span></> },
      { id: 'p12', t: S(12), cx: 540, cy: 120, rx: 330, ry: 84, tip: [1100, 760], size: 26, grito: true, txt: <>Quem cai, levanta, <span style={{ color: T }}>Dona Cota!</span></> },
    ] },
  { n: 7, img: 7, ini: S(13) - 0.4, cams: [ABERTA(0), { t: S(13) + 1.2, x: 560, y: 640, z: 0.85 }, { t: S(14) - 0.1, x: 300, y: 520, z: 1.05 }],
    bal: [{ id: 'l14', t: S(14), cx: 380, cy: 110, rx: 330, ry: 84, tip: [260, 300], size: 23, txt: <>Bah… eu não choro, tchê. <span style={{ color: T }}>É cisco no olho.</span></> }],
    fx: [{ t: S(13) + 1.4, text: 'CLAP! CLAP!', x: 600, y: 300, size: 44, rot: 6, fill: MUST }] },
  { n: 8, img: 8, ini: S(15) - 0.4, cams: [ABERTA(0), { t: S(15) - 0.1, x: 700, y: 520, z: 1.0 }, { t: S(16) - 0.05, x: 380, y: 520, z: 1.0 }],
    bal: [
      { id: 'b15', t: S(15), ate: S(16) - 0.05, cx: 680, cy: 110, rx: 330, ry: 82, tip: [860, 300], size: 23, txt: <>Ano que vem a gente dança junto, <span style={{ color: T }}>Piá?</span></> },
      { id: 'p16', t: S(16), cx: 380, cy: 110, rx: 320, ry: 82, tip: [260, 330], size: 23, grito: true, txt: <>Fechado! <span style={{ color: T }}>Mas o primeiro lugar é meu!</span></> },
    ] },
  { n: 9, img: 9, ini: S(17) - 0.4, cams: [ABERTA(0), { t: S(17) + 2.5, x: 540, y: 640, z: 0.78 }], bal: [] },
  { n: 10, img: 10, ini: MIST, cams: [ABERTA(0), { t: S(18) + 1.8, x: 820, y: 660, z: 1.7 }, { t: S(19) - 0.1, x: 520, y: 520, z: 1.0 }, { t: E(19) + 0.1, x: 820, y: 660, z: 2.1 }],
    bal: [{ id: 'b19', t: S(19), cx: 420, cy: 110, rx: 340, ry: 84, tip: [380, 300], size: 23, txt: <>Piá… quem é aquele homem <span style={{ color: T }}>lá na porteira?</span></> }],
    fx: [{ t: S(18) + 2.4, text: 'GRRRR…', x: 600, y: 1040, size: 44, rot: -4, fill: GELO }] },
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
const fimPag = (i: number) => (i === 0 ? S(2) + 0.2 : i + 1 < PAGS.length ? PAGS[i + 1].ini : TWIST);

const NARR: { a: number; b: number; txt: string; nota?: boolean }[] = [
  { a: S(3) - 0.2, b: E(3) + 0.2, txt: 'Num canto do acampamento…' },
  { a: S(8) - 0.2, b: E(8) + 0.2, txt: 'À noite, no salão do rodeio…' },
  { a: S(13) - 0.2, b: E(13) + 0.3, txt: 'E naquela noite… a Dona Cota dançou de novo.' },
  { a: S(17) - 0.2, b: E(17) + 0.3, txt: 'Fim da viagem Rumo ao Rodeio' },
  { a: S(18) - 0.2, b: E(18) + 0.2, txt: 'Mas, quando a música parou…' },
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
      <Img src={staticFile(`img/hq/t1c12b/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c12b/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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


// resumo do cap. 11 (começo da fala 2): pódio (pág. 8) → a Dona Cota indo embora (pág. 7)
const Resumo: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(2) - 0.25, b = RESUMO_FIM + 0.25;
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < TROCA ? 8 : 7;
  const d = tg - (tg < TROCA ? a : TROCA);
  const k = interpolate(tg, [TROCA - 0.15, TROCA, TROCA + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c11a/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 8 ? <>O Piá ficou em <span style={{ color: MUST }}>2º lugar</span>…</> : <>…e a Dona Cota foi embora <span style={{ color: MUST }}>antes do resultado!</span></>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// enquete (75%) + comentários reais de quem votou 🅱️
const COMENTS = [
  { src: 'enquete', top: 600, left: 60, w: 900, rot: -2, bg: '#ffffff' },
  { src: 'vih', top: 900, left: 90, w: 880, rot: 2, bg: '#ffffff' },
  { src: 'p', top: 1090, left: 40, w: 860, rot: -2, bg: '#ffffff' },
  { src: 'humano', top: 1240, left: 140, w: 820, rot: 2, bg: '#ffffff' },
];
const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const a = RESUMO_FIM - 0.1, b = E(2) + 0.2;
  const o = interpolate(tg, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [a + 0.2, a + 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tgi = interpolate(tg, [TAG, TAG + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ti = interpolate(tg, [TIT, TIT + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, backgroundColor: INK }}>
      <Img src={staticFile('img/hq/t1c12b/capa.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${0.38 + 0.3 * ti}) blur(${3 - 3 * ti}px)` }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban * (1 - tgi), transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅱️</span><br />CONTAR PRA DONA COTA!
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = a + 0.5 + i * 0.4;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [TAG - 0.3, TAG], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: c.bg, borderRadius: 26, padding: '10px 14px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c12/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: VERM, border: `5px solid ${GELO}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: '#fff', borderRadius: 30 }}>
          <span style={{ fontFamily: EMOJI }}>🏁</span> O ÚLTIMO CAPÍTULO
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 390, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 12
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 1, color: GELO, WebkitTextStroke: `20px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [TIT, TIT + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        O <span style={{ color: MUST }}>BAILE</span>
      </div>
    </div>
  );
};

// silhueta do "convidado": chapéu, poncho comprido e viola
const Silhueta: React.FC<{ cor?: string; s?: number }> = ({ cor = '#0B0D14', s = 1 }) => (
  <svg width={160 * s} height={300 * s} viewBox="0 0 160 300">
    <ellipse cx={80} cy={40} rx={58} ry={12} fill={cor} />
    <path d="M58,40 C58,14 102,14 102,40 Z" fill={cor} />
    <circle cx={80} cy={56} r={17} fill={cor} />
    <path d="M40,80 C60,68 100,68 120,80 L134,250 C110,262 50,262 26,250 Z" fill={cor} />
    <rect x={56} y={250} width={16} height={46} fill={cor} /><rect x={88} y={250} width={16} height={46} fill={cor} />
    <g transform="rotate(-38 100 150)"><ellipse cx={100} cy={170} rx={22} ry={28} fill={cor} /><rect x={95} y={70} width={10} height={90} fill={cor} /></g>
  </svg>
);

// PLOT TWIST: a foto de 1976 da Dona Cota… e o mesmo homem da viola, no fundo
const Twist: React.FC<{ tg: number }> = ({ tg }) => {
  const o = interpolate(tg, [TWIST, TWIST + 0.4, TWIST_FIM - 0.3, TWIST_FIM], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom = interpolate(tg, [TWIST, VIOLA], [1, 1.12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const circ = interpolate(tg, [VIOLA, VIOLA + 0.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const split = interpolate(tg, [S(21) - 0.2, S(21) + 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulso = 0.9 + 0.1 * Math.sin(tg * 7);
  const grain = Math.floor(tg * 24) % 3;
  const Circulo: React.FC<{ k: number }> = ({ k }) => (
    <svg width={260} height={360} viewBox="0 0 260 360" style={{ position: 'absolute', left: -50, top: -40 }}>
      <ellipse cx={130} cy={180} rx={115} ry={160} fill="none" stroke="#E53935" strokeWidth={10} strokeDasharray={900} strokeDashoffset={900 * (1 - k)} opacity={pulso} />
    </svg>
  );
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: '#05060A' }}>
      {/* a foto antiga */}
      <div style={{ position: 'absolute', left: 140, top: interpolate(split, [0, 1], [380, 230]), width: 800, transform: `rotate(-3deg) scale(${zoom * interpolate(split, [0, 1], [1, 0.78])})`, transformOrigin: '50% 0%' }}>
        <div style={{ background: '#EFE6D2', padding: '26px 26px 90px', boxShadow: '0 20px 60px rgba(0,0,0,.8)', position: 'relative' }}>
          <div style={{ position: 'relative', width: 748, height: 940, overflow: 'hidden' }}>
            <Img src={staticFile('img/hq/t1c12b/foto1976.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.9) contrast(1.05) brightness(0.95) blur(0.6px)' }} />
            <div style={{ position: 'absolute', right: 40, top: 300, opacity: 0.62, filter: 'blur(1.5px)' }}><Silhueta cor="#2A1E12" s={1.1} /><div style={{ position: 'absolute', left: 0, top: 0 }}><Circulo k={circ} /></div></div>
            <div style={{ position: 'absolute', inset: 0, background: `repeating-linear-gradient(${grain * 30}deg, rgba(0,0,0,.05) 0 2px, rgba(255,255,255,.03) 2px 4px)` }} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, color: '#4A3A28' }}>FINAL · 1976</div>
        </div>
      </div>
      {/* hoje, na porteira */}
      <div style={{ position: 'absolute', left: 120, top: 1080, width: 840, height: 520, opacity: split, transform: `rotate(2deg) scale(${0.9 + 0.1 * split})`, border: `8px solid ${GELO}`, boxShadow: '0 20px 60px rgba(0,0,0,.8)', overflow: 'hidden' }}>
        <Img src={staticFile('img/hq/t1c12b/q10.jpg')} style={{ position: 'absolute', width: 1408 * 1.1, height: 1760 * 1.1, left: -1012 * 1.1 + 330, top: -760 * 1.1 + 120 }} />
        <div style={{ position: 'absolute', left: 330, top: 120 }}><Circulo k={split} /></div>
        <div style={{ position: 'absolute', left: 16, bottom: 12, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: GELO, textShadow: '0 3px 8px #000' }}>HOJE · NA PORTEIRA</div>
      </div>
      {tg > F76 && tg < S(21) && <div style={{ position: 'absolute', left: 0, right: 0, top: 1450, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: '#E53935', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${interpolate(tg, [F76, F76 + 0.2], [1.6, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>O MESMO HOMEM?!</div>}
      {tg > S(21) + 3.0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1640, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, color: GELO, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill' }}>50 anos… <span style={{ color: '#E53935' }}>e não envelheceu.</span></div>}
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 260px rgba(0,0,0,.95)', pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
const Seguir: React.FC<{ tg: number; yt?: boolean }> = ({ tg, yt }) => {
  const a = S(22) + 3.7, clique = S(22) + 4.3;
  const o = interpolate(tg, [a, a + 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const feito = tg >= clique;
  const toque = interpolate(tg, [clique - 0.5, clique - 0.1, clique, clique + 0.15], [60, 0, -8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulso = 1 + 0.08 * Math.max(0, Math.sin(((tg - clique) / 0.3) * Math.PI)) * (tg >= clique && tg < clique + 0.3 ? 1 : 0);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1500, opacity: o, transform: `translateY(${(1 - o) * 40}px)`, display: 'flex', justifyContent: 'center' }}>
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
  const k = 1.0 + 0.4 * interpolate(t, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: INK, opacity: ap(0) }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '780px 760px', transform: `scale(${k})` }}>
        <Img src={staticFile('img/hq/t1c12b/q10.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32) saturate(0.6) hue-rotate(10deg)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: ap(0.1) }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> FIM DA TEMPORADA 1 · RUMO AO RODEIO
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', opacity: ap(0.4) }}>
        <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 60, color: '#E53935', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 4 }}>TEMPORADA 2</div>
        <div style={{ marginTop: 10, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 112, lineHeight: 0.95, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(120,160,255,.45)', transform: `scale(${interpolate(t, [0.4, 0.8], [1.3, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>O CONVIDADO<br /><span style={{ color: '#9FC2FF' }}>DO FANDANGO</span></div>
        <div style={{ marginTop: 26, display: 'inline-block', background: 'rgba(10,12,20,.85)', border: `4px solid #9FC2FF`, borderRadius: 30, padding: '10px 30px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: GELO }}>EM BREVE <span style={{ fontFamily: EMOJI }}>👀</span></div>
      </div>
      <Seguir tg={tg} yt={yt} />
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number; dur?: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.3 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ at: 0.3 + i * 0.3, name: 'passo', vol: 0.4 })), { at: S(1) + 1.6, name: 'latido_cusco2', vol: 0.25 },
  { at: S(2) - 0.35, name: 'scratch', vol: 0.45 }, { at: TROCA, name: 'whoosh', vol: 0.35 }, { at: RESUMO_FIM - 0.1, name: 'whoosh', vol: 0.35 },
  ...[0, 1, 2, 3].map((i) => ({ at: RESUMO_FIM + 0.4 + i * 0.4, name: 'pop', vol: 0.3 })),
  { at: TAG, name: 'chocalho', vol: 0.3 }, { at: TIT, name: 'boom', vol: 0.3 },
  { at: S(3) - 0.3, name: 'fogo', vol: 0.18, dur: 6 }, { at: S(5) + 1.6, name: 'plim', vol: 0.45 }, { at: S(6), name: 'sino', vol: 0.15 },
  { at: S(8) - 0.3, name: 'aplauso', vol: 0.12, dur: 3 },
  { at: S(12) + 0.3, name: 'riser', vol: 0.25 }, { at: S(13) + 1.4, name: 'aplauso', vol: 0.4, dur: 4 },
  { at: S(16) + 0.4, name: 'latido_cusco2', vol: 0.3 }, { at: S(17) + 1.0, name: 'ding', vol: 0.3 },
  { at: MIST, name: 'vento', vol: 0.25, dur: 6 }, { at: MIST + 0.5, name: 'grilos', vol: 0.2, dur: 5 },
  { at: S(18) + 2.4, name: 'ganido', vol: 0.3 },
  { at: TWIST, name: 'scratch', vol: 0.35 }, { at: VIOLA, name: 'riser', vol: 0.3 }, { at: F76, name: 'boom', vol: 0.5 },
  { at: S(21) - 0.2, name: 'whoosh', vol: 0.4 }, { at: E(21) - 0.2, name: 'boom', vol: 0.55 },
  { at: CARD, name: 'whoosh', vol: 0.4 },
  { at: S(22) + 3.7, name: 'whoosh', vol: 0.35 }, { at: S(22) + 4.3, name: 'pop', vol: 0.5 }, { at: S(22) + 4.35, name: 'plim', vol: 0.4 },
];

export const ReelT1C12B: React.FC<{ yt?: boolean }> = ({ yt }) => {
  const fr = useCurrentFrame();
  const tg = fr / FPS_R;
  const vis = PAGS.map((p, i) => ({ p, i })).filter(({ p, i }) => tg >= p.ini && tg < fimPag(i) + 0.35);
  const noite = interpolate(tg, [MIST, MIST + 1.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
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
      {tg > MIST && tg < TWIST + 0.5 && <AbsoluteFill style={{ background: 'radial-gradient(circle at 75% 35%, rgba(0,0,0,0) 20%, rgba(5,10,30,.65) 90%)', opacity: noite, pointerEvents: 'none' }} />}
      {tg > S(2) - 0.3 && tg < RESUMO_FIM + 0.3 && <Resumo tg={tg} />}
      {tg > RESUMO_FIM - 0.2 && tg < E(2) + 0.3 && <Capa tg={tg} />}
      <Recordatorio tg={tg} />
      {tg > TWIST - 0.1 && tg < TWIST_FIM + 0.1 && <Twist tg={tg} />}
      {(tg >= F76 && tg < F76 + 0.15) || (tg >= E(21) - 0.2 && tg < E(21) - 0.05) ? <AbsoluteFill style={{ backgroundColor: '#fff', opacity: 0.6 }} /> : null}
      {tg >= CARD && <CardFinal tg={tg} yt={yt} />}
      <div style={{ position: 'absolute', right: 40, top: 200, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 24, color: GELO, opacity: 0.85, textShadow: '0 2px 6px rgba(0,0,0,.8)' }}>
        BAH, TU SABIA? · HQ
      </div>
      <Audio src={staticFile(yt ? 'audio/t1c12b_yt_voz.wav' : 'audio/t1c12b_voz.wav')} />
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={(f) => { const t = f / FPS_R; return 0.065 * interpolate(t, [MIST - 1.2, MIST], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * (t > S(13) - 0.3 && t < E(14) ? 1.6 : 1); }} />
      <Sequence from={Math.round(MIST * FPS_R)} layout="none">
        <Audio src={staticFile('audio/t1c12b_misterio.mp3')} volume={(f) => { const t = f / FPS_R + MIST; return 0.32 * interpolate(t, [MIST, MIST + 1.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * interpolate(t, [DUR_T1C12B - 1.5, DUR_T1C12B], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); }} />
      </Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.dur ?? (s.name === 'grilos' || s.name === 'tictac' ? 2.5 : 4)) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.dur ? (f: number) => s.vol * interpolate(f, [s.dur! * FPS_R - 9, s.dur! * FPS_R], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
