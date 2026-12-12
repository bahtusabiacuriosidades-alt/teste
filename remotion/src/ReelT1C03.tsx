import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Sfx, Balao } from './Causos01';
import falas from './data/t1c03/falas.json';

/* ======================= HQ em Reels · T1 "RUMO AO RODEIO" · Cap. 3 🅰️ "Pé Esquerdo" =======================
 * As páginas do Muse (public/img/hq/t1c03a/qN.jpg) viram cenas com câmera; os balões entram com as falas
 * (dubladas no ElevenLabs: Lauro, Piá +3 semitons, Guria, Dona Cota (voz criada), Bento e Bela).
 * Coordenadas do "mundo" = coordenadas do slide do carrossel (1080×1350; a imagem começa em `topo`).
 * Câmera: {x, y, z} = centro em coordenadas do slide e zoom (z = 1: a imagem ocupa a altura toda da tela). */
export const FPS_R = 30;
const W = 1080, H = 1920;
const F = (n: number) => falas.find((f) => f.n === n)!;
const S = (n: number) => F(n).s, E = (n: number) => F(n).e;
export const DUR_T1C03 = E(28) + 1.6;

const ALT: Record<number, number> = { 1: 1616, 2: 1614, 3: 1614, 4: 1613, 5: 1613, 6: 1616, 7: 1613, 8: 1620, 9: 1616, 10: 1613 };
const topo = (n: number) => CH - Math.round((ALT[n] * CW) / 1408);
const AZUL = '#1F6FA8', VERM = '#C62828';

type Cam = { t: number; x: number; y: number; z: number };
type Bal = { id: string; t: number; cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size: number; grito?: boolean; txt: React.ReactNode };
type Fx = { t: number; text: string; x: number; y: number; size: number; rot: number; fill: string };
type Pg = { n: number; ini: number; cams: Cam[]; bal: Bal[]; fx?: Fx[] };

// câmera "aberta": a página inteira na tela (o resto é o fundo desfocado)
const ABERTA = (t: number, y = 730): Cam => ({ t, x: 540, y, z: 0.66 });

