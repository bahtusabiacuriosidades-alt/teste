import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { EstacaoWorld, MetricLinhaCanoas, StagePlacaCapao, StageArvoreCanoa, StageVeraneio, MetricPopCanoas } from './scenes/Canoas';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms17 from './data/v17/rms.json';
import words17 from './data/v17/words.json';
import falas17 from './data/v17/falas.json';

/* #017 (curto, vertical) — Sexta das cidades: Canoas (a mais votada nos comentários do #010). Lauro, Piá e o Cusco.
   Cenário novo: estação de trem antiga no fim da tarde. Trecho da enchente de 2024 sóbrio (fala 15). */
export const DURATION_17 = 88.0;
const rms = makeVoice(rms17 as number[]);
const FALAS = falas17 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const WORDS = words17 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

/* selo do Cusco só no final, depois do pedido de comentário (pedido do usuário, 11/12/2026): a fala do Cusco (F11) é a última do áudio */
const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F12, F13, F14, F15, F16, F17, F11] = Array.from({ length: 17 }, (_, i) => Fa(i + 1));
export const SELO_17 = F11.e + 0.35;
// CTA de seguir só no final (pedido do usuário, 10/12/2026)
// popup de seguir nos primeiros 10 s e no final (pedido do usuário, 11/12/2026)
export const POPUPS_17 = [F2.s + 0.5, F17.s + 0.5];
const SELO = SELO_17;
const M = {
  trem: W('trem', F3.s), y1874: W('1874', F3.s), chamava: W('chamava', F5.s), capao: W('Capão', W('Canoas', F5.s) + 0.2), canoa: W('canoa', F6.s), varias: W('várias', F6.s),
  chacaras: W('chácaras', F8.s), cusco: W('Cusco', F11.s), y1937: W('1937', F12.s), y1939: W('1939', F12.s), moradores: W('moradores', F14.s), terceira: W('terceira', F14.s),
  comenta: W('Comenta', F17.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);
/* trecho sóbrio: enchente (fala 15) e o "Força, Canoas!" (16) */
const SOB_A = F15.s - 0.3, SOB_B = F16.e + 0.6;
const sob = (t: number) => clamp((t - SOB_A) / 0.6) * clamp((SOB_B + 0.6 - t) / 0.6);

const GROUND = 1868;
const PX = 760, CX = 930;
const LS = 0.38, PS = 0.38;
/* o Lauro chega caminhando da estação */
const LX = (t: number) => kf(t, [[0, -140], [2.6, 260]]);
const lauroWalk = (t: number) => (t < 2.6 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const MARCOS = (t1937: number, t1939: number): [string, string, number][] => [['1874', 'chega o trem\n(estação)', M.y1874], ['1937', 'aviação\ndo Exército', t1937], ['1939', 'vira\ncidade', t1939]];
const CARDS: Card[] = [
  { a: M.trem - 0.2, b: F3.e + 0.2, draw: (t) => <MetricLinhaCanoas t={t} a={M.trem - 0.2} marcos={MARCOS(1e9, 1e9)} /> },
  { a: M.chamava - 0.4, b: F5.e + 0.1, draw: (t) => <StagePlacaCapao t={t} a={M.chamava - 0.4} capaoT={W('matinho', F5.s) - 0.2} /> },
  { a: F6.s, b: F6.e + 0.15, draw: (t) => <StageArvoreCanoa t={t} a={F6.s} canoaT={M.canoa} variasT={M.varias} /> },
  { a: M.chacaras - 0.6, b: F8.e + 0.2, draw: (t) => <StageVeraneio t={t} a={M.chacaras - 0.6} chacT={M.chacaras - 0.3} /> },
  { a: M.y1937 - 0.3, b: F12.e + 0.2, draw: (t) => <MetricLinhaCanoas t={t} a={F12.s - 5} marcos={MARCOS(M.y1937, M.y1939)} /> },
  { a: F14.s, b: F14.e + 0.2, draw: (t) => <MetricPopCanoas t={t} a={F14.s} fimT={M.moradores} terceiraT={M.terceira} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 980, z: 1, ease });
const PIA = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 760, y: 1530, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 340, y: 1460, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 480, y: 1150, z: 1.05 },
  PIA(F2.s - 0.1, 0.35),
  CARD(M.trem - 0.4, 0.5),
  PIA(F4.s - 0.1, 0.3),
  CARD(M.chamava - 0.6, 0.4),
  CARD(F6.s - 0.2, 0.4),
  PIA(F7.s, 0.35),
  CARD(M.chacaras - 0.8, 0.4),
  PIA(F9.s, 0.3, 1.5),
  LAU(F10.s, 0.35),
  LAU(F11.s, 0.3, 1.25),
  { at: M.cusco - 0.1, x: 720, y: 1480, z: 1.32, ease: 0.6 },
  { at: F12.s - 0.9, x: 540, y: 760, z: 1.0, ease: 0.5 }, // céu: o avião passa
  CARD(M.y1937 - 0.5, 0.45),
  PIA(F13.s, 0.3),
  CARD(F14.s - 0.2, 0.4),
  { at: F15.s - 0.2, x: 540, y: 1250, z: 1.12, ease: 1.2 }, // sóbrio: devagar
  WIDE(F17.s, 0.6),
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.canoa, SELO, M.terceira];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'talk'], [F1.e, 'smile'], [F3.s, 'talk'], [F5.s, 'laugh'], [F5.s + 1, 'talk'], [F7.s, 'laugh'], [F8.s, 'talk'], [F9.s, 'smile'], [F10.s, 'laugh'], [F11.s, 'delight'], [SELO, 'laugh'], [F12.s, 'talk'], [F13.s, 'smile'], [F14.s, 'delight'], [F15.s, 'sad'], [F17.s, 'smile'], [F17.e, 'wink']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [F1.e, 'down'], [M.trem, 'pointSide'], [F3.e, 'down'], [F5.s, 'wag'], [F5.e, 'down'], [F6.s, 'pointUp'], [F6.e, 'down'], [F10.s, 'thumbsUp'], [F10.e, 'down'], [F11.s, 'pointDown'], [SELO + 0.6, 'down'], [F12.s - 0.2, 'pointUp'], [F12.e, 'down'], [F14.s, 'thumbsUp'], [F14.e, 'down'], [M.comenta, 'pointSide'], [F17.e, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const PEXPR: [number, PiaExpr][] = ([[0, 'smile'], [F2.s, 'laugh'], [F2.e, 'smile'], [F4.s, 'talk'], [F4.e, 'smile'], [F7.s, 'laugh'], [F7.e, 'smile'], [F9.s, 'shock'], [F9.e, 'smug'], [F10.s, 'laugh'], [F11.s, 'smile'], [F13.s, 'talk'], [F13.e, 'smile'], [F14.s, 'shock'], [F15.s, 'pout'], [F16.s, 'talk'], [F16.e, 'pout'], [F17.s, 'smile'], [F17.e, 'laugh']] as [number, PiaExpr][]).sort((a, b) => a[0] - b[0]);
const PARMS: [number, PiaArms][] = ([[0, 'down'], [F2.s, 'cheer'], [F2.e, 'down'], [F4.s, 'shrug'], [F4.e, 'down'], [F7.s, 'present'], [F7.e, 'down'], [F9.s, 'shrug'], [F9.e, 'cross'], [F11.s, 'down'], [F13.s, 'present'], [F13.e, 'down'], [F17.e, 'cheer']] as [number, PiaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['apito', 0.1, 0.25], ['vento', 0.0, 0.08],
  ...[0.3, 0.9, 1.5, 2.1].map((p): [string, number, number] => ['passo', p, 0.18]),
  ['ding', F2.s + 0.2, 0.2],
  ['whoosh', M.trem - 0.25, 0.15], ['plim', M.y1874, 0.22],
  ['whoosh', M.chamava - 0.4, 0.15], ['pop', W('matinho', F5.s), 0.2],
  ['whoosh', F6.s, 0.15], ['toin', M.canoa - 0.9, 0.2], ['agua', M.canoa, 0.2], ['pop', M.varias, 0.2], ['pop', M.varias + 0.2, 0.18], ['pop', M.varias + 0.4, 0.18],
  ['whoosh', M.chacaras - 0.6, 0.15], ['boing', F9.s, 0.15],
  ['patinhas', M.cusco, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['patinhas', SELO + 1.3, 0.25],
  ['caminhao', F12.s - 0.1, 0.15], ['plim', M.y1937, 0.22], ['plim', M.y1939, 0.22],
  ['whoosh', F14.s, 0.15], ['ding', M.moradores, 0.25], ['acerto', M.terceira, 0.2],
  ['chuva', F15.s - 0.2, 0.08],
  ['pop', M.comenta, 0.22],
];

export const Video17: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, F2.s, 0.4, 80) + jump(t, F7.s, 0.35, 50) + jump(t, F17.e, 0.4, 90);
  const lHop = jump(t, F10.s, 0.3, 30);
  const sb = sob(t);
  /* Cusco: deitado na plataforma; pula no barquinho; no selo corre, late e volta; some no trecho sóbrio */
  const C_GO = M.cusco + 0.2, C_STOP = C_GO + 0.8, C_BACK = SELO + 1.2, C_HOME = C_BACK + 0.8;
  const cRun = (t > C_GO && t < C_STOP) || (t > C_BACK && t < C_HOME);
  const cX = t >= C_GO && t <= C_HOME ? kf(t, [[C_GO, CX], [C_STOP, 600], [C_BACK, 600], [C_HOME, CX]]) : CX;
  const cDir = t > C_GO && t < C_STOP ? -1 : 1;
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, F7.s + 0.2, 0.35, 50);
  const tilt = t >= C_STOP && t <= C_BACK ? -18 : Math.sin(t * 1.5) * 6;
  const aviao = clamp((t - (F12.s - 0.9)) / 3.2);
  const trem = clamp(t / 2.2);
  const musVol = (f: number) => 0.8 * (1 - 0.5 * sob(f / FPS));
  return (
    <AbsoluteFill style={{ backgroundColor: '#F7B267' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <EstacaoWorld t={t} trem={trem} aviao={aviao} sobrio={sb} />
          <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS}
              gaze={quem(t) === 'L' ? 1 : 0.4} tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          {sb < 0.95 && (
            <g transform={`translate(${cX},${GROUND - 10 - cHop})`} opacity={1 - sb}>
              {cRun ? (
                <g transform={`scale(${0.45 * cDir},0.45)`}><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={0} /></g>
              )}
            </g>
          )}
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#017" cat="📍 SEXTA DAS CIDADES" />
      <BigText t={t} start={0} end={2.6} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      {t > F2.s && t < F2.e + 0.3 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F2.s)}) rotate(-2deg)`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '16px 32px', fontFamily: FONT, fontWeight: 900, fontSize: 46, border: '5px solid #fff', boxShadow: '0 10px 26px rgba(0,0,0,.35)' }}>🏆 A MAIS VOTADA: CANOAS!</div>
        </div>
      )}
      {t > M.cusco - 0.1 && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, M.cusco - 0.1)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>🐕 TU APROVA, CUSCO?</div>
        </div>
      )}
      {t > W('atingidas', F15.s) && t < SOB_B && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: clamp((t - W('atingidas', F15.s)) / 0.6) * clamp((SOB_B - t) / 0.5), fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ display: 'inline-block', background: 'rgba(16,24,40,.82)', color: '#fff', borderRadius: 30, padding: '22px 40px', fontSize: 62, border: '4px solid #9CC0DA' }}>💙 FORÇA, CANOAS</div>
        </div>
      )}
      {t >= M.comenta - 0.3 && t < F11.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, M.comenta - 0.3, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 58 }}>A TUA CIDADE</div>
            <div style={{ fontSize: 32, marginTop: 10, color: MUST }}>A MAIS CURTIDA É O PRÓXIMO VÍDEO</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#017" tema="CANOAS" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={(t > SELO - 0.2 && t < SELO + 1.9) || t > SOB_A} />
      {t > DURATION_17 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_17 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v17_voz.mp3')} />
      <Audio src={staticFile('audio/v17_musica.mp3')} volume={musVol} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
export { interpolate };
