import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits, lerp } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { Noel, GorroCusco } from './scenes/Natal';
import { PilhaLouca, PratosVoando, Fogos, Presente, Camisa, Painel, T, Coracao, CeiaWorld, PIA as PIA_POS, ESCORREDOR, LAREIRA } from './scenes/Natal23';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import { ritmoShots, Tags, Tag, Clima, flash } from './ritmo';
import rmsV from './data/v23/rms.json';
import wordsV from './data/v23/words.json';
import falasV from './data/v23/falas.json';

/* #023 especial de Natal (24/12/2026): esquete "A regra da ceia" — quem chega atrasado lava a louça; o Papai Noel de
   bombacha atrasa, a Guria troca a cartinha do Piá (camisa do Inter), a louça se lava sozinha por mágica e o Noel deixa
   a camisa azul com um bilhete. Final: "Manda esse vídeo pra quem tu ama". Todos de gorro. Roteiro: roteiro-video-23-feliz-natal.md */
const rms = makeVoice(rmsV as number[]);
const FALAS = falasV as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkOf = (q: string) => (t: number) => (quem(t) === q ? rms(t) : 0);
const talkL = talkOf('L'), talkP = talkOf('P'), talkG = talkOf('G');
const WORDS = wordsV as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => {
  const r = WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word));
  if (!r) throw new Error('palavra não achada: ' + word + ' @' + after);
  return r.s;
};
const FONT = 'Montserrat, sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <X,>(t: number, list: [number, X][], def: X): X => {
  let v = def;
  for (const [a, x] of [...list].sort((p, q) => p[0] - q[0])) if (t >= a) v = x;
  return v;
};
const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18] = Array.from({ length: 18 }, (_, i) => Fa(i + 1));
export const SELO_23 = F18.e + 0.35;
export const DURATION_23 = F18.e + 3.0;
export const POPUPS_23 = [F2.s + 0.5, F17.s + 0.5];
const SELO = SELO_23;
const M = {
  louca: W('louça!', 4), atrasado: W('atrasado', F2.s), regra: W('Regra', F3.s), chegou: W('Chegou!', F4.s), bombacha: W('bombacha?!', F4.s),
  presente: W('presente?', F5.s), camisa: W('camisa', F6.s), vermelha: W('vermelha?', F6.s), inter: W('INTER?!', F6.s), colorado: W('colorado!', F7.s),
  fui: W('fui', F8.s), cartinha: W('cartinha!', F8.s), natal: W('Natal', F10.s), atrasado2: W('atrasado', F11.s), manga: W('manga!', F12.s),
  louca2: W('louça?', F13.s), azul: W('azul!', F14.s), bilhete: W('bilhete!', F14.s), desculpa: W('Desculpa', F15.s), gremista: W('gremista!', F16.s),
  feliz: W('Feliz', F17.s), ama: W('ama.', F17.s), cusco: W('Cusco?', F18.s),
};
const MAG_A = F12.e + 0.2, MAG_B = F13.s - 0.15; // cena da mágica (sem fala)
const mag = (t: number) => t > MAG_A && t < MAG_B;
const MANHA = F13.s - 0.15;
const GLOSS_HITS = glossHits(WORDS, ['bah', 'bombacha']);

