import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { BanhadoWorld, StagePeixeNuvem, MetricCiclo, MetricRegua, MetricAmeacadas } from './scenes/PeixesNuvens';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import { ritmoShots, Tags, Tag, flash } from './ritmo';
import rms18 from './data/v18/rms.json';
import words18 from './data/v18/words.json';
import falas18 from './data/v18/falas.json';

/* #018 REMASTERIZADO (28/12, pedido do usuário): formato novo = fato escrito desde o 1º quadro com a chuva de peixe,
   cortes curtos de câmera (ritmoShots), tarjas sem emoji e flashes nas viradas. O original continua em Video18.tsx. */
/* #018 (curto, vertical) — Segunda da curiosidade: o peixe que "cai das nuvens" (peixes-anuais do Pampa).
   Lauro, Guria e o Cusco num charco do Pampa de manhã (cenário novo BanhadoWorld). Gancho: fórmula 5.
   Falas 13 e 14 (espécies ameaçadas) em tom sério: cor mais fria, música a 50%. */
export const DURATION_18D = 84.7;
const rms = makeVoice(rms18 as number[]);
const FALAS = falas18 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words18 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

/* selo do Cusco só no final, depois do pedido de comentário (pedido do usuário, 11/12/2026): a fala do Cusco (F9) é a última do áudio */
const [F1, F2, F3, F4, F5, F6, F7, F8, F10, F11, F12, F13, F14, F15, F16, F9] = Array.from({ length: 16 }, (_, i) => Fa(i + 1));
const SELO_18 = F9.e + 0.35;
// CTA de seguir só no final (pedido do usuário, 10/12/2026)
// popup de seguir nos primeiros 10 s e no final (pedido do usuário, 11/12/2026)
export const POPUPS_18D = [F2.s + 0.5, F16.s + 0.5];
const SELO = SELO_18;
const M = {
  cai: W('cai', 1), pois: W('Pois', 3), barro: W('barro', 4), peixes: W('peixes', F3.s), nuvens: W('peixe', F3.s + 3),
  chuva: W('chuva', F5.s), peixinho: W('peixinho', F5.s), ceu: W('céu', F5.s),
  ovos: W('ovos', F7.s), seca: W('seca', F7.s), chuva2: W('chuva', F7.s), cavando: W('cavando', F8.s),
  medem: W('Medem', F11.s), tres: W('3', F11.s), quinze: W('15', F11.s), bagual: W('bagual!', F11.s),
  rio: W('Rio', F13.s), q40: W('40', F13.s), q27: W('27', F13.s), drena: W('drena', F14.s), poca: W('poça', F15.s),
  conta: W('Conta', F16.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);
/* trecho sério: espécies ameaçadas e banhado drenado (falas 13 e 14) */
const SOB_A = F13.s - 0.3, SOB_B = F14.e + 0.3;
const sob = (t: number) => clamp((t - SOB_A) / 0.6) * clamp((SOB_B + 0.6 - t) / 0.6);

/* estado do charco */
const PULO = F8.e + 0.25; // o peixinho pula na frente do Cusco
const chuvaK = (t: number) => kf(t, [[0, 0.8], [M.pois - 0.1, 0.8], [M.pois + 0.05, 0], [M.chuva - 0.7, 0], [M.chuva + 0.5, 1], [F6.e, 1], [F7.s + 3, 0], [F8.e - 0.3, 0], [F8.e + 0.3, 0.45], [F10.s + 2, 0.45], [F10.e, 0]]);
const aguaK = (t: number) => kf(t, [[0, 0], [M.chuva, 0], [M.peixinho - 0.2, 1], [F7.s + 2, 1], [F7.e - 1, 0], [F8.e - 0.4, 0], [F8.e + 0.4, 1]]);
const peixesK = (t: number) => (t < M.peixinho - 0.4 ? 0 : t < F8.e ? clamp((t - (M.peixinho - 0.4)) / 1) * aguaK(t) : aguaK(t));
/* abertura: chove peixe do céu até o "Pois olha…" (scratch e volta o seco) */
const chovePeixeK = (t: number) => kf(t, [[0, 1], [M.pois - 0.1, 1], [M.pois + 0.05, 0], [M.chuva + 0.2, 0], [M.chuva + 0.9, 1], [F5.e + 0.2, 1], [F5.e + 0.9, 0]]);
const lavouraK = (t: number) => kf(t, [[0, 0], [M.drena - 0.2, 0], [M.drena + 1.2, 1], [F15.s - 0.1, 1], [M.poca, 0]]);

const GROUND = 1868;
const GX = 860, CX = 990, CAVA_X = 790;
const LS = 0.38, GS = 0.4;
/* o Lauro chega pela beira do charco e bate a bota no barro */
const LX = (t: number) => kf(t, [[0, 110], [1.8, 240]]);
const lauroWalk = (t: number) => (t < 1.8 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.peixes - 0.3, b: F3.e + 0.2, draw: (t) => <StagePeixeNuvem t={t} a={M.peixes - 0.3} nuvemT={M.nuvens - 0.1} /> },
  { a: F7.s, b: F7.e + 0.1, draw: (t) => <MetricCiclo t={t} a={F7.s} marcas={[F7.s + 0.3, M.ovos, M.seca, M.chuva2]} /> },
  { a: M.medem - 0.3, b: F11.e + 0.2, draw: (t) => <MetricRegua t={t} a={M.medem - 0.3} tresT={M.tres} quinzeT={M.quinze} bagualT={M.bagual} /> },
  { a: M.rio - 0.3, b: F13.e + 0.3, draw: (t) => <MetricAmeacadas t={t} a={M.rio - 0.3} q40={M.q40} q27={M.q27} fim={F13.e - 0.3} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const GUR = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 830, y: 1530, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 330, y: 1460, z, ease });