const PAGS: Pg[] = [
  { n: 1, ini: 0, cams: [{ t: 0, x: 540, y: 520, z: 0.66 }, { t: S(1) + 4.5, x: 540, y: 560, z: 0.7 }, { t: S(2) - 0.3, x: 320, y: 649, z: 1.15 }, { t: S(3) - 0.2, x: 720, y: 649, z: 1.15 }, { t: S(4) - 0.2, x: 330, y: 787, z: 1.1 }],
    bal: [
      { id: 'r1a', t: S(2), cx: 195, cy: 330, rx: 165, ry: 62, tip: [265, 440], size: 23, txt: 'Eu conheço essa lança.' },
      { id: 'r1b', t: S(3), cx: 850, cy: 330, rx: 170, ry: 60, tip: [640, 400], size: 24, txt: 'Conhece, Dona Cota?' },
      { id: 'r1c', t: S(4), cx: 210, cy: 1050, rx: 170, ry: 58, tip: [215, 900], size: 23, txt: '…Outro dia eu conto.' },
    ] },
  { n: 2, ini: S(5) - 0.5, cams: [ABERTA(0), { t: S(5) - 0.1, x: 600, y: 674, z: 1.1 }, { t: S(6) - 0.2, x: 330, y: 674, z: 1.1 }, { t: S(7) - 0.2, x: 763, y: 674, z: 1.1 }],
    bal: [
      { id: 'r2a', t: S(5), cx: 620, cy: 200, rx: 200, ry: 66, tip: [600, 440], size: 24, grito: true, txt: 'Me ensina a chula! Por favor!' },
      { id: 'r2b', t: S(6), cx: 215, cy: 300, rx: 200, ry: 108, tip: [290, 420], size: 21, txt: <>Ensino. Com uma condição: tu NÃO larga a Guria. Pezinho <span style={{ color: TERRA }}>E</span> chula.</> },
      { id: 'r2c', t: S(7), cx: 900, cy: 360, rx: 140, ry: 56, tip: [925, 455], size: 25, txt: 'Ouviu, né?' },
    ] },
  { n: 3, ini: S(8) - 0.5, cams: [ABERTA(0), { t: S(8) - 0.1, x: 763, y: 674, z: 1.1 }, { t: E(8) + 0.15, x: 560, y: 855, z: 1.25 }, { t: S(9) - 0.1, x: 540, y: 730, z: 0.72 }],
    bal: [{ id: 'r3a', t: S(8), cx: 850, cy: 235, rx: 200, ry: 72, tip: [870, 365], size: 24, grito: true, txt: 'Sem encostar na lança, guri!' }],
    fx: [{ t: E(8) + 0.35, text: 'TROPEÇ!', x: 640, y: 1100, size: 50, rot: -10, fill: MUST }] },
  { n: 4, ini: S(10) - 1.4, cams: [{ t: 0, x: 420, y: 874, z: 1.3 }, { t: S(10) - 0.6, x: 520, y: 874, z: 1.25 }, { t: S(10) - 0.1, x: 400, y: 649, z: 1.15 }, { t: S(11) - 0.2, x: 777, y: 649, z: 1.15 }],
    bal: [
      { id: 'r4a', t: S(10), cx: 300, cy: 205, rx: 225, ry: 74, tip: [430, 300], size: 24, txt: <>(É drible. É <span style={{ color: TERRA }}>IGUAL</span> drible!)</> },
      { id: 'r4b', t: S(11), cx: 850, cy: 245, rx: 160, ry: 60, tip: [860, 350], size: 22, txt: 'Igualzinho ao…' },
    ],
    fx: [
      { t: S(10) - 1.2, text: 'TAC!', x: 60, y: 880, size: 50, rot: -12, fill: GELO },
      { t: S(10) - 0.8, text: 'TAC-TAC!', x: 420, y: 990, size: 44, rot: 8, fill: MUST },
      { t: S(10) - 0.4, text: 'TAC!', x: 700, y: 1130, size: 44, rot: -6, fill: GELO },
    ] },
  { n: 5, ini: S(12) - 0.4, cams: [ABERTA(0), { t: S(13) - 0.2, x: 763, y: 674, z: 1.1 }, { t: S(14) - 0.2, x: 330, y: 674, z: 1.1 }],
    bal: [
      { id: 'r5a', t: S(13), cx: 810, cy: 255, rx: 235, ry: 98, tip: [830, 440], size: 22, txt: 'Adivinha quem tá aprendendo chula com a Dona Cota.' },
      { id: 'r5b', t: S(14), cx: 190, cy: 400, rx: 150, ry: 60, tip: [350, 430], size: 24, grito: true, txt: 'O guri do boné? HA!' },
    ] },
  { n: 6, ini: S(15) - 0.4, cams: [ABERTA(0), { t: S(15) - 0.1, x: 320, y: 649, z: 1.15 }, { t: S(16) - 0.2, x: 777, y: 649, z: 1.15 }, { t: E(16) + 0.1, x: 556, y: 560, z: 1.6 }],
    bal: [
      { id: 'r6a', t: S(15), cx: 175, cy: 180, rx: 170, ry: 96, tip: [255, 300], size: 20, txt: 'Pronto. Quero ver ele ter coragem de assinar embaixo.' },
      { id: 'r6b', t: S(16), cx: 830, cy: 170, rx: 140, ry: 52, tip: [840, 345], size: 24, txt: 'Ele não vai.' },
    ] },
  { n: 7, ini: S(17) - 0.5, cams: [ABERTA(0), { t: S(17) - 0.1, x: 330, y: 674, z: 1.1 }, { t: S(18) - 0.2, x: 650, y: 649, z: 1.15 }, { t: E(18) + 0.1, x: 500, y: 720, z: 1.4 }, { t: S(19) - 0.1, x: 540, y: 730, z: 0.72 }],
    bal: [
      { id: 'r7a', t: S(17), cx: 220, cy: 290, rx: 205, ry: 80, tip: [170, 450], size: 24, grito: true, txt: 'Ô Piá! E o NOSSO pezinho?' },
      { id: 'r7b', t: S(18), cx: 560, cy: 180, rx: 160, ry: 60, tip: [705, 240], size: 23, txt: 'Já vou! Só mais um!' },
    ],
    fx: [{ t: E(18) + 0.3, text: 'AU! GRRR', x: 530, y: 590, size: 46, rot: 8, fill: GELO }] },
  { n: 8, ini: S(20) - 0.5, cams: [ABERTA(0), { t: S(20) - 0.1, x: 330, y: 674, z: 1.1 }, { t: S(21) - 0.15, x: 777, y: 649, z: 1.15 }, { t: S(22) - 0.15, x: 480, y: 674, z: 1.1 }],
    bal: [
      { id: 'r8a', t: S(20), cx: 280, cy: 225, rx: 235, ry: 100, tip: [410, 380], size: 21, txt: 'Teu avô dançava chula que nem ninguém. Só perdeu uma vez na vida.' },
      { id: 'r8b', t: S(21), cx: 830, cy: 330, rx: 120, ry: 50, tip: [800, 470], size: 25, txt: 'Pra quem?' },
      { id: 'r8c', t: S(22), cx: 600, cy: 470, rx: 125, ry: 52, tip: [420, 470], size: 21, txt: 'Nunca quis contar.' },
    ] },
  { n: 9, ini: S(23) - 0.4, cams: [ABERTA(0), { t: S(23) - 0.1, x: 320, y: 649, z: 1.15 }, { t: S(24) - 0.15, x: 480, y: 649, z: 1.15 }, { t: S(25) - 0.1, x: 848, y: 524, z: 1.5 }],
    bal: [
      { id: 'r9a', t: S(23), cx: 200, cy: 305, rx: 165, ry: 60, tip: [260, 405], size: 22, txt: 'Inscrições até sábado.' },
      { id: 'r9b', t: S(24), cx: 510, cy: 320, rx: 95, ry: 45, tip: [480, 470], size: 24, txt: 'Piá…?' },
    ] },
  { n: 10, ini: S(26) - 0.5, cams: [ABERTA(0), { t: S(26) - 0.1, x: 760, y: 649, z: 1.15 }, { t: E(26) + 0.1, x: 637, y: 600, z: 1.55 }, { t: S(27) - 0.15, x: 320, y: 649, z: 1.15 }, { t: E(27) + 0.2, x: 540, y: 700, z: 0.85 }],
    bal: [
      { id: 'r10a', t: S(26), cx: 730, cy: 168, rx: 225, ry: 64, tip: [790, 300], size: 21, txt: 'Assina, se tiver coragem, guri do boné.' },
      { id: 'r10b', t: S(27), cx: 200, cy: 245, rx: 180, ry: 74, tip: [230, 350], size: 22, txt: 'Piá… tu prometeu o pezinho.' },
    ],
    fx: [{ t: E(26) + 0.25, text: 'FWIP', x: 640, y: 430, size: 46, rot: -12, fill: MUST }] },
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
const CARD = S(28) - 0.5;
const fimPag = (i: number) => (i + 1 < PAGS.length ? PAGS[i + 1].ini : CARD);

// recordatórios do narrador (Lauro), na tela
const NARR: { n: number; txt: string }[] = [
  { n: 9, txt: '* Chula: dança gaúcha de sapateio em que os peões fazem passos em volta de uma lança deitada no chão, sem encostar nela.' },
  { n: 12, txt: 'Enquanto isso, no CTG Laço Firme…' },
  { n: 19, txt: 'Foi o “só mais um” número 47.' },
  { n: 25, txt: 'Na coluna da chula, só um nome.' },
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
      <Img src={staticFile(`img/hq/t1c03a/q${p.n}.jpg`)} style={{ position: 'absolute', left: -150, top: -150, width: W + 300, height: H + 300, objectFit: 'cover', filter: 'blur(30px) brightness(0.55) saturate(1.1)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transformOrigin: '0 0', transform: `translate(${tx + shake}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`img/hq/t1c03a/q${p.n}.jpg`)} style={{ position: 'absolute', left: 0, top: top, width: CW, height: hImg, boxShadow: '0 0 60px rgba(0,0,0,.6)' }} />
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
      <div style={{ background: MUST, color: INK, border: `6px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, padding: '14px 24px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: r.n === 9 ? 30 : 40, lineHeight: 1.15, textTransform: 'uppercase', textAlign: 'center' }}>{r.txt}</div>
    </div>
  );
};

const Capa: React.FC<{ tg: number }> = ({ tg }) => {
  const o = interpolate(tg, [0.1, 0.5, S(2) - 0.6, S(2) - 0.2], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ban = interpolate(tg, [3.0, 3.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `5px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAPÍTULO 3
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 110, lineHeight: 1, color: GELO, WebkitTextStroke: `20px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(tg, [0.2, 0.5], [1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        PÉ <span style={{ color: MUST }}>ESQUERDO</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1630, textAlign: 'center', opacity: ban, transform: `scale(${0.8 + 0.2 * ban})` }}>
        <span style={{ background: AZUL, color: '#fff', border: `5px solid ${INK}`, borderRadius: 16, padding: '10px 22px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, boxShadow: `5px 6px 0 ${INK}` }}>
          VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span> A CHULA COM A LANÇA!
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
      <Img src={staticFile('img/hq/t1c03a/q10.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32) blur(4px)', transform: `scale(${1.1 + t * 0.01})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
        <span style={{ background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
          <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 3
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 130, lineHeight: 0.95, color: GELO, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(-3deg) scale(${interpolate(t, [0.1, 0.4], [1.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
        E AGORA,<br /><span style={{ color: MUST }}>PIÁ?</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 740, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Opcao letra="A" cor={AZUL} o={ap(2.0)}>O Piá dança só o pezinho com a Guria</Opcao>
        <Opcao letra="B" cor={VERM} o={ap(5.0)}>O Piá se inscreve também na chula contra o Bento</Opcao>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', opacity: ap(8.0), transform: `scale(${0.85 + 0.15 * ap(8.0)})` }}>
        <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 44, padding: '18px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
          COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
        </div>
        <div style={{ marginTop: 24, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: MUST }}>vale até sexta, 20h</div>
        <div style={{ marginTop: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: GELO }}>O capítulo 4 sai no sábado!</div>
      </div>
    </AbsoluteFill>
  );
};

type Snd = { at: number; name: string; vol: number };
const SONS: Snd[] = [
  ...PAGS.slice(1).map((p) => ({ at: p.ini - 0.05, name: 'whoosh', vol: 0.35 })),
  ...PAGS.flatMap((p) => p.bal.map((b) => ({ at: b.t - 0.05, name: 'pop', vol: 0.18 }))),
  { at: 0.15, name: 'whoosh', vol: 0.5 }, { at: 3.0, name: 'plim', vol: 0.35 },
  { at: E(8) + 0.3, name: 'boing', vol: 0.55 }, { at: E(8) + 0.32, name: 'passo', vol: 0.6 },
  { at: S(10) - 1.2, name: 'passo', vol: 0.8 }, { at: S(10) - 0.85, name: 'passo', vol: 0.7 }, { at: S(10) - 0.7, name: 'passo', vol: 0.7 }, { at: S(10) - 0.4, name: 'passo', vol: 0.8 },
  { at: E(18) + 0.25, name: 'latido_cusco2', vol: 0.6 },
  { at: PAGS[7].ini, name: 'fogo', vol: 0.35 }, { at: PAGS[7].ini, name: 'grilos', vol: 0.25 },
  { at: S(25) - 0.2, name: 'riser', vol: 0.25 },
  { at: E(26) + 0.2, name: 'whoosh', vol: 0.7 },
  { at: CARD, name: 'boom', vol: 0.45 }, { at: CARD + 2.0, name: 'ding', vol: 0.4 }, { at: CARD + 5.0, name: 'ding', vol: 0.4 }, { at: CARD + 8.0, name: 'pop', vol: 0.5 },
];

export const ReelT1C03: React.FC = () => {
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
      <Audio src={staticFile('audio/t1c03_voz.wav')} />
      <Audio src={staticFile('audio/t1c03_musica.mp3')} volume={0.13} />
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS_R))} durationInFrames={Math.round((s.name === 'fogo' || s.name === 'grilos' ? S(23) - PAGS[7].ini : 4) * FPS_R)} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
