import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { GramadoWorld, StageLagoMao, StageLago1953, StagePlaca, MetricAniversario, StageChocolate, StageCinema } from './scenes/Gramado';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms21 from './data/v21/rms.json';
import words21 from './data/v21/words.json';
import falas21 from './data/v21/falas.json';

/* #021 (curto, vertical) — Sexta das cidades: Gramado. Lauro, Guria e o Cusco à beira do Lago Negro (cenário novo GramadoWorld).
   Abertura nova: fato grudado no "Bah, tu sabia" e escrito na tela desde o 1º quadro ("O LAGO NEGRO NÃO É NATURAL?!").
   Selo do Cusco só no final; fecho "comenta a tua cidade". */
export const DURATION_21 = 86.3;
const rms = makeVoice(rms21 as number[]);
const FALAS = falas21 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkOf = (q: string) => (t: number) => (quem(t) === q ? rms(t) : 0);
const talkL = talkOf('L'), talkG = talkOf('G');
const WORDS = words21 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14] = Array.from({ length: 14 }, (_, i) => Fa(i + 1));
export const SELO_21 = F14.e + 0.35;
// popup de seguir nos primeiros 10 s e no final (pedido do usuário, 11/12/2026)
export const POPUPS_21 = [F2.s + 0.5, F13.s + 0.5];
const SELO = SELO_21;
const M = {
  natural: W('natural', 0), mao: W('mão', 0), ano53: W('1953', F3.s), plantou: W('plantou', F3.s), floresta: W('Floresta', F3.s),
  grama: W('grama', F5.s), linha: W('Linha', F5.s), gramado6: W('Gramado', F6.s), taquara: W('Taquara', F7.s), d1954: W('1954', F7.s), anos72: W('72', F7.s),
  c1975: W('1975', F9.s), lei: W('lei', F9.s), obrig: W('obrigatório', F10.s), festival: W('Festival', F11.s), c1973: W('1973', F11.s), kikito: W('Kikito', F11.s),
  cusco: W('cusco', F12.s), comenta: W('Comenta', F13.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);

const GROUND = 1868;
const GX = 780, CX = 990;
const LS = 0.38, GS = 0.4;
/* o Lauro entra pela beira do lago, a passo largo */
const LX = (t: number) => kf(t, [[0, -140], [2.2, 260]]);
const lauroWalk = (t: number) => (t < 2.2 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: -1.5, b: F1.e + 0.25, draw: (t) => <StageLagoMao t={t} /> },
  { a: F3.s, b: F3.e + 0.2, draw: (t) => <StageLago1953 t={t} a={F3.s} encheT={M.ano53 - 0.2} mudasT={M.plantou} florestaT={M.floresta - 0.2} /> },
  { a: F5.s, b: F6.e + 0.2, draw: (t) => <StagePlaca t={t} a={F5.s} linhaT={M.linha} virT={M.gramado6 - 0.2} /> },
  { a: F7.s, b: F7.e + 1.0, draw: (t) => <MetricAniversario t={t} a={F7.s} t54={M.d1954} t72={M.anos72} /> },
  { a: F9.s, b: F9.e + 0.2, draw: (t) => <StageChocolate t={t} a={F9.s} t75={M.c1975} leiT={M.lei} /> },
  { a: F11.s, b: F11.e + 0.2, draw: (t) => <StageCinema t={t} a={F11.s} anoT={M.c1973} premioT={M.kikito} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number, z = 1.05): Shot => ({ at, x: 560, y: 830, z, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const GUR = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 780, y: 1530, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 330, y: 1460, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 900, z: 1.02 },
  GUR(F2.s - 0.1, 0.3),
  CARD(F3.s, 0.45),
  GUR(F4.s, 0.3, 1.5),
  CARD(F5.s, 0.45),
  CARD(F6.s, 0.5, 1.1),
  CARD(F7.s, 0.45, 1.05),
  GUR(F7.e + 0.9, 0.3),
  CARD(F9.s, 0.45),
  GUR(F10.s, 0.3, 1.5),
  CARD(F11.s, 0.45),
  { at: F12.s, x: 860, y: 1560, z: 1.45, ease: 0.3 }, // a Guria e o Cusco ofendido
  WIDE(F13.s, 0.6),
  { at: F14.s, x: 640, y: 1500, z: 1.2, ease: 0.4 }, // o Cusco pro selo final
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.natural, M.anos72, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'delight'], [F1.e, 'smile'], [F2.s, 'laugh'], [F3.s, 'talk'], [M.floresta, 'wink'], [F3.e, 'smile'], [F4.s, 'smile'], [F5.s, 'laugh'], [F5.s + 1, 'talk'], [F6.s, 'laugh'], [F7.s, 'talk'], [M.anos72, 'delight'], [F8.s, 'smile'], [F9.s, 'talk'], [M.lei, 'delight'], [F10.s, 'laugh'], [F11.s, 'talk'], [F12.s, 'laugh'], [F13.s, 'talk'], [F14.s, 'delight'], [SELO, 'laugh']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [2.2, 'pointSide'], [F1.e, 'down'], [M.ano53 - 0.2, 'pointUp'], [M.floresta, 'pointSide'], [F3.e, 'down'], [M.grama, 'pointDown'], [F5.e, 'down'], [M.d1954 - 0.2, 'pointUp'], [M.anos72, 'thumbsUp'], [F7.e, 'down'], [M.c1975 - 0.2, 'pointUp'], [M.lei, 'wag'], [F9.e, 'down'], [M.festival, 'pointSide'], [F11.e, 'down'], [M.comenta, 'pointDown'], [F13.e, 'down'], [F14.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const GEXPR: [number, GuriaExpr][] = ([[0, 'smile'], [M.natural, 'shock'], [F2.s, 'shock'], [F2.e, 'smile'], [F3.s, 'smile'], [M.floresta, 'shock'], [F4.s, 'talk'], [F4.e, 'smile'], [F6.s, 'laugh'], [F6.e, 'smile'], [M.anos72, 'laugh'], [F8.s, 'talk'], [F8.e, 'smile'], [M.lei, 'shock'], [F10.s, 'laugh'], [F11.s, 'smile'], [F12.s, 'laugh'], [F13.s, 'smile'], [SELO, 'laugh']] as [number, GuriaExpr][]).sort((a, b) => a[0] - b[0]);
const GARMS: [number, GuriaArms][] = ([[0, 'down'], [F2.s, 'shrug'], [F2.e, 'down'], [F4.s, 'hips'], [F4.e, 'down'], [F6.s, 'present'], [F6.e, 'down'], [M.anos72, 'cheer'], [F7.e, 'down'], [F8.s, 'skirt'], [F8.e, 'down'], [F10.s, 'count'], [F10.e, 'down'], [F12.s, 'shrug'], [F12.e, 'down'], [SELO, 'cheer']] as [number, GuriaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['agua', 0.0, 0.08], ['boom', M.natural, 0.22], ['pop', M.mao, 0.24],
  ...[0.3, 0.9, 1.5, 2.0].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['toin', F2.s + 0.1, 0.2],
  ['whoosh', F3.s, 0.18], ['agua', M.ano53, 0.2], ['ding', M.ano53, 0.22], ['pop', M.plantou + 0.2, 0.2], ['pop', M.plantou + 0.6, 0.2], ['plim', M.floresta, 0.22],
  ['boing', F4.s + 0.2, 0.18],
  ['whoosh', F5.s, 0.18], ['vento', F5.s + 0.3, 0.1], ['pop', M.linha, 0.24], ['scratch', M.gramado6 - 0.2, 0.16], ['ding', M.gramado6 + 0.2, 0.24],
  ['whoosh', F7.s, 0.18], ['ding', M.d1954, 0.24], ['aplauso', M.anos72, 0.22], ['boom', M.anos72, 0.18],
  ['whoosh', F9.s, 0.18], ...[0, 0.25, 0.5, 0.75, 1.0].map((p): [string, number, number] => ['pop', M.c1975 + p, 0.14]), ['carimbo', M.lei, 0.3],
  ['acerto', F10.s + 0.2, 0.18],
  ['whoosh', F11.s, 0.18], ['pop', M.c1973, 0.26], ['riser', M.kikito - 0.8, 0.12], ['aplauso', M.kikito, 0.22],
  ['latido_cusco2', M.cusco + 0.2, 0.22], ['boing', M.cusco + 0.1, 0.2],
  ['pop', M.comenta, 0.24],
  ['patinhas', F14.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5],
];

export const Video21: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? (card.a < 0 ? 1 : clamp((t - card.a) / 0.35)) * clamp((card.b - t) / 0.25) : 0;
  const gHop = jump(t, F2.s, 0.35, 40) + jump(t, M.anos72, 0.35, 60) + jump(t, F10.s, 0.35, 40) + jump(t, SELO + 0.1, 0.4, 70);
  const lHop = jump(t, M.anos72, 0.3, 26) + jump(t, M.lei, 0.3, 22);
  /* Cusco: sentado à direita; no "Kikito? Parece nome de cusco!" se ofende (pula, inclina a cabeça e late);
     no fim corre pro meio, late e o selo carimba */
  const SELO_X = 640;
  const S_GO = F14.s, S_STOP = S_GO + 0.7;
  const cRun = t > S_GO && t < S_STOP;
  const cX = kf(t, [[S_GO, CX], [S_STOP, SELO_X]]);
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, M.cusco + 0.1, 0.4, 60);
  const ofendido = t > M.cusco && t < F12.e + 1.2;
  const tilt = t >= S_STOP ? -18 : ofendido ? 22 : Math.sin(t * 1.5) * 6;
  return (
    <AbsoluteFill style={{ backgroundColor: '#4C9BE0' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <GramadoWorld t={t} />
          <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS}
              gaze={quem(t) === 'L' ? 1 : 0.4} tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform="scale(-0.45,0.45)"><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={0} /></g>
            )}
            {ofendido && (
              <g transform={`translate(30,-250) scale(${pop(t, M.cusco + 0.1, 0.25)})`}>
                <ellipse cx={0} cy={0} rx={56} ry={44} fill="#fff" stroke="#2B2118" strokeWidth={5} />
                <path d="M-20,36 L-34,64 L0,40 Z" fill="#fff" stroke="#2B2118" strokeWidth={5} />
                <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#C62828">?!</text>
              </g>
            )}
          </g>
          {card && <g transform={`translate(${card.a < 0 ? 700 : 560},${(card.a < 0 ? 1030 : 780) + (1 - cIn) * 50}) scale(${(card.a < 0 ? 0.6 : 0.82) * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#021" cat="🏙️ CIDADES GAÚCHAS" />
      {/* gancho escrito desde o 1º quadro */}
      {t < F1.e + 0.25 && (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 270, textAlign: 'center', opacity: clamp((F1.e + 0.25 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 18, padding: '6px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 34, transform: 'rotate(-2deg)' }}>BAH, TU SABIA? · GRAMADO</div>
          <div style={{ marginTop: 12, fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1.04, color: '#fff', WebkitTextStroke: '12px #2A1A0A', paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
            O LAGO NEGRO
            <div style={{ color: MUST, fontSize: 80, transform: `scale(${t < M.natural - 0.15 ? 1 : 1 + 0.15 * (1 - pop(t, M.natural - 0.15, 0.25))})` }}>NÃO É NATURAL?! 😱</div>
          </div>
        </div>
      )}
      {t >= F13.s && t < F14.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, F13.s, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 64, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>A TUA CIDADE</div>
            <div style={{ fontSize: 30, marginTop: 6, color: '#D8CFC0' }}>A MAIS CURTIDA É O PRÓXIMO VÍDEO</div>
          </div>
        </div>
      )}
      {t > F14.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F14.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>🐕 TU APROVA, CUSCO?</div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#021" tema="GRAMADO" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2} />
      {t > DURATION_21 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_21 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v21_voz.mp3')} />
      <Audio src={staticFile('audio/v21_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
