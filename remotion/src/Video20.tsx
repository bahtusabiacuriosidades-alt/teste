import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { NatalWorld, StageCalorao, StageHemisferios, StageAquiEmCasa, MetricNatalLuz, StagePapaiGaucho, GorroCusco } from './scenes/Natal';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import { ritmoShots, Tags, Tag, Clima, flash } from './ritmo';
import rms20 from './data/v20/rms.json';
import words20 from './data/v20/words.json';
import falas20 from './data/v20/falas.json';

/* #020 (curto, vertical) — Segunda da curiosidade (especial de Natal): o Natal gaúcho cai em pleno verão.
   Lauro, Piá, Guria (as duas crianças juntas no especial) e o Cusco de gorrinho. Cenário novo NatalWorld:
   pátio da casa do Lauro numa noite quente de dezembro.
   Abertura nova: fato grudado no "Bah, tu sabia" e escrito na tela desde o 1º quadro. Selo do Cusco só no final. */
export const DURATION_20 = 72.3;
const rms = makeVoice(rms20 as number[]);
const FALAS = falas20 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkOf = (q: string) => (t: number) => (quem(t) === q ? rms(t) : 0);
const talkL = talkOf('L'), talkP = talkOf('P'), talkG = talkOf('G');
const WORDS = words20 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def, best = -1e9;
  for (const [a, x] of list) if (t >= a && a >= best) { v = x; best = a; }
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15] = Array.from({ length: 15 }, (_, i) => Fa(i + 1));
export const SELO_20 = F15.e + 0.35;
// popup de seguir nos primeiros 10 s e no final (pedido do usuário, 11/12/2026)
export const POPUPS_20 = [F2.s + 0.5, F13.s + 0.5];
const SELO = SELO_20;
const M = {
  verao: W('verão', 0), bombacha: W('bombacha', 0), neve: W('neve', F2.s), congelador: W('congelador', F3.s),
  europa: W('Europa', F4.s), aqui: W('Aqui', F4.s + 4), boneco: W('boneco', F5.s),
  vent: W('ventilador', F6.s), melancia: W('melancia', F6.s), churrasco: W('churrasco', F6.s),
  serra: W('Serra', F7.s), luz: W('Luz', F8.s), ano: W('1986', F8.s), maior: W('maior', F8.s),
  calor: W('calor', F9.s), casacao: W('casacão', F10.s), coitado: W('Coitado', F10.s), bomb2: W('bombacha', F10.s),
  cavalo: W('cavalo', F11.s), cusco: W('Cusco', F12.s), comenta: W('Comenta', F13.s), manda: W('manda', F14.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);

const GROUND = 1868;
const PX = 690, GX = 920;
const LS = 0.38, PS = 0.4, GS = 0.4;
/* o Lauro entra pelo pátio já falando */
const LX = (t: number) => kf(t, [[0, -140], [2.2, 240]]);
const lauroWalk = (t: number) => (t < 2.2 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: -1.5, b: F1.e + 0.25, draw: (t) => <StageCalorao t={t} /> },
  { a: F4.s + 0.2, b: F4.e + 0.2, draw: (t) => <StageHemisferios t={t} a={F4.s + 0.2} euT={M.europa - 0.1} aquiT={M.aqui - 0.1} /> },
  { a: F6.s + 0.2, b: F6.e + 0.3, draw: (t) => <StageAquiEmCasa t={t} a={F6.s + 0.2} ventT={M.vent} melT={M.melancia} churT={M.churrasco} /> },
  { a: F8.s, b: F8.e + 0.2, draw: (t) => <MetricNatalLuz t={t} a={F8.s} anoT={M.ano} hojeT={M.maior} /> },
  { a: F10.s, b: F12.e + 0.2, draw: (t) => <StagePapaiGaucho t={t} a={F10.s} virT={M.bomb2 - 0.2} cavaloT={M.cavalo - 0.2} cuscoT={M.cusco - 0.4} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number, z = 1.05): Shot => ({ at, x: 560, y: 830, z, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const PIA = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 680, y: 1530, z, ease });
const GUR = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 880, y: 1530, z, ease });
const KIDS = (at: number, ease?: number): Shot => ({ at, x: 790, y: 1480, z: 1.25, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 330, y: 1460, z, ease });
const BASE_SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 1080, z: 1.02 },
  PIA(F2.s - 0.1, 0.3),
  GUR(F3.s, 0.3),
  CARD(F4.s, 0.45),
  PIA(F5.s, 0.3, 1.5),
  CARD(F6.s, 0.45),
  GUR(F7.s, 0.3),
  CARD(F8.s, 0.45),
  PIA(F9.s, 0.3),
  CARD(F10.s, 0.45),
  CARD(F11.s, 0.5, 1.1),
  CARD(F12.s, 0.5, 1.05),
  WIDE(F13.s, 0.6),
  LAU(F14.s, 0.45, 1.2),
  { at: F15.s, x: 520, y: 1500, z: 1.2, ease: 0.4 }, // o Cusco pro selo final
] as Shot[]).sort((a, b) => a.at - b.at);
/* ritmo (21/12, pedido do usuário): cortes curtos nas falas + tarjas de palavra-chave (sem emoji) + cor de clima */
const cardAt = (t: number) => CARDS.find((c) => t >= c.a + 0.2 && t <= c.b - 0.2);
const CARD_V: Omit<Shot, 'at'>[] = [{ x: 560, y: 800, z: 1.2 }, { x: 530, y: 770, z: 1.12, r: -1 }, { x: 590, y: 830, z: 1.17, r: 1 }, { x: 560, y: 840, z: 1.06 }];
const L_V: Omit<Shot, 'at'>[] = [{ x: 330, y: 1400, z: 1.42 }, { x: 790, y: 1500, z: 1.32 }, { x: 420, y: 1380, z: 1.2, r: -1 }, { x: 560, y: 1250, z: 1.1, r: 1 }];
const SHOTS = ritmoShots(BASE_SHOTS, WORDS, {
  gap: 1.1,
  skip: [[F15.s - 0.3, 99]],
  variant: (t, _cur, k) => {
    const c = cardAt(t);
    if (c && c.a < 0) return { at: 0, ...[{ x: 480, y: 1180, z: 1.12 }, { x: 560, y: 1100, z: 1.04, r: -1 }, { x: 440, y: 1220, z: 1.18, r: 1 }][k % 3] };
    if (c) return { at: 0, ...CARD_V[k % CARD_V.length] };
    const q = quem(t);
    if (q === 'P') return { at: 0, ...[{ x: 690, y: 1500, z: 1.45 }, { x: 330, y: 1420, z: 1.3 }, { x: 800, y: 1520, z: 1.28, r: 1 }][k % 3] };
    if (q === 'G') return { at: 0, ...[{ x: 910, y: 1500, z: 1.45 }, { x: 330, y: 1420, z: 1.3 }, { x: 800, y: 1520, z: 1.28, r: -1 }][k % 3] };
    return { at: 0, ...L_V[k % L_V.length] };
  },
});
const WX = (raw: string, after = 0) => WORDS.find((x) => x.w === raw && x.s >= after - 0.3)!.s;
const TAGS: Tag[] = [
  { at: WX('neve', F2.s) - 0.05, txt: 'NEVE?', sub: 'NO NATAL GAÚCHO', side: 'L' },
  { at: WX('congelador,') - 0.05, txt: 'SÓ NO CONGELADOR', side: 'R' },
  { at: WX('boneco') - 0.05, txt: 'BONECO DE NEVE', sub: 'NEM PENSAR', side: 'R' },
  { at: WX('Serra') - 0.05, txt: 'SERRA GAÚCHA', side: 'L' },
  { at: WX('inteiro?') - 0.05, txt: 'FAMOSO NO BRASIL', side: 'R', dur: 1.0 },
  { at: WX('lá,', F9.s) - 0.05, txt: 'E O PAPAI NOEL?', side: 'L', dur: 1.0 },
  { at: WX('calor?') - 0.05, txt: 'PASSA CALOR?', side: 'R', dur: 0.8 },
];
const FRIO: [number, number][] = [[F2.s, F3.e + 0.2], [WX('Europa,') - 0.1, WX('Aqui,', F4.s + 4) - 0.1], [F5.s, F5.e + 0.2]];
const QUENTE: [number, number][] = [[WX('Aqui,', F4.s + 4) - 0.1, F4.e + 0.3], [WX('churrasco,') - 0.2, F6.e + 0.4], [M.casacao - 0.1, F10.e + 0.2]];
const FLASHES = [M.verao, WX('Aqui,', F4.s + 4) - 0.05, M.bomb2];
const PUNCHES = [M.verao, M.coitado, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'delight'], [F1.e, 'smile'], [F2.s, 'smile'], [F3.s, 'laugh'], [F4.s, 'laugh'], [F4.s + 1, 'talk'], [F5.s, 'smile'], [F6.s, 'talk'], [M.churrasco, 'delight'], [F7.s, 'smile'], [F8.s, 'delight'], [F8.s + 1.2, 'talk'], [F9.s, 'smile'], [F10.s, 'laugh'], [F10.s + 1, 'talk'], [M.coitado, 'squint'], [M.bomb2, 'laugh'], [F11.s, 'laugh'], [F14.s, 'smile'], [F14.s + 0.3, 'talk'], [F13.s, 'talk'], [F15.s, 'delight'], [SELO, 'laugh']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [2.2, 'pointUp'], [F1.e, 'down'], [F4.s, 'pointUp'], [M.aqui, 'thumbsUp'], [F4.e, 'down'], [M.vent - 0.2, 'pointSide'], [M.churrasco, 'thumbsUp'], [F6.e, 'down'], [M.luz - 0.2, 'pointUp'], [F8.e, 'down'], [M.casacao - 0.2, 'wag'], [M.bomb2, 'thumbsUp'], [F10.e, 'down'], [M.comenta, 'pointDown'], [F13.e, 'down'], [M.manda, 'wave'], [F14.e, 'down'], [F15.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const PEXPR: [number, PiaExpr][] = ([[0, 'smile'], [M.verao, 'shock'], [F2.s, 'pout'], [F3.s, 'pout'], [F4.s, 'pout'], [F5.s, 'pout'], [F5.e, 'smile'], [M.melancia, 'laugh'], [F7.s, 'smile'], [F9.s, 'smug'], [F10.s, 'smile'], [M.coitado, 'laugh'], [F12.s, 'laugh'], [F13.s, 'smile'], [SELO, 'laugh']] as [number, PiaExpr][]).sort((a, b) => a[0] - b[0]);
const PARMS: [number, PiaArms][] = ([[0, 'down'], [F2.s, 'shrug'], [F2.e, 'cross'], [F3.e, 'cross'], [F4.e, 'down'], [F5.s, 'shrug'], [F5.e, 'down'], [M.churrasco, 'cheer'], [F6.e, 'down'], [F9.s, 'present'], [F9.e, 'down'], [F12.s, 'cheer'], [F12.e, 'down'], [SELO, 'cheer']] as [number, PiaArms][]).sort((a, b) => a[0] - b[0]);
const GEXPR: [number, GuriaExpr][] = ([[0, 'smile'], [M.verao, 'shock'], [F2.s, 'smug'], [F3.s, 'laugh'], [F3.e, 'smile'], [F5.s, 'smug'], [F6.s, 'smile'], [F7.s, 'talk'], [F7.e, 'smile'], [M.maior, 'shock'], [F9.s, 'smile'], [M.coitado, 'laugh'], [F11.s, 'laugh'], [F12.s, 'laugh'], [F13.s, 'smile'], [SELO, 'laugh']] as [number, GuriaExpr][]).sort((a, b) => a[0] - b[0]);
const GARMS: [number, GuriaArms][] = ([[0, 'down'], [F3.s, 'hips'], [F3.e, 'down'], [F7.s, 'present'], [F7.e, 'down'], [M.maior, 'cheer'], [F8.e, 'down'], [F11.s, 'count'], [F11.e, 'down'], [F13.s, 'skirt'], [F13.e + 0.5, 'down'], [SELO, 'cheer']] as [number, GuriaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['sino', 0.0, 0.22], ['grilos', 0.0, 0.08], ['boom', M.verao, 0.22], ['pop', M.bombacha, 0.25],
  ...[0.3, 0.9, 1.5, 2.0].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['toin', F2.s + 0.1, 0.2], ['boing', M.congelador, 0.2],
  ['whoosh', F4.s, 0.18], ['vento', M.europa, 0.14], ['ding', M.aqui, 0.24],
  ['erro', M.boneco, 0.14],
  ['whoosh', F6.s, 0.18], ['vento', M.vent, 0.16], ['pop', M.vent, 0.24], ['pop', M.melancia, 0.24], ['pop', M.churrasco, 0.24], ['fogo', M.churrasco, 0.2],
  ['plim', F7.s + 0.2, 0.2],
  ['whoosh', F8.s, 0.18], ['riser', M.ano - 0.6, 0.12], ['sino', M.ano, 0.22], ['aplauso', M.maior, 0.18], ['ding', M.maior, 0.24],
  ['whoosh', F10.s, 0.18], ['toin', M.coitado, 0.2], ['scratch', M.bomb2 - 0.2, 0.16], ['pop', M.bomb2 + 0.25, 0.26],
  ['galope', M.cavalo - 0.2, 0.22], ['patinhas', M.cusco - 0.4, 0.3], ['sino', M.cusco, 0.2],
  ['pop', M.comenta, 0.24], ['plim', M.manda, 0.22],
  ['patinhas', F15.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['sino', SELO + 0.1, 0.2],
];

export const Video20: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? (card.a < 0 ? 1 : clamp((t - card.a) / 0.35)) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, F2.s, 0.35, 40) + jump(t, M.churrasco, 0.35, 60) + jump(t, F12.s, 0.35, 60) + jump(t, SELO, 0.4, 70);
  const gHop = jump(t, M.maior, 0.35, 50) + jump(t, F11.s, 0.35, 40) + jump(t, SELO + 0.1, 0.4, 70);
  const lHop = jump(t, M.churrasco, 0.3, 26) + jump(t, M.bomb2, 0.3, 26);
  /* Cusco de gorrinho sentado entre o Lauro e o Piá; no fim corre um pouco pro meio, late e o selo carimba */
  const CX = 470, SELO_X = 540;
  const S_GO = F15.s, S_STOP = S_GO + 0.5;
  const cRun = t > S_GO && t < S_STOP;
  const cX = kf(t, [[S_GO, CX], [S_STOP, SELO_X]]);
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, M.cusco, 0.4, 50);
  const tilt = t >= S_STOP ? -18 : Math.sin(t * 1.5) * 6;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1235' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <NatalWorld t={t} />
          <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform="scale(0.45)"><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={0} /><GorroCusco tilt={tilt} /></g>
            )}
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS}
              gaze={quem(t) === 'L' ? 1 : 0.4} tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS}
              gaze={quem(t) === 'L' ? 1 : 0.4} tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          {card && <g transform={`translate(${card.a < 0 ? 690 : 560},${(card.a < 0 ? 1050 : 780) + (1 - cIn) * 50}) scale(${(card.a < 0 ? 0.52 : 0.82) * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4 + (card.a < 0 ? 3 : 0)})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      {FRIO.map(([a, b], i) => <Clima key={'f' + i} t={t} a={a} b={b} cor="radial-gradient(circle at 50% 45%, rgba(120,190,255,.55), rgba(40,90,200,.6))" />)}
      {QUENTE.map(([a, b], i) => <Clima key={'q' + i} t={t} a={a} b={b} cor="radial-gradient(circle at 50% 45%, rgba(255,190,80,.6), rgba(255,110,30,.45))" />)}
      {FLASHES.some((f) => flash(t, f) > 0) && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: Math.max(...FLASHES.map((f) => flash(t, f, 0.45))) }} />}
      <HUD num="#020" cat="ESPECIAL DE NATAL" />
      {/* gancho escrito desde o 1º quadro */}
      {t < F1.e + 0.25 && (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 270, textAlign: 'center', opacity: clamp((F1.e + 0.25 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 18, padding: '6px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 34, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 12, fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1.04, color: '#fff', WebkitTextStroke: '12px #2A1A0A', paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
            NATAL GAÚCHO
            <div style={{ color: MUST, fontSize: 92, transform: `scale(${t < M.verao - 0.15 ? 1 : 1 + 0.15 * (1 - pop(t, M.verao - 0.15, 0.25))})` }}>= VERÃO!</div>
          </div>
        </div>
      )}
      {t >= F13.s && t < F15.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, F13.s, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: '6px solid #C62828', fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 48 }}>COMO É O NATAL<br />AÍ NA TUA CASA?</div>
            <div style={{ fontSize: 64, color: MUST }}>COMENTA AQUI</div>
          </div>
        </div>
      )}
      {t >= F14.s && t < F13.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, F14.s, 0.25)}) rotate(2deg)` }}>
          <div style={{ display: 'inline-block', background: MUST, borderRadius: 34, padding: '22px 36px', border: '6px solid #fff', fontFamily: FONT, fontWeight: 900, color: '#1E1B18', lineHeight: 1.15 }}>
            <div style={{ fontSize: 54 }}>MANDA PRA QUEM</div>
            <div style={{ fontSize: 44 }}>VAI PASSAR O NATAL CONTIGO</div>
          </div>
        </div>
      )}
      {t > F15.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F15.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>TU APROVA, CUSCO?</div>
        </div>
      )}
      <Tags t={t} list={TAGS} hidden={t > F14.s - 0.1} />
      <SeloCusco t={t} at={SELO} num="#020" tema="NATAL GAÚCHO" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2} />
      {t > DURATION_20 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_20 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v20_voz.mp3')} />
      <Audio src={staticFile('audio/v20_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