const GROUND = 1868;
const LS = 0.38, PS = 0.4, GS = 0.4, NS = 0.92;
const PX = 600, GX = 790, CX0 = 410;
const LX = (t: number) => kf(t, [[0, -140], [1.8, 210]]);
/* Papai Noel desce pela lareira, volta por ela fugindo da louça e desce de novo na mágica */
const CH = F4.s - 0.7; // chega pela lareira (antes do "Chegou!")
const SAI = M.manga + 0.25, VOLTA = MAG_A + 1.0, SOBE = MAG_B - 1.0;
const SAIDAS: [number, number][] = [[CH, 1], [SAI, -1], [VOLTA, 1], [SOBE, -1]]; // 1 = sai da lareira, -1 = entra
const noelPos = (t: number) => {
  const dentro = (t < CH) || (t > SAI + 0.8 && t < VOLTA) || (t > SOBE + 0.8);
  if (dentro) return null;
  let p = 1;
  for (const [a, d] of SAIDAS) if (t >= a && t < a + 0.8) p = d > 0 ? clamp((t - a) / 0.8) : 1 - clamp((t - a) / 0.8);
  const e = 1 - (1 - p) * (1 - p);
  return { x: lerp(LAREIRA.x, 1005, e), y: lerp(LAREIRA.y - 10, GROUND, e), s: lerp(0.3, NS, e), hop: Math.sin(p * Math.PI) * 60 };
};
const PUFFS = [CH, SAI + 0.6, VOLTA, SOBE + 0.6];

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: F6.s - 0.1, b: F6.e + 0.15, draw: (t) => (
    <Painel w={900} h={640} borda="#C62828">
      <g transform="translate(0,230)"><Presente t={t} abre={M.camisa - 0.1} cor="#2E7D32" /></g>
      <g transform={`translate(0,${lerp(200, 10, clamp((t - M.camisa) / 0.5))}) scale(${0.2 + 0.65 * clamp((t - M.camisa) / 0.5)}) rotate(${Math.sin(t * 6) * 3})`}><Camisa cores={['#D32F2F', '#FFFFFF']} s={1.15} /></g>
      {t > M.inter && <g transform={`translate(0,-250) scale(${pop(t, M.inter, 0.25)}) rotate(-4)`}><rect x={-330} y={-50} width={660} height={92} rx={22} fill="#C62828" stroke="#fff" strokeWidth={6} /><T y={18} s={50}>VERMELHA E BRANCA?!</T></g>}
    </Painel>
  ) },
  { a: F8.s - 0.05, b: F8.e + 0.15, draw: (t) => (
    <Painel w={880} h={660} borda="#8D6E63" papel>
      <T y={-240} s={30} c="#8D6E63">A CARTINHA DO PIÁ…</T>
      {['Querido Papai Noel,', 'eu quero a camisa', 'do INTER!', 'Ass.: Piá'].map((l, i) => {
        const p = clamp((t - (M.fui - 0.2 + i * 0.45)) / 0.35);
        return <g key={i} opacity={p}><T x={i === 3 ? 190 : -10} y={-140 + i * 100} s={i === 2 ? 74 : 58} c={i === 2 ? '#C62828' : '#2B2118'} f="ComicNeue, sans-serif" r={-2}>{l}</T></g>;
      })}
      {t > M.cartinha && <g transform={`translate(0,250) scale(${pop(t, M.cartinha, 0.25)}) rotate(-5)`}><rect x={-300} y={-44} width={600} height={80} rx={20} fill={MUST} stroke="#2B2118" strokeWidth={5} /><T y={12} s={40} c="#2B2118">ESCRITA PELA GURIA</T></g>}
    </Painel>
  ) },
  { a: F14.s - 0.05, b: F15.e + 0.1, draw: (t) => (
    <Painel w={900} h={700} borda="#1565C0">
      <g transform={`translate(-180,-10) scale(${pop(t, F14.s, 0.3)}) rotate(-6)`}><Camisa cores={['#1E88E5', '#111111', '#FFFFFF']} s={1.0} /></g>
      {t > M.bilhete - 0.1 && (
        <g transform={`translate(200,20) scale(${pop(t, M.bilhete - 0.1, 0.3)}) rotate(5)`}>
          <rect x={-190} y={-170} width={380} height={340} rx={10} fill="#FFF6E0" stroke="#C62828" strokeWidth={6} />
          {['Desculpa', 'o atraso.', 'Ass.:', 'Papai Noel'].map((l, i) => (
            <g key={i} opacity={clamp((t - (M.desculpa - 0.1 + i * 0.5)) / 0.3)}><T y={-90 + i * 72} s={i === 3 ? 50 : 46} c={i === 3 ? '#C62828' : '#2B2118'} f="ComicNeue, sans-serif">{l}</T></g>
          ))}
        </g>
      )}
    </Painel>
  ) },
];