const CHARCO = (at: number, ease?: number, z = 1.3, x = 600): Shot => ({ at, x, y: 1620, z, ease });
const BASE_SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 1000, z: 1.0 }, // já abre no céu: chove peixe desde o 1º quadro
  LAU(M.barro - 0.4, 0.4, 1.2),
  GUR(F2.s - 0.1, 0.35),
  CARD(M.peixes - 0.5, 0.45),
  GUR(F4.s, 0.3, 1.3),
  { at: M.chuva - 1.2, x: 540, y: 900, z: 1.0, ease: 0.7 }, // céu: a nuvem chega
  CHARCO(M.peixinho - 0.4, 0.5),
  GUR(F6.s, 0.35),
  CARD(F7.s - 0.2, 0.4),
  CHARCO(F8.s, 0.4, 1.35, 760),
  GUR(F10.s, 0.35),
  CARD(M.medem - 0.5, 0.45),
  { at: F12.s, x: 540, y: 1420, z: 1.12, ease: 0.4 },
  CARD(M.rio - 0.5, 0.45),
  { at: F14.s, x: 560, y: 1480, z: 1.12, ease: 1.2 }, // sério: devagar sobre o charco virando lavoura
  GUR(F15.s, 0.6, 1.3),
  WIDE(F16.s, 0.6),
  { at: F9.s, x: 640, y: 1500, z: 1.2, ease: 0.4 }, // o Cusco entra pro selo final
] as Shot[]).sort((a, b) => a.at - b.at);
const cardAt = (t: number) => CARDS.find((c) => t >= c.a + 0.2 && t <= c.b - 0.2);
const SHOTS = ritmoShots(BASE_SHOTS, WORDS, {
  gap: 1.1,
  skip: [[0, F2.s], [SOB_A, SOB_B], [F9.s - 0.3, 99]],
  variant: (t, _cur, k) => {
    if (cardAt(t)) return { at: 0, ...[{ x: 560, y: 840, z: 1.1 }, { x: 530, y: 810, z: 1.04, r: -1 }, { x: 590, y: 850, z: 1.08, r: 1 }][k % 3] };
    if (quem(t) === 'G') return { at: 0, ...[{ x: 860, y: 1520, z: 1.45 }, { x: 720, y: 1440, z: 1.25 }, { x: 820, y: 1560, z: 1.32, r: -1 }][k % 3] };
    return { at: 0, ...[{ x: 330, y: 1420, z: 1.42 }, { x: 520, y: 1480, z: 1.22 }, { x: 600, y: 1620, z: 1.3, r: 1 }][k % 3] };
  },
});
const PUNCHES = [M.chuva, SELO, M.bagual];
const WX = (raw: string, after = 0) => W(raw, after);
const TAGS: Tag[] = [
  { at: WX('peixinho', F5.s) - 0.05, txt: 'CHEIO DE PEIXINHO', side: 'R' },
  { at: WX('cavando', F8.s) - 0.05, txt: 'O CUSCO ACHOU', sub: 'OS OVOS NO BARRO', side: 'L' },
  { at: WX('gaúcho', F12.s) - 0.05, txt: 'PEIXE GAÚCHO', side: 'R' },
  { at: WX('drena', F14.s) - 0.05, txt: 'BANHADO DRENADO', sub: 'VAI JUNTO O BERÇÁRIO', side: 'L', dur: 1.8, y: 1120 },
  { at: WX('casa', F15.s) - 0.05, txt: 'A CASA DELES', sub: 'PODE SER UMA POÇA', side: 'R' },
];
const FLASHES = [M.pois - 0.05, M.chuva, M.bagual];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'talk'], [M.cai, 'delight'], [M.pois, 'squint'], [F1.e, 'smile'], [F3.s, 'talk'], [F5.s, 'talk'], [M.ceu, 'laugh'], [F5.e, 'smile'], [F7.s, 'talk'], [F8.s, 'laugh'], [F9.s, 'wink'], [SELO, 'laugh'], [F11.s, 'laugh'], [F11.s + 1, 'talk'], [M.bagual, 'delight'], [F12.s, 'laugh'], [F13.s, 'stern'], [F15.s, 'smile'], [F16.s, 'talk'], [F16.e, 'wink']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'down'], [M.cai, 'pointUp'], [M.pois, 'pointDown'], [F1.e, 'down'], [M.peixes, 'pointSide'], [F3.e, 'down'], [M.chuva - 0.4, 'pointUp'], [F5.e, 'down'], [F7.s, 'pointDown'], [F7.e, 'down'], [F9.s, 'pointSide'], [SELO + 0.6, 'down'], [M.bagual, 'thumbsUp'], [F12.e, 'down'], [F13.s, 'wag'], [F13.e, 'down'], [M.drena, 'pointDown'], [F14.e, 'down'], [M.conta, 'pointSide'], [F16.e, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const GEXPR: [number, GuriaExpr][] = ([[0, 'smile'], [M.cai + 0.3, 'shock'], [M.pois, 'pout'], [F2.s, 'shock'], [F2.e, 'pout'], [F4.s, 'talk'], [F4.e, 'smile'], [M.chuva, 'shock'], [M.peixinho, 'laugh'], [F5.e, 'smile'], [F6.s, 'talk'], [F6.e, 'smile'], [F8.s, 'laugh'], [F8.e + 0.3, 'shock'], [F9.s, 'laugh'], [F10.s, 'talk'], [F10.e, 'smile'], [M.bagual, 'shock'], [F12.s, 'laugh'], [F13.s, 'sad'], [F15.s, 'smile'], [F16.e, 'laugh']] as [number, GuriaExpr][]).sort((a, b) => a[0] - b[0]);
const GARMS: [number, GuriaArms][] = ([[0, 'down'], [F2.s, 'shrug'], [F2.e, 'hips'], [F4.s, 'shrug'], [F4.e, 'down'], [M.peixinho, 'cheer'], [F5.e, 'down'], [F6.s, 'present'], [F6.e, 'down'], [F8.s, 'present'], [F8.e, 'down'], [F10.s, 'count'], [F10.e, 'down'], [F12.s, 'cheer'], [F12.e, 'down'], [F13.s, 'cross'], [F14.e, 'down'], [F15.s, 'present'], [F15.e, 'skirt'], [F16.e, 'cheer']] as [number, GuriaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['vento', 0.0, 0.1],
  ...[0.3, 0.9, 1.5].map((p): [string, number, number] => ['passo', p, 0.18]),
  ['whoosh', M.cai - 0.1, 0.18], ['chuva', M.cai, 0.15], ['plim', M.cai + 0.3, 0.18], ['plim', M.cai + 0.6, 0.18], ['plim', M.cai + 0.9, 0.18], ['scratch', M.pois - 0.1, 0.3],
  ['passo', M.barro, 0.45],
  ['ding', F2.s + 0.2, 0.2],
  ['whoosh', M.peixes - 0.3, 0.15], ['plim', M.nuvens, 0.22],
  ['trovao', M.chuva - 0.6, 0.35], ['chuva', M.chuva - 0.2, 0.2], ['agua', M.chuva + 1.2, 0.18],
  ['plim', M.chuva + 0.9, 0.16], ['agua', M.ceu, 0.2], ['plim', M.peixinho, 0.2], ['plim', M.peixinho + 0.25, 0.18], ['plim', M.peixinho + 0.5, 0.18],
  ['whoosh', F7.s, 0.15], ['pop', M.ovos, 0.2], ['pop', M.seca, 0.2], ['pop', M.chuva2, 0.2],
  ['patinhas', F8.s - 0.2, 0.3], ['scratch', F8.s + 0.6, 0.12], ['agua', PULO - 0.1, 0.25], ['boing', PULO + 0.25, 0.22],
  ['chuva', F8.e, 0.1], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['patinhas', SELO + 1.3, 0.25],
  ['whoosh', M.medem - 0.3, 0.15], ['ding', M.quinze, 0.22], ['whoosh', M.bagual - 0.2, 0.18], ['toin', M.bagual + 0.1, 0.2],
  ['whoosh', M.rio - 0.3, 0.12], ['ding', M.q40, 0.18], ['tictac', M.q27, 0.12],
  ['vento', M.drena, 0.1],
  ['plim', M.poca + 0.4, 0.15],
  ['pop', M.conta, 0.22],
];

export const Video18D: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const gHop = jump(t, M.peixinho, 0.4, 70) + jump(t, F12.s, 0.35, 50) + jump(t, F16.e, 0.4, 90);
  const lHop = jump(t, M.barro - 0.25, 0.3, 26) + jump(t, M.bagual, 0.3, 30);
  const sb = sob(t);
  /* Cusco: sentado à direita; na fala 8 corre até o charco e cava; leva susto com o peixinho; late no selo e volta */
  /* cava na fala 8, volta pro lugar; no fim (fala do selo) corre pro meio, late e o selo carimba */
  const C_GO = F8.s - 0.3, C_STOP = C_GO + 0.7, C_BACK = PULO + 1.4, C_HOME = C_BACK + 0.8;
  const S_GO = F9.s, S_STOP = S_GO + 0.7, SELO_X = 700;
  const cRun = (t > C_GO && t < C_STOP) || (t > C_BACK && t < C_HOME) || (t > S_GO && t < S_STOP);
  const cX = kf(t, [[C_GO, CX], [C_STOP, CAVA_X], [C_BACK, CAVA_X], [C_HOME, CX], [S_GO, CX], [S_STOP, SELO_X]]);
  const cDir = (t > C_GO && t < C_STOP) || (t > S_GO && t < S_STOP) ? -1 : 1;
  const cava = t > C_STOP && t < PULO ? 1 : 0;
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, PULO + 0.2, 0.45, 70);
  const tilt = (t >= C_STOP && t <= C_BACK) || t >= S_STOP ? -18 : Math.sin(t * 1.5) * 6;
  const pulo = t >= PULO && t <= PULO + 0.9 ? (t - PULO) / 0.65 : -1;
  const musVol = (f: number) => 0.8 * (1 - 0.5 * sob(f / FPS));
  return (
    <AbsoluteFill style={{ backgroundColor: '#A9D6F0' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <BanhadoWorld t={t} chuva={chuvaK(t)} agua={aguaK(t)} peixes={peixesK(t)} lavoura={lavouraK(t)} sobrio={sb} cava={cava} pulo={pulo} chovePeixe={chovePeixeK(t)} />
          <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : 6} />
          </g>
          <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform={`scale(${0.45 * cDir},0.45)`}><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform={`scale(${t > C_STOP && t < C_BACK ? -0.45 : 0.45},0.45)`}><CuscoSit t={t} chew={false} tiltHead={tilt} paw={cava ? Math.abs(Math.sin(t * 12)) : 0} /></g>
            )}
          </g>
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      {FLASHES.some((f) => flash(t, f) > 0) && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: Math.max(...FLASHES.map((f) => flash(t, f, 0.45))) }} />}
      <HUD num="#018" cat="🐟 CURIOSIDADE GAÚCHA" />
      {/* formato novo: o fato escrito desde o 1º quadro */}
      {t < M.pois + 0.4 && (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 255, textAlign: 'center', opacity: clamp((M.pois + 0.4 - t) / 0.3) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 18, padding: '6px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 32, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '14px #12304A', paintOrder: 'stroke fill', transform: `rotate(-2deg) scale(${t < M.cai - 0.1 ? 1 : 1 + 0.12 * (1 - pop(t, M.cai - 0.1, 0.25))})` }}>
            CAI PEIXE<br /><span style={{ color: MUST }}>DO CÉU?!</span>
          </div>
        </div>
      )}
      {t > F9.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F9.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>TU APROVA, CUSCO?</div>
        </div>
      )}
      {t >= M.conta - 0.3 && t < F9.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, M.conta - 0.3, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>TU JÁ VIU UM</div>
            <div style={{ fontSize: 50 }}>PEIXE-DAS-NUVENS?</div>
          </div>
        </div>
      )}
      <Tags t={t} list={TAGS} hidden={t > M.conta - 0.4} />
      <SeloCusco t={t} at={SELO} num="#018" tema="PEIXES-DAS-NUVENS" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2 && t < SELO + 1.9} />
      {t > DURATION_18D - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_18D - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v18_voz.mp3')} />
      <Audio src={staticFile('audio/v18_musica.mp3')} volume={musVol} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
