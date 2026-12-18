import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { DesertoWorld, AreiaVento, StageMapaAlegrete, MetricChuva, StageArenizacao, StageFotoAreal, MetricCampos, MetricLinhaTempo } from './scenes/Deserto';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco } from './ui/Overlays';
import rms09 from './data/v09/rms.json';
import words09 from './data/v09/words.json';
import falas09 from './data/v09/falas.json';
import cena from './data/v09/cena3d.json';

/* #009 (curto, vertical) — "O RS tem um deserto?", versão 2D simples (personagens SVG), com o Piá.
   Mesmo áudio, legendas, quadros e selo da versão 3D (que o usuário dispensou). */
export const DURATION_09_2D = cena.duracao;
const rms = makeVoice(rms09 as number[]);
const FALAS = falas09 as { n: number; quem: string; s: number; e: number }[];
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const WORDS = words09 as Word[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const SELO = cena.selo;
const F = cena.falas;
const M = cena.marcas;
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const GROUND = 1868;
const LS = 0.38, PS = 0.38;
const lauroX = (t: number) => kf(t, [[0, -170], [2.5, 290]]);
const lauroWalk = (t: number) => clamp(Math.abs(lauroX(t + 0.05) - lauroX(t - 0.05)) / 12);
const piaX = (t: number) => kf(t, [[0, 1300], [2.4, 1300], [3.25, 830]]);
const piaWalk = (t: number) => clamp(Math.abs(piaX(t + 0.05) - piaX(t - 0.05)) / 12);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.mapa, b: M.mapa + 3.6, draw: (t) => <StageMapaAlegrete t={t} a={M.mapa} /> },
  { a: M.chuva, b: M.chuva + 4.0, draw: (t) => <MetricChuva t={t} a={M.chuva} /> },
  { a: M.areniz, b: M.estagio - 0.15, draw: (t) => <StageFotoAreal t={t} a={M.areniz} /> },
  { a: M.estagio, b: F[9].e, draw: (t) => <StageArenizacao t={t} a={M.estagio} /> },
  { a: M.campos, b: M.flip + 1.6, draw: (t) => <MetricCampos t={t} a={M.campos} flipT={M.flip} /> },
  { a: M.tempo, b: F[14].e + 0.2, draw: (t) => <MetricLinhaTempo t={t} a={M.tempo} /> },
];

/* ---------- câmera: no máximo um movimento por fala ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 540, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 960, z: 1, ease });
const LAU = (at: number, ease?: number, z = 1.28): Shot => ({ at, x: 340, y: 1460, z, ease });
const PIA = (at: number, ease?: number, z = 1.34): Shot => ({ at, x: 790, y: 1560, z, ease });
const SHOTS: Shot[] = [
  { at: 0, x: 100, y: 1400, z: 1.3 },
  { at: 2.5, x: 540, y: 1300, z: 1.15, ease: 2.2 },
  PIA(3.4, 0.4),
  LAU(6.45, 0.5),
  CARD(M.mapa - 0.2, 0.6),
  LAU(M.mapa + 3.7, 0.6),
  PIA(F[3].s, 0.35),
  LAU(F[4].s, 0.4),
  WIDE(F[5].s, 0.5),
  CARD(M.chuva - 0.2, 0.6),
  LAU(M.chuva + 4.1, 0.6, 1.22),
  CARD(M.areniz - 0.2, 0.6), // foto do areal (pedido do usuário, 7/12)
  WIDE(F[10].s, 0.6), // abre para o Cusco e o selo
  PIA(F[11].s, 0.4),
  LAU(F[12].s, 0.5),
  CARD(M.campos - 0.2, 0.6),
  PIA(F[13].s, 0.35),
  LAU(F[14].s, 0.6),
  CARD(M.tempo - 0.2, 0.6),
  PIA(F[15].s, 0.35),
  WIDE(F[16].s, 0.6),
  { at: 85.8, x: 540, y: 1420, z: 1.14, ease: 0.7 },
];
const PUNCHES = [2.6, M.nao, SELO, M.flip];

/* ---------- expressões e poses (Lauro mais sério, gestos calmos) ---------- */
const LEXPR: [number, Expr][] = [[0, 'delight'], [2.6, 'shock'], [3.3, 'smile'], [6.4, 'talk'], [F[3].s, 'smile'], [F[4].s, 'laugh'], [19.8, 'talk'], [F[5].s, 'smile'], [F[6].s, 'talk'], [F[8].s, 'smile'], [F[9].s, 'talk'], [F[10].s, 'delight'], [SELO, 'laugh'], [F[11].s, 'smile'], [F[12].s, 'talk'], [F[13].s, 'smile'], [F[14].s, 'stern'], [M.mas, 'talk'], [F[15].s, 'laugh'], [F[16].s, 'talk'], [85.8, 'wink'], [86.8, 'smile']];
const LARM: [number, ArmPose][] = [[0, 'wave'], [2.6, 'down'], [6.6, 'pointSide'], [10.4, 'down'], [20.4, 'wag'], [23.3, 'down'], [M.chuva, 'pointUp'], [M.chuva + 3, 'down'], [M.areniz, 'pointUp'], [F[7].e, 'down'], [F[10].s, 'pointDown'], [SELO + 0.6, 'down'], [M.campos, 'pointSide'], [62.8, 'down'], [M.cuidar, 'pointUp'], [70.5, 'down'], [F[15].s, 'thumbsUp'], [F[16].s, 'pointSide'], [85.7, 'thumbsUp']];
const PEXPR: [number, PiaExpr][] = [[0, 'smile'], [3.3, 'shock'], [6.1, 'smile'], [F[3].s, 'talk'], [F[4].s, 'laugh'], [20, 'smile'], [F[5].s, 'pout'], [F[5].e + 0.3, 'smile'], [M.chuva + 2.2, 'shock'], [31, 'smile'], [F[8].s, 'pout'], [F[9].s, 'smile'], [M.vento, 'shock'], [F[9].e, 'smile'], [F[11].s, 'talk'], [F[12].s, 'smile'], [M.flip, 'shock'], [F[13].s, 'talk'], [F[14].s, 'smile'], [F[15].s, 'laugh'], [F[16].s, 'smile'], [85.8, 'laugh']];
const PARMS: [number, PiaArms][] = [[0, 'down'], [3.3, 'shrug'], [6.1, 'down'], [F[3].s, 'shrug'], [F[4].s, 'down'], [F[5].s, 'shrug'], [F[5].e + 0.3, 'down'], [F[8].s, 'shrug'], [F[9].s, 'down'], [F[11].s, 'hips'], [F[12].s, 'down'], [M.flip, 'present'], [F[13].s, 'count'], [F[14].s, 'cross'], [F[15].s, 'cheer'], [F[16].s, 'down'], [85.8, 'cheer']];

