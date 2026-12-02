import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { GuaibaWorld } from './scenes/Inter';
import { MetricZ4, MetricQuedas, StageJogos, StagePrecisam } from './scenes/GreNal13';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms13 from './data/v13/rms.json';
import words13 from './data/v13/words.json';
import falas13 from './data/v13/falas.json';

/* #013 (curto, vertical) — Quarta do futebol: Grêmio e Inter chegam juntos na última rodada dentro da zona de rebaixamento.
   Com o Piá (gremista). Só nome e cores dos clubes. Tom de respeito às duas torcidas. */
export const DURATION_13 = 67.0;
const rms = makeVoice(rms13 as number[]);
const FALAS = falas13 as { n: number; quem: string; s: number; e: number }[];
const F = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const WORDS = words13 as Word[];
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

const [F1, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15] = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(F);
const SELO = F13.e + 0.35;
const M = {
  inter: W('Inter', F4.s), rebaix: W('rebaixamento', F4.s), p41: W('41', F6.s),
  a1991: W('1991', F7.s), a2004: W('2004', F7.s), a2021: W('2021', F7.s), a2016: W('2016', F7.s), nunca: W('Nunca', F8.s),
  mirassol: W('Mirassol', F9.s), cruzeiro: W('Cruzeiro', F9.s), vencer: W('vencer', F11.s), outros: W('outros', F11.s),
  interP: W('Inter', F12.s), respeito: W('Rivalidade', F14.s),
};

const GROUND = 1868;
const LS = 0.38, PS = 0.4;
const lauroX = (t: number) => kf(t, [[0, -170], [2.3, 280], [F15.s - 0.4, 280], [F15.s + 0.8, 340]]);
const lauroWalk = (t: number) => clamp(Math.abs(lauroX(t + 0.05) - lauroX(t - 0.05)) / 12);
const piaX = (t: number) => kf(t, [[0, 1300], [F3.s - 0.9, 1300], [F3.s + 0.1, 820], [F12.s, 820], [F12.s + 0.6, 760], [F15.s, 760], [F15.s + 0.8, 800]]);
const piaWalk = (t: number) => clamp(Math.abs(piaX(t + 0.05) - piaX(t - 0.05)) / 12);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.rebaix - 1.0, b: F6.e + 0.3, draw: (t) => <MetricZ4 t={t} a={M.rebaix - 1.0} interT={M.rebaix - 0.4} pontosT={M.p41} /> },
  { a: M.a1991 - 0.5, b: F8.e + 0.3, draw: (t) => <MetricQuedas t={t} a={M.a1991 - 0.5} nuncaT={M.nunca} anos={[{ ano: '1991', at: M.a1991 }, { ano: '2004', at: M.a2004 }, { ano: '2021', at: M.a2021 }, { ano: '2016', at: M.a2016, inter: true }]} /> },
  { a: F9.s + 0.2, b: F10.e + 0.1, draw: (t) => <StageJogos t={t} a={F9.s + 0.2} gremioT={M.mirassol - 0.2} interT={M.cruzeiro - 0.2} /> },
  { a: F11.s + 0.1, b: F11.e + 0.3, draw: (t) => <StagePrecisam t={t} a={F11.s + 0.1} vencerT={M.vencer - 0.1} outrosT={M.outros - 0.2} /> },
];

