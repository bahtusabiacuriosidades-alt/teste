import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { CORES_JUVENTUDE, StageRacha, MetricFundacao, StageNome, StagePapo, StageJaconi, MetricFinal, MetricLiberta } from './scenes/Juventude';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms14 from './data/v14/rms.json';
import words14 from './data/v14/words.json';
import falas14 from './data/v14/falas.json';

/* #014 (curto, vertical) — Quarta do futebol: Juventude, a história, a origem do nome e do apelido "Papo".
   Com a Guria. Estádio de dia, torcida verde e branca. Só nome e cores do clube. */
export const DURATION_14 = 90.9;
const rms = makeVoice(rms14 as number[]);
const FALAS = falas14 as { n: number; quem: string; s: number; e: number }[];
const F = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words14 as Word[];
const GLOSS_HITS = glossHits(WORDS, ['bah']);
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…"]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def, best = -1e9;
  for (const [a, x] of list) if (t >= a && a >= best) { v = x; best = a; }
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16] = Array.from({ length: 16 }, (_, i) => F(i + 1));
const SELO = F11.e + 0.35;
const M = {
  sai: W('saíram', F3.s), recreio: W('Recreio', F3.s), ano: W('1913', F4.s), jovens: W('35', F4.s),
  verde: W('verde', F6.s), muito: W('muito', F8.s), papagaio: W('papagaio', F9.s), peri: W('periquito', F9.s),
  jog: W('jogador', F12.s), tre: W('treinador', F12.s), pre: W('presidente', F12.s),
  zero: W('0 a 0', F13.s), mara: W('Maracanã', F13.s), unico: W('único', F15.s),
};

const GROUND = 1868;
const LS = 0.38, GS = 0.4;
const lauroX = (t: number) => kf(t, [[0, -170], [2.3, 280], [F16.s - 0.4, 280], [F16.s + 0.8, 340]]);
const lauroWalk = (t: number) => clamp(Math.abs(lauroX(t + 0.05) - lauroX(t - 0.05)) / 12);
const guriaX = (t: number) => kf(t, [[0, 1300], [F2.s - 0.9, 1300], [F2.s + 0.1, 820], [F16.s, 820], [F16.s + 0.8, 790]]);
const guriaWalk = (t: number) => clamp(Math.abs(guriaX(t + 0.05) - guriaX(t - 0.05)) / 12);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: F3.s + 0.3, b: F3.e + 0.2, draw: (t) => <StageRacha t={t} a={F3.s + 0.3} saiT={M.sai - 0.1} recreioT={M.recreio - 0.2} /> },
  { a: F4.s, b: F4.e + 0.3, draw: (t) => <MetricFundacao t={t} a={F4.s} anoT={M.ano} jovensT={M.jovens - 0.1} /> },
  { a: F6.s + 0.2, b: F6.e + 0.2, draw: (t) => <StageNome t={t} a={F6.s + 0.2} coresT={M.verde - 0.1} /> },
  { a: F8.s + 0.2, b: F9.e + 0.4, draw: (t) => <StagePapo t={t} a={F8.s + 0.2} debocheT={M.muito - 0.2} papagaioT={M.papagaio - 0.3} periT={M.peri - 0.1} /> },
  { a: F12.s, b: F12.e + 0.2, draw: (t) => <StageJaconi t={t} a={F12.s} jogT={M.jog - 0.1} treT={M.tre - 0.1} preT={M.pre - 0.1} /> },
  { a: F13.s + 0.1, b: F13.e + 0.4, draw: (t) => <MetricFinal t={t} a={F13.s + 0.1} zeroT={M.zero - 0.1} campeaoT={M.mara + 0.3} /> },
  { a: F15.s, b: F15.e + 0.2, draw: (t) => <MetricLiberta t={t} a={F15.s} unicoT={M.unico - 0.1} /> },
];

