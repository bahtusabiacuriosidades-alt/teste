import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, easeOut, lerp } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaArms, PiaExpr } from './chars/Pia';
import { Guria, GuriaDefs, GuriaArms, GuriaExpr } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { BanhadoWorld } from './scenes/PeixesNuvens';
import { PatioWorld } from './scenes/Expressoes';
import { SerraWorld } from './scenes/Caxias';
import { GramadoWorld } from './scenes/Gramado';
import { GuaibaWorld } from './scenes/Inter';
import { NoiteCauso, CRUZEIRO } from './scenes/Causo';
import { RS } from './scenes/Mate';
import { RSFlag } from './scenes/Farroupilha';
import { Fogos } from './scenes/Natal23';
import { Cam, Shot } from './camera';
import { HUD, SeloCusco } from './ui/Overlays';
import TL from './data/m01/timeline.json';
import { Letra } from './Musica01B';
import { Pessoa, Cavalo, Vaca, Ovelha, QueroQuero, Galinha, Borboleta, Gaita, TURISTA_H, TURISTA_M, PEAO, PRENDA, PEAO2, PRENDA2, GAITEIRO } from './chars/Gente';

/* "Bah, que música!" #01 · Céu, Sol, Sul, Terra e Cor (Leonardo). Clipe animado no formato do @musicasgauchasanimadas
   (engenharia-reversa-musicas-animadas.md): gravação original do artista (opção A do usuário, 28/12/2026), corte de 2:35
   nas batidas (112 BPM), uma cena por verso, a turma dançando no compasso, refrão em karaokê, CTA "qual música" e selo. */