/* ---------- câmera ---------- */
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1150, z: 1, ease });
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 900, z: 1.0, ease });
const BASE_SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 1120, z: 1.0 },
  { at: F2.s, x: 580, y: 1480, z: 1.4, ease: 0.3 },
  { at: F3.s, x: 300, y: 1400, z: 1.3, ease: 0.3 },
  { at: CH - 0.4, x: 860, y: 1330, z: 1.15, ease: 0.35 },
  { at: F4.s + 0.6, x: 760, y: 1350, z: 1.08, ease: 0.4 },
  { at: F5.s, x: 760, y: 1450, z: 1.25, ease: 0.3 },
  CARD(F6.s, 0.3), { at: F7.s, x: 600, y: 1420, z: 1.45, ease: 0.25 }, CARD(F8.s, 0.3),
  { at: F9.s, x: 600, y: 1460, z: 1.5, ease: 0.2 },
  WIDE(F10.s, 0.5), { at: M.natal, x: 540, y: 900, z: 1.0, ease: 0.6 },
  { at: F11.s, x: 600, y: 1350, z: 1.12, ease: 0.4 }, { at: M.atrasado2, x: 800, y: 1300, z: 1.08, ease: 0.3 },
  { at: F12.s, x: 700, y: 1350, z: 1.0, ease: 0.4 },
  { at: SAI - 0.1, x: 880, y: 1350, z: 1.12, ease: 0.3 },
  { at: MAG_A + 0.2, x: 700, y: 1300, z: 1.05, ease: 0.5 }, { at: MAG_A + 1.2, x: 800, y: 1250, z: 1.18, ease: 2.5 },
  { at: MAG_B - 1.0, x: 430, y: 1560, z: 1.7, ease: 0.5 },
  { at: F13.s, x: 620, y: 1300, z: 1.05, ease: 0.4 },
  CARD(F14.s, 0.3), { at: F16.s, x: 640, y: 1450, z: 1.35, ease: 0.3 },
  WIDE(F17.s, 0.5), { at: F18.s, x: 480, y: 1500, z: 1.2, ease: 0.4 },
] as Shot[]).sort((a, b) => a.at - b.at);
const cardAt = (t: number) => CARDS.find((c) => t >= c.a + 0.2 && t <= c.b - 0.2);
const SHOTS = ritmoShots(BASE_SHOTS, WORDS, {
  gap: 1.1,
  skip: [[CH - 0.6, CH + 1.4], [SAI - 0.2, SAI + 1.4], [MAG_A - 0.2, MAG_B + 0.2], [M.natal - 0.2, M.natal + 1.4], [F18.s - 0.3, 99]],
  variant: (t, _cur, k) => {
    const c = cardAt(t);
    if (c) return { at: 0, ...[{ x: 560, y: 880, z: 1.1 }, { x: 530, y: 860, z: 1.06, r: -1 }, { x: 590, y: 910, z: 1.08, r: 1 }][k % 3] };
    const q = quem(t);
    if (q === 'P') return { at: 0, ...[{ x: 600, y: 1470, z: 1.45 }, { x: 520, y: 1400, z: 1.3, r: -1 }][k % 2] };
    if (q === 'G') return { at: 0, ...[{ x: 790, y: 1460, z: 1.45 }, { x: 700, y: 1400, z: 1.3, r: 1 }][k % 2] };
    return { at: 0, ...[{ x: 300, y: 1420, z: 1.4 }, { x: 420, y: 1350, z: 1.22, r: -1 }, { x: 560, y: 1250, z: 1.1, r: 1 }][k % 3] };
  },
});
const TAGS: Tag[] = [
  { at: F2.s, txt: '23:58…', sub: 'E NADA DO PAPAI NOEL', side: 'L', dur: 1.6 },
  { at: M.colorado - 0.3, txt: 'PAPAI NOEL COLORADO?!', side: 'L', dur: 1.5 },
  { at: F9.s, txt: 'TRAIÇÃO NA CEIA', side: 'R', dur: 1.1 },
  { at: MAG_A + 0.3, txt: 'ENQUANTO TODOS DORMIAM…', side: 'L', dur: 2.2, y: 600 },
  { at: F13.s, txt: 'NA MANHÃ SEGUINTE', side: 'L', dur: 1.4, y: 600 },
  { at: M.gremista - 0.4, txt: 'PAPAI NOEL GREMISTA?!', side: 'R', dur: 1.5 },
];
const FLASHES = [M.inter, M.natal, M.atrasado2, MAG_B - 0.7, M.feliz];
const PUNCHES = [M.inter, M.atrasado2, M.gremista, SELO];
const FOGOS = [M.natal, M.natal + 0.5, M.natal + 1.1, M.natal + 1.8, M.natal + 2.6, M.feliz, M.feliz + 0.6, M.feliz + 1.3, M.feliz + 2.0, M.feliz + 2.8];

