import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c05b/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 5 🅱️ "A Lança Sumida" =======================
 * Formato novo (13/12/2026): abre com o dilema nos 3 primeiros segundos (pág. 5, o Piá e o suporte vazio),
 * depois "Vocês escolheram…" + título, e volta na noite anterior. Alvo 60 a 70 s. Molde: ReelT1C04B.tsx.
 * Imagens do Muse em public/img/hq/t1c05b/qN.jpg (faixa roxa recortada, largura 1408; originais em orig/).
 * Coordenadas do "mundo" = slide 1080×1350 (a imagem começa em `topo`). Câmera {x, y, z}. */
const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C05B = E(18) + 1.8;
// versão YouTube Shorts: fala 18 nova ("E já te inscreve…", audio/t1c05b/yt/18_L_inscreve.mp3, 44 créditos) e botão vermelho
export const DUR_T1C05B_YT = S(18) + 4.76 + 1.8;

const ALT: Record<number, number> = { 1: 1619, 2: 1621, 3: 1607, 4: 1621, 5: 1611, 6: 1623, 7: 1610, 8: 1610, 9: 1612 };
const topo = (n: number) => CH - Math.round((ALT[n] * CW) / 1408);
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; img: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[] };

const VOLTA = E(9) + 0.35;
const ABERTA = (t: number, y = 730): Cam => ({ t, x: 540, y, z: 0.66 });