/* ---------- câmera: no máximo um movimento por fala ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 540, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 960, z: 1, ease });
const LAU = (at: number, ease?: number, z = 1.28): Shot => ({ at, x: 330, y: 1460, z, ease });
const GUR = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 780, y: 1540, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 100, y: 1400, z: 1.3 },
  { at: 2.4, x: 540, y: 1300, z: 1.15, ease: 2.0 },
  GUR(F2.s, 0.4),
  CARD(F3.s + 0.1, 0.6),
  GUR(F5.s, 0.4),
  CARD(F6.s, 0.5),
  GUR(F7.s, 0.4),
  CARD(F8.s, 0.5),
  GUR(F10.s, 0.4),
  WIDE(F11.s, 0.6), // abre para o Cusco e o selo
  CARD(F12.s - 0.2, 0.6),
  GUR(F14.s, 0.4),
  CARD(F15.s - 0.1, 0.5),
  WIDE(F16.s, 0.6),
  { at: F16.e - 0.3, x: 540, y: 1420, z: 1.14, ease: 0.8 },
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.peri, SELO, M.mara + 0.3];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'delight'], [F1.e, 'smile'], [F3.s, 'talk'], [F4.s, 'smile'], [F6.s, 'talk'], [F8.s, 'laugh'], [F8.s + 1.5, 'talk'], [F9.s, 'wink'], [F9.s + 1.2, 'talk'], [F10.s, 'laugh'], [F11.s, 'delight'], [SELO, 'laugh'], [F12.s, 'talk'], [F13.s, 'delight'], [F14.s, 'smile'], [F15.s, 'delight'], [F16.s, 'talk'], [F16.e, 'smile']];
const LARM: [number, ArmPose][] = [[0, 'wave'], [2.6, 'down'], [F3.s + 0.4, 'pointSide'], [F3.e, 'down'], [M.ano - 0.2, 'pointUp'], [F4.e, 'down'], [F6.s, 'thumbsUp'], [F6.s + 1.5, 'down'], [M.muito, 'wag'], [F8.e, 'down'], [M.papagaio - 0.2, 'pointUp'], [F9.e, 'down'], [F11.s, 'pointDown'], [SELO + 0.6, 'down'], [F12.s + 0.3, 'pointSide'], [F12.e, 'down'], [M.mara - 0.2, 'thumbsUp'], [F13.e, 'down'], [M.unico - 0.2, 'pointUp'], [F15.e, 'down'], [F16.s, 'pointSide'], [F16.e - 0.5, 'thumbsUp']];
const GEXPR: [number, GuriaExpr][] = [[0, 'smile'], [F2.s, 'laugh'], [F2.e, 'smile'], [F3.s, 'smile'], [F5.s, 'smug'], [F5.e, 'smile'], [F7.s, 'talk'], [F8.s, 'smile'], [M.muito, 'shock'], [M.papagaio, 'laugh'], [F10.s, 'laugh'], [SELO, 'laugh'], [F12.s, 'smile'], [F14.s, 'shock'], [F14.e, 'smile'], [F15.e, 'laugh']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F2.s, 'hips'], [F2.e, 'down'], [F5.s, 'present'], [F5.e, 'down'], [F7.s, 'shrug'], [F7.e, 'down'], [F10.s, 'cheer'], [F10.e, 'down'], [F14.s, 'shrug'], [F14.e, 'down'], [M.unico, 'cheer'], [F15.e, 'down'], [F16.e - 0.5, 'cheer']];

const Chip: React.FC<{ t: number; a: number; b: number; text: string; kind?: 'bad' | 'good' | 'warn' | 'info'; y?: number }> = ({ t, a, b, text, kind = 'info', y = 300 }) => {
  if (t < a || t > b) return null;
  const bg = { bad: '#C62828', good: '#2E7D32', warn: MUST, info: 'rgba(20,16,12,.9)' }[kind];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: clamp((b - t) / 0.15) }}>
      <div style={{ transform: `scale(${pop(t, a)})`, background: bg, color: kind === 'warn' ? '#1E1B18' : '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: text.length > 26 ? 36 : 44, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,.35)', border: '4px solid rgba(255,255,255,.85)' }}>{text}</div>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['plim', 0.0, 0.3], ['toin', F2.s + 0.05, 0.2],
  ['whoosh', F3.s + 0.2, 0.22], ['boing', M.sai, 0.22], ['pop', M.recreio - 0.2, 0.26],
  ['whoosh', F4.s - 0.1, 0.22], ['tictac', F4.s + 0.2, 0.14], ['ding', M.ano + 0.1, 0.26], ['patinhas', M.jovens, 0.18],
  ['boing', F5.s, 0.18], ['whoosh', F6.s + 0.1, 0.22], ['pop', M.verde - 0.1, 0.26],
  ['toin', F7.s, 0.2], ['whoosh', F8.s + 0.1, 0.22], ['buzina', M.muito - 0.2, 0.15], ['pop', M.muito - 0.2, 0.25],
  ['whoosh', M.papagaio - 0.3, 0.25], ['plim', M.papagaio + 0.2, 0.25], ['latido_cusco2', M.papagaio + 0.6, 0.3], ['boing', M.peri - 0.1, 0.3], ['ding', M.peri + 0.4, 0.22],
  ['aplauso', F10.s + 0.3, 0.15],
  ['patinhas', F11.s + 0.3, 0.35], ['latido_cusco2', SELO - 0.2, 0.75], ['carimbo', SELO, 0.55], ['patinhas', SELO + 1.55, 0.25],
  ['whoosh', F12.s, 0.22], ['pop', M.jog - 0.1, 0.25], ['pop', M.tre - 0.1, 0.25], ['pop', M.pre - 0.1, 0.25],
  ['whoosh', F13.s, 0.22], ['pop', F13.s + 0.3, 0.25], ['pop', M.zero - 0.1, 0.25], ['apito', M.mara, 0.18], ['aplauso', M.mara + 0.3, 0.3], ['carimbo', M.mara + 0.3, 0.3],
  ['toin', F14.s, 0.2], ['whoosh', F15.s, 0.22], ['riser', M.unico - 1.0, 0.14], ['ding', M.unico, 0.28],
  ['plim', F16.s + 0.1, 0.25], ['latido_cusco2', F16.e + 0.3, 0.4],
];

export const Video14: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const lx = lauroX(t), gx = guriaX(t);
  const lHop = jump(t, 0.05, 0.4, 60) + jump(t, SELO, 0.35, 50) + jump(t, M.mara + 0.3, 0.4, 60);
  const gHop = jump(t, F2.s + 0.2, 0.35, 70) + jump(t, F10.s, 0.35, 80) + jump(t, SELO, 0.35, 90) + jump(t, M.unico, 0.4, 80) + jump(t, F16.e - 0.5, 0.4, 90);
  /* Cusco: sentado no começo; atravessa o campo na fala 5; chega correndo no "Tu aprova?", late (selo) e sai; volta no fim. */
  const C_IN = F11.s + 0.2, C_STOP = SELO - 0.35, C_OUT = SELO + 1.55;
  const cruza = t > F5.s - 0.3 && t < F5.s + 2.4;
  const cRun = (t > C_IN && t < C_STOP) || (t > C_OUT && t < C_OUT + 1.5) || cruza;
  const cStop = t >= C_STOP && t <= C_OUT;
  const cX = cruza ? kf(t, [[F5.s - 0.3, 1350], [F5.s + 2.4, -250]]) : t < C_STOP ? kf(t, [[C_IN, -250], [C_STOP, 560]]) : t > C_OUT ? kf(t, [[C_OUT, 560], [C_OUT + 1.5, 1350]]) : 560;
  const cDir = cruza ? -1 : 1;
  const cSit = t < F2.s - 0.9 || t > F16.s;
  const latindo = Math.abs(t - SELO) < 0.4 || Math.abs(t - F16.e - 0.5) < 0.4;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES}>
          <EstadioWorld t={t} cores={CORES_JUVENTUDE} noite={0} bandeiras={[['#1B7A3A', '#FFFFFF', '#1B7A3A'], ['#FFFFFF', '#1B7A3A', '#FFFFFF']]} />
          {card && <g transform={`translate(540,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
          {(cRun || cStop || cSit) && (
            <g transform={`translate(${cRun || cStop ? cX : 600},${GROUND - 10 - (latindo ? Math.abs(Math.sin(t * 22)) * 10 : 0)})`}>
              {cRun ? (
                <g transform={`scale(${0.5 * cDir},0.5)`}><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.5)"><CuscoSit t={t} chew={false} tiltHead={cStop ? -18 : Math.sin(t * 2) * 12} /></g>
              )}
            </g>
          )}
          <g transform={`translate(${lx},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 3) * 3} walk={lauroWalk(t)} hop={lHop / LS}
              cuiaRaise={t > F16.e - 0.5 ? kf(t, [[F16.e - 0.5, 0], [F16.e - 0.1, 1]]) : 0} />
          </g>
          <g transform={`translate(${gx},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={guriaWalk(t)} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4} />
          </g>
        </Cam>
      </svg>
      <HUD num="#014" cat="⚽ FUTEBOL GAÚCHO" />
      <BigText t={t} start={0} end={2.4} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      <Chip t={t} a={W('Juventude', 0) - 0.1} b={F1.e + 0.2} text="💚🤍 JUVENTUDE · CAXIAS DO SUL" kind="good" y={560} />
      <Chip t={t} a={F2.s + 0.2} b={F2.e + 0.2} text="😂 SOLTEIROS × CASADOS?" kind="warn" />
      <Chip t={t} a={F5.s} b={F5.e + 0.2} text="🤔 POR ISSO O NOME?" />
      <Chip t={t} a={F7.s} b={F7.e + 0.2} text="💬 PAPO?" kind="warn" />
      <Chip t={t} a={F10.s} b={F10.e + 0.1} text="😂 O DEBOCHE VIROU APELIDO" kind="good" />
      <Chip t={t} a={F11.s + 0.1} b={SELO - 0.1} text="🐕 TU APROVA, CUSCO?" kind="warn" />
      <Chip t={t} a={F14.s} b={F14.e + 0.2} text="🏟️ NO MARACANÃ?!" />
      {t >= F16.s + 0.5 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, F16.s + 0.5, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.88)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 76 }}>COMENTA 👇</div>
            <div style={{ fontSize: 58, color: MUST }}>A TUA CIDADE</div>
            <div style={{ fontSize: 34, marginTop: 10, opacity: 0.9 }}>A MAIS CURTIDA É O PRÓXIMO VÍDEO</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#014" tema="JUVENTUDE" cy={860} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2 && t < SELO + 1.9} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < SELO + 1.6)} words={WORDS} y={1545} />
      {t > DURATION_14 - 0.5 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_14 - 0.5)) / 0.5)})` }} />}
      <Audio src={staticFile('audio/v14_voz.mp3')} />
      <Audio src={staticFile('audio/v14_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
