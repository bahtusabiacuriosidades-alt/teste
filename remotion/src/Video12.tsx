import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { NoiteCauso, StageLivro } from './scenes/Causo';
import { StageVela, StageMenino, StageCarreira, MetricTrinta, StageLuzinhas, StageSobrio, StageNossaSenhora, StageCampeando } from './scenes/Negrinho';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms12 from './data/v12/rms.json';
import words12 from './data/v12/words.json';
import falas12 from './data/v12/falas.json';

/* #012 (curto, vertical) — Domingo de Causo (estreia): O Negrinho do Pastoreio. Os 4 personagens.
   Trecho da escravidão e do castigo em tom sóbrio: nada de piada, o Cusco quietinho e triste, o castigo só é dito. */
export const DURATION_12 = 90.0;
const rms = makeVoice(rms12 as number[]);
const FALAS = falas12 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words12 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17] = Array.from({ length: 17 }).map((_, i) => Fa(i + 1));
/* selo só no final: o Cusco aprova a história, com medo */
const SELO = F16.e + 0.35;
const M = {
  vela: W('vela', 0), lenda: W('lenda', F3.s), simoes: W('Simões', F3.s), senhora: W('Nossa', F4.s), carreira: W('carreira', F5.s), perdeu: W('perdeu', F5.s),
  dias: W('dias', F7.s), pingo: W('pingo', F8.s), formigueiro: W('formigueiro', F10.s), senhora2: W('Nossa', F11.s), marca: W('marca', F11.s),
  cusco: W('Cusco', F16.s), proximo: W('Próximo', F17.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);
const SOB_A = F10.s - 0.2, SOB_B = M.senhora2 - 0.6; // trecho sóbrio (castigo)
const sober = (t: number) => t > SOB_A && t < SOB_B;

const GROUND = 1868;
const FOGO_X = 470;
const LX = 220, PX = 700, GX = 950, CX = 830;
const LS = 0.38, PS = 0.38, GS = 0.4;

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.vela - 0.2, b: F1.e + 0.2, draw: (t) => <StageVela t={t} a={M.vela - 0.2} texto="🕯️ PRO NEGRINHO DO PASTOREIO" /> },
  { a: M.simoes - 0.3, b: F3.e + 0.1, draw: (t) => <StageLivro t={t} a={M.simoes - 0.3} /> },
  { a: F4.s + 0.2, b: F4.e + 0.2, draw: (t) => <StageMenino t={t} a={F4.s + 0.2} senhoraT={M.senhora} /> },
  { a: M.carreira - 0.3, b: F6.e + 0.1, draw: (t) => <StageCarreira t={t} a={M.carreira - 0.3} perdeuT={M.perdeu} /> },
  { a: F7.s + 0.3, b: F7.e + 0.2, draw: (t) => <MetricTrinta t={t} a={F7.s + 0.3} diasT={M.dias} /> },
  { a: F8.s + 0.2, b: F10.s + 1.0, draw: (t) => <StageLuzinhas t={t} a={F8.s + 0.2} velaT={M.pingo} achouT={F10.s} /> },
  { a: F10.s + 1.0, b: F10.e + 0.2, draw: (t) => <StageSobrio t={t} a={F10.s + 1.0} /> },
  { a: F11.s + 0.2, b: F12.e + 0.1, draw: (t) => <StageNossaSenhora t={t} a={F11.s + 0.2} luzT={M.senhora2 - 0.8} /> },
  { a: F13.s + 0.2, b: F13.e + 0.2, draw: (t) => <StageCampeando t={t} a={F13.s + 0.2} /> },
  { a: F15.s, b: F15.e + 0.2, draw: (t) => <StageVela t={t} a={F15.s} texto="🙏 ME AJUDA A ACHAR" /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 980, z: 1, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 300, y: 1460, z, ease });