const PAGS: Pg[] = [
  { n: 1, img: 5, ini: 0, cams: [{ t: 0, x: 420, y: 520, z: 0.85 }, { t: S(3) - 0.3, x: 540, y: 730, z: 0.66 }],
    bal: [{ id: 'q5a', t: S(1), cx: 270, cy: 215, rx: 235, ry: 82, tip: [330, 330], size: 23, grito: true, txt: <>A lança da chula <span style={{ color: TERRA }}>SUMIU!</span> E sem lança… não tem chula!</> }] },
  { n: 2, img: 1, ini: S(4) - 0.6, cams: [ABERTA(0), { t: S(4) - 0.1, x: 330, y: 500, z: 1.1 }, { t: E(4) + 0.1, x: 560, y: 760, z: 0.9 }],
    bal: [{ id: 'q1a', t: S(4), cx: 230, cy: 230, rx: 205, ry: 88, tip: [300, 440], size: 21, txt: <>Rasgou? Então a gente costura. <span style={{ color: TERRA }}>Agulha na mão</span>, guria!</> }],
    fx: [{ t: S(4) - 0.4, text: 'CREEEC', x: 380, y: 900, size: 44, rot: -6, fill: MUST }] },
  { n: 3, img: 2, ini: S(5) - 0.4, cams: [ABERTA(0), { t: S(5) - 0.1, x: 430, y: 450, z: 1.1 }, { t: S(5) + 2.0, x: 820, y: 700, z: 1.15 }],
    bal: [{ id: 'q2a', t: S(5), cx: 560, cy: 235, rx: 210, ry: 72, tip: [380, 400], size: 22, txt: 'Ponto miúdo. Prenda costura com paciência.' }],
    fx: [{ t: S(5) - 0.3, text: 'tic… tic…', x: 40, y: 330, size: 34, rot: -6, fill: GELO }, { t: S(5) + 2.4, text: 'ZZZ…', x: 830, y: 520, size: 44, rot: -10, fill: GELO }] },
  { n: 4, img: 3, ini: S(6) - 0.5, cams: [ABERTA(0), { t: S(6) - 0.1, x: 420, y: 560, z: 1.05 }, { t: S(6) + 2.0, x: 510, y: 900, z: 1.5 }, { t: S(7) - 0.1, x: 800, y: 620, z: 1.1 }],
    bal: [
      { id: 'q3a', t: S(6), cx: 260, cy: 205, rx: 215, ry: 80, tip: [400, 320], size: 21, txt: <>Dona Cota… essa aqui é a senhora? Numa <span style={{ color: TERRA }}>final</span>?</> },
      { id: 'q3b', t: S(7), cx: 870, cy: 760, rx: 185, ry: 74, tip: [810, 630], size: 21, txt: 'Coisa velha, guria. Fecha esse baú.' },
    ],
    fx: [{ t: E(7) - 0.15, text: 'TUM!', x: 820, y: 1010, size: 60, rot: -8, fill: MUST }] },
  { n: 5, img: 4, ini: S(8) - 0.6, cams: [ABERTA(0), { t: S(8) - 0.1, x: 820, y: 520, z: 1.05 }, { t: S(9) - 0.1, x: 420, y: 440, z: 1.1 }],
    bal: [
      { id: 'q4a', t: S(8), cx: 860, cy: 290, rx: 190, ry: 70, tip: [880, 430], size: 23, txt: 'Ficou mais lindo que antes!' },
      { id: 'q4b', t: S(9), cx: 205, cy: 255, rx: 185, ry: 82, tip: [420, 330], size: 21, txt: 'Não é nada… caiu um cisco no olho.' },
    ] },
  // volta pro presente: a mesma página do começo, com o grito do Piá de novo (liga o gancho à chegada dos gêmeos)
  { n: 10, img: 5, ini: VOLTA, cams: [{ t: 0, x: 540, y: 730, z: 0.66 }, { t: VOLTA + 0.3, x: 420, y: 520, z: 0.85 }],
    bal: [{ id: 'q5r', t: VOLTA + 0.35, cx: 270, cy: 215, rx: 235, ry: 82, tip: [330, 330], size: 23, grito: true, txt: <>A lança da chula <span style={{ color: TERRA }}>SUMIU!</span> E sem lança… não tem chula!</> }] },
  { n: 6, img: 6, ini: S(10) - 0.3, cams: [ABERTA(0), { t: S(10) - 0.1, x: 820, y: 420, z: 1.1 }, { t: S(11) - 0.05, x: 330, y: 560, z: 1.1 }, { t: S(12) - 0.05, x: 600, y: 480, z: 1.0 }],
    bal: [
      { id: 'q6a', t: S(10), cx: 870, cy: 180, rx: 195, ry: 66, tip: [890, 280], size: 21, txt: 'A gente só veio trazer um vestido pra…' },
      { id: 'q6b', t: S(11), cx: 260, cy: 330, rx: 170, ry: 72, tip: [290, 470], size: 32, grito: true, txt: 'FORAM VOCÊS!' },
      { id: 'q6c', t: S(12), cx: 560, cy: 172, rx: 125, ry: 55, tip: [620, 250], size: 25, grito: true, txt: 'Nós o QUÊ?!' },
    ] },
  { n: 7, img: 7, ini: S(13) - 0.35, cams: [ABERTA(0), { t: E(13) + 0.15, x: 640, y: 680, z: 1.1 }],
    bal: [{ id: 'q7a', t: S(13), cx: 300, cy: 255, rx: 220, ry: 80, tip: [170, 440], size: 22, txt: 'Quem mais ia querer a nossa lança?' }] },
  { n: 8, img: 8, ini: S(14) - 0.6, cams: [ABERTA(0), { t: S(14) - 0.1, x: 450, y: 520, z: 1.0 }, { t: S(14) + 1.4, x: 330, y: 1000, z: 1.5 }],
    bal: [{ id: 'q8a', t: S(14), cx: 300, cy: 240, rx: 210, ry: 80, tip: [560, 320], size: 22, txt: <>Ué… isso aqui é pegada de <span style={{ color: TERRA }}>cachorro</span>?</> }] },
  { n: 9, img: 9, ini: S(15) - 0.5, cams: [ABERTA(0), { t: S(15) - 0.1, x: 330, y: 480, z: 1.1 }, { t: S(16) - 0.05, x: 760, y: 480, z: 1.1 }, { t: E(16) + 0.1, x: 540, y: 620, z: 0.85 }],
    bal: [
      { id: 'q9a', t: S(15), cx: 230, cy: 220, rx: 205, ry: 76, tip: [380, 330], size: 25, grito: true, txt: 'Devolve a lança, Bento!' },
      { id: 'q9b', t: S(16), cx: 830, cy: 220, rx: 210, ry: 76, tip: [720, 340], size: 25, grito: true, txt: 'Eu não peguei nada!' },
    ],
    fx: [{ t: E(16) + 0.1, text: 'TCHAN!', x: 420, y: 1150, size: 64, rot: -6, fill: MUST }] },
];
for (const p of PAGS) {
  const k0 = H / (CH - topo(p.img));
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
const fimPag = (i: number) => (i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

// recordatórios do narrador, embaixo (pra não brigar com os balões do alto)
const NARR: { a: number; b: number; txt: string }[] = [
  { a: S(4) - 0.5, b: S(4) + 1.6, txt: 'Na noite anterior…' },
  { a: VOLTA + 0.2, b: VOLTA + 2.6, txt: 'De volta ao CTG. Agora.' },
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
      <Img src={staticFile(`img/hq/t1c05b/q${p.img}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c05b/q${p.img}.jpg`)} style={{ position: 'absolute', left: 0, top: top, width: CW, height: hImg, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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

// resumo do capítulo anterior (fala 2 do Lauro), com as páginas do cap. 4
const Resumo: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(2) - 0.25, b = E(2) + 0.25, troca = S(2) + 4.1;
  const o = interpolate(tg, [a, a + 0.25, b - 0.25, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const img = tg < troca ? 1 : 10;
  const d = tg - (tg < troca ? a : troca);
  const k = interpolate(tg, [troca - 0.15, troca, troca + 0.15], [1, 0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: INK }}>
      <Img src={staticFile(`img/hq/t1c04b/q${img}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `sepia(0.45) brightness(${0.85 * k}) contrast(1.05)`, transform: `scale(${1.05 + d * 0.012})` }} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, transform: 'rotate(-2deg)' }}>
          <span style={{ fontFamily: EMOJI }}>⏪</span> NO CAPÍTULO ANTERIOR…
        </span>
      </div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1400, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: 'rgba(20,14,10,.88)', color: GELO, border: `5px solid ${MUST}`, borderRadius: 18, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.2 }}>
          {img === 1 ? <>O Piá topou a <span style={{ color: MUST }}>chula</span> contra o Bento…</> : <>…e o Cusco <span style={{ color: MUST }}>destruiu</span> o vestido da Guria!</>}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// comentários reais de quem votou 🅱️ no cap. 4 (recortes dos prints do usuário)
const COMENTS = [
  { src: 'titia', top: 600, left: 60, w: 420, rot: -4 },
  { src: 'manu', top: 790, left: 300, w: 720, rot: 3 },
  { src: 'kauany', top: 1060, left: 60, w: 580, rot: -2 },
  { src: 'ray', top: 1230, left: 600, w: 320, rot: 4 },
];

// título do capítulo, durante a fala do narrador ("Vocês escolheram…"), sobre a pág. 5 escurecida
const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const a = S(3) - 0.25, b = E(3) + 0.2;
  const o = interpolate(tg, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [a + 0.2, a + 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tag = S(3) + 3.9, tit = S(3) + 6.45;
  const tgi = interpolate(tg, [tag, tag + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ti = interpolate(tg, [tit, tit + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, background: 'rgba(20,14,10,.55)' }}>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', opacity: ban, transform: `scale(${0.8 + 0.2 * ban}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${INK}`, borderRadius: 20, padding: '16px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, lineHeight: 1.15, boxShadow: `6px 7px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅱️</span><br />COSTURAR COM A DONA COTA! (89%)
        </div>
      </div>
      {COMENTS.map((c, i) => {
        const at = S(3) + 0.6 + i * 0.45;
        const ci = interpolate(tg, [at, at + 0.18, at + 0.28], [0, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const sai = interpolate(tg, [tag - 0.3, tag], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={c.src} style={{ position: 'absolute', top: c.top, left: c.left, width: c.w, opacity: Math.min(1, ci) * sai, transform: `scale(${ci}) rotate(${c.rot}deg)`, background: '#fff', borderRadius: 26, padding: '8px 12px', border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}, 0 12px 26px rgba(0,0,0,.45)` }}>
            <Img src={staticFile(`img/stories/coment_c4/${c.src}.png`)} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: tgi }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 5
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', opacity: ti, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 124, lineHeight: 1, color: GELO, WebkitTextStroke: `20px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [tit, tit + 0.3], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        A LANÇA<br /><span style={{ color: MUST }}>SUMIDA</span>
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
  const a = S(18) - 0.15, clique = S(18) + 1.0;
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
      <Img src={staticFile('img/hq/t1c05b/q9.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32) blur(4px)', transform: `scale(${1.1 + t * 0.01})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 5
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E <span style={{ color: MUST }}>AGORA?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 680, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(1.7)}>Acusar os gêmeos</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(3.8)}>Investigar as pegadas primeiro</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: ap(6.25), transform: `scale(${0.85 + 0.15 * ap(6.25)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até quarta, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O capítulo 6 sai na quinta!</div>
      </div>
      <Seguir tg={tg} yt={yt} />
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  { at: 0.05, name: 'boom', vol: 0.4 }, { at: S(1) + 0.15, name: 'erro', vol: 0.3 },
  { at: S(2) - 0.35, name: 'scratch', vol: 0.45 }, { at: S(2) + 4.1, name: 'whoosh', vol: 0.35 }, { at: S(3) - 0.3, name: 'whoosh', vol: 0.35 }, { at: S(3) + 3.9, name: 'plim', vol: 0.35 }, { at: S(3) + 6.45, name: 'boom', vol: 0.3 },
  { at: S(4) - 0.4, name: 'toin', vol: 0.25 },
  { at: PAGS[2].ini, name: 'tictac', vol: 0.3 }, { at: PAGS[2].ini, name: 'grilos', vol: 0.2 },
  { at: E(7) - 0.15, name: 'carimbo', vol: 0.5 },
  { at: S(8), name: 'plim', vol: 0.4 },
  { at: VOLTA, name: 'scratch', vol: 0.4 }, { at: VOLTA + 0.3, name: 'boom', vol: 0.35 },
  { at: S(10) - 0.5, name: 'passo', vol: 0.6 }, { at: S(10) - 0.25, name: 'passo', vol: 0.6 },
  { at: S(11), name: 'boing', vol: 0.35 },
  { at: PAGS[7].ini, name: 'riser', vol: 0.25 }, { at: S(14) + 1.4, name: 'patinhas', vol: 0.4 },
  { at: E(16) + 0.1, name: 'boom', vol: 0.5 },
  { at: CARD, name: 'whoosh', vol: 0.4 }, { at: CARD + 1.7, name: 'ding', vol: 0.4 }, { at: CARD + 3.8, name: 'ding', vol: 0.4 }, { at: CARD + 6.25, name: 'pop', vol: 0.5 },
  { at: S(18) - 0.15, name: 'whoosh', vol: 0.35 }, { at: S(18) + 1.0, name: 'pop', vol: 0.5 }, { at: S(18) + 1.05, name: 'plim', vol: 0.4 },
  ...[0, 1, 2, 3].map((i) => ({ at: S(3) + 0.6 + i * 0.45, name: 'pop', vol: 0.3 })),
];

export const ReelT1C05B: React.FC<{ yt?: boolean }> = ({ yt }) => {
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
      {tg > S(2) - 0.3 && tg < E(2) + 0.3 && <Resumo tg={tg} />}
      {tg > S(3) - 0.3 && tg < E(3) + 0.3 && <Capa tg={tg} />}
      <Recordatorio tg={tg} />
      {tg >= CARD && <CardFinal tg={tg} yt={yt} />}
      <div style={{ position: 'absolute', right: 40, top: 200, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 24, color: GELO, opacity: 0.85, textShadow: '0 2px 6px rgba(0,0,0,.8)' }}>
        BAH, TU SABIA? · HQ
      </div>
      <Audio src={staticFile(yt ? 'audio/t1c05b_voz_yt.wav' : 'audio/t1c05b_voz.wav')} />
      <Sequence from={Math.round((VOLTA + 0.35) * FPS_R)} durationInFrames={Math.ceil((E(1) - S(1) + 0.2) * FPS_R)} layout="none">
        <Audio src={staticFile('audio/t1c05b_voz.wav')} startFrom={Math.round(S(1) * FPS_R)} />
      </Sequence>
      <Audio src={staticFile('audio/t1c03_musica.mp3')} loop volume={0.12} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.name === 'grilos' || s.name === 'tictac' ? 2.5 : 4) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