export const DURATION_M01 = TL.dur + 0.3;
const BEATS = TL.beats as number[];
type KW = { w: string; s: number };
const KARA = TL.karaoke as { k: string; s: number; e: number; w: KW[] }[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const GROUND = 1868;

const beatIdx = (t: number) => { let i = 0; while (i + 1 < BEATS.length && BEATS[i + 1] <= t) i++; return i; };
const beatPhase = (t: number) => { const i = beatIdx(t); const a = BEATS[i], b = BEATS[i + 1] ?? a + 0.534; return t < a ? 0 : clamp((t - a) / (b - a)); };
const bounce = (t: number, h: number) => Math.sin(Math.PI * beatPhase(t)) * h;
const bar = (t: number) => Math.floor(beatIdx(t) / 4);
/* o Lauro "canta" nos trechos com voz */
const VERSOS = (TL.versos as { s: number; e: number | null }[]).map((v) => [v.s, v.e ?? v.s + 6] as [number, number]);
const cantando = (t: number) => VERSOS.some(([a, b]) => t >= a && t <= b - 0.2);
const canto = (t: number) => (cantando(t) ? 0.35 + 0.4 * Math.abs(Math.sin(t * 9.3)) * Math.abs(Math.sin(t * 3.1)) : 0);

/* palavra do refrão (primeira ocorrência depois de "after") */
const KW = (w: string, after: number) => { for (const l of KARA) for (const x of l.w) if (x.s >= after - 0.05 && x.w.toLowerCase().replace(/[,]/g, '') === w) return x.s; return after; };

/* ---------- cenas (tempo do vídeo) ---------- */
const S = { s1: 6.75, s2: 13.05, s3: 20.2, s4: 25.99, s5: 32.59, r1a: 41.1, r1b: 47.13, r1c: 53.07, b1: 72.86, b1m: 76.5, b2: 79.88, b3: 86.1, b4: 93.08, b5: 99.24, c: 107.07, card: 145.4 };
const SELO = 150.6;
export const POPUPS_M01 = [8.6, S.card + 0.4];
const R1 = { ceu: KW('céu', S.r1a), sol: KW('sol', S.r1a), sul: KW('sul', S.r1a + 2.5), terra: KW('terra', S.r1a), cor: KW('cor', S.r1a), planta: KW('planta', S.r1b), cresce: KW('cresce', S.r1b), amor: KW('amor', S.r1b) };
const scene = (t: number) => (t < S.s1 ? 's0' : t < S.s2 ? 's1' : t < S.s3 ? 's2' : t < S.s4 ? 's3' : t < S.s5 ? 's4' : t < S.r1a ? 's5' : t < S.r1b ? 'r1a' : t < S.r1c ? 'r1b' : t < S.b1 ? 'r1c' : t < S.b1m ? 'b1' : t < S.b2 ? 'b1m' : t < S.b3 ? 'b2' : t < S.b4 ? 'b3' : t < S.b5 ? 'b4' : t < S.c ? 'b5' : 'c');

/* ---------- câmera: um plano por cena + cortes a cada 2 batidas ---------- */
type V = Omit<Shot, 'at'>;
const PLANOS: [number, number, V, V[]][] = [
  [0, S.s1, { x: 540, y: 1100, z: 1 }, []],
  [S.s1, S.s2, { x: 520, y: 1380, z: 1.15 }, [{ x: 420, y: 1440, z: 1.35 }, { x: 600, y: 1300, z: 1.08 }, { x: 480, y: 1460, z: 1.28, r: -1 }]],
  [S.s2, S.s3, { x: 540, y: 1380, z: 1.1 }, [{ x: 700, y: 1520, z: 1.35 }, { x: 420, y: 1460, z: 1.3, r: 1 }, { x: 560, y: 1200, z: 1.0 }]],
  [S.s3, S.s4, { x: 560, y: 1440, z: 1.15 }, [{ x: 420, y: 1440, z: 1.4 }, { x: 760, y: 1520, z: 1.35 }, { x: 560, y: 1300, z: 1.05, r: -1 }]],
  [S.s4, S.s5, { x: 540, y: 1100, z: 1.0 }, [{ x: 600, y: 1400, z: 1.2 }, { x: 480, y: 1000, z: 1.05, r: 1 }]],
  [S.s5, S.r1a, { x: 540, y: 1200, z: 1.0 }, [{ x: 520, y: 1450, z: 1.25 }, { x: 640, y: 1100, z: 1.08, r: -1 }]],
  [S.r1c, S.b1, { x: 540, y: 1440, z: 1.08 }, [{ x: 360, y: 1440, z: 1.38 }, { x: 760, y: 1520, z: 1.36 }, { x: 560, y: 1380, z: 1.2, r: 1 }, { x: 540, y: 1300, z: 1.0 }]],
  [S.b1, S.b1m, { x: 600, y: 1600, z: 1.25 }, [{ x: 760, y: 1640, z: 1.4 }, { x: 520, y: 1560, z: 1.3, r: -1 }]],
  [S.b1m, S.b2, { x: 640, y: 900, z: 1.0 }, [{ x: 760, y: 640, z: 1.05 }]],
  [S.b2, S.b3, { x: 560, y: 1460, z: 1.15 }, [{ x: 360, y: 1440, z: 1.38 }, { x: 800, y: 1560, z: 1.35 }]],
  [S.b3, S.b4, { x: 540, y: 1380, z: 1.1 }, [{ x: 700, y: 1520, z: 1.35 }, { x: 420, y: 1460, z: 1.25, r: 1 }]],
  [S.b5, S.c, { x: 540, y: 1300, z: 1.05 }, [{ x: 600, y: 1480, z: 1.25 }]],
  [S.c, S.card, { x: 540, y: 1380, z: 1.08 }, [{ x: 360, y: 1440, z: 1.36 }, { x: 760, y: 1520, z: 1.34 }, { x: 560, y: 1100, z: 1.0 }, { x: 560, y: 1460, z: 1.2, r: -1 }]],
  [S.card, 999, { x: 540, y: 1300, z: 1.0 }, []],
];
const SHOTS: Shot[] = (() => {
  const out: Shot[] = [];
  for (const [a, b, base, vs] of PLANOS) {
    out.push({ at: a, ease: 0.01, ...base });
    if (!vs.length) continue;
    let k = 0;
    for (let i = 0; i < BEATS.length; i += 8) {
      const bt = BEATS[i];
      if (bt < a + 1.0 || bt > b - 0.6) continue;
      out.push({ at: bt + 0.12, ease: 0.12, ...(k % 3 === 2 ? base : vs[k % vs.length]) });
      k++;
    }
  }
  return out.sort((x, y) => x.at - y.at);
})();

/* ---------- a turma ---------- */
type Pos = { lx?: number; px?: number; gx?: number; cx?: number; lw?: number; pw?: number; gw?: number; cRun?: boolean; cDir?: number; s?: number; danca?: number; braco?: ArmPose; sentados?: boolean };
const LARMS: ArmPose[] = ['wave', 'pointUp', 'thumbsUp', 'hold'];
const PARMS: PiaArms[] = ['cheer', 'present', 'shrug', 'cheer'];
const GARMS: GuriaArms[] = ['cheer', 'skirt', 'present', 'cheer'];
const Turma: React.FC<{ t: number; p: Pos }> = ({ t, p }) => {
  const s = p.s ?? 0.38, d = p.danca ?? 1, b = bar(t);
  const lExpr: Expr = cantando(t) ? 'talk' : 'delight';
  const pExpr: PiaExpr = b % 2 ? 'laugh' : 'smile';
  const gExpr: GuriaExpr = b % 2 ? 'smile' : 'laugh';
  return (
    <g>
      {p.lx !== undefined && (
        <g transform={`translate(${p.lx},${GROUND - bounce(t, 14 * d)}) scale(${s})`}>
          <Lauro t={t} talk={canto(t)} expr={lExpr} arm={p.braco ?? (d ? LARMS[b % 4] : 'down')} armWobble={Math.sin(t * 6) * 6 * d} walk={p.lw ?? 0} hop={0} />
        </g>
      )}
      {p.px !== undefined && (
        <g transform={`translate(${p.px},${GROUND}) scale(${-s},${s})`}>
          <Pia t={t} talk={0.25 * d * Math.abs(Math.sin(t * 7))} expr={pExpr} arms={d ? PARMS[(b + 1) % 4] : 'down'} walk={p.pw ?? 0} hop={bounce(t, 40 * d) / s} gaze={0.6} tilt={Math.sin(t * 3.7) * 7 * d} />
        </g>
      )}
      {p.gx !== undefined && (
        <g transform={`translate(${p.gx},${GROUND}) scale(${-s * 1.05},${s * 1.05})`}>
          <Guria t={t} talk={0.25 * d * Math.abs(Math.sin(t * 6.4))} expr={gExpr} arms={d ? GARMS[b % 4] : 'down'} walk={p.gw ?? 0} hop={bounce(t + 0.27, 40 * d) / s} gaze={0.6} tilt={-Math.sin(t * 3.7) * 7 * d} />
        </g>
      )}
      {p.cx !== undefined && (
        <g transform={`translate(${p.cx},${GROUND - 10 - (p.cRun ? 0 : bounce(t, 22 * d))})`}>
          {p.cRun ? <g transform={`scale(${0.45 * (p.cDir ?? 1)},0.45)`}><CuscoRun t={t} bread={false} /></g>
            : <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={Math.sin(t * 6) * 16 * d} paw={0} /></g>}
        </g>
      )}
    </g>
  );
};

/* ---------- gente e bichos (escala parecida com a do Lauro) ---------- */
const PS = 0.36, AS = 0.42;
const P_: React.FC<{ x: number; y?: number; t: number; v: Parameters<typeof Pessoa>[0]['v']; walk?: number; bracos?: Parameters<typeof Pessoa>[0]['bracos']; cara?: Parameters<typeof Pessoa>[0]['cara']; flip?: boolean; hop?: number; fase?: number; s?: number }> = ({ x, y = GROUND, s = PS, ...p }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><Pessoa {...p} /></g>
);
const A_: React.FC<{ x: number; y?: number; s?: number; flip?: boolean; children: React.ReactNode }> = ({ x, y = GROUND, s = AS, flip, children }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>{children}</g>
);
const Capim: React.FC<{ t: number; y?: number }> = ({ t, y = GROUND + 30 }) => (
  <g>{Array.from({ length: 70 }).map((_, i) => { const x = -60 + i * 17; const sw = Math.sin(t * 2.2 + i * 0.5) * 18; return <path key={i} d={`M${x},${y} q${sw * 0.4},-60 ${sw},-${110 + (i % 4) * 25}`} stroke={i % 3 ? '#4E8A2E' : '#6DB04A'} strokeWidth={9} fill="none" strokeLinecap="round" />; })}</g>
);
const Bolha: React.FC<{ x: number; y: number; txt: string; t: number; at: number; dur?: number }> = ({ x, y, txt, t, at, dur = 1.4 }) => {
  if (t < at || t > at + dur) return null;
  const k = pop(t, at, 0.2);
  return <g transform={`translate(${x},${y}) scale(${k})`}><ellipse rx={110} ry={62} fill="#fff" stroke="#1A1A1A" strokeWidth={6} /><path d="M-20,55 L-50,100 L10,58 Z" fill="#fff" stroke="#1A1A1A" strokeWidth={6} /><text y={16} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={48} fill="#C62828">{txt}</text></g>;
};
const Coracoes: React.FC<{ t: number; x: number; y: number; at: number }> = ({ t, x, y, at }) => (
  <g>{t > at && Array.from({ length: 6 }).map((_, i) => { const p = ((t - at) * 0.5 + i / 6) % 1; return <text key={i} x={x + Math.sin(i * 2 + t * 2) * 50} y={y - p * 360} fontSize={50} opacity={Math.sin(p * Math.PI)} fontFamily={FONT}>❤️</text>; })}</g>
);

/* ---------- quadros especiais do refrão ---------- */
const Palavra: React.FC<{ t: number; at: number; txt: string; y: number; cor: string; size?: number }> = ({ t, at, txt, y, cor, size = 190 }) => {
  if (t < at - 0.05) return null;
  const k = pop(t, at, 0.25);
  return (
    <text x={540} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={cor} stroke="#0B1430" strokeWidth={22} paintOrder="stroke" transform={`translate(540,${y}) scale(${k}) translate(-540,${-y})`} letterSpacing={-3}>{txt}</text>
  );
};
/* CÉU · SOL · SUL · TERRA · COR: cada palavra acende um pedaço do mundo */
const CeuSolSul: React.FC<{ t: number }> = ({ t }) => {
  const ceu = easeOut(clamp((t - (R1.ceu - 0.4)) / 0.6));
  const sol = easeOut(clamp((t - R1.sol) / 0.5));
  const sul = easeOut(clamp((t - R1.sul) / 0.5));
  const terra = easeOut(clamp((t - R1.terra) / 0.6));
  const cor = easeOut(clamp((t - R1.cor) / 0.5));
  const intro = clamp((t - S.r1a) / 0.4);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="m1ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B5FB8" /><stop offset="1" stopColor="#8FD0FF" /></linearGradient>
        <radialGradient id="m1sol"><stop offset="0" stopColor="#FFF6B0" /><stop offset="0.5" stopColor="#FFC93A" stopOpacity="0.8" /><stop offset="1" stopColor="#FFC93A" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#0B1430" />
      <rect width={1080} height={1920} fill="url(#m1ceu)" opacity={ceu} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={((t * 40 + i * 420) % 1500) - 200} cy={420 + i * 160} rx={170} ry={46} fill="#fff" opacity={0.75 * ceu} />)}
      <g transform={`translate(830,${lerp(1300, 430, sol)}) rotate(${t * 40})`} opacity={sol}>
        <circle r={300} fill="url(#m1sol)" />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-8} y={-210} width={16} height={60} rx={8} fill="#FFD54F" transform={`rotate(${i * 30})`} />)}
        <circle r={120} fill="#FFD54F" stroke="#F5A623" strokeWidth={8} />
      </g>
      {CRUZEIRO.map(([x, y, r], i) => {
        const k = clamp(sul * 5 - i);
        return <g key={i} opacity={k} transform={`translate(${x - 560},${y + 80})`}><circle r={r * 3} fill="#FFE7A0" opacity={0.35} /><circle r={r * 0.9} fill="#fff" /><path d={`M${-r * 2.4},0 L${r * 2.4},0 M0,${-r * 2.4} L0,${r * 2.4}`} stroke="#fff" strokeWidth={3} /></g>;
      })}
      <path d={`M-100,${lerp(2100, 1380, terra)} Q300,${lerp(2050, 1300, terra)} 600,${lerp(2080, 1360, terra)} T1180,${lerp(2060, 1320, terra)} L1180,2000 L-100,2000 Z`} fill="#5FA83A" />
      <path d={`M-100,${lerp(2200, 1520, terra)} Q400,${lerp(2150, 1460, terra)} 1180,${lerp(2200, 1500, terra)} L1180,2000 L-100,2000 Z`} fill="#3F8A2A" />
      <g transform={`translate(110,${lerp(2000, 1000, cor)}) scale(${1.7 * cor + 0.01})`}><rect x={-8} y={-10} width={12} height={480} fill="#5A4030" /><g transform="translate(4,0)"><RSFlag t={t} w={360} h={240} /></g></g>
      <Palavra t={t} at={S.r1a + 0.05} txt="RIO GRANDE" y={420} cor="#fff" size={110 * intro} />
      <Palavra t={t} at={S.r1a + 0.4} txt="DO SUL" y={540} cor={MUST} size={120 * intro} />
      <Palavra t={t} at={R1.ceu} txt="CÉU" y={780} cor="#fff" />
      <Palavra t={t} at={R1.sol} txt="SOL" y={950} cor="#FFD54F" />
      <Palavra t={t} at={R1.sul} txt="SUL" y={1120} cor="#BFE4FF" />
      <Palavra t={t} at={R1.terra} txt="TERRA" y={1290} cor="#8BD36A" />
      <Palavra t={t} at={R1.cor} txt="E COR!" y={1460} cor="#FF6B4A" />
    </svg>
  );
};
/* "tudo que se planta cresce" (com a gag do osso do Cusco) e "floresce o amor" */
const Planta: React.FC<{ t: number }> = ({ t }) => {
  const g = (at: number, d = 1.2) => easeOut(clamp((t - at) / d));
  const cresce = g(R1.cresce - 0.6, 1.6), amor = g(R1.amor - 0.2, 0.5);
  const cava = t < R1.planta ? 1 : 0;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
      <rect width={1080} height={1920} fill="#9ED4F5" />
      <circle cx={880} cy={380} r={110} fill="#FFD54F" />
      <path d="M-100,1340 Q400,1280 1180,1350 L1180,2000 L-100,2000 Z" fill="#6DB04A" />
      <rect x={-100} y={1430} width={1280} height={600} fill="#7A5534" />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-100} y={1450 + i * 60} width={1280} height={6} fill="#6A4628" opacity={0.6} />)}
      {/* trigo, milho e parreira crescendo */}
      {[120, 230, 340].map((x, i) => (
        <g key={'t' + i} transform={`translate(${x},1440)`}>
          <rect x={-5} y={-320 * cresce} width={10} height={320 * cresce} fill="#B8962E" />
          <ellipse cx={0} cy={-320 * cresce - 40} rx={22 * cresce} ry={60 * cresce} fill="#E3B43C" />
        </g>
      ))}
      {[470, 580].map((x, i) => (
        <g key={'m' + i} transform={`translate(${x},1440)`}>
          <rect x={-8} y={-420 * cresce} width={16} height={420 * cresce} fill="#4E8A2E" />
          {[0.35, 0.6, 0.8].map((k, j) => <path key={j} d={`M0,${-420 * k * cresce} q${j % 2 ? -90 : 90},-30 ${j % 2 ? -130 : 130},20`} stroke="#4E8A2E" strokeWidth={14 * cresce} fill="none" />)}
          <ellipse cx={18} cy={-260 * cresce} rx={22 * cresce} ry={60 * cresce} fill="#F2C94C" />
        </g>
      ))}
      <g transform="translate(760,1440)">
        <rect x={-8} y={-380 * cresce} width={16} height={380 * cresce} fill="#6B4A2E" />
        <path d={`M-160,${-380 * cresce} L160,${-380 * cresce}`} stroke="#6B4A2E" strokeWidth={12} opacity={cresce} />
        {[-110, -30, 50, 130].map((x, i) => (
          <g key={i} opacity={g(R1.cresce + i * 0.15, 0.4)} transform={`translate(${x},${-380 * cresce + 40})`}>
            {[[0, 0], [-14, 22], [14, 22], [0, 44], [-14, 66], [14, 66], [0, 88]].map(([dx, dy], j) => <circle key={j} cx={dx} cy={dy} r={15} fill="#6A2C70" />)}
          </g>
        ))}
      </g>
      {/* a gag: o Cusco cava, planta um osso… e nasce uma árvore de ossos */}
      <g transform="translate(960,1440)">
        <rect x={-6} y={-300 * cresce} width={12} height={300 * cresce} fill="#EDE3CC" stroke="#B9A988" strokeWidth={3} />
        {[[-70, -300], [60, -260], [-50, -220], [70, -340], [0, -380]].map(([x, y], i) => (
          <g key={i} opacity={g(R1.cresce + 0.3 + i * 0.12, 0.35)} transform={`translate(${x},${y * cresce}) rotate(${i * 37})`}>
            <rect x={-34} y={-8} width={68} height={16} rx={8} fill="#F6EEDC" stroke="#B9A988" strokeWidth={3} />
            {[-34, 34].map((cx) => [-8, 8].map((cy) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={11} fill="#F6EEDC" stroke="#B9A988" strokeWidth={3} />))}
          </g>
        ))}
      </g>
      <g transform={`translate(${cava ? 900 : 860},${1440 - 10 - bounce(t, 18)})`}>
        <g transform="scale(-0.5,0.5)"><CuscoSit t={t} chew={false} tiltHead={Math.sin(t * 7) * 18} paw={cava ? Math.abs(Math.sin(t * 12)) : 0} /></g>
      </g>
      {/* o amor: a turma abraçada e corações subindo */}
      <g opacity={amor} transform={`translate(0,${(1 - amor) * 80})`}>
        <g transform={`translate(330,1440) scale(0.36)`}><Lauro t={t} talk={canto(t)} expr="delight" arm="wave" hop={0} walk={0} /></g>
        <g transform="translate(480,1440) scale(-0.34,0.34)"><Pia t={t} talk={0} expr="laugh" arms="cheer" walk={0} hop={0} gaze={1} tilt={-8} /></g>
        <g transform="translate(600,1440) scale(-0.36,0.36)"><Guria t={t} talk={0} expr="laugh" arms="cheer" walk={0} hop={0} gaze={1} tilt={8} /></g>
        {Array.from({ length: 10 }).map((_, i) => {
          const p = ((t - R1.amor) * 0.6 + i * 0.13) % 1;
          return <text key={i} x={220 + ((i * 97) % 600)} y={1200 - p * 700} fontSize={70} opacity={(1 - p) * amor} fontFamily={FONT}>❤️</text>;
        })}
      </g>
    </svg>
  );
};
/* mapa do RS acendendo as cidades que já passaram pelo canal */
const CIDADES: [string, number, number][] = [['PORTO ALEGRE', 522, 348], ['CAXIAS', 522, 262], ['GRAMADO', 562, 292], ['CANOAS', 500, 326], ['ALEGRETE', 162, 324], ['SÃO GABRIEL', 277, 377], ['MISSÕES', 282, 184], ['PELOTAS', 433, 512]];
const MapaRS: React.FC<{ t: number }> = ({ t }) => {
  const a = S.b4;
  const ks = BEATS.filter((b) => b > a + 0.3).slice(0, CIDADES.length * 2).filter((_, i) => i % 2 === 0);
  const k = easeOut(clamp((t - a) / 0.6));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <rect width={1080} height={1920} fill="#0F2A44" />
      {Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={(i * 173) % 1080} cy={(i * 97) % 1920} r={2} fill="#fff" opacity={0.25} />)}
      <g transform={`translate(${540 - 330 * 1.45},${560}) scale(${1.45 * (0.9 + 0.1 * k)})`} opacity={k}>
        <path d={RS} fill="#3F8A2A" stroke="#FFD54F" strokeWidth={6} strokeLinejoin="round" />
        <path d={RS} fill="none" stroke="#7FC95A" strokeWidth={2} transform="translate(6,6)" opacity={0.4} />
        {CIDADES.map(([n, x, y], i) => {
          const at = ks[i] ?? a + 1 + i * 0.6;
          if (t < at) return null;
          const s = pop(t, at, 0.25);
          return (
            <g key={n} transform={`translate(${x},${y}) scale(${s})`}>
              <circle r={22} fill="#FFD54F" opacity={0.35 + 0.25 * Math.sin(t * 6 + i)} />
              <circle r={9} fill="#fff" stroke="#C62828" strokeWidth={4} />
              <text x={x > 420 ? -14 : 14} y={i % 2 ? 30 : -14} textAnchor={x > 420 ? 'end' : 'start'} fontFamily="Montserrat" fontWeight={900} fontSize={22} fill="#fff" stroke="#0F2A44" strokeWidth={6} paintOrder="stroke">{n}</text>
            </g>
          );
        })}
      </g>
      <text x={540} y={430} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={70} fill="#fff" stroke="#0F2A44" strokeWidth={12} paintOrder="stroke" opacity={k}>O NOSSO <tspan fill={MUST}>RIO GRANDE</tspan></text>
      <text x={540} y={1640} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={24} fill="#fff" opacity={0.6 * k}>mapa ilustrativo</text>
    </svg>
  );
};
/* flores brotando no campo (2ª parte: campos florindo) */
const Flores: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <g>
    {Array.from({ length: 46 }).map((_, i) => {
      const at = a + (i % 23) * 0.18;
      const k = easeOut(clamp((t - at) / 0.4));
      const x = -60 + ((i * 131) % 1200), y = 1560 + ((i * 53) % 300);
      const cor = ['#FF6B8A', '#FFD54F', '#FFFFFF', '#B57BFF', '#FF8A3D'][i % 5];
      return (
        <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
          <rect x={-3} y={0} width={6} height={40} fill="#3E7A2A" />
          {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-14} rx={9} ry={16} fill={cor} transform={`rotate(${r})`} />)}
          <circle r={8} fill="#F5A623" />
        </g>
      );
    })}
  </g>
);

