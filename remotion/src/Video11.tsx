import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { NoiteCauso, StageLivro, StageTeiniagua, StageGuampa, StageCondenado, StageCerro, MetricProvas, StageMoeda } from './scenes/Causo';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario } from './ui/Overlays';
import { ritmoShots, Stickers, Sticker, flash } from './ritmo';
import { Princesa, PrincesaDefs } from './chars/Princesa';
import rms11 from './data/v11/rms.json';
import words11 from './data/v11/words.json';
import falas11 from './data/v11/falas.json';

/* #011 (curto, vertical) — Domingo de Causo: A Salamanca do Jarau. Os 4 personagens; o Cusco morre de medo. */
export const POPUPS_11 = [5.74, 83.21]; // começo (fala 2 + 0,5) e fecho (fala 18 + 0,5)
/* 20/12 (pedido do usuário): a história começa logo depois do gancho; a origem da lenda (fala 3) foi pro final,
   entre "ainda brilha" (17) e "E aí, Cusco?" (19). Áudio antigo em audio/v11/voz_antes_reordem_20dez.mp3 */
export const DURATION_11 = 90.1;
const rms = makeVoice(rms11 as number[]);
const FALAS = falas11 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words11 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…"]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def, best = -1e9;
  for (const [a, x] of list) if (t >= a && a >= best) { v = x; best = a; }
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19] = Array.from({ length: 19 }).map((_, i) => Fa(i + 1));
/* selo só no final: o Cusco aprova a história, com medo (pedido do usuário) */
const SELO = F19.e + 0.35;
const M = {
  lenda: W('lenda', F3.s), simoes: W('Simões', F3.s), lagartixa: W('lagartixa', F4.s), pedra: W('pedra', F4.s), guampa: W('guampa', F6.s), moca: W('moça', F6.s),
  condenado: W('condenado', F7.s), cusco2: W('Cusco', F19.s), tremeu: W('tremeu', F10.s), cerro: W('Cerro', F10.s), salamanca: W('Salamanca', F10.s),
  sete: W('sete', F12.s), moeda: W('moeda', F13.s), devolveu: W('devolveu', F16.s), livres: W('livres', F16.s), brilha: W('brilha', F17.s), comenta: W('Próximo', F18.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);
const PUF = 0.6; // estalo do fogo no começo

const GROUND = 1868;
const FOGO_X = 470;
const LX = 220, PX = 700, GX = 950, CX = 830;
const LS = 0.38, PS = 0.38, GS = 0.4;

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.simoes - 0.3, b: F3.e + 0.1, draw: (t) => <StageLivro t={t} a={M.simoes - 0.3} /> },
  { a: F4.s + 0.3, b: F4.e + 0.2, draw: (t) => <StageTeiniagua t={t} a={F4.s + 0.3} lagartixaT={M.lagartixa} pedraT={M.pedra} /> },
  { a: F6.s + 0.2, b: F6.e + 0.1, draw: (t) => <StageGuampa t={t} a={F6.s + 0.2} guampaT={M.guampa} mocaT={M.moca} /> },
  { a: F7.s + 0.1, b: F8.s + 0.15, draw: (t) => <StageCondenado t={t} a={F7.s + 0.1} condT={M.condenado} /> },
  { a: M.cerro - 0.5, b: F10.e + 0.2, draw: (t) => <StageCerro t={t} a={M.cerro - 0.5} salT={M.salamanca} /> },
  { a: M.sete - 0.4, b: F12.e + 0.2, draw: (t) => <MetricProvas t={t} a={M.sete - 0.4} /> },
  { a: M.moeda - 0.3, b: F13.e + 0.2, draw: (t) => <StageMoeda t={t} a={M.moeda - 0.3} /> },
  { a: F16.s + 0.6, b: F16.e + 0.2, draw: (t) => <StageMoeda t={t} a={F16.s + 0.6} devolveT={M.devolveu} livresT={M.livres - 0.3} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 980, z: 1, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 300, y: 1460, z, ease });
