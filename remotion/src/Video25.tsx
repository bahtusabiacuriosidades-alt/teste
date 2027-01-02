import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { Ficha } from './scenes/CaxiasFut2';
import { CampoSete, StagePen, StageCartoes, StageParado, StageGol, CORES_AFLITOS, AZUL, VERM, BRANCO, PRETO } from './scenes/Aflitos';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import { ritmoShots, Tags, Tag, Clima, flash } from './ritmo';
import rmsV from './data/v25/rms.json';
import wordsV from './data/v25/words.json';
import falasV from './data/v25/falas.json';

/* #025 Quarta do futebol: a Batalha dos Aflitos (26/11/2005, Náutico 0 × 1 Grêmio, o Grêmio terminou com 7), com o Piá.
   Versão dinâmica (pedido do usuário): cortes nas palavras, lance a lance num campinho visto de cima, câmera lenta na trave,
   na defesa e no gol, cartões caindo um por batida, tarjas sem emoji, clima e flashes. Clubes só por nome e cores.
   Roteiro: roteiro-video-25-batalha-dos-aflitos.md. Selo do Cusco só no final (fala 15, reaproveitada do #017). */
const rms = makeVoice(rmsV as number[]);
const FALAS = falasV as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const WORDS = wordsV as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => {
  const r = WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word));
  if (!r) throw new Error('palavra não achada: ' + word + ' @' + after);
  return r.s;
};
const FONT = 'Montserrat, sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15] = Array.from({ length: 15 }, (_, i) => Fa(i + 1));
export const SELO_25 = F15.e + 0.35;
export const DURATION_25 = F15.e + 3.0;
export const POPUPS_25 = [F2.s + 0.5, F14.s + 0.5];
const SELO = SELO_25;
const M = {
  sete: W('sete', 0), ano: W('2005', F3.s), recife: W('Recife', F3.s), empate: W('empate', F3.s),
  pen1: W('pênalti', F4.s), trave: W('trave', F4.s), outro: W('Outro', F6.s),
  c1: W('um', F6.s + 1.5), c2: W('dois', F6.s), c3: W('três', F6.s), c4: W('quatro', F6.s),
  parado: W('parado', F8.s), bate: W('bate', F9.s), defende: W('defende', F9.s),
  setenta: W('Setenta', F11.s), anderson: W('Anderson', F11.s), sozinho: W('sozinho', F11.s), gol: W('GOL', F11.s),
  campeao: W('Campeão', F13.s), filme: W('filme', F13.s), comenta: W('Comenta', F14.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);

const GROUND = 1868;
const PX = 840;
const LS = 0.38, PS = 0.4;
const LX = (t: number) => kf(t, [[0, -120], [2.0, 250]]);
const lauroWalk = (t: number) => (t < 2.0 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: -1.5, b: F2.e + 0.1, draw: (t) => <CampoSete t={t} a={-1.5} /> },
  { a: F3.s, b: F3.e + 0.1, draw: (t) => <Ficha t={t} a={F3.s} titulo="A ÚLTIMA RODADA" cor={AZUL} fonte="fontes: Lance! · Diário de Pernambuco" linhas={[
    { at: M.ano - 0.1, big: 'SÉRIE B 2005', small: 'O GRÊMIO TINHA CAÍDO EM 2004' },
    { at: M.recife - 0.1, big: 'ESTÁDIO DOS AFLITOS', small: 'RECIFE · 26/11/2005', cor: VERM },
    { at: M.empate - 0.1, big: 'BASTAVA EMPATAR', small: 'PRA VOLTAR À SÉRIE A', cor: MUST },
  ]} /> },
  { a: F4.s, b: F5.e + 0.1, draw: (t) => <StagePen t={t} a={F4.s} bate={M.pen1} fim={M.trave} res="trave" rotulo="1º TEMPO · PÊNALTI…" fonte="fonte: Soccerway" /> },
  { a: F6.s, b: F7.e + 0.1, draw: (t) => <StageCartoes t={t} a={F6.s} cartoes={[M.c1, M.c2, M.c3, M.c4]} /> },
  { a: F8.s, b: M.bate - 0.75, draw: (t) => <StageParado t={t} a={F8.s} /> },
  { a: M.bate - 0.7, b: F10.e + 0.1, draw: (t) => <StagePen t={t} a={M.bate - 0.7} bate={M.bate} fim={M.defende} res="defende" rotulo="O 2º PÊNALTI…" fonte="fonte: Lance!" /> },
  { a: F11.s, b: F12.e + 0.1, draw: (t) => <StageGol t={t} a={F11.s} sai={M.anderson} gol={M.gol} /> },
  { a: F13.s, b: F13.e + 0.1, draw: (t) => <Ficha t={t} a={F13.s} h={520} titulo="CAMPEÃO DA SÉRIE B 2005" cor={MUST} fonte="fonte: Lance!" linhas={[
    { at: M.campeao - 0.1, big: 'DE VOLTA À SÉRIE A', small: 'COM 7 EM CAMPO', cor: AZUL },
    { at: M.filme - 0.3, big: 'VIROU FILME', small: 'DOCUMENTÁRIO DE 2006' },
  ]} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const PIA = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 810, y: 1530, z, ease });