const Chip: React.FC<{ t: number; a: number; b: number; text: string; kind?: 'bad' | 'good' | 'warn' | 'info'; y?: number }> = ({ t, a, b, text, kind = 'info', y = 330 }) => {
  if (t < a || t > b) return null;
  const bg = { bad: '#C62828', good: '#2E7D32', warn: MUST, info: 'rgba(20,16,12,.9)' }[kind];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: clamp((b - t) / 0.15) }}>
      <div style={{ transform: `scale(${pop(t, a)}) rotate(${kind === 'bad' ? -4 : 0}deg)`, background: bg, color: kind === 'warn' ? '#1E1B18' : '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: text.length > 26 ? 36 : 46, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,.35)', border: '4px solid rgba(255,255,255,.85)' }}>{text}</div>
    </div>
  );
};

/* Cusco: sentado no começo, chega correndo no "Tu aprova?", late (selo) e vai embora; volta no fim */
const C_IN = F[10].s + 0.3, C_STOP = SELO - 0.35, C_OUT = SELO + 1.55;
const SFX: [string, number, number][] = [
  ['plim', 0.0, 0.3], ['vento', 0.2, 0.25], ['patinhas', 0.3, 0.15], ['boing', 2.6, 0.2],
  ['boing', F[1].s + 0.05, 0.25],
  ['whoosh', M.mapa - 0.15, 0.25], ['pop', M.mapa + 0.6, 0.3], ['ding', M.sj, 0.25],
  ['toin', F[3].s + 0.1, 0.3], ['erro', M.nao, 0.3],
  ['whoosh', M.chuva - 0.15, 0.25], ['chuva', M.chuva, 0.25], ['ding', M.chuva + 2.5, 0.3],
  ['pop', M.dirce, 0.25], ['plim', M.areniz, 0.3],
  ['whoosh', M.estagio - 0.15, 0.25], ['chuva', M.estagio, 0.2], ['vento', M.vento, 0.35],
  ['patinhas', C_IN, 0.35], ['latido_cusco2', SELO - 0.2, 0.75], ['carimbo', SELO, 0.55], ['patinhas', C_OUT, 0.25],
  ['whoosh', M.campos - 0.15, 0.25], ['tictac', M.campos + 0.3, 0.18], ['riser', M.flip - 0.9, 0.2], ['acerto', M.flip, 0.35],
  ['whoosh', M.tempo - 0.15, 0.25], ['ding', M.tempo + 0.6, 0.22], ['ding', M.tempo + 1.6, 0.22], ['ding', M.tempo + 2.4, 0.22],
  ['boing', F[15].s + 0.1, 0.25], ['latido_cusco2', cena.cusco.latidos[1], 0.6], ['aplauso', F[15].e, 0.18], ['pop', F[16].s + 0.1, 0.3],
];

