import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { CORES_CAXIAS, GRENA, AZUL_CX, StageFlamengo, StageCaJu, PlacarFinal, StageTite, TIME_CAXIAS, TIME_GREMIO } from './scenes/CaxiasFut';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms19 from './data/v19/rms.json';
import words19 from './data/v19/words.json';
import falas19 from './data/v19/falas.json';

/* #019 (curto, vertical) — Quarta do futebol: o Caxias (SER Caxias), o "Flamengo" da Serra, o Ca-Ju e o
   Gauchão de 2000 em cima do Grêmio do Ronaldinho. Lauro, Piá (gremista sofrendo) e o Cusco. Estádio à noite, torcida grená.
   ABERTURA NOVA (pedido do usuário, 15/12/2026): o fato vem grudado no "Bah, tu sabia" e já aparece ESCRITO na tela
   desde o 1º quadro (placar 3 × 0 + "NUMA FINAL?!"), sem o letreiro grande "BAH, TU SABIA…?".
   Selo do Cusco só no final (fala 17 é a última). Clubes só com nome e cores. */
export const DURATION_19 = 84.9;
const rms = makeVoice(rms19 as number[]);
const FALAS = falas19 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const WORDS = words19 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17] = Array.from({ length: 17 }, (_, i) => Fa(i + 1));
export const SELO_19 = F17.e + 0.35;
// popup de seguir nos primeiros 10 s e no final (pedido do usuário, 11/12/2026)
export const POPUPS_19 = [F2.s + 0.5, F16.s + 0.5];
const SELO = SELO_19;
const M = {
  final: W('final?', 0), caxias: W('Caxias', F3.s), flamengo: W('Flamengo', F4.s), grena: W('grená', F6.s),
  caju: W('Ca-Ju', F8.s), q71: W('1971', F8.s), q75: W('75', F8.s), centenario: W('Centenário', F10.s), tres: W('3 a 0', F10.s),
  olimpico: W('Olímpico', F12.s), penalti: W('pênalti', F12.s), ronaldinho: W('Ronaldinho!', F12.s),
  tite: W('Tite', F14.s), gauchao: W('Gauchão', F14.s), vinho: W('vinho', F14.s), comenta: W('Comenta', F16.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);

const GROUND = 1868;
const PX = 840;
const LS = 0.38, PS = 0.4;
/* o Lauro entra no gramado já falando, a passo largo */
const LX = (t: number) => kf(t, [[0, -120], [2.0, 250]]);
const lauroWalk = (t: number) => (t < 2.0 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  // gancho: o placar já está na tela no 1º quadro (números prontos)
  { a: -1.5, b: F2.e + 0.1, draw: (t) => <PlacarFinal t={t} at={-1.5} rotulo="🏆 FINAL DO GAUCHÃO" casa={TIME_CAXIAS} fora={TIME_GREMIO} gc={3} gf={0} fonte="jogo de ida · fonte: Jornal do Comércio" /> },
  { a: F4.s, b: F6.e + 0.2, draw: (t) => <StageFlamengo t={t} a={F4.s} nomeT={M.flamengo - 0.2} grenaT={M.grena - 0.1} /> },
  { a: F8.s, b: F8.e + 0.2, draw: (t) => <StageCaJu t={t} a={F8.s} juntaT={M.q71} separaT={M.q75} /> },
  { a: F10.s + 0.2, b: F11.e + 0.1, draw: (t) => <PlacarFinal t={t} at={F10.s + 0.2} rotulo="⚽ 14/6/2000 · NO CENTENÁRIO" casa={TIME_CAXIAS} fora={TIME_GREMIO} gc={3} gf={0} fonte="fonte: Jornal do Comércio (ficha técnica)" /> },
  { a: F12.s, b: F12.e + 0.2, draw: (t) => <PlacarFinal t={t} at={F12.s} rotulo="⚽ 21/6/2000 · NO OLÍMPICO" casa={TIME_GREMIO} fora={TIME_CAXIAS} gc={0} gf={0} selo="🧤 O GOLEIRO PEGOU O PÊNALTI!" seloT={M.penalti} fonte="fonte: Jornal do Comércio · Goal Brasil" /> },
  { a: F14.s, b: F14.e + 0.2, draw: (t) => <StageTite t={t} a={F14.s} tacaT={M.gauchao - 0.3} vinhoT={M.vinho - 0.3} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const PIA = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 810, y: 1530, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 330, y: 1460, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 900, z: 1.02 },
  PIA(F2.s - 0.1, 0.3),
  LAU(F3.s, 0.4, 1.2),
  CARD(F4.s, 0.45),
  PIA(F5.s, 0.3),
  CARD(F6.s + 0.6, 0.45),
  PIA(F7.s, 0.3),
  CARD(F8.s, 0.45),
  PIA(F9.s, 0.3, 1.3),
  CARD(F10.s, 0.4),
  PIA(F11.s, 0.25, 1.5),
  CARD(F12.s, 0.4),
  PIA(F13.s, 0.2, 1.55),
  CARD(F14.s, 0.45),
  PIA(F15.s, 0.35, 1.3),
  WIDE(F16.s, 0.6),
  { at: F17.s, x: 640, y: 1500, z: 1.2, ease: 0.4 }, // o Cusco entra pro selo final
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.final, M.tres, M.ronaldinho, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'delight'], [F1.e, 'smile'], [F3.s, 'laugh'], [F3.s + 1.2, 'talk'], [F4.s, 'talk'], [M.flamengo, 'wink'], [F5.e, 'smile'], [F6.s, 'laugh'], [F6.s + 1, 'talk'], [F7.e, 'smile'], [F8.s, 'talk'], [F9.s, 'smile'], [F10.s, 'delight'], [F11.s, 'laugh'], [F12.s, 'talk'], [M.ronaldinho, 'delight'], [F13.s, 'laugh'], [F14.s, 'talk'], [M.vinho, 'laugh'], [F15.s, 'smile'], [F16.s, 'laugh'], [F16.s + 1, 'talk'], [F17.s, 'delight'], [SELO, 'laugh']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [2.0, 'pointUp'], [F1.e, 'down'], [M.caxias, 'thumbsUp'], [F3.e, 'down'], [M.flamengo - 0.2, 'pointUp'], [F4.e, 'down'], [M.grena, 'pointSide'], [F6.e, 'down'], [M.caju, 'wag'], [F8.e, 'down'], [M.tres - 0.2, 'pointUp'], [F10.e, 'down'], [M.penalti - 0.2, 'pointSide'], [F12.e, 'down'], [M.tite - 0.2, 'pointUp'], [M.vinho, 'thumbsUp'], [F14.e, 'down'], [M.comenta, 'pointDown'], [F16.e, 'down'], [F17.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const PEXPR: [number, PiaExpr][] = ([[0, 'smile'], [M.final - 0.2, 'shock'], [F2.s, 'shock'], [F2.e, 'smug'], [F3.s, 'pout'], [F4.s, 'smile'], [M.flamengo, 'shock'], [F5.s, 'shock'], [F5.e, 'smile'], [F7.s, 'talk'], [F7.e, 'smile'], [F9.s, 'smug'], [F10.s, 'smile'], [M.tres, 'shock'], [F11.s, 'pout'], [F12.s, 'pout'], [M.ronaldinho, 'shock'], [F14.s, 'pout'], [F15.s, 'pout'], [F15.s + 2.2, 'smug'], [F16.s, 'smile'], [SELO, 'laugh']] as [number, PiaExpr][]).sort((a, b) => a[0] - b[0]);
const PARMS: [number, PiaArms][] = ([[0, 'down'], [F2.s, 'shrug'], [F2.e, 'hips'], [F3.e, 'down'], [F5.s, 'shrug'], [F5.e, 'down'], [F7.s, 'present'], [F7.e, 'down'], [F9.s, 'hips'], [F9.e, 'down'], [M.tres, 'cross'], [F11.e, 'down'], [F13.s, 'shrug'], [F13.e, 'down'], [F15.s, 'cross'], [F15.e, 'down'], [SELO, 'cheer']] as [number, PiaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['aplauso', 0.0, 0.14], ['apito', 0.15, 0.18], ['boom', M.final, 0.25], ['toin', F2.s + 0.1, 0.2],
  ...[0.3, 0.9, 1.5].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['whoosh', F4.s, 0.18], ['ding', M.flamengo, 0.22], ['boing', F5.s, 0.2], ['pop', M.grena, 0.25],
  ['whoosh', F8.s, 0.18], ['pop', M.q71, 0.22], ['scratch', M.q75, 0.18],
  ['whoosh', F10.s, 0.18], ['apito', M.centenario, 0.16], ['aplauso', M.tres, 0.28], ['boom', M.tres, 0.25],
  ['erro', F11.s, 0.2],
  ['whoosh', F12.s, 0.18], ['tictac', M.olimpico, 0.12], ['riser', M.penalti - 1.0, 0.14], ['boing', M.penalti + 0.3, 0.3], ['aplauso', M.ronaldinho, 0.22],
  ['buzina', F13.s, 0.14],
  ['whoosh', F14.s, 0.18], ['pop', M.tite, 0.24], ['ding', M.gauchao, 0.26], ['plim', M.vinho, 0.24],
  ['pop', M.comenta, 0.24],
  ['patinhas', F17.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5],
];

export const Video19: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? (card.a < 0 ? 1 : clamp((t - card.a) / 0.35)) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, F2.s, 0.35, 50) + jump(t, F13.s, 0.35, 80) + jump(t, SELO, 0.4, 70);
  const lHop = jump(t, M.tres, 0.3, 34) + jump(t, M.vinho, 0.3, 26);
  /* Cusco: sentado à direita; no fim corre pro meio, late e o selo carimba */
  const CX = 990, SELO_X = 690;
  const S_GO = F17.s, S_STOP = S_GO + 0.7;
  const cRun = t > S_GO && t < S_STOP;
  const cX = kf(t, [[S_GO, CX], [S_STOP, SELO_X]]);
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, M.tres + 0.1, 0.4, 50);
  const tilt = t >= S_STOP ? -18 : Math.sin(t * 1.5) * 6;
  return (
    <AbsoluteFill style={{ backgroundColor: '#070B1E' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <EstadioWorld t={t} cores={CORES_CAXIAS} noite={1} bandeiras={[[GRENA, '#FFFFFF', GRENA], [AZUL_CX, '#FFFFFF', GRENA]]} />
          <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS}
              gaze={quem(t) === 'L' ? 1 : 0.4} tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform="scale(-0.45,0.45)"><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={0} /></g>
            )}
          </g>
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#019" cat="⚽ FUTEBOL GAÚCHO" />
      {/* gancho escrito desde o 1º quadro */}
      {t < F2.e + 0.1 && (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 270, textAlign: 'center', opacity: clamp((F2.e + 0.1 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 18, padding: '6px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 34, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 12, fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.04, color: '#fff', WebkitTextStroke: '12px #2A1A0A', paintOrder: 'stroke fill', transform: `rotate(-2deg) scale(${t < M.final - 0.1 ? 1 : 1 + 0.12 * pop(t, M.final - 0.1, 0.2) - 0.12})` }}>
            3 A 0 NO GRÊMIO<br />DO RONALDINHO…
            <div style={{ color: MUST, fontSize: 84, opacity: t < M.final - 0.15 ? 0.0 : 1, transform: `scale(${pop(t, M.final - 0.15, 0.25)})` }}>NUMA FINAL?! 😱</div>
          </div>
        </div>
      )}
      {t > F17.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F17.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>🐕 TU APROVA, CUSCO?</div>
        </div>
      )}
      {t >= F16.s && t < F17.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, F16.s, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${GRENA}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 50 }}>TORCEDOR DO CAXIAS?</div>
            <div style={{ fontSize: 64, color: MUST }}>COMENTA "GRENÁ" 👇</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#019" tema="CAXIAS" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2} />
      {t > DURATION_19 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_19 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v19_voz.mp3')} />
      <Audio src={staticFile('audio/v19_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