const KIDS = (at: number, ease?: number, z = 1.3): Shot => ({ at, x: 830, y: 1560, z, ease });
const SHOTS: Shot[] = [
  { at: 0, x: 520, y: 1300, z: 1.12 },
  CARD(M.vela - 0.4, 0.6),
  KIDS(F2.s, 0.4),
  CARD(M.simoes - 0.5, 0.6),
  CARD(F4.s, 0.5),
  CARD(M.carreira - 0.5, 0.5),
  KIDS(F6.s, 0.35, 1.36),
  CARD(F7.s + 0.1, 0.5),
  CARD(F8.s, 0.5),
  CARD(F10.s, 1.6), // aproximação lenta, sóbria
  CARD(F11.s, 1.0),
  KIDS(F12.s, 0.4, 1.38),
  CARD(F13.s, 0.5),
  KIDS(F14.s, 0.4, 1.36),
  CARD(F15.s - 0.2, 0.5),
  { at: M.cusco - 0.2, x: 560, y: 1480, z: 1.32, ease: 0.6 }, // pertinho do Cusco tremendo no selo
  WIDE(F17.s, 0.6),
];
const PUNCHES = [SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'squint'], [F1.e, 'smile'], [F3.s, 'talk'], [F4.s, 'stern'], [F6.s, 'sad'], [F8.s, 'talk'], [F10.s, 'sad'], [M.marca - 0.6, 'smile'], [F13.s, 'talk'], [F14.s, 'smile'], [F15.s, 'talk'], [M.cusco - 0.6, 'delight'], [SELO, 'laugh'], [F17.s, 'talk'], [F17.e, 'wink']];
const LARM: [number, ArmPose][] = [[0, 'down'], [M.simoes - 0.2, 'pointUp'], [F3.e, 'down'], [F5.s, 'pointSide'], [F5.e, 'down'], [F8.s, 'pointSide'], [F8.e, 'down'], [F13.s, 'pointSide'], [F13.e, 'down'], [M.cusco - 0.2, 'pointDown'], [SELO + 0.6, 'down'], [M.proximo, 'pointSide'], [F17.e, 'thumbsUp']];
const PEXPR: [number, PiaExpr][] = [[0, 'shock'], [F2.s, 'smile'], [F5.s, 'pout'], [F6.s, 'talk'], [F6.e, 'pout'], [F8.s, 'shock'], [F9.e, 'smile'], [F10.s, 'pout'], [M.marca - 0.4, 'shock'], [F12.s, 'talk'], [F12.e, 'smile'], [F16.s, 'shock'], [SELO, 'laugh'], [F17.e, 'laugh']];
const PARMS: [number, PiaArms][] = [[0, 'cross'], [F3.s, 'down'], [F17.e, 'cheer']];
const GEXPR: [number, GuriaExpr][] = [[0, 'shock'], [F2.s, 'talk'], [F2.e, 'smile'], [F5.s, 'sad'], [F8.s, 'shock'], [F9.s, 'talk'], [F9.e, 'smile'], [F10.s, 'sad'], [F11.e, 'smile'], [F14.s, 'talk'], [F14.e, 'smile'], [F16.s, 'shock'], [SELO, 'laugh'], [F17.e, 'laugh']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F2.s, 'present'], [F2.e, 'down'], [F14.s, 'present'], [F14.e, 'down'], [F17.e, 'cheer']];

const Chip: React.FC<{ t: number; a: number; b: number; text: string; kind?: 'bad' | 'good' | 'warn' | 'info'; y?: number }> = ({ t, a, b, text, kind = 'info', y = 300 }) => {
  if (t < a || t > b) return null;
  const bg = { bad: '#8E1B1B', good: '#2E7D32', warn: MUST, info: 'rgba(20,16,12,.9)' }[kind];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: clamp((b - t) / 0.15) }}>
      <div style={{ transform: `scale(${pop(t, a)})`, background: bg, color: kind === 'warn' ? '#1E1B18' : '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: text.length > 26 ? 36 : 44, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,.45)', border: '4px solid rgba(255,255,255,.85)' }}>{text}</div>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['fogo_puf', 0.5, 0.3], ['plim', M.vela, 0.2],
  ['whoosh', M.simoes - 0.45, 0.15], ['sino', M.senhora, 0.12],
  ['galope', M.carreira - 0.2, 0.35], ['erro', M.perdeu, 0.15],
  ['tictac', F7.s + 0.4, 0.12], ['ding', M.dias, 0.15],
  ['riser', M.pingo - 0.4, 0.12], ['plim', M.pingo + 0.4, 0.15], ['plim', M.pingo + 1.2, 0.15], ['plim', M.pingo + 2.0, 0.15],
  // trecho sóbrio: só o vento
  ['vento', SOB_A + 0.3, 0.12],
  ['passo', F11.s + 0.4, 0.35], ['passo', F11.s + 1.0, 0.35], ['passo', F11.s + 1.6, 0.35], ['passo', F11.s + 2.2, 0.3], ['sino', M.senhora2 - 0.6, 0.2], ['acerto', M.marca, 0.15],
  ['galope', F13.s + 0.6, 0.18],
  ['plim', F15.s + 0.2, 0.15],
  ['patinhas', M.cusco, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['ganido', SELO + 0.6, 0.25], ['patinhas', SELO + 1.3, 0.25],
  ['plim', M.proximo, 0.22],
];