export const Video09_2D: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const vento = Math.max(kf(t, [[0, 0.6], [3, 0.25], [6, 0]]), kf(t, [[M.vento, 0], [M.vento + 0.8, 1], [F[9].e, 1], [F[9].e + 0.8, 0]]), kf(t, [[F[15].s, 0], [F[15].s + 0.6, 0.5], [F[15].e, 0]]));
  const lx = lauroX(t), px = piaX(t);
  const lHop = jump(t, 2.55, 0.35, 50) + jump(t, F[15].s + 0.1, 0.35, 50);
  const pHop = jump(t, 3.3, 0.4, 100) + jump(t, SELO, 0.35, 90) + jump(t, M.flip, 0.4, 100) + jump(t, F[15].s, 0.4, 100) + jump(t, 85.8, 0.4, 100);
  const cRun = (t > C_IN && t < C_STOP) || (t > C_OUT && t < C_OUT + 1.6);
  const cStop = t >= C_STOP && t <= C_OUT;
  const cX = t < C_STOP ? kf(t, [[C_IN, -250], [C_STOP, 560]]) : t > C_OUT ? kf(t, [[C_OUT, 560], [C_OUT + 1.6, 1350]]) : 560;
  const cSit = t < 6.4 || (t > 31 && t < 38.3) || t > 78.2;
  const cSitX = t < 6.4 ? 600 : t < 40 ? 980 : 590;
  const latindo = Math.abs(t - SELO) < 0.4 || Math.abs(t - cena.cusco.latidos[1]) < 0.4;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES}>
          <DesertoWorld t={t} />
          {card && <g transform={`translate(540,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
          {(cRun || cStop || cSit) && (
            <g transform={`translate(${cRun || cStop ? cX : cSitX},${GROUND - 10 - (latindo ? Math.abs(Math.sin(t * 22)) * 10 : 0)})`}>
              {cRun ? (
                <g transform="scale(0.5)"><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.5)"><CuscoSit t={t} chew={false} tiltHead={cStop ? -18 : Math.sin(t * 2) * 14} /></g>
              )}
            </g>
          )}
          <g transform={`translate(${lx},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 3) * 2} walk={lauroWalk(t)} hop={lHop / LS}
              cuiaRaise={t > 85.8 && t < 88.8 ? kf(t, [[85.8, 0], [86.2, 1]]) : 0} />
          </g>
          <g transform={`translate(${px},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={piaWalk(t)} hop={pHop / PS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : 0} />
          </g>
        </Cam>
      </svg>
      <AreiaVento t={t} forca={vento} />
      <HUD num="#009" cat="🏜️ NATUREZA · PAMPA" />
      <BigText t={t} start={0} end={2.4} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      <Chip t={t} a={M.sj} b={F[2].e} text="📍 DESERTO DE SÃO JOÃO · ALEGRETE" />
      <Chip t={t} a={F[3].s} b={F[3].e + 0.2} text="🐪 ???" kind="warn" />
      <Chip t={t} a={M.nao} b={F[4].e + 0.3} text="❌ NÃO É DESERTO!" kind="bad" y={420} />
      <Chip t={t} a={M.dirce} b={M.areniz - 0.2} text="🎓 DIRCE SUERTEGARAY · GEÓGRAFA DA UFRGS" />
      <Chip t={t} a={M.areniz} b={F[8].e + 0.2} text="🔎 ARENIZAÇÃO" kind="warn" y={420} />
      <Chip t={t} a={F[10].s + 0.2} b={SELO - 0.1} text="🐕 TU APROVA, CUSCO?" kind="warn" />
      <Chip t={t} a={M.cuidar} b={M.mas} text="🌱 CUIDAR DO CAMPO NATIVO" kind="good" />
      <Chip t={t} a={F[15].s} b={F[15].e} text="🏜️ UM DESERTO QUE NÃO É DESERTO" kind="warn" />
      {t >= F[16].s + 0.1 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, F[16].s + 0.1, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.88)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 76 }}>COMENTA 👇</div>
            <div style={{ fontSize: 64, color: MUST }}>A TUA CIDADE</div>
            <div style={{ fontSize: 34, marginTop: 10, opacity: 0.9 }}>A MAIS CURTIDA É O PRÓXIMO VÍDEO</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#009" tema="AREAIS DO PAMPA" cy={860} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < SELO + 1.9)} words={WORDS} y={1545} />
      {t > DURATION_09_2D - 0.5 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_09_2D - 0.5)) / 0.5)})` }} />}
      <Audio src={staticFile('audio/v09_voz.mp3')} />
      <Audio src={staticFile('audio/v09_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