/* ---------- expressões ---------- */
const LEXPR: [number, Expr][] = [[0, 'delight'], [M.louca, 'wink'], [F2.s, 'smile'], [F3.s, 'laugh'], [F4.s, 'shock'], [F5.s, 'smile'], [M.inter, 'squint'], [F8.s, 'laugh'], [F10.s, 'laugh'], [F11.s, 'wink'], [F12.s, 'laugh'], [F13.s, 'shock'], [F14.s, 'smile'], [F16.s, 'laugh'], [F17.s, 'smile'], [F18.s, 'delight'], [SELO, 'laugh']];
const LARM: [number, ArmPose][] = [[0, 'wave'], [1.8, 'pointUp'], [F1.e, 'down'], [M.regra, 'wag'], [F3.e, 'down'], [F4.s + 0.3, 'pointSide'], [F4.e, 'down'], [F10.s, 'wave'], [M.natal + 0.6, 'down'], [M.atrasado2 - 0.2, 'pointSide'], [F12.e, 'thumbsUp'], [F12.e + 0.4, 'down'], [F13.s, 'pointSide'], [F13.e, 'down'], [F17.s, 'wave'], [F17.e, 'down'], [F18.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']];
const PEXPR: [number, PiaExpr][] = [[0, 'smile'], [F2.s, 'talk'], [F2.e, 'smile'], [F4.s, 'shock'], [F5.s, 'laugh'], [F6.s, 'smile'], [M.vermelha, 'shock'], [F7.s, 'shock'], [F8.s, 'shock'], [M.cartinha, 'pout'], [F10.s, 'pout'], [F11.s, 'smug'], [M.manga, 'laugh'], [F13.s, 'shock'], [F14.s, 'laugh'], [F15.s, 'smile'], [F16.s, 'smug'], [F17.s, 'laugh']];
const PARMS: [number, PiaArms][] = [[0, 'down'], [F2.s, 'present'], [F2.e, 'down'], [F5.s, 'cheer'], [F5.e, 'present'], [M.inter, 'shrug'], [F7.e, 'hips'], [F9.s, 'cross'], [F10.e, 'down'], [M.manga, 'cheer'], [F12.e + 0.5, 'down'], [F14.s, 'cheer'], [F14.e, 'present'], [F15.e, 'down'], [F16.s, 'hips'], [F16.e, 'down'], [F17.s, 'cheer'], [F17.e, 'down'], [SELO, 'cheer']];
const GEXPR: [number, GuriaExpr][] = [[0, 'smile'], [F4.s, 'shock'], [F4.e, 'smile'], [M.inter, 'smug'], [F8.s, 'laugh'], [F9.s, 'smug'], [F10.s, 'smile'], [M.manga, 'laugh'], [F13.s, 'shock'], [F15.s, 'smile'], [F16.s, 'smug'], [F16.s + 1.2, 'laugh'], [F17.s, 'smile']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F4.s, 'cheer'], [F4.e, 'down'], [F8.s, 'shrug'], [F8.e, 'hips'], [F9.e, 'down'], [M.manga, 'cheer'], [F12.e + 0.5, 'down'], [F15.s, 'present'], [F15.e, 'down'], [F16.s, 'cross'], [F16.e, 'down'], [F17.s, 'cheer'], [F17.e, 'down'], [SELO, 'cheer']];

const SFX: [string, number, number][] = [
  ['sino', 0.0, 0.12], ['tictac', 0.2, 0.12], ['pop', M.louca, 0.22], ['tictac', F2.s, 0.18], ['carimbo', M.regra + 0.3, 0.3],
  ...[0.3, 0.9, 1.5].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['fogo_puf', CH, 0.5], ['boing', CH + 0.1, 0.3], ['passo', CH + 0.8, 0.2], ['boing', M.bombacha, 0.22],
  ['whoosh', F6.s - 0.1, 0.18], ['pop', M.camisa - 0.1, 0.3], ['erro', M.inter, 0.3], ['toin', M.colorado, 0.24],
  ['scratch', F8.s, 0.2], ['plim', M.cartinha, 0.24], ['boing', F9.s, 0.24],
  ['fogos', M.natal - 0.9, 0.4], ['fogos', M.natal + 0.6, 0.3], ['aplauso', M.natal, 0.12],
  ['pratos', M.atrasado2, 0.5], ['boom', M.atrasado2, 0.22], ['whoosh', SAI, 0.3], ['fogo_puf', SAI + 0.6, 0.4], ['latido_cusco2', SAI + 0.9, 0.3],
  ['sino', MAG_A + 0.3, 0.35], ['fogo_puf', VOLTA, 0.3], ['whoosh', SOBE, 0.25], ['magia', MAG_A + 0.6, 0.55], ['pratos', MAG_A + 1.8, 0.18], ['pratos', MAG_A + 3.0, 0.15], ['plim', MAG_B - 0.7, 0.3],
  ['ding', F13.s + 0.4, 0.22], ['pop', F14.s, 0.24], ['plim', M.bilhete, 0.22], ['ding', M.gremista, 0.2],
  ['fogos', M.feliz - 0.8, 0.35], ['fogos', M.feliz + 1.0, 0.28], ['pop', M.ama, 0.24],
  ['patinhas', F18.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5],
];

const relogio = (t: number) => (t < F2.s ? '23:55' : t < F4.s - 0.3 ? '23:58' : t < M.natal ? '23:59' : '00:00');

export const Video23: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const gente = mag(t) ? 0 : 1; // na cena da mágica, a casa dorme
  const pHop = jump(t, F5.s, 0.35, 50) + jump(t, F9.s, 0.35, 70) + jump(t, F14.s, 0.35, 60) + jump(t, F17.s, 0.4, 50) + jump(t, SELO, 0.4, 70);
  const gHop = jump(t, M.chegou, 0.35, 50) + jump(t, F17.s + 0.1, 0.4, 50) + jump(t, SELO + 0.1, 0.4, 70);
  const lHop = jump(t, M.natal, 0.3, 30) + jump(t, F13.s, 0.3, 26);
  // Cusco: sentado; foge puxando o trenó atrás do Noel; volta pra dormir; no fim corre pro meio e late
  const tren = false;
  const trenX = 0;
  const S_GO = F18.s, S_STOP = S_GO + 0.5, SELO_X = 520;
  const cRun = t > S_GO && t < S_STOP;
  const cX = t > S_GO ? kf(t, [[S_GO, CX0], [S_STOP, SELO_X]]) : CX0;
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, M.inter + 0.1, 0.4, 40) + jump(t, SAI + 0.9, 0.4, 60) + jump(t, MAG_A + 0.8, 0.4, 40);
  const tilt = mag(t) ? (t > MAG_A + 0.7 ? -20 + Math.sin(t * 3) * 6 : 10) : t >= S_STOP ? -18 : Math.sin(t * 1.5) * 6;
  const limpa = clamp((t - (MAG_A + 1.2)) / (MAG_B - MAG_A - 2.2));
  const np = noelPos(t);
  const brilho = t > VOLTA && t < SOBE + 0.8;
  const fogo = 1 - clamp((t - (CH - 0.2)) / 0.2) * clamp((CH + 4 - t) / 1.0);
  const fl = Math.max(0, ...FLASHES.map((f) => flash(t, f, 0.4)));
  const manha = clamp((t - MANHA) / 0.6);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1235' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <CeiaWorld t={t} manha={manha} fogos={FOGOS} fogo={fogo} />
          {/* presentes novos embaixo do pinheirinho (depois da mágica) */}
          {t > MAG_B - 1.4 && [[60, '#1565C0'], [190, '#C62828']].map(([x, c], i) => (
            <g key={i} transform={`translate(${x},1400) scale(${0.5 * pop(t, MAG_B - 1.4 + i * 0.2, 0.3)})`}><Presente t={t} abre={999} cor={c as string} /></g>
          ))}
          {/* louça suja na pia (cresce na virada) e, depois da mágica, limpinha no escorredor */}
          <g transform={`translate(${PIA_POS.x},${PIA_POS.y + 4}) scale(0.42)`}><PilhaLouca t={t} k={t < M.atrasado2 ? 0.75 : 0.75 + 0.75 * pop(t, M.atrasado2, 0.35)} limpa={limpa} sujaOnly /></g>
          {limpa > 0 && <g transform={`translate(${ESCORREDOR.x},${ESCORREDOR.y - 20}) scale(0.42)`}><PilhaLouca t={t} k={1} limpa={1} /></g>}
          <PratosVoando t={t} a={MAG_A + 1.2} b={MAG_B - 1.5} de={[PIA_POS.x, PIA_POS.y + 200]} para={[ESCORREDOR.x, ESCORREDOR.y + 150]} />
          {gente > 0 && (
            <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
              <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={t < 1.8 ? 1 : 0} hop={lHop / LS} gorro />
            </g>
          )}
          {/* Cusco */}
          {tren ? (
            <g transform={`translate(${trenX + 230},${GROUND - 10})`}>
              <g transform="translate(-230,0)">
                <path d="M-120,-10 L120,-10 Q150,-10 150,-40" stroke="#B0BEC5" strokeWidth={8} fill="none" />
                <rect x={-110} y={-110} width={220} height={96} fill="#C8A070" stroke="#8A6A3E" strokeWidth={4} />
              </g>
              <line x1={-80} y1={-60} x2={40} y2={-120} stroke="#6B4226" strokeWidth={5} />
              <g transform="translate(110,0) scale(0.42)"><CuscoRun t={t} bread={false} /></g>
              <g transform="translate(110,0) scale(0.42)"><GorroCusco tilt={0} /></g>
            </g>
          ) : (
            <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
              {cRun ? (
                <g transform="scale(0.45)"><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={t > F9.s && t < F10.s + 0.5 ? 1 : 0} /><GorroCusco tilt={tilt} /></g>
              )}
            </g>
          )}
          {gente > 0 && (
            <>
              <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
                <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS} gaze={quem(t) === 'L' ? 1 : -0.4} tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} gorro />
              </g>
              <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
                <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : -0.4} tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : -4} gorro />
              </g>
            </>
          )}
          {/* Papai Noel de bombacha */}
          {np && (
            <g transform={`translate(${np.x},${np.y - np.hop}) scale(${np.s})`}>
              {brilho && <circle cx={0} cy={-330} r={360} fill="#FFE27A" opacity={0.22 + 0.08 * Math.sin(t * 6)} />}
              <Noel t={t} roupa={1} suor={brilho ? 0 : 1} leque={false} />
            </g>
          )}
          {/* nuvem de fuligem (ou brilho dourado na mágica) na boca da lareira */}
          {PUFFS.map((a, i) => {
            const p = (t - a) / 1.1;
            if (p < 0 || p > 1) return null;
            const ouro = a >= VOLTA;
            return (
              <g key={i} opacity={1 - p}>
                {Array.from({ length: 9 }).map((_, k) => {
                  const ang = (k / 9) * Math.PI * 2;
                  return <circle key={k} cx={LAREIRA.x + Math.cos(ang) * 160 * p} cy={LAREIRA.y - 90 + Math.sin(ang) * 90 * p - 60 * p} r={50 + 60 * p} fill={ouro ? '#FFE27A' : '#5D5552'} />;
                })}
              </g>
            );
          })}
          {card && <g transform={`translate(560,${860 + (1 - cIn) * 50}) scale(${0.72 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      {/* noite funda na mágica + brilho dourado */}
      <Clima t={t} a={MAG_A} b={MAG_B} blend="multiply" max={0.75} cor="radial-gradient(circle at 70% 70%, rgba(255,255,255,1) 10%, rgba(30,40,110,1) 75%)" />
      <Clima t={t} a={MAG_A + 1.0} b={MAG_B - 0.6} cor="radial-gradient(circle at 80% 75%, rgba(255,220,120,.85), rgba(255,180,60,0) 60%)" />
      {fl > 0 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: fl }} />}
      <HUD num="#023" cat="ESPECIAL DE NATAL" />
      {/* relógio */}
      {t < M.natal + 1.6 && !card && (
        <div style={{ position: 'absolute', right: 40, top: 250, background: 'rgba(10,10,20,.85)', border: `4px solid ${t >= M.natal ? MUST : '#FF5252'}`, borderRadius: 18, padding: '6px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: t >= M.natal ? MUST : '#FF5252', transform: `scale(${t >= M.natal ? 1 + 0.25 * (1 - pop(t, M.natal, 0.3)) : 1})` }}>{relogio(t)}</div>
      )}
      {/* gancho escrito desde o 1º quadro */}
      {t < F1.e + 0.2 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 340, textAlign: 'center', opacity: clamp((F1.e + 0.2 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 14, padding: '5px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 30, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1.04, color: '#fff', WebkitTextStroke: '12px #2A1A0A', paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
            ATRASOU NA CEIA?
            <div style={{ color: MUST, fontSize: 92, opacity: t < M.louca - 0.9 ? 0 : 1, transform: `scale(${pop(t, M.louca - 0.9, 0.25)})` }}>LAVA A LOUÇA!</div>
          </div>
        </div>
      )}
      {t > M.regra && t < F3.e + 0.2 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', transform: `scale(${pop(t, M.regra + 0.3, 0.2)}) rotate(-8deg)`, border: '8px solid #C62828', color: '#C62828', borderRadius: 16, padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 70, background: 'rgba(255,255,255,.88)' }}>REGRA É REGRA</div>
        </div>
      )}
      {t > M.atrasado2 && t < F12.e && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', transform: `scale(${pop(t, M.atrasado2, 0.25)}) rotate(3deg)`, background: '#C62828', color: '#fff', border: '6px solid #fff', borderRadius: 24, padding: '10px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 62 }}>ATRASOU = LOUÇA!</div>
        </div>
      )}
      {/* final: manda pra quem tu ama */}
      {t >= F17.s && t < F18.s && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 400, textAlign: 'center', transform: `scale(${pop(t, F17.s + 0.9, 0.3)})` }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: '#fff', WebkitTextStroke: '12px #7A0E0E', paintOrder: 'stroke fill', lineHeight: 1 }}>FELIZ NATAL!</div>
          <div style={{ marginTop: 26, display: 'inline-flex', alignItems: 'center', gap: 16, background: 'rgba(255,255,255,.95)', borderRadius: 40, padding: '16px 34px', border: '6px solid #E53935', opacity: t < M.ama - 1.3 ? 0 : 1, transform: `scale(${pop(t, M.ama - 1.3, 0.25)})` }}>
            <svg width={62} height={56} viewBox="-62 -66 124 100"><Coracao /></svg>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#B71C1C' }}>MANDA PRA QUEM TU AMA</span>
          </div>
        </div>
      )}
      {t > F18.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F18.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>TU APROVA, CUSCO?</div>
        </div>
      )}
      <Tags t={t} list={TAGS} hidden={t > F17.s - 0.1} />
      <SeloCusco t={t} at={SELO} num="#023" tema="FELIZ NATAL" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO || mag(t)} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2} />
      {t > DURATION_23 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_23 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v23_voz.mp3')} />
      <Audio src={staticFile('audio/v23_musica.mp3')} volume={(f) => (mag(f / FPS) ? 0.25 : 1)} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(6 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