const KIDS = (at: number, ease?: number, z = 1.3): Shot => ({ at, x: 830, y: 1560, z, ease });
const BASE_SHOTS: Shot[] = ([
  { at: 0, x: 520, y: 1300, z: 1.12 },
  LAU(F1.s + 1.2, 3.5, 1.38), // aproximação lenta no suspense
  KIDS(F2.s, 0.4),
  CARD(M.simoes - 0.5, 0.6),
  CARD(F4.s + 0.1, 0.5),
  KIDS(F5.s, 0.35, 1.36),
  CARD(F6.s, 0.5),
  CARD(F7.s, 1.4),
  KIDS(F8.s, 0.35, 1.36),
  LAU(F9.s, 0.6, 1.45),
  CARD(M.cerro - 0.7, 0.5),
  KIDS(F11.s, 0.35, 1.36),
  CARD(M.sete - 0.6, 0.5),
  CARD(M.moeda - 0.5, 0.5),
  KIDS(F14.s, 0.3, 1.32),
  KIDS(F15.s, 0.5, 1.4),
  CARD(F16.s + 0.4, 0.5),
  WIDE(F17.s, 1.2),
  { at: M.cusco2 - 0.2, x: 560, y: 1480, z: 1.32, ease: 0.6 }, // pertinho do Cusco tremendo no selo
  WIDE(F18.s, 0.6),
] as Shot[]).sort((a, b) => a.at - b.at);
/* ritmo (20/12): cortes curtos dentro das falas, a cada ~1,1 s */
const cardAt = (t: number) => CARDS.some((c) => t >= c.a + 0.2 && t <= c.b - 0.2);
const CARD_V: Omit<Shot, 'at'>[] = [{ x: 560, y: 800, z: 1.2 }, { x: 530, y: 770, z: 1.12, r: -1.2 }, { x: 590, y: 830, z: 1.17, r: 1.2 }, { x: 560, y: 840, z: 1.06 }];
const L_V: Omit<Shot, 'at'>[] = [{ x: 290, y: 1400, z: 1.45 }, { x: 830, y: 1540, z: 1.38 }, { x: 380, y: 1380, z: 1.22, r: -1 }, { x: 560, y: 1300, z: 1.12, r: 1 }];
const SHOTS = ritmoShots(BASE_SHOTS, WORDS, {
  gap: 1.1,
  skip: [[0, 1.3], [M.cusco2 - 0.7, SELO + 1.7]],
  variant: (t, _cur, k) => {
    if (cardAt(t)) return { at: 0, ...CARD_V[k % CARD_V.length] };
    const q = quem(t);
    if (q === 'P') return { at: 0, ...[{ x: 700, y: 1500, z: 1.45 }, { x: 300, y: 1420, z: 1.35 }, { x: 800, y: 1560, z: 1.3, r: 1 }][k % 3] };
    if (q === 'G') return { at: 0, ...[{ x: 930, y: 1500, z: 1.45 }, { x: 300, y: 1420, z: 1.35 }, { x: 820, y: 1560, z: 1.3, r: -1 }][k % 3] };
    return { at: 0, ...L_V[k % L_V.length] };
  },
});
const SX = [880, 200];
const ST: [string, string][] = [
  ['verdade?', '🤔'], ['longe', '🌍'], ['Aguá', '🦎'], ['princesa?', '😳'], ['lagoa', '💧'], ['vinho', '🍷'],
  ['descobriram', '😬'], ['aconteceu', '😨'], ['feia', '😱'], ['tremeu', '💥'], ['Quaraí', '📍'], ['alguém', '👀'], ['pobre', '🪙'],
  ['pior', '🔥'], ['riqueza', '💰'], ['poder', '👑'], ['recusou', '🙅'], ['rico', '🤑'], ['fácil', '🤔'], ['azar', '😬'], ['quebrou', '💫'],
  ['livres', '🕊️'], ['lua', '🌕'], ['antigas', '📜'], ['1913', '📖'], ['Vota', '🗳️'],
];
const WX = (raw: string) => WORDS.find((x) => x.w === raw)!.s; // palavra exata ("princesa" ≠ "princesa?")
const STICKERS: Sticker[] = ST.map(([w, e], i) => ({ at: WX(w) - 0.05, emoji: e, x: SX[i % 2], y: 1180 }));
/* close da princesa (20/12, técnica do ÓRBITA: uma imagem por frase e imagem forte no 1º quadro) */
const INSERTS: { a: number; b: number; abre?: boolean }[] = [
  { a: 0, b: 1.9, abre: true },
  { a: W('princesa', 3.5) - 0.05, b: F1.e + 0.05 },
  { a: W('presos', F10.s) - 0.05, b: W('Salamanca', F10.s) - 0.15 },
];
const FLASHES = [M.tremeu, M.salamanca, PUF, INSERTS[1].a, INSERTS[2].a];
const PUNCHES = [PUF, M.tremeu, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'squint'], [F1.e, 'smile'], [F3.s, 'talk'], [F4.s, 'squint'], [F5.s, 'smile'], [F6.s, 'talk'], [F7.s, 'stern'], [F8.s, 'squint'], [F9.s, 'squint'], [F10.s, 'stern'], [F11.s, 'smile'], [F12.s, 'talk'], [F14.s, 'smile'], [F16.s, 'laugh'], [F16.s + 1.4, 'talk'], [F17.s, 'squint'], [M.cusco2 - 0.6, 'delight'], [SELO, 'laugh'], [F18.s, 'talk'], [F18.e, 'wink']];
const LARM: [number, ArmPose][] = [[0, 'down'], [M.simoes - 0.2, 'pointUp'], [F3.e, 'down'], [F4.s + 0.3, 'pointSide'], [F4.e, 'down'], [F7.s, 'wag'], [F7.e, 'down'], [M.cerro, 'pointUp'], [F10.e, 'down'], [F12.s, 'pointSide'], [F12.e, 'down'], [F16.s, 'wag'], [F16.s + 1.4, 'down'], [M.brilha - 0.6, 'pointUp'], [M.cusco2 - 0.2, 'pointDown'], [SELO + 0.6, 'down'], [M.comenta, 'pointSide'], [F18.e, 'thumbsUp']];
const PEXPR: [number, PiaExpr][] = [[0, 'shock'], [F2.s, 'talk'], [F2.e, 'pout'], [F4.s, 'shock'], [F6.s, 'smile'], [F7.s, 'shock'], [F8.s, 'talk'], [F8.e, 'shock'], [F10.s, 'shock'], [F12.s, 'shock'], [F13.s, 'smile'], [F14.s, 'laugh'], [F15.s, 'pout'], [F16.s, 'smile'], [F17.s, 'shock'], [SELO, 'laugh'], [F18.e, 'laugh']];
const PARMS: [number, PiaArms][] = [[0, 'cross'], [F2.s, 'shrug'], [F2.e, 'cross'], [F13.e, 'down'], [F14.s, 'cheer'], [F14.e + 0.2, 'down'], [F15.s, 'cross'], [F16.e, 'down'], [F18.e, 'cheer']];
const GEXPR: [number, GuriaExpr][] = [[0, 'smile'], [PUF, 'shock'], [F2.s, 'smile'], [F5.s, 'talk'], [F5.e, 'shock'], [F6.s, 'smile'], [F7.s, 'shock'], [F10.s, 'shock'], [F11.s, 'talk'], [F11.e, 'smile'], [F15.s, 'smug'], [F15.e, 'smile'], [F17.s, 'shock'], [SELO, 'laugh'], [F18.e, 'laugh']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F5.s, 'present'], [F5.e, 'down'], [F11.s, 'count'], [F11.e, 'down'], [F15.s, 'cross'], [F15.e, 'down'], [F18.e, 'cheer']];