/* ---------- karaokê do refrão ---------- */
const Karaoke: React.FC<{ t: number }> = ({ t }) => {
  const l = KARA.find((x) => t >= x.s - 0.4 && t <= x.e);
  if (!l || (t > S.r1a - 0.4 && t < S.r1c - 0.3)) return null;
  const meio = l.k === 'rs' ? 7 : 6;
  const linha = (ws: KW[]) => ws.map((w, i) => <span key={i} style={{ color: t >= w.s ? MUST : '#fff', display: 'inline-block', marginRight: 16 }}>{w.w}</span>);
  const o = Math.min(clamp((t - (l.s - 0.4)) / 0.25), clamp((l.e - t) / 0.25));
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top: 1480, textAlign: 'center', opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1.15, WebkitTextStroke: '10px #0B1430', paintOrder: 'stroke fill', textTransform: 'uppercase' }}>
      <div>{linha(l.w.slice(0, meio))}</div>
      <div>{linha(l.w.slice(meio))}</div>
    </div>
  );
};

const FOGOS = BEATS.filter((b) => b > 119 && b < S.card + 4).filter((_, i) => i % 2 === 0);

export const Musica01: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const sc = scene(t);
  const dawn = clamp(1 - t / 9);
  /* o Lauro chega caminhando; as crianças atravessam correndo */
  const lauroIn = kf(t, [[0, -200], [6.6, 250], [S.s2, 560]]);
  const kids = kf(t, [[S.s2, -200], [S.s3 - 0.3, 900]]);
  const arrive = kf(t, [[S.b5, -300], [S.c - 0.5, 0]]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1430' }}>
      {!['r1a', 'r1b', 'b4'].includes(sc) && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
          <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
          <Cam t={t} shots={SHOTS} punches={[]} breath={0.5}>
            {(sc === 's0' || sc === 's1') && <>
              <BanhadoWorld t={t} chuva={0} agua={0} peixes={0} />
              <rect x={-600} y={-600} width={2280} height={3120} fill="#FF8A3D" opacity={0.28 * dawn} style={{ mixBlendMode: 'multiply' }} />
              <A_ x={880} y={1500} s={0.26}><Cavalo t={t} pasta={1} cor="#7A4A26" /></A_>
              <A_ x={160} y={1520} s={0.22} flip><Vaca t={t} /></A_>
              <A_ x={kf(t, [[0, 700], [S.s1 + 2, 700], [S.s1 + 2.6, 1300]])} y={kf(t, [[S.s1 + 2, 1800], [S.s1 + 2.6, 1300]])} s={0.5}><QueroQuero t={t} voa={t > S.s1 + 2 ? 1 : 0} bica={1} /></A_>
              <Turma t={t} p={{ lx: lauroIn, lw: t < S.s2 ? 1 : 0, cx: lauroIn - 230, cRun: true, danca: 0.3, braco: 'hold' }} />
              <Capim t={t} />
              <Bolha x={760} y={1580} txt="QUERO-QUERO!" t={t} at={S.s1 + 1.8} />
            </>}
            {sc === 's2' && <>
              <BanhadoWorld t={t} chuva={0} agua={0} peixes={0} />
              <circle cx={860} cy={420} r={180 + 30 * clamp((t - S.s2) / 4)} fill="#FFE27A" opacity={0.6} />
              <Turma t={t} p={{ lx: 220, px: kids + 120, pw: t < 15.4 || t > 16.6 ? 1 : 0, gx: kids, gw: 1, cx: kids - 160, cRun: true, danca: 0.6, braco: 'wave' }} />
              {/* o Piá pisa no carrapicho: ai! */}
              <Bolha x={kids + 240} y={1320} txt="AI!" t={t} at={15.4} dur={1.2} />
              {/* o Lauro suando no sol de verão */}
              {[0, 1, 2].map((i) => { const p = ((t - S.s2) * 1.2 + i / 3) % 1; return <ellipse key={i} cx={300 + i * 30} cy={1180 + p * 120} rx={8} ry={14} fill="#7CC7FF" opacity={1 - p} />; })}
              <A_ x={960} y={1540} s={0.3} flip><Ovelha t={t} walk={0.3} /></A_>
            </>}
            {sc === 's3' && <>
              <PatioWorld t={t} />
              <P_ x={170} t={t} v={GAITEIRO} bracos="hold" cara="sing" />
              <g transform={`translate(205,${GROUND - 470}) scale(0.5)`}><Gaita t={t} /></g>
              <Turma t={t} p={{ lx: 470, px: 760, gx: 920, cx: 640 }} />
              <A_ x={1000} y={1830} s={0.5}><Galinha t={t} /></A_>
              <A_ x={60} y={1840} s={0.5} flip><Galinha t={t + 1} /></A_>
              {[0, 1].map((i) => <text key={i} x={((t - S.s3) * 90 + i * 500) % 1200 - 60} y={900 + Math.sin(t * 2 + i) * 80} fontSize={70} fontFamily={FONT} transform={`rotate(${Math.sin(t * 9 + i) * 15} ${((t - S.s3) * 90 + i * 500) % 1200 - 60} 900)`}>🦋</text>)}
            </>}
            {sc === 's4' && <>
              <SerraWorld t={t} />
              <Turma t={t} p={{ lx: 260, cx: 420, braco: 'pointSide', danca: 0.3 }} />
              <P_ x={kf(t, [[S.s4, 1250], [S.s4 + 3, 720]])} t={t} v={TURISTA_H} walk={t < S.s4 + 3 ? 1 : 0} bracos={t > S.s4 + 3.4 ? 'photo' : 'down'} cara={t > S.s4 + 3 ? 'shock' : 'smile'} flip />
              <P_ x={kf(t, [[S.s4, 1450], [S.s4 + 3.2, 900]])} t={t} v={TURISTA_M} walk={t < S.s4 + 3.2 ? 1 : 0} bracos={t > S.s4 + 3.4 ? 'up' : 'down'} cara={t > S.s4 + 3 ? 'love' : 'smile'} flip fase={0.4} />
              {t > S.s4 + 3.8 && t < S.s4 + 4.0 && <rect x={-600} y={-600} width={2280} height={3120} fill="#fff" opacity={0.7} />}
            </>}
            {sc === 's5' && <>
              <GramadoWorld t={t} />
              <Turma t={t} p={{ lx: 240, px: 470, gx: 620, cx: 760, braco: 'wave' }} />
              <P_ x={830} t={t} v={TURISTA_H} bracos="dance" cara="laugh" flip />
              <P_ x={980} t={t} v={TURISTA_M} bracos="hug" cara="love" flip fase={0.3} />
              <Coracoes t={t} x={900} y={1180} at={S.s5 + 1} />
            </>}
            {sc === 'r1c' && <>
              <PatioWorld t={t} />
              <P_ x={140} t={t} v={GAITEIRO} bracos="hold" cara="sing" />
              <g transform={`translate(175,${GROUND - 470}) scale(0.5)`}><Gaita t={t} /></g>
              <P_ x={360} t={t} v={PEAO} bracos="dance" cara="laugh" hop={bounce(t, 30)} />
              <P_ x={480} t={t} v={PRENDA} bracos="dance" cara="love" hop={bounce(t + 0.2, 30)} flip />
              <P_ x={700} t={t} v={PEAO2} bracos="dance" cara="laugh" hop={bounce(t + 0.1, 30)} />
              <P_ x={820} t={t} v={PRENDA2} bracos="dance" cara="laugh" hop={bounce(t + 0.3, 30)} flip />
              <Coracoes t={t} x={420} y={1150} at={S.r1c + 7} />
              <Turma t={t} p={{ px: 600, gx: 980, cx: 260, s: 0.32 }} />
            </>}
            {sc === 'b1' && <>
              <BanhadoWorld t={t} chuva={0} agua={1} peixes={0.6} />
              <Turma t={t} p={{ px: 560, gx: 760, cx: 960, danca: 1.4 }} />
              {[0, 1, 2, 3, 4].map((i) => { const p = ((t - S.b1) * 1.5 + i / 5) % 1; return <circle key={i} cx={620 + i * 50 + Math.sin(i * 3) * 40} cy={1740 - Math.sin(p * Math.PI) * 160} r={10} fill="#BFE6FF" opacity={1 - p} />; })}
              <Bolha x={300} y={1400} txt="TCHIBUM!" t={t} at={S.b1 + 0.4} dur={1.6} />
            </>}
            {sc === 'b1m' && <>
              <NoiteCauso t={t} cenario="missoes" cruzeiro={clamp((t - S.b1m) / 1.5)} fogo={0.6} fogoX={520} />
              <Turma t={t} p={{ lx: 260, px: 700, gx: 900, cx: 820, danca: 0.2, braco: 'pointUp' }} />
            </>}
            {sc === 'b2' && <>
              <NoiteCauso t={t} cenario="galpao" fogoX={480} />
              <Turma t={t} p={{ lx: 230, px: 700, gx: 930, cx: 840, danca: 0.15 }} />
              {[0, 1, 2].map((i) => { const p = ((t - S.b2) * 0.4 + i / 3) % 1; return <text key={i} x={880 + p * 80} y={1500 - p * 200} fontFamily="Montserrat" fontWeight={900} fontSize={40 + p * 30} fill="#fff" opacity={Math.sin(p * Math.PI)}>z</text>; })}
            </>}
            {sc === 'b3' && <>
              <BanhadoWorld t={t} chuva={0} agua={0} peixes={0} />
              <Flores t={t} a={S.b3} />
              <A_ x={160} y={1560} s={0.3}><Ovelha t={t} walk={0.4} /></A_>
              <A_ x={980} y={1520} s={0.26} flip><Cavalo t={t} walk={0.4} cor="#C9B28A" crina="#6B4A2E" /></A_>
              <Turma t={t} p={{ lx: 220, px: kf(t, [[S.b3, 500], [S.b4, 820]]), pw: 1, gx: kf(t, [[S.b3, 700], [S.b4, 1000]]), gw: 1, cx: kf(t, [[S.b3, 380], [S.b4, 680]]), cRun: true }} />
              {[0, 1, 2].map((i) => <text key={i} x={((t - S.b3) * 110 + i * 380) % 1200 - 60} y={1000 + Math.sin(t * 2 + i) * 90} fontSize={70} fontFamily={FONT} transform={`rotate(${Math.sin(t * 9 + i) * 15} ${((t - S.b3) * 110 + i * 380) % 1200 - 60} 1000)`}>🦋</text>)}
            </>}
            {(sc === 'b5' || sc === 'c') && <>
              <GuaibaWorld t={t} flags="rs" />
              <Fogos t={t} ats={FOGOS} />
              <P_ x={80 + arrive} t={t} v={GAITEIRO} bracos="hold" cara="sing" walk={sc === 'b5' ? 1 : 0} s={0.3} />
              <P_ x={190 + arrive} t={t} v={PEAO} bracos={sc === 'c' ? 'dance' : 'down'} walk={sc === 'b5' ? 1 : 0} s={0.3} hop={sc === 'c' ? bounce(t, 30) : 0} />
              <P_ x={880 + arrive} t={t} v={PRENDA} bracos={sc === 'c' ? 'dance' : 'down'} walk={sc === 'b5' ? 1 : 0} s={0.3} flip hop={sc === 'c' ? bounce(t + 0.2, 30) : 0} />
              <P_ x={1000 + arrive} t={t} v={TURISTA_H} bracos={sc === 'c' ? 'wave' : 'down'} walk={sc === 'b5' ? 1 : 0} s={0.3} flip />
              <Turma t={t} p={{ lx: 300 + arrive, lw: sc === 'b5' ? 1 : 0, px: 620 + arrive, pw: sc === 'b5' ? 1 : 0, gx: 790 + arrive, gw: sc === 'b5' ? 1 : 0, cx: 470 + arrive, cRun: sc === 'b5' }} />
              {sc === 'c' && [0, 1].map((i) => (
                <g key={i} transform={`translate(${i ? 900 : 560},${1500 - bounce(t + i * 0.2, 30)}) rotate(${Math.sin(t * 4 + i) * 12})`}>
                  <rect x={-5} y={0} width={10} height={260} fill="#5A4030" /><g transform="translate(5,0)"><RSFlag t={t + i} w={150} h={100} /></g>
                </g>
              ))}
            </>}
          </Cam>
        </svg>
      )}
      {sc === 'r1a' && <CeuSolSul t={t} />}
      {sc === 'r1b' && <Planta t={t} />}
      {sc === 'b4' && <MapaRS t={t} />}
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {/* abertura: o nome da música grande sobre a primeira cena; depois o crédito */}
      {t < 4.8 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 330, textAlign: 'center', opacity: clamp((4.8 - t) / 0.4), fontFamily: FONT, fontWeight: 900, lineHeight: 0.98, transform: `rotate(-2deg) scale(${0.92 + 0.08 * easeOut(clamp(t / 0.5))})` }}>
          <div style={{ fontSize: 112, color: '#fff', WebkitTextStroke: '16px #0B1430', paintOrder: 'stroke fill' }}>CÉU, SOL, SUL,</div>
          <div style={{ fontSize: 112, color: MUST, WebkitTextStroke: '16px #0B1430', paintOrder: 'stroke fill' }}>TERRA E COR</div>
        </div>
      )}
      {t > 4.5 && t < 8.6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: Math.min(clamp((t - 4.5) / 0.3), clamp((8.6 - t) / 0.3)), fontFamily: FONT }}>
          <div style={{ display: 'inline-block', background: 'rgba(11,20,48,.85)', border: `4px solid ${MUST}`, borderRadius: 24, padding: '14px 30px' }}>
            <div style={{ fontWeight: 900, fontSize: 48, color: '#fff' }}>🎵 Leonardo</div>
            <div style={{ fontWeight: 700, fontSize: 28, color: MUST }}>Céu, Sol, Sul, Terra e Cor</div>
          </div>
        </div>
      )}
      <Letra t={t} />
      {t >= S.card && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 360, textAlign: 'center', transform: `scale(${pop(t, S.card, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(11,20,48,.92)', borderRadius: 34, padding: '26px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.12 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>QUAL MÚSICA TU QUER</div>
            <div style={{ fontSize: 50 }}>VER ANIMADA?</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="MÚSICA" tema="CÉU, SOL, SUL" cy={900} />
      <Audio src={staticFile('audio/m01_musica.mp3')} />
      <Sequence from={Math.round((SELO - 0.2) * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/latido_cusco2.wav')} volume={0.35} /></Sequence>
      <Sequence from={Math.round(SELO * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/carimbo.wav')} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