const BASE_SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 830, z: 0.98 },
  PIA(F2.s - 0.1, 0.3),
  CARD(F3.s, 0.35),
  { at: F4.s, x: 560, y: 800, z: 1.08, ease: 0.3 }, { at: M.trave, x: 600, y: 760, z: 1.22, ease: 0.25 },
  PIA(F5.s, 0.2, 1.55),
  CARD(F6.s, 0.3), PIA(F7.s, 0.2, 1.55),
  CARD(F8.s, 0.3),
  { at: M.bate - 0.7, x: 560, y: 800, z: 1.1, ease: 0.3 }, { at: M.bate, x: 520, y: 760, z: 1.3, ease: 0.8 }, { at: M.defende + 0.1, x: 560, y: 820, z: 1.05, ease: 0.25 },
  PIA(F10.s, 0.2, 1.55),
  { at: F11.s, x: 560, y: 820, z: 1.05, ease: 0.3 }, { at: M.sozinho, x: 640, y: 800, z: 1.25, ease: 0.6 }, { at: M.gol + 0.1, x: 560, y: 820, z: 1.05, ease: 0.25 },
  PIA(F12.s, 0.2, 1.45),
  CARD(F13.s, 0.35), WIDE(F14.s, 0.5),
  { at: F15.s, x: 640, y: 1500, z: 1.2, ease: 0.4 },
] as Shot[]).sort((a, b) => a.at - b.at);
const cardAt = (t: number) => CARDS.find((c) => t >= c.a + 0.2 && t <= c.b - 0.2);
const CARD_V: Omit<Shot, 'at'>[] = [{ x: 560, y: 800, z: 1.2 }, { x: 530, y: 770, z: 1.12, r: -1 }, { x: 590, y: 830, z: 1.17, r: 1 }, { x: 560, y: 840, z: 1.06 }];
const L_V: Omit<Shot, 'at'>[] = [{ x: 330, y: 1400, z: 1.42 }, { x: 790, y: 1500, z: 1.32 }, { x: 420, y: 1380, z: 1.2, r: -1 }, { x: 560, y: 1250, z: 1.1, r: 1 }];
const SHOTS = ritmoShots(BASE_SHOTS, WORDS, {
  gap: 1.0,
  skip: [[M.pen1 - 0.3, M.trave + 0.5], [M.bate - 0.8, M.defende + 0.5], [M.anderson - 0.2, M.gol + 0.5], [F15.s - 0.3, 99]],
  variant: (t, _cur, k) => {
    const c = cardAt(t);
    if (c && c.a < 0) return { at: 0, ...[{ x: 540, y: 980, z: 1.08 }, { x: 560, y: 900, z: 1.02, r: -1 }, { x: 520, y: 1000, z: 1.12, r: 1 }][k % 3] };
    if (c) return { at: 0, ...CARD_V[k % CARD_V.length] };
    if (quem(t) === 'P') return { at: 0, ...[{ x: 690, y: 1500, z: 1.45 }, { x: 330, y: 1420, z: 1.3 }, { x: 800, y: 1520, z: 1.28, r: 1 }][k % 3] };
    return { at: 0, ...L_V[k % L_V.length] };
  },
});
const TAGS: Tag[] = [
  { at: F2.s, txt: 'SETE?!', sub: 'UM TIME TEM ONZE', side: 'L', dur: 1.6 },
  { at: F5.s, txt: 'UFA!', side: 'L', dur: 0.9 },
  { at: F7.s, txt: 'SÓ SETE!', side: 'L', dur: 1.1 },
  { at: F10.s, txt: 'DEFENDEU!', side: 'L', dur: 1.1 },
  { at: F12.s, txt: 'ATÉ COM SETE', side: 'L', dur: 1.5 },
];
const TENSAO: [number, number][] = [[F6.s, M.defende]];
const AZULAO: [number, number][] = [[M.gol, F13.e]];
const FLASHES = [M.sete, M.trave, M.c1, M.c2, M.c3, M.c4, M.defende, M.gol];
const PUNCHES = [M.trave, M.c4, M.defende, M.gol, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'delight'], [F1.e, 'smile'], [F3.s, 'talk'], [M.empate, 'wink'], [F4.s, 'squint'], [M.trave, 'shock'], [F5.s, 'laugh'], [F6.s, 'stern'], [M.c2, 'shock'], [F7.s, 'sad'], [F8.s, 'talk'], [M.parado, 'squint'], [F9.s, 'squint'], [M.defende, 'delight'], [F10.s, 'laugh'], [F11.s, 'talk'], [M.sozinho, 'squint'], [M.gol, 'delight'], [F12.s, 'laugh'], [F13.s, 'delight'], [M.filme, 'wink'], [F14.s, 'smile'], [F14.s + 1, 'talk'], [F15.s, 'delight'], [SELO, 'laugh']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [2.0, 'pointUp'], [F1.e, 'down'], [M.ano - 0.2, 'pointUp'], [M.recife, 'pointSide'], [F3.e, 'down'], [M.trave, 'thumbsUp'], [F4.e, 'down'], [M.c1, 'pointUp'], [F6.e, 'down'], [F8.s, 'wag'], [F8.e, 'down'], [M.defende, 'thumbsUp'], [F9.e + 0.3, 'down'], [M.anderson, 'pointSide'], [M.gol, 'thumbsUp'], [F11.e + 0.3, 'down'], [M.campeao, 'thumbsUp'], [F13.e, 'down'], [M.comenta, 'pointDown'], [F14.e, 'down'], [F15.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const PEXPR: [number, PiaExpr][] = ([[0, 'smile'], [M.sete, 'shock'], [F2.s, 'shock'], [F2.e, 'pout'], [F3.s, 'smile'], [M.empate, 'smug'], [F4.s, 'shock'], [F5.s, 'laugh'], [F6.s, 'shock'], [F7.s, 'shock'], [F8.s, 'pout'], [F9.s, 'shock'], [M.defende, 'laugh'], [F10.s, 'laugh'], [F11.s, 'smile'], [M.gol, 'laugh'], [F12.s, 'smug'], [F13.s, 'laugh'], [F14.s, 'smile'], [SELO, 'laugh']] as [number, PiaExpr][]).sort((a, b) => a[0] - b[0]);
const PARMS: [number, PiaArms][] = ([[0, 'down'], [F2.s, 'shrug'], [F2.e, 'down'], [M.empate, 'hips'], [F3.e, 'down'], [F5.s, 'cheer'], [F5.e, 'down'], [F7.s, 'shrug'], [F7.e, 'down'], [M.defende, 'cheer'], [F10.e, 'down'], [M.gol, 'cheer'], [F12.e, 'down'], [F13.s, 'present'], [F13.e, 'down'], [SELO, 'cheer']] as [number, PiaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['aplauso', 0.0, 0.14], ['apito', 0.15, 0.18], ['boom', M.sete, 0.22], ['toin', F2.s + 0.1, 0.2],
  ...[0.3, 0.9, 1.5].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['whoosh', F3.s, 0.18], ['pop', M.ano, 0.22], ['pop', M.recife, 0.22], ['ding', M.empate, 0.22],
  ['whoosh', F4.s, 0.18], ['apito', M.pen1 - 0.3, 0.25], ['riser', M.pen1, 0.14], ['toin', M.trave, 0.35], ['boom', M.trave, 0.2],
  ['boing', F5.s, 0.18],
  ['whoosh', F6.s, 0.18], ['apito', M.outro, 0.25], ...[M.c1, M.c2, M.c3, M.c4].flatMap((c): [string, number, number][] => [['whoosh', c - 0.05, 0.22], ['carimbo', c, 0.18]]),
  ['erro', F7.s, 0.18],
  ['whoosh', F8.s, 0.18], ['tictac', M.parado, 0.16], ['aplauso', F8.s + 0.4, 0.1],
  ['riser', M.bate - 0.6, 0.16], ['passo', M.bate - 0.3, 0.3], ['toin', M.bate, 0.25], ['boom', M.defende, 0.3], ['aplauso', M.defende, 0.3],
  ['whoosh', F11.s, 0.18], ['tictac', M.setenta, 0.12], ['riser', M.anderson, 0.16], ...[0, 0.25, 0.5, 0.75].map((d): [string, number, number] => ['passo', M.anderson + d, 0.25]),
  ['boom', M.gol, 0.32], ['aplauso', M.gol, 0.34],
  ['whoosh', F13.s, 0.18], ['ding', M.campeao, 0.26], ['plim', M.filme, 0.24],
  ['pop', M.comenta, 0.24],
  ['patinhas', F15.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5],
];

export const Video25: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? (card.a < 0 ? 1 : clamp((t - card.a) / 0.3)) * clamp((card.b - t) / 0.2) : 0;
  const pHop = jump(t, F2.s, 0.35, 50) + jump(t, M.defende, 0.35, 80) + jump(t, M.gol, 0.4, 90) + jump(t, SELO, 0.4, 70);
  const lHop = jump(t, M.trave, 0.3, 26) + jump(t, M.defende, 0.3, 30) + jump(t, M.gol, 0.3, 34);
  const CX = 990, SELO_X = 690;
  const S_GO = F15.s, S_STOP = S_GO + 0.7;
  const cRun = t > S_GO && t < S_STOP;
  const cX = kf(t, [[S_GO, CX], [S_STOP, SELO_X]]);
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, M.defende + 0.1, 0.4, 50) + jump(t, M.gol + 0.1, 0.4, 50);
  const tilt = t >= S_STOP ? -18 : Math.sin(t * 1.5) * 6;
  const paw = t > M.c1 && t < F8.e ? 1 : 0; // o Cusco tapa os olhos nas expulsões
  const fl = Math.max(0, ...FLASHES.map((f) => flash(t, f, 0.45)));
  return (
    <AbsoluteFill style={{ backgroundColor: '#070B1E' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <EstadioWorld t={t} cores={CORES_AFLITOS} noite={1} bandeiras={[[VERM, BRANCO, VERM], [AZUL, PRETO, BRANCO]]} />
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
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={paw} /></g>
            )}
          </g>
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      {TENSAO.map(([a, b], i) => <Clima key={'t' + i} t={t} a={a} b={b} blend="normal" max={0.5} cor="radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 30%, rgba(110,0,10,.85) 100%)" />)}
      {AZULAO.map(([a, b], i) => <Clima key={'o' + i} t={t} a={a} b={b} cor="radial-gradient(circle at 50% 45%, rgba(90,170,255,.55), rgba(10,30,90,.5))" />)}
      {fl > 0 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: fl }} />}
      <HUD num="#025" cat="FUTEBOL GAÚCHO" />
      {/* gancho escrito desde o 1º quadro */}
      {t < F2.e + 0.1 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 265, textAlign: 'center', opacity: clamp((F2.e + 0.1 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 14, padding: '5px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 30, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.04, color: '#fff', WebkitTextStroke: '12px #2A1A0A', paintOrder: 'stroke fill', transform: `rotate(-2deg) scale(${t < M.sete - 0.1 ? 1 : 1 + 0.12 * pop(t, M.sete - 0.1, 0.2) - 0.12})` }}>
            O GRÊMIO GANHOU<br />COM 7 EM CAMPO
            <div style={{ color: MUST, fontSize: 86, opacity: t < M.sete - 0.15 ? 0 : 1, transform: `scale(${pop(t, M.sete - 0.15, 0.25)})` }}>CONTRA 10?!</div>
          </div>
        </div>
      )}
      <Tags t={t} list={TAGS} hidden={t > F14.s - 0.1} />
      {t > F15.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F15.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>TU APROVA, CUSCO?</div>
        </div>
      )}
      {t >= F14.s && t < F15.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, F14.s, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${AZUL}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 50 }}>ONDE TU TAVA</div>
            <div style={{ fontSize: 50 }}>NESSE JOGO?</div>
            <div style={{ fontSize: 64, color: MUST }}>COMENTA 👇</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#025" tema="AFLITOS" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2} />
      {t > DURATION_25 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_25 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v25_voz.mp3')} />
      <Audio src={staticFile('audio/v25_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