const Chip: React.FC<{ t: number; a: number; b: number; text: string; kind?: 'bad' | 'good' | 'warn' | 'info'; y?: number }> = ({ t, a, b, text, kind = 'info', y = 300 }) => {
  if (t < a || t > b) return null;
  const bg = { bad: '#8E1B1B', good: '#2E7D32', warn: MUST, info: 'rgba(20,16,12,.9)' }[kind];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: clamp((b - t) / 0.15) }}>
      <div style={{ transform: `scale(${pop(t, a)})`, background: bg, color: kind === 'warn' ? '#1E1B18' : '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: text.length > 26 ? 36 : 44, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,.45)', border: '4px solid rgba(255,255,255,.85)' }}>{text}</div>
    </div>
  );
};

const ClosePrincesa: React.FC<{ t: number; a: number; b: number; abre?: boolean }> = ({ t, a, b, abre }) => {
  const p = t - a, k = clamp(p / (b - a));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <PrincesaDefs />
        <defs>
          <radialGradient id="v11ins" cx="50%" cy="58%" r="70%"><stop offset="0" stopColor="#FF6A2A" /><stop offset="0.45" stopColor="#8E0F1E" /><stop offset="1" stopColor="#12030A" /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#v11ins)" />
        {Array.from({ length: 14 }).map((_, i) => {
          const g = (i / 14) * Math.PI * 2 + p * 0.25;
          return <path key={i} d={`M540,1120 L${540 + Math.cos(g - 0.06) * 1300},${1120 + Math.sin(g - 0.06) * 1300} L${540 + Math.cos(g + 0.06) * 1300},${1120 + Math.sin(g + 0.06) * 1300} Z`} fill="#FFB070" opacity={0.08} />;
        })}
        <g transform={`translate(${540 + Math.sin(t * 50) * 3},${(abre ? 1290 : 1180) - k * 30}) scale(${(abre ? 1.22 : 1.45) + k * 0.08})`}><Princesa t={t} /></g>
      </svg>
      {abre && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.02, transform: `scale(${pop(t, 0.05, 0.3)}) rotate(-2deg)` }}>
          <div style={{ fontSize: 112, color: '#fff', WebkitTextStroke: '10px #1A0604', paintOrder: 'stroke', textShadow: '0 0 30px #FF3A1A' }}>UMA PRINCESA</div>
          <div style={{ fontSize: 124, color: '#fff', WebkitTextStroke: '10px #1A0604', paintOrder: 'stroke', textShadow: '0 0 30px #FF3A1A' }}>PRESA NUM</div>
          <div style={{ fontSize: 168, color: '#FFD27A', WebkitTextStroke: '12px #1A0604', paintOrder: 'stroke', textShadow: '0 0 36px #FF3A1A' }}>CERRO?!</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SFX: [string, number, number][] = [
  ['fogo_puf', PUF, 0.45], ['ganido', PUF + 0.15, 0.25], ['boing', PUF + 0.05, 0.12],
  ['whoosh', M.simoes - 0.45, 0.15], ['plim', M.pedra, 0.25], ['agua', M.guampa - 0.3, 0.15], ['sino', M.moca, 0.18],
  ['boom', M.condenado, 0.35], ['ganido', M.condenado + 0.3, 0.2],
  ['fogo_puf', M.tremeu, 0.5], ['boom', M.tremeu, 0.45], ['ganido', M.tremeu + 0.3, 0.25], ['boing', M.tremeu + 0.1, 0.12],
  ['riser', M.salamanca - 0.9, 0.15], ['boom', M.salamanca, 0.25],
  ...Array.from({ length: 7 }).map((_, i) => ['pop', M.sete - 0.1 + i * (2.6 / 7), 0.14] as [string, number, number]),
  ['sino', M.moeda + 0.2, 0.2], ['boing', F14.s, 0.18], ['whoosh', M.devolveu, 0.2], ['acerto', M.livres - 0.3, 0.25],
  ['riser', M.brilha - 0.8, 0.12],
  ['boom', INSERTS[1].a, 0.18], ['riser', INSERTS[2].a - 0.6, 0.12], ['boom', INSERTS[2].a, 0.2],
  ...STICKERS.map((s) => ['pop', s.at, 0.1] as [string, number, number]),
  // final: o Cusco aprova a história, morrendo de medo
  ['patinhas', M.cusco2, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['ganido', SELO + 0.6, 0.25], ['patinhas', SELO + 1.3, 0.25], ['plim', M.comenta, 0.22],
];

export const Video11: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const fogo = 1 + 0.9 * Math.max(clamp(1 - Math.abs(t - PUF - 0.15) / 0.5), clamp(1 - Math.abs(t - M.tremeu - 0.15) / 0.7)) - 0.35 * clamp((t - M.condenado) / 0.3) * clamp((F8.e - t) / 0.4);
  const cerroBrilho = Math.max(clamp((t - M.salamanca) / 0.8) * clamp((F10.e + 0.5 - t) / 0.5), clamp((t - M.brilha + 0.3) / 1.0)) * (0.7 + 0.3 * Math.sin(t * 4));
  const startle = (at: number, h: number) => jump(t, at, 0.35, h);
  const pHop = startle(PUF, 50) + startle(M.tremeu, 50) + jump(t, F14.s, 0.4, 100) + jump(t, F18.e, 0.4, 90);
  const gHop = startle(PUF + 0.05, 40) + startle(M.tremeu + 0.05, 40) + jump(t, F18.e + 0.1, 0.4, 90);
  /* Cusco com medo: treme o tempo todo, tapa os olhos no suspense, pula nos sustos, se esconde atrás da Guria, sai tremendo pro selo */
  const C_GO = M.cusco2 + 0.2, C_STOP = C_GO + 0.8, C_BACK = SELO + 1.2, C_HOME = C_BACK + 0.8;
  const C_FUGA = 1e9;
  const hide = t > M.tremeu && t < F11.e + 0.4;
  const homeX = hide ? kf(t, [[M.tremeu, CX], [M.tremeu + 0.4, 985]]) : t > F11.e + 0.4 && t < F11.e + 1.0 ? kf(t, [[F11.e + 0.4, 985], [F11.e + 1.0, CX]]) : CX;
  const cRun = (t > C_GO && t < C_STOP) || (t > C_BACK && t < C_HOME) || (t > C_FUGA && t < C_FUGA + 1.6) || (t > F11.e + 0.4 && t < F11.e + 1.0) || (t > M.tremeu && t < M.tremeu + 0.4);
  const cX = t > C_FUGA ? kf(t, [[C_FUGA, CX], [C_FUGA + 1.6, 1400]]) : t >= C_GO && t <= C_HOME ? kf(t, [[C_GO, CX], [C_STOP, 560], [C_BACK, 560], [C_HOME, CX]]) : homeX;
  const cDir = (t > C_GO && t < C_STOP) || (t > F11.e + 0.4 && t < F11.e + 1.0) ? -1 : 1;
  const feliz = t > F14.s && t < F15.e;
  const tremor = feliz ? 0 : Math.sin(t * 55) * (t > C_STOP && t < C_BACK ? 5 : 3.5); // no selo treme mais ainda
  const olhos = (t > F7.s && t < F8.e) || (t > M.tremeu + 0.4 && t < M.tremeu + 2.5) || (t > M.brilha - 0.6 && t < F3.s + 0.3) || (t > F19.s && t < C_GO) || (t > SELO + 0.5 && t < C_BACK);
  const cHop = startle(PUF, 70) + startle(M.tremeu, 80) + (Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : 0) + (feliz ? Math.abs(Math.sin(t * 9)) * 14 : 0);
  const cShow = t < C_FUGA + 1.6;
  const lightCx = FOGO_X;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <defs>
          <radialGradient id="v11luz" gradientUnits="userSpaceOnUse" cx={lightCx} cy={1760} r={1100}>
            <stop offset="0" stopColor="#FF9A3C" stopOpacity={0.08} />
            <stop offset="0.35" stopColor="#1A1030" stopOpacity={0.18} />
            <stop offset="1" stopColor="#05060E" stopOpacity={0.62} />
          </radialGradient>
        </defs>
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <NoiteCauso t={t} fogo={fogo} cerroBrilho={cerroBrilho} fogoX={FOGO_X} cenario="cerro" />
          <g transform={`translate(${LX},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2) * 2} walk={0} hop={0}
              cuiaRaise={t > F3.s - 0.6 && t < F3.s + 0.6 ? Math.sin(((t - F3.s + 0.6) / 1.2) * Math.PI) : 0} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'shock')} arms={pick(t, PARMS, 'cross')} walk={0} hop={pHop / PS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          {cShow && (
            <g transform={`translate(${cX + tremor},${GROUND - 10 - cHop})`}>
              {cRun ? (
                <g transform={`scale(${0.45 * cDir},0.45)`}><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={t >= C_STOP && t <= C_BACK ? -18 : -8 + Math.sin(t * 2) * 4} paw={olhos ? 1 : 0} /></g>
              )}
            </g>
          )}
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : 6} />
          </g>
          <rect x={-600} y={-600} width={2280} height={3120} fill="url(#v11luz)" />
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      {(() => {
        const perigo = clamp((t - F7.s) / 0.8) * clamp((F10.e + 0.6 - t) / 0.8);
        const alivio = clamp((t - M.livres + 0.3) / 0.6) * clamp((F17.e + 0.5 - t) / 1.0);
        return <>
          {perigo > 0 && <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 60%, rgba(120,0,30,0) 30%, rgba(80,0,40,.55) 100%)', mixBlendMode: 'multiply', opacity: perigo }} />}
          {alivio > 0 && <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, rgba(255,190,70,.55), rgba(255,150,40,.15) 75%)', mixBlendMode: 'soft-light', opacity: alivio }} />}
        </>;
      })()}
      {INSERTS.map((x, i) => t >= x.a && t < x.b ? <ClosePrincesa key={i} t={t} a={x.a} b={x.b} abre={x.abre} /> : null)}
      <HUD num="#011" cat="🔥 DOMINGO DE CAUSO" />
      <Chip t={t} a={M.lenda - 0.1} b={M.simoes - 0.4} text="📖 É LENDA!" kind="warn" />
      <Chip t={t} a={M.cusco2 - 0.1} b={SELO - 0.1} text="🐕 TU APROVA A HISTÓRIA, CUSCO?" kind="warn" />
      <Chip t={t} a={F14.s} b={F15.e} text="🪙 RICO PRA SEMPRE?" kind="warn" />
      <Chip t={t} a={M.brilha - 0.4} b={F3.s - 0.1} text="🌕 DIZEM QUE AINDA BRILHA…" />
      {t >= M.comenta + 0.2 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, M.comenta + 0.2, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 50, color: MUST }}>🔥 PRÓXIMO CAUSO?</div>
            <div style={{ fontSize: 50, marginTop: 6, opacity: t > W("M'Boitatá,", F18.s) - 0.1 ? 1 : 0.15, transform: `scale(${t > W("M'Boitatá,", F18.s) - 0.1 ? pop(t, W("M'Boitatá,", F18.s) - 0.1) : 1})` }}>🐍 M'BOITATÁ</div>
            <div style={{ fontSize: 50, opacity: t > W('Lunar', F18.s) - 0.1 ? 1 : 0.15, transform: `scale(${t > W('Lunar', F18.s) - 0.1 ? pop(t, W('Lunar', F18.s) - 0.1) : 1})` }}>🌙 LUNAR DE SEPÉ</div>
            <div style={{ fontSize: 50, opacity: t > W('Lobisomem?', F18.s) - 0.1 ? 1 : 0.15, transform: `scale(${t > W('Lobisomem?', F18.s) - 0.1 ? pop(t, W('Lobisomem?', F18.s) - 0.1) : 1})` }}>🐺 LOBISOMEM</div>
            <div style={{ fontSize: 36, marginTop: 10, color: MUST }}>VOTA NOS STORIES 👆</div>
          </div>
        </div>
      )}
      <Stickers t={t} list={STICKERS} hidden={t > SELO - 0.3 && t < SELO + 1.9} />
      {FLASHES.some((f) => flash(t, f) > 0) && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: Math.max(...FLASHES.map((f) => flash(t, f))) }} />}
      <SeloCusco t={t} at={SELO} num="#011" tema="SALAMANCA DO JARAU" cy={860} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < F18.s - 0.05)} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2 && t < SELO + 1.9} />
      {t > DURATION_11 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_11 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v11_voz.mp3')} />
      <Audio src={staticFile('audio/v11_musica.mp3')} volume={0.7} />
      <Audio src={staticFile('sfx/grilos.wav')} loop volume={0.05} />
      <Audio src={staticFile('sfx/fogo.wav')} loop volume={0.1} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