export const Video12: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const sob = clamp(Math.min(t - SOB_A, SOB_B - t) / 0.8);
  const fogo = 1 - 0.4 * (t > SOB_A && t < SOB_B ? sob : 0);
  const pHop = jump(t, F17.e, 0.4, 90);
  const gHop = jump(t, F17.e + 0.1, 0.4, 90);
  /* Cusco: com medo da noite no começo; quietinho e triste na história; no selo sai tremendo e aprova */
  const C_GO = M.cusco + 0.2, C_STOP = C_GO + 0.8, C_BACK = SELO + 1.2, C_HOME = C_BACK + 0.8;
  const cRun = (t > C_GO && t < C_STOP) || (t > C_BACK && t < C_HOME);
  const cX = t >= C_GO && t <= C_HOME ? kf(t, [[C_GO, CX], [C_STOP, 560], [C_BACK, 560], [C_HOME, CX]]) : CX;
  const cDir = t > C_GO && t < C_STOP ? -1 : 1;
  const medo = t < F4.s || t > F16.s;
  const tremor = medo ? Math.sin(t * 55) * (t > C_STOP && t < C_BACK ? 5 : 3.5) : 0;
  const olhos = t > SELO + 0.5 && t < C_BACK;
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : 0;
  const tilt = t >= C_STOP && t <= C_BACK ? -18 : medo ? -8 + Math.sin(t * 2) * 4 : 14; // cabeça baixa = triste
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <defs>
          <radialGradient id="v12luz" gradientUnits="userSpaceOnUse" cx={FOGO_X} cy={1760} r={1100}>
            <stop offset="0" stopColor="#FF9A3C" stopOpacity={0.08} />
            <stop offset="0.35" stopColor="#1A1030" stopOpacity={0.18} />
            <stop offset="1" stopColor="#05060E" stopOpacity={0.62} />
          </radialGradient>
        </defs>
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={sober(t) ? 0.3 : 0.6}>
          <NoiteCauso t={t} fogo={fogo} fogoX={FOGO_X} cenario="campo" />
          <g transform={`translate(${LX},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={sober(t) ? 0 : Math.sin(t * 2) * 2} walk={0} hop={0} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={sober(t) ? 8 : quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${cX + tremor},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform={`scale(${0.45 * cDir},0.45)`}><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={olhos ? 1 : 0} /></g>
            )}
          </g>
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={sober(t) ? 10 : quem(t) === 'G' ? Math.sin(t * 3) * 5 : 6} />
          </g>
          <rect x={-600} y={-600} width={2280} height={3120} fill="url(#v12luz)" />
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#012" cat="🔥 DOMINGO DE CAUSO" />
      <BigText t={t} start={0} end={2.6} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      <Chip t={t} a={M.lenda - 0.1} b={M.simoes - 0.4} text="📖 É LENDA!" kind="warn" />
      <Chip t={t} a={M.cusco - 0.1} b={SELO - 0.1} text="🐕 TU APROVA A HISTÓRIA, CUSCO?" kind="warn" />
      {t >= M.proximo + 0.2 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, M.proximo + 0.2, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 50, color: MUST }}>🔥 PRÓXIMO CAUSO?</div>
            <div style={{ fontSize: 50, marginTop: 6 }}>🦎 SALAMANCA DO JARAU</div>
            <div style={{ fontSize: 50 }}>🐍 M'BOITATÁ</div>
            <div style={{ fontSize: 50 }}>✨ MÃE DO OURO</div>
            <div style={{ fontSize: 36, marginTop: 10, color: MUST }}>VOTA NOS STORIES 👆</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#012" tema="NEGRINHO DO PASTOREIO" cy={860} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < F17.s - 0.05)} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2 && t < SELO + 1.9} />
      {t > DURATION_12 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_12 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v12_voz.mp3')} />
      <Audio src={staticFile('audio/v12_musica.mp3')} volume={(f) => 0.7 * kf(f / FPS, [[SOB_A - 0.8, 1], [SOB_A, 0.35], [SOB_B, 0.35], [SOB_B + 1.0, 1]])} />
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