/* ---------- câmera: no máximo um movimento por fala ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 540, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 960, z: 1, ease });
const LAU = (at: number, ease?: number, z = 1.28): Shot => ({ at, x: 330, y: 1460, z, ease });
const PIA = (at: number, ease?: number, z = 1.34): Shot => ({ at, x: 780, y: 1560, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 100, y: 1400, z: 1.3 },
  { at: 2.4, x: 540, y: 1300, z: 1.15, ease: 2.0 },
  PIA(F3.s, 0.4),
  LAU(F4.s - 0.1, 0.5, 1.2), // volta pro Lauro assim que ele fala
  CARD(M.rebaix - 1.2, 0.6),
  PIA(F5.s, 0.3),
  CARD(F6.s + 0.6, 0.5),
  CARD(M.a1991 - 0.7, 0.5),
  WIDE(F13.s, 0.6), // abre para o Cusco e o selo
  CARD(F9.s, 0.6),
  CARD(F11.s, 0.6),
  PIA(F12.s, 0.5, 1.3),
  LAU(F14.s, 0.6, 1.22),
  WIDE(F15.s, 0.6),
  { at: F15.e - 0.3, x: 540, y: 1420, z: 1.14, ease: 0.8 },
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.nunca, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'delight'], [F1.e, 'smile'], [F4.s, 'stern'], [F5.s, 'smile'], [F6.s, 'stern'], [F7.s, 'talk'], [F8.s, 'stern'], [M.nunca, 'shock'], [F13.s, 'delight'], [SELO, 'laugh'], [F9.s, 'talk'], [F11.s, 'stern'], [F12.s, 'smile'], [F14.s, 'laugh'], [F14.s + 1.6, 'smile'], [F15.s, 'talk'], [F15.e, 'smile']];
const LARM: [number, ArmPose][] = [[0, 'wave'], [2.6, 'down'], [F4.s + 0.4, 'pointSide'], [F4.e, 'down'], [M.p41 - 0.2, 'pointUp'], [F6.e, 'down'], [M.a1991, 'pointSide'], [F7.e, 'down'], [M.nunca - 0.1, 'wag'], [F8.e + 0.2, 'down'], [F13.s, 'pointDown'], [SELO + 0.6, 'down'], [F9.s + 0.3, 'pointSide'], [F9.e, 'down'], [M.vencer - 0.2, 'pointUp'], [F11.e, 'down'], [M.respeito, 'thumbsUp'], [F14.e, 'down'], [F15.s, 'pointSide'], [F15.e - 0.5, 'thumbsUp']];
const PEXPR: [number, PiaExpr][] = [[0, 'smile'], [F3.s, 'pout'], [F3.e, 'pout'], [M.inter, 'shock'], [F5.s, 'shock'], [F5.e, 'pout'], [F7.s, 'smile'], [M.a2016, 'smug'], [F8.s, 'shock'], [SELO, 'laugh'], [F9.s, 'smile'], [F10.s, 'talk'], [F10.e, 'smile'], [F11.s, 'pout'], [F12.s, 'pout'], [M.interP, 'smile'], [F14.s, 'laugh'], [F14.s + 1.6, 'smile']];
const PARMS: [number, PiaArms][] = [[0, 'down'], [F3.s, 'hips'], [F3.e, 'down'], [F5.s, 'shrug'], [F5.e, 'down'], [F7.s, 'count'], [F7.e, 'down'], [F8.s, 'cross'], [F8.e + 0.4, 'down'], [F10.s, 'present'], [F10.e, 'down'], [F11.s, 'cross'], [F11.e, 'down'], [F12.s, 'shrug'], [F12.e, 'down'], [F14.s + 1.0, 'cheer'], [F14.e, 'down'], [F15.e - 0.5, 'cheer']];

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
  ['plim', 0.0, 0.3], ['ding', W('nunca', 0), 0.18],
  ['toin', F3.s + 0.05, 0.2],
  ['whoosh', M.rebaix - 1.2, 0.22], ['buzina', M.rebaix, 0.18], ['pop', M.rebaix - 0.4, 0.25],
  ['boing', F5.s, 0.2], ['tictac', M.p41 - 0.2, 0.14], ['ding', M.p41 + 0.7, 0.24],
  ['whoosh', M.a1991 - 0.6, 0.22], ['pop', M.a1991, 0.26], ['pop', M.a2004, 0.26], ['pop', M.a2021, 0.26], ['pop', M.a2016, 0.26],
  ['riser', M.nunca - 1.0, 0.14], ['carimbo', M.nunca, 0.4],
  ['patinhas', F13.s + 0.3, 0.35], ['latido_cusco2', SELO - 0.2, 0.75], ['carimbo', SELO, 0.55], ['patinhas', SELO + 1.55, 0.25],
  ['whoosh', F9.s + 0.1, 0.22], ['apito', F9.s + 0.3, 0.15], ['pop', M.mirassol - 0.2, 0.25], ['pop', M.cruzeiro - 0.2, 0.25],
  ['whoosh', F11.s, 0.22], ['acerto', M.vencer, 0.28], ['tictac', M.outros - 0.2, 0.14],
  ['toin', M.interP, 0.2], ['aplauso', M.respeito, 0.2],
  ['plim', F15.s + 0.1, 0.25], ['latido_cusco2', F15.e + 0.3, 0.4],
];

export const Video13: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const lx = lauroX(t), px = piaX(t);
  const lHop = jump(t, 0.05, 0.4, 60) + jump(t, SELO, 0.35, 50);
  const pHop = jump(t, F5.s, 0.35, 80) + jump(t, SELO, 0.35, 90) + jump(t, F14.s + 1.0, 0.4, 80) + jump(t, F15.e - 0.5, 0.4, 90);
  /* Cusco: sentado no começo, chega correndo no "Tu aprova?", late (selo) e sai; volta no fim. */
  const C_IN = F13.s + 0.2, C_STOP = SELO - 0.35, C_OUT = SELO + 1.55;
  const cRun = (t > C_IN && t < C_STOP) || (t > C_OUT && t < C_OUT + 1.5);
  const cStop = t >= C_STOP && t <= C_OUT;
  const cX = t < C_STOP ? kf(t, [[C_IN, -250], [C_STOP, 560]]) : t > C_OUT ? kf(t, [[C_OUT, 560], [C_OUT + 1.5, 1350]]) : 560;
  const cSit = t < F3.s || t > F15.s;
  const latindo = Math.abs(t - SELO) < 0.4 || Math.abs(t - F15.e - 0.5) < 0.4;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES}>
          <GuaibaWorld t={t} flags="rs" />
          {card && <g transform={`translate(540,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
          {(cRun || cStop || cSit) && (
            <g transform={`translate(${cRun || cStop ? cX : 600},${GROUND - 10 - (latindo ? Math.abs(Math.sin(t * 22)) * 10 : 0)})`}>
              {cRun ? (
                <g transform="scale(0.5)"><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.5)"><CuscoSit t={t} chew={false} tiltHead={cStop ? -18 : Math.sin(t * 2) * 12} /></g>
              )}
            </g>
          )}
          <g transform={`translate(${lx},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 3) * 3} walk={lauroWalk(t)} hop={lHop / LS}
              cuiaRaise={t > F15.e - 0.5 ? kf(t, [[F15.e - 0.5, 0], [F15.e - 0.1, 1]]) : 0} />
          </g>
          <g transform={`translate(${px},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={piaWalk(t)} hop={pHop / PS} gaze={quem(t) === 'L' ? 1 : 0.4} />
          </g>
        </Cam>
      </svg>
      <HUD num="#013" cat="⚽ FUTEBOL GAÚCHO" />
      <BigText t={t} start={0} end={2.4} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      <Chip t={t} a={W('noite', 0) - 0.1} b={F1.e + 0.2} text="🌙 HOJE À NOITE" kind="warn" />
      <Chip t={t} a={F3.s + 0.2} b={F3.e + 0.2} text="😬 O GRÊMIO?" />
      <Chip t={t} a={F5.s} b={F5.e + 0.3} text="😱 OS DOIS?!" kind="bad" />
      <Chip t={t} a={F13.s + 0.1} b={SELO - 0.1} text="🐕 TU APROVA, CUSCO?" kind="warn" />
      <Chip t={t} a={F10.s} b={F10.e + 0.1} text="❓ O QUE ELES PRECISAM?" y={240} />
      <Chip t={t} a={M.interP - 0.3} b={F12.e} text="🤝 TORCENDO PELOS DOIS" kind="good" />
      <Chip t={t} a={M.respeito - 0.1} b={F14.e + 0.3} text="💙❤️ RIVALIDADE COM RESPEITO" kind="warn" />
      {t >= F15.s + 0.5 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, F15.s + 0.5, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.88)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 76 }}>COMENTA 👇</div>
            <div style={{ fontSize: 58, color: MUST }}>QUAL DOS DOIS ESCAPA?</div>
            <div style={{ fontSize: 34, marginTop: 10, opacity: 0.9 }}>💙 GRÊMIO · ❤️ INTER · 🤝 OS DOIS</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#013" tema="GRE-NAL" cy={860} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2 && t < SELO + 1.9} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < F14.s - 0.05)} words={WORDS} y={1545} />
      {t > DURATION_13 - 0.5 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_13 - 0.5)) / 0.5)})` }} />}
      <Audio src={staticFile('audio/v13_voz.mp3')} />
      <Audio src={staticFile('audio/v13_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
