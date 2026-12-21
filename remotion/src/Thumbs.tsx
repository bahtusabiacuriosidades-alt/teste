import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs, Expr } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { OldBall, BLUE } from './scenes/Gremio';
import { RED } from './scenes/Inter';
import { Guria, GuriaDefs } from './chars/Guria';
import { RSFlag, VERDE, VERMELHO, AMARELO } from './scenes/Farroupilha';
import { GuaibaWorld } from './scenes/Inter';
import { NoiteCauso } from './scenes/Causo';
import { DesertoWorld, AreiaVento } from './scenes/Deserto';
import { EstadioWorld } from './scenes/Estadio';
import { Passaro } from './scenes/Juventude';
import { PatioWorld } from './scenes/Expressoes';
import { Princesa, PrincesaDefs } from './chars/Princesa';
import { NatalWorld, Noel, GorroCusco } from './scenes/Natal';

/* Thumbnails do YouTube (1280×720, renderizar com --scale=1.5 → 1920×1080).
 * Estilo chamativo: texto gigante com contorno e degradê, personagem em close com cara de choque,
 * emojis, fundo colorido com brilho e borda neon. Só cores e nome dos clubes (sem escudo). */
const W = 1280, H = 720;
const EMOJI = '"Noto Color Emoji", sans-serif';

type Theme = { bg1: string; bg2: string; stripes: string[]; neon: string; g1: [string, string]; g2: [string, string] };

const Bg: React.FC<{ th: Theme }> = ({ th }) => (
  <g>
    <defs>
      <radialGradient id="tbBg" cx="62%" cy="45%" r="80%">
        <stop offset="0" stopColor={th.bg1} />
        <stop offset="1" stopColor={th.bg2} />
      </radialGradient>
      <filter id="tbBlur"><feGaussianBlur stdDeviation="14" /></filter>
      <filter id="tbGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      <filter id="tbShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.55" /></filter>
    </defs>
    <rect width={W} height={H} fill="url(#tbBg)" />
    {/* listras desfocadas (as cores do clube) */}
    <g filter="url(#tbBlur)" opacity={0.55}>
      {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-200 + i * 110} y={-200} width={46} height={1200} fill={th.stripes[i % th.stripes.length]} transform={`rotate(16 ${W / 2} ${H / 2})`} />)}
    </g>
    {/* luzes de estádio */}
    {[[180, 90], [520, 60], [880, 80], [1180, 110]].map(([x, y], i) => (
      <g key={i} filter="url(#tbBlur)"><circle cx={x} cy={y} r={70} fill="#fff" opacity={0.35} /></g>
    ))}
    {/* faíscas */}
    {Array.from({ length: 26 }).map((_, i) => {
      const x = (i * 197) % W, y = (i * 131) % H, r = 2 + (i % 4);
      return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.5} />;
    })}
  </g>
);

const BigWord: React.FC<{ text: string; x: number; y: number; size: number; grad: [string, string]; id: string; rot?: number; stroke?: number }> = ({ text, x, y, size, grad, id, rot = -5, stroke = 22 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} filter="url(#tbShadow)">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.1" stopColor={grad[0]} />
        <stop offset="0.9" stopColor={grad[1]} />
      </linearGradient>
    </defs>
    <text x={0} y={0} fontFamily="Montserrat" fontWeight={900} fontSize={size} fill="#0B0B12" stroke="#0B0B12" strokeWidth={stroke + 10} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{text}</text>
    <text x={0} y={0} fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={`url(#${id})`} stroke="#fff" strokeWidth={stroke * 0.45} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{text}</text>
    <text x={0} y={-size * 0.04} fontFamily="Montserrat" fontWeight={900} fontSize={size} fill="rgba(255,255,255,.18)" letterSpacing={-2} clipPath="none">{text}</text>
  </g>
);

const Emo: React.FC<{ e: string; x: number; y: number; s: number; r?: number }> = ({ e, x, y, s, r = 0 }) => (
  <text x={x} y={y} fontFamily={EMOJI} fontSize={s} textAnchor="middle" transform={`rotate(${r} ${x} ${y})`} filter="url(#tbShadow)">{e}</text>
);

const Neon: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <rect x={10} y={10} width={W - 20} height={H - 20} rx={26} fill="none" stroke={c} strokeWidth={10} filter="url(#tbGlow)" />
    <rect x={10} y={10} width={W - 20} height={H - 20} rx={26} fill="none" stroke="#fff" strokeWidth={3} opacity={0.8} />
  </g>
);

/* Lauro em close (cabeça + tronco), olhando assustado */
const LauroClose: React.FC<{ x: number; expr: Expr; scarf?: 'gremio' | 'inter'; arm?: React.ComponentProps<typeof Lauro>['arm'] }> = ({ x, expr, scarf, arm = 'down' }) => (
  <g transform={`translate(${x},${H + 1000}) scale(0.98)`} filter="url(#tbShadow)">
    <Lauro t={1.0} talk={0.95} expr={expr} arm={arm} scarf={scarf ?? false} browBoost={-6} shadow={false} />
  </g>
);

const GREMIO: Theme = { bg1: '#2BB3FF', bg2: '#06243F', stripes: [BLUE, '#111', '#F4F4F4'], neon: '#3EC5FF', g1: ['#7FE3FF', '#0D80BF'], g2: ['#FFE45C', '#FF8A00'] };
const INTER: Theme = { bg1: '#FF5A4A', bg2: '#3A0606', stripes: [RED, '#F4F4F4'], neon: '#FF4A3D', g1: ['#FFFFFF', '#FF6B5E'], g2: ['#FFE45C', '#FF8A00'] };

export const ThumbGremio: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <LauroDefs />
      <CuscoDefs />
      <Bg th={GREMIO} />
      {/* bola estourando atrás do texto */}
      <g transform="translate(700,470) scale(0.95) rotate(-10)"><OldBall t={0} deflate={0.35} burst={0.25} /></g>
      <LauroClose x={1040} expr="shock" scarf="gremio" />
      <BigWord text="A BOLA" x={40} y={210} size={150} grad={GREMIO.g1} id="g1" />
      <BigWord text="FUROU!" x={60} y={380} size={190} grad={GREMIO.g2} id="g2" rot={-5} />
      {/* faixa de baixo */}
      <g transform="translate(70,470) rotate(-3)" filter="url(#tbShadow)">
        <rect x={0} y={0} width={560} height={92} rx={18} fill="#0B0B12" />
        <rect x={6} y={6} width={548} height={80} rx={14} fill={BLUE} />
        <text x={280} y={62} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#fff">E NASCEU O GRÊMIO</text>
      </g>
      <Emo e="😱" x={790} y={130} s={110} r={10} />
      <Emo e="⚽" x={600} y={640} s={90} r={-12} />
      <Emo e="🏆" x={120} y={660} s={90} r={-8} />
      <Emo e="🤯" x={1190} y={110} s={80} r={14} />
      <Neon c={GREMIO.neon} />
    </svg>
  </AbsoluteFill>
);

export const ThumbInter: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <LauroDefs />
      <PiaDefs />
      <CuscoDefs />
      <Bg th={INTER} />
      {/* taça brilhando atrás */}
      <LauroClose x={1070} expr="delight" scarf="inter" />
      {/* Piá chocado, menor, na frente à esquerda do Lauro */}
      <g transform={`translate(800,${H + 420}) scale(-0.74,0.74)`} filter="url(#tbShadow)">
        <Pia t={1.0} talk={0.9} expr="shock" arms="down" shadow={false} gaze={1} />
      </g>
      <BigWord text="DE 10×0" x={40} y={200} size={140} grad={INTER.g1} id="i1" />
      <BigWord text="A CAMPEÃO" x={40} y={350} size={128} grad={INTER.g2} id="i2" />
      <BigWord text="DO MUNDO!" x={60} y={490} size={128} grad={INTER.g2} id="i3" rot={-4} />
      <g transform="translate(70,540) rotate(-3)" filter="url(#tbShadow)">
        <rect x={0} y={0} width={520} height={92} rx={18} fill="#0B0B12" />
        <rect x={6} y={6} width={508} height={80} rx={14} fill={RED} />
        <text x={260} y={62} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#fff">A HISTÓRIA DO INTER</text>
      </g>
      <Emo e="😱" x={690} y={110} s={100} r={-10} />
      <Emo e="🔥" x={1200} y={100} s={80} r={12} />
      <Emo e="🏆" x={660} y={680} s={96} r={10} />
      <Neon c={INTER.neon} />
    </svg>
  </AbsoluteFill>
);

const FARRO: Theme = { bg1: '#3FBF6A', bg2: '#062A12', stripes: [VERDE, VERMELHO, AMARELO], neon: '#F2C230', g1: ['#FFFFFF', '#A8F0B8'], g2: ['#FFE45C', '#FF8A00'] };

export const ThumbFarroupilha: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <LauroDefs />
      <GuriaDefs />
      <Bg th={FARRO} />
      {/* bandeira rio-grandense tremulando atrás */}
      <g transform="translate(560,250) rotate(-8) scale(1.05)" filter="url(#tbShadow)"><RSFlag t={1.3} w={300} h={200} /></g>
      <LauroClose x={1070} expr="shock" />
      <g transform={`translate(800,${H + 430}) scale(-0.78,0.78)`} filter="url(#tbShadow)">
        <Guria t={1.0} talk={0.9} expr="shock" arms="down" shadow={false} gaze={1} />
      </g>
      <BigWord text="O RS JÁ" x={40} y={190} size={150} grad={FARRO.g1} id="f1" />
      <BigWord text="FOI UM" x={50} y={350} size={150} grad={FARRO.g2} id="f2" />
      <BigWord text="PAÍS?!" x={60} y={520} size={170} grad={FARRO.g2} id="f3" rot={-4} />
      <g transform="translate(70,575) rotate(-3)" filter="url(#tbShadow)">
        <rect x={0} y={0} width={600} height={86} rx={18} fill="#0B0B12" />
        <rect x={6} y={6} width={588} height={74} rx={14} fill={VERDE} />
        <text x={300} y={56} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={36} fill="#fff">REVOLUÇÃO FARROUPILHA</text>
      </g>
      <Emo e="😱" x={1190} y={560} s={100} r={-10} />
      <Emo e="🐎" x={1200} y={100} s={80} r={12} />
      <Emo e="⛵" x={650} y={680} s={86} r={10} />
      <Neon c={FARRO.neon} />
    </svg>
  </AbsoluteFill>
);

/* ---------- Capa de Reels (1080×1920) do #005 Inter ----------
 * Inspirada no clima de "papel de parede": noite, vermelho com brilho, faíscas, estádio iluminado embaixo.
 * Sem escudo e sem logo: só o nome e as cores. Texto importante entre y≈300 e y≈1600 (corte 4:5/3:4 do perfil). */
const RW = 1080, RH = 1920;
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
export const ReelInter: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
      <LauroDefs />
      <PiaDefs />
      <defs>
        <radialGradient id="riBg" cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor="#7A0A0A" />
          <stop offset="0.45" stopColor="#2E0303" />
          <stop offset="1" stopColor="#060000" />
        </radialGradient>
        <radialGradient id="riGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FF3B30" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FF3B30" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="riTitle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFC9C4" />
        </linearGradient>
        <filter id="riBlur"><feGaussianBlur stdDeviation="18" /></filter>
        <filter id="riSoft"><feGaussianBlur stdDeviation="4" /></filter>
        <filter id="riGlowF" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="riSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity="0.7" /></filter>
      </defs>
      <rect width={RW} height={RH} fill="url(#riBg)" />
      {/* faixas de luz diagonais */}
      <g filter="url(#riBlur)" opacity={0.55}>
        {[[-200, 200, 18], [700, 120, -22], [-100, 1100, 12], [800, 1000, -14]].map(([x, y, r], i) => (
          <rect key={i} x={x} y={y} width={700} height={50} fill="#FF2A1A" transform={`rotate(${r} ${x + 350} ${y + 25})`} />
        ))}
      </g>
      {/* luzes da cidade (bokeh) */}
      {Array.from({ length: 160 }).map((_, i) => {
        const x = rnd(i) * RW, y = 1050 + rnd(i + 99) * 380;
        return <circle key={i} cx={x} cy={y} r={1.5 + rnd(i + 7) * 3} fill={rnd(i + 3) > 0.7 ? '#FFD9A0' : '#FF6A50'} opacity={0.35 + rnd(i + 5) * 0.5} />;
      })}
      {/* brilho central */}
      <circle cx={540} cy={560} r={520} fill="url(#riGlow)" opacity={0.55} />
      {/* estádio iluminado embaixo (genérico, oval com pilares) */}
      <g transform="translate(540,1610)">
        <ellipse cx={0} cy={40} rx={560} ry={200} fill="#140000" />
        {Array.from({ length: 46 }).map((_, i) => {
          const a = (i / 46) * Math.PI * 2;
          const x = Math.cos(a) * 500, y = Math.sin(a) * 170;
          if (y < -40) return null;
          return <rect key={i} x={x - 9} y={y - 20} width={18} height={150 + y * 0.25} fill={i % 2 ? '#B3121A' : '#8A0C12'} />;
        })}
        <ellipse cx={0} cy={-10} rx={430} ry={120} fill="#2A0606" />
        <ellipse cx={0} cy={-10} rx={330} ry={82} fill="#3F7A2E" />
        <ellipse cx={0} cy={-10} rx={430} ry={120} fill="none" stroke="#FFF4E6" strokeWidth={14} filter="url(#riGlowF)" />
        <ellipse cx={0} cy={-10} rx={455} ry={130} fill="none" stroke="#FF5A40" strokeWidth={6} filter="url(#riSoft)" opacity={0.8} />
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 430} cy={-10 + Math.sin(a) * 120} r={10} fill="#FFF8E8" filter="url(#riSoft)" />;
        })}
      </g>
      {/* faíscas */}
      {Array.from({ length: 70 }).map((_, i) => {
        const x = rnd(i + 300) * RW, y = rnd(i + 400) * 1500;
        return <rect key={i} x={x} y={y} width={4 + rnd(i) * 8} height={2 + rnd(i + 1) * 4} fill={rnd(i + 2) > 0.5 ? '#FF8A6A' : '#FFE0C8'} opacity={0.4 + rnd(i + 3) * 0.6} transform={`rotate(${rnd(i + 4) * 360} ${x} ${y})`} />;
      })}
      {/* Lauro e Piá */}
      <g transform="translate(370,1640) scale(0.4)" filter="url(#riSh)">
        <Lauro t={1.0} talk={0.7} expr="delight" arm="pointUp" scarf="inter" shadow={false} cuiaRaise={1} />
      </g>
      <g transform="translate(760,1650) scale(-0.44,0.44)" filter="url(#riSh)">
        <Pia t={1.2} talk={0.8} expr="shock" arms="down" shadow={false} gaze={1} />
      </g>
      {/* título */}
      <g transform="translate(540,0)" textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <text x={0} y={390} fontSize={84} fill="#FFFFFF" letterSpacing={6} filter="url(#riGlowF)" opacity={0.95}>A HISTÓRIA DO</text>
        <g filter="url(#riSh)">
          <text x={0} y={660} fontSize={300} fill="#1A0000" stroke="#1A0000" strokeWidth={36} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-8}>INTER</text>
        </g>
        <text x={0} y={660} fontSize={300} fill="#FF2A1A" opacity={0.85} filter="url(#riBlur)" letterSpacing={-8}>INTER</text>
        <text x={0} y={660} fontSize={300} fill="url(#riTitle)" stroke="#FF3B30" strokeWidth={8} paintOrder="stroke" letterSpacing={-8}>INTER</text>
        <g transform="translate(0,770)">
          <rect x={-400} y={-52} width={800} height={96} rx={48} fill="#D9A021" stroke="#1A0000" strokeWidth={6} />
          <text x={0} y={14} fontSize={42} fill="#1E1B18">DE 1909 AO TOPO DO MUNDO</text>
        </g>
      </g>
      <text x={130} y={1000} fontFamily='"Noto Color Emoji"' fontSize={90} transform="rotate(-12 130 1000)">🔥</text>
      <text x={915} y={1010} fontFamily='"Noto Color Emoji"' fontSize={100} transform="rotate(10 915 1010)">😱</text>
    </svg>
  </AbsoluteFill>
);

/* #007 Caxias do Sul: roxo-uva com verde de parreiral */
const CAXIAS: Theme = { bg1: '#9A4DC0', bg2: '#1E0A2A', stripes: ['#5B2A6E', '#5C8A34', '#D9A021'], neon: '#B57BFF', g1: ['#FFFFFF', '#E3C8FF'], g2: ['#FFE45C', '#FF8A00'] };

export const ThumbCaxias: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <LauroDefs />
      <PiaDefs />
      <Bg th={CAXIAS} />
      {/* placa de estrada de madeira */}
      <LauroClose x={1070} expr="shock" />
      <g transform={`translate(1110,${H + 470}) scale(-0.74,0.74)`} filter="url(#tbShadow)">
        <Pia t={1.0} talk={0.9} expr="laugh" arms="down" shadow={false} gaze={1} />
      </g>
      <BigWord text="CAXIAS" x={40} y={190} size={160} grad={CAXIAS.g1} id="c1" />
      <BigWord text="JÁ TEVE" x={50} y={350} size={140} grad={CAXIAS.g2} id="c2" />
      <BigWord text="OUTRO NOME?!" x={50} y={500} size={96} grad={CAXIAS.g2} id="c3" rot={-4} />
      <g transform="translate(70,560) rotate(-3)" filter="url(#tbShadow)">
        <rect x={0} y={0} width={560} height={120} rx={12} fill="#9A6A3A" stroke="#5A3A20" strokeWidth={8} />
        <rect x={10} y={40} width={540} height={4} fill="#7A4E26" opacity={0.6} />
        <rect x={10} y={80} width={540} height={4} fill="#7A4E26" opacity={0.6} />
        <text x={280} y={78} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#2A1A0A">CAMPO DOS BUGRES</text>
      </g>
      <Emo e="😱" x={1000} y={600} s={90} r={-10} />
      <Emo e="🍇" x={1200} y={100} s={86} r={12} />
      <Emo e="❄️" x={690} y={600} s={70} r={10} />
      <Neon c={CAXIAS.neon} />
    </svg>
  </AbsoluteFill>
);

/* Capa de Reels do #008 (bah e capaz), simples, no cenário 2D do vídeo */
export const Reel08: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
      <LauroDefs />
      <GuriaDefs />
      <CuscoDefs />
      <defs>
        <filter id="r8Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
        <linearGradient id="r8T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#FFE45C" /><stop offset="0.9" stopColor="#FF8A00" /></linearGradient>
      </defs>
      <GuaibaWorld t={1} flags="rs" />
      <rect width={RW} height={RH} fill="rgba(0,0,0,.18)" />
      <g transform="translate(330,1700) scale(0.46)" filter="url(#r8Sh)">
        <Lauro t={1.0} talk={0.8} expr="delight" arm="wave" shadow={false} />
      </g>
      <g transform="translate(790,1705) scale(-0.46,0.46)" filter="url(#r8Sh)">
        <Guria t={1.2} talk={0.8} expr="shock" arms="shrug" shadow={false} gaze={1} />
      </g>
      <g transform="translate(560,1712) scale(0.5)"><CuscoSit t={1} chew={false} tiltHead={-16} /></g>
      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <g transform="translate(540,330)">
          <rect x={-330} y={-62} width={660} height={92} rx={46} fill="rgba(20,16,12,.9)" stroke="#D9A021" strokeWidth={5} />
          <text x={0} y={2} fontSize={48} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform="translate(540,640) rotate(-5)" filter="url(#r8Sh)">
          <text x={0} y={0} fontSize={290} fill="#1A1208" stroke="#1A1208" strokeWidth={40} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-6}>BAH!</text>
          <text x={0} y={0} fontSize={290} fill="url(#r8T)" stroke="#fff" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-6}>BAH!</text>
        </g>
        <g transform="translate(540,800)" filter="url(#r8Sh)">
          <rect x={-460} y={-62} width={920} height={100} rx={50} fill="#D9A021" stroke="#1A1208" strokeWidth={6} />
          <text x={0} y={8} fontSize={50} fill="#1E1B18">UM BAH, MIL SIGNIFICADOS</text>
        </g>
      </g>
      {[['🤩', 110, 470, -12], ['😞', 975, 430, 10], ['😤', 170, 980, 8], ['😂', 910, 990, -10]].map(([e, x, y, r], i) => (
        <text key={i} x={x as number} y={y as number} fontFamily='"Noto Color Emoji"' fontSize={100} textAnchor="middle" transform={`rotate(${r} ${x} ${y})`} filter="url(#r8Sh)">{e}</text>
      ))}
    </svg>
  </AbsoluteFill>
);

/* Capa de Reels do #010 (Porto Alegre e as enchentes): tom sóbrio, sem emoji de riso */
export const Reel10: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
      <LauroDefs />
      <GuriaDefs />
      <defs>
        <filter id="r10Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
        <linearGradient id="r10T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#FFFFFF" /><stop offset="0.9" stopColor="#9FD0FF" /></linearGradient>
      </defs>
      <GuaibaWorld t={1} flags="rs" />
      <rect width={RW} height={RH} fill="rgba(14,22,38,.45)" />
      {Array.from({ length: 70 }).map((_, i) => {
        const x = (i * 157.3) % RW, y = (i * 263.7) % RH;
        return <line key={i} x1={x} y1={y} x2={x - 12} y2={y + 46} stroke="#C9D6E6" strokeWidth={3} strokeLinecap="round" opacity={0.35} />;
      })}
      {/* régua do Guaíba */}
      <g transform="translate(975,1660)" filter="url(#r10Sh)" fontFamily="Montserrat" fontWeight={900}>
        <rect x={-50} y={-420} width={100} height={420} fill="#fff" stroke="#1E1B18" strokeWidth={6} />
        <rect x={-44} y={-5.33 * 60} width={88} height={5.33 * 60 - 4} fill="#2F5F8C" />
        <line x1={-80} y1={-360} x2={70} y2={-360} stroke="#2E7D32" strokeWidth={10} />
        <text x={-90} y={-350} textAnchor="end" fontSize={34} fill="#fff" stroke="#0B0B12" strokeWidth={8} paintOrder="stroke">6 m</text>
        <line x1={-80} y1={-5.33 * 60} x2={70} y2={-5.33 * 60} stroke="#C62828" strokeWidth={8} />
        <text x={-90} y={-5.33 * 60 + 12} textAnchor="end" fontSize={34} fill="#fff" stroke="#0B0B12" strokeWidth={8} paintOrder="stroke">5,33</text>
      </g>
      <g transform="translate(300,1710) scale(0.4)" filter="url(#r10Sh)">
        <Lauro t={1.0} talk={0.5} expr="stern" arm="down" shadow={false} />
      </g>
      <g transform="translate(640,1712) scale(-0.42,0.42)" filter="url(#r10Sh)">
        <Guria t={1.2} talk={0.6} expr="shock" arms="down" shadow={false} gaze={1} />
      </g>
      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <g transform="translate(540,330)">
          <rect x={-330} y={-62} width={660} height={92} rx={46} fill="rgba(20,16,12,.9)" stroke="#D9A021" strokeWidth={5} />
          <text x={0} y={2} fontSize={48} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform="translate(540,470)" filter="url(#r10Sh)">
          <text x={0} y={0} fontSize={92} fill="#fff" stroke="#0B0B12" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">🌊 PORTO ALEGRE</text>
        </g>
        <g transform="translate(540,630) rotate(-3)" filter="url(#r10Sh)">
          <text x={0} y={0} fontSize={135} fill="#0B0B12" stroke="#0B0B12" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>POR QUE</text>
          <text x={0} y={0} fontSize={135} fill="url(#r10T)" stroke="#fff" strokeWidth={6} paintOrder="stroke" letterSpacing={-4}>POR QUE</text>
          <text x={0} y={135} fontSize={135} fill="#0B0B12" stroke="#0B0B12" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>ALAGOU?</text>
          <text x={0} y={135} fontSize={135} fill="url(#r10T)" stroke="#fff" strokeWidth={6} paintOrder="stroke" letterSpacing={-4}>ALAGOU?</text>
        </g>
        <g transform="translate(540,890)" filter="url(#r10Sh)">
          <rect x={-330} y={-58} width={660} height={96} rx={48} fill="#D9A021" stroke="#1A1208" strokeWidth={6} />
          <text x={0} y={10} fontSize={46} fill="#1E1B18">O QUE FALHOU EM 2024</text>
        </g>
      </g>
    </svg>
  </AbsoluteFill>
);

/* Capa do Reels #013 — Gre-Nal na última rodada. Só cores dos clubes (azul × vermelho), sem escudo. */
export const Reel13: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
      <LauroDefs />
      <PiaDefs />
      <CuscoDefs />
      <defs>
        <filter id="r13Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
        <linearGradient id="r13A" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1E88E5" stopOpacity="0.72" /><stop offset="0.5" stopColor="#1E88E5" stopOpacity="0" /></linearGradient>
        <linearGradient id="r13V" x1="0" y1="0" x2="1" y2="0"><stop offset="0.5" stopColor="#D32F2F" stopOpacity="0" /><stop offset="1" stopColor="#D32F2F" stopOpacity="0.72" /></linearGradient>
        <linearGradient id="r13T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#FFF6D6" /><stop offset="0.9" stopColor="#FFC93C" /></linearGradient>
      </defs>
      <GuaibaWorld t={1} flags="rs" />
      <rect width={RW} height={RH} fill="rgba(10,8,20,.35)" />
      <rect width={RW} height={RH} fill="url(#r13A)" />
      <rect width={RW} height={RH} fill="url(#r13V)" />
      <g transform="translate(290,1720) scale(0.42)" filter="url(#r13Sh)">
        <Lauro t={1.0} talk={0.7} expr="shock" arm="pointSide" shadow={false} />
      </g>
      <g transform="translate(800,1722) scale(-0.44,0.44)" filter="url(#r13Sh)">
        <Pia t={1.2} talk={0.8} expr="shock" arms="shrug" shadow={false} gaze={1} />
      </g>
      <g transform="translate(560,1720) scale(0.46)" filter="url(#r13Sh)">
        <CuscoSit t={0.4} chew={false} tiltHead={-16} />
      </g>
      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <g transform="translate(540,330)">
          <rect x={-330} y={-62} width={660} height={92} rx={46} fill="rgba(20,16,12,.9)" stroke="#D9A021" strokeWidth={5} />
          <text x={0} y={2} fontSize={48} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform="translate(540,480)" filter="url(#r13Sh)">
          <text x={-40} y={0} textAnchor="end" fontSize={96} fill="#fff" stroke="#0B3D91" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">GRÊMIO</text>
          <text x={0} y={-6} fontSize={64} fill="#FFE27A" stroke="#0B0B12" strokeWidth={12} paintOrder="stroke">×</text>
          <text x={40} y={0} textAnchor="start" fontSize={96} fill="#fff" stroke="#8E0000" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">INTER</text>
        </g>
        <g transform="translate(540,660) rotate(-3)" filter="url(#r13Sh)">
          {['OS DOIS', 'PODEM CAIR?'].map((s, i) => (
            <g key={s}>
              <text x={0} y={i * 150} fontSize={i ? 128 : 150} fill="#0B0B12" stroke="#0B0B12" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>{s}</text>
              <text x={0} y={i * 150} fontSize={i ? 128 : 150} fill="url(#r13T)" stroke="#fff" strokeWidth={6} paintOrder="stroke" letterSpacing={-4}>{s}</text>
            </g>
          ))}
        </g>
        <g transform="translate(540,950)" filter="url(#r13Sh)">
          <rect x={-310} y={-58} width={620} height={96} rx={48} fill="#C62828" stroke="#fff" strokeWidth={6} />
          <text x={0} y={10} fontSize={48} fill="#fff">🌙 HOJE · 21h30</text>
        </g>
      </g>
    </svg>
  </AbsoluteFill>
);

/* Capa do Reels #012 — Domingo de Causo: O Negrinho do Pastoreio. Clima de medo pela atmosfera
   (noite, névoa, luzinhas no campo, silhueta do cavaleiro na lua), sem mostrar o menino nem violência. */
export const Reel12: React.FC = () => {
  const luz = Array.from({ length: 34 }).map((_, i) => ({ x: (i * 211.7) % RW, y: 1215 + ((i * 97.3) % 150), r: 4 + (i % 4) * 2 }));
  const titulo = (txt: string, y: number, size: number) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FF1E2D" opacity={1} filter="url(#r12Glow)" stroke="#FF1E2D" strokeWidth={14} letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#0B0B12" stroke="#0B0B12" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="url(#r12T)" stroke="#3A0008" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs />
        <GuriaDefs />
        <PiaDefs />
        <CuscoDefs />
        <defs>
          <filter id="r12Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.7" /></filter>
          <filter id="r12Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <filter id="r12Luz" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="6" /></filter>
          <linearGradient id="r12T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#F3E3C0" /><stop offset="1" stopColor="#C9A66B" /></linearGradient>
          <radialGradient id="r12Vin" cx="50%" cy="52%" r="70%"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
          <linearGradient id="r12Nevoa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9AA6C8" stopOpacity="0" /><stop offset="0.5" stopColor="#9AA6C8" stopOpacity="0.28" /><stop offset="1" stopColor="#9AA6C8" stopOpacity="0" /></linearGradient>
        </defs>
        <NoiteCauso t={2.2} cenario="campo" fogoX={540} />
        {/* noite mais pesada, puxada pro vermelho */}
        <rect width={RW} height={RH} fill="#12020A" opacity={0.5} />
        <circle cx={324} cy={1117} r={192} fill="#C0141E" opacity={0.42} />
        <circle cx={324} cy={1117} r={420} fill="#C0141E" opacity={0.12} filter="url(#r12Glow)" />
        {/* cavaleiro em silhueta cruzando a lua */}
        <g transform="translate(330,1262) scale(1.1)" fill="#020306">
          <ellipse cx={0} cy={-62} rx={62} ry={26} />
          <path d="M48,-74 L82,-122 L100,-116 L106,-96 L92,-88 L70,-60 Z" />
          <path d="M-60,-70 Q-90,-44 -80,-10" stroke="#020306" strokeWidth={9} fill="none" />
          {[-44, -28, 30, 46].map((lx, j) => <rect key={j} x={lx - 5} y={-46} width={10} height={46} />)}
          <path d="M-8,-84 L14,-84 L18,-128 L4,-136 L-10,-128 Z" />
          <circle cx={6} cy={-148} r={13} />
          <path d="M-12,-158 L24,-158 L16,-168 L-4,-168 Z" />
        </g>
        {/* névoa rasteira */}
        <rect x={0} y={1150} width={RW} height={300} fill="url(#r12Nevoa)" />
        {/* luzinhas no campo */}
        {luz.map((l, i) => (
          <g key={i}>
            <circle cx={l.x} cy={l.y} r={l.r * 3.2} fill="#FFC24A" opacity={0.35} filter="url(#r12Luz)" />
            <circle cx={l.x} cy={l.y} r={l.r * 0.7} fill="#FFF3C4" />
          </g>
        ))}
        {/* turma na beira do fogo */}
        <g transform="translate(150,1905) scale(0.37)" filter="url(#r12Sh)">
          <Lauro t={1.3} talk={0.4} expr="squint" arm="pointSide" shadow={false} />
        </g>
        <g transform="translate(600,1905) scale(-0.38,0.38)" filter="url(#r12Sh)">
          <Guria t={1.1} talk={0.7} expr="shock" arms="down" shadow={false} gaze={1} />
        </g>
        <g transform="translate(790,1905) scale(-0.38,0.38)" filter="url(#r12Sh)">
          <Pia t={1.4} talk={0.8} expr="shock" arms="shrug" shadow={false} gaze={1} />
        </g>
        <g transform="translate(960,1900) scale(0.4)" filter="url(#r12Sh)">
          <CuscoSit t={0.4} chew={false} tiltHead={-18} />
        </g>
        <rect width={RW} height={RH} fill="url(#r12Vin)" />
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,330)" filter="url(#r12Sh)">
            <rect x={-310} y={-60} width={620} height={90} rx={45} fill="rgba(20,4,6,.92)" stroke="#E0202A" strokeWidth={5} />
            <text x={0} y={2} fontSize={46} fill="#fff">🔥 DOMINGO DE CAUSO</text>
          </g>
          <g transform="translate(540,505) rotate(-2)">
            {titulo('ELE AINDA', 0, 128)}
            {titulo('ANDA PELO', 132, 128)}
            {titulo('CAMPO…', 264, 150)}
          </g>
          <g transform="translate(540,900)" filter="url(#r12Sh)">
            <rect x={-470} y={-56} width={940} height={92} rx={46} fill="#D9A021" stroke="#1A1208" strokeWidth={6} />
            <text x={0} y={8} fontSize={36} fill="#1E1B18">🕯️ A LENDA DO NEGRINHO DO PASTOREIO</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* Estancieiro (vilão da lenda do Negrinho), meio corpo, iluminado de baixo pelo fogo. Origem: centro do queixo. */
const Estancieiro: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="esPele" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#F08A3C" /><stop offset="0.45" stopColor="#A9653F" /><stop offset="1" stopColor="#3E2418" /></linearGradient>
      <linearGradient id="esCasaco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1A1512" /><stop offset="0.7" stopColor="#2C211B" /><stop offset="1" stopColor="#6A3A1E" /></linearGradient>
      <linearGradient id="esAro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF8A2A" stopOpacity="0" /><stop offset="1" stopColor="#FF8A2A" stopOpacity="0.55" /></linearGradient>
    </defs>
    {/* ombros e casaco */}
    <path d="M-340,620 Q-335,210 -120,120 L120,120 Q335,210 340,620 Z" fill="url(#esCasaco)" />
    <path d="M-340,620 Q-335,210 -120,120 L120,120 Q335,210 340,620 Z" fill="url(#esAro)" />
    <path d="M-62,118 L0,290 L62,118 Z" fill="#E9DCC8" />
    {[-1, 1].map((k) => <circle key={k} cx={k * 150} cy={400} r={11} fill="#C9A24A" />)}
    {/* pescoço curto e grosso */}
    <path d="M-70,60 L-78,135 Q0,160 78,135 L70,60 Z" fill="#5A3322" />
    {/* lenço vermelho */}
    <path d="M-100,118 Q0,170 100,118 L66,172 Q0,205 -66,172 Z" fill="#9E1622" />
    <path d="M-22,172 L-55,290 L0,250 L48,295 L22,172 Z" fill="#7E0F18" />
    {/* cabeça: queixo largo */}
    <ellipse cx={-122} cy={-30} rx={20} ry={36} fill="#6B3C26" />
    <ellipse cx={122} cy={-30} rx={20} ry={36} fill="#6B3C26" />
    <path d="M-112,-125 Q-126,-20 -104,50 Q-66,124 0,130 Q66,124 104,50 Q126,-20 112,-125 Q0,-175 -112,-125 Z" fill="url(#esPele)" />
    {/* costeletas e barba por fazer */}
    <path d="M-112,-112 L-100,-112 L-98,-10 L-110,-24 Z M112,-112 L100,-112 L98,-10 L110,-24 Z" fill="#1A100B" opacity={0.85} />
    <path d="M-100,20 Q-66,118 0,124 Q66,118 100,20 Q70,70 0,74 Q-70,70 -100,20 Z" fill="#1A100B" opacity={0.35} />
    {/* sombras do rosto */}
    <path d="M-70,0 Q-60,40 -40,52" stroke="#5A2E1C" strokeWidth={5} fill="none" opacity={0.7} />
    <path d="M70,0 Q60,40 40,52" stroke="#5A2E1C" strokeWidth={5} fill="none" opacity={0.7} />
    <path d="M-80,-20 Q-60,-6 -40,-12 M80,-20 Q60,-6 40,-12" stroke="#5A2E1C" strokeWidth={4} fill="none" opacity={0.6} />
    {/* olhos fundos e sobrancelhas de raiva */}
    <ellipse cx={-48} cy={-55} rx={34} ry={20} fill="#140A06" />
    <ellipse cx={48} cy={-55} rx={34} ry={20} fill="#140A06" />
    <ellipse cx={-44} cy={-52} rx={14} ry={7} fill="#F3E2C4" />
    <ellipse cx={44} cy={-52} rx={14} ry={7} fill="#F3E2C4" />
    <circle cx={-40} cy={-52} r={5} fill="#120806" />
    <circle cx={40} cy={-52} r={5} fill="#120806" />
    <path d="M-92,-98 L-12,-66 L-14,-52 L-96,-80 Z" fill="#0F0B09" />
    <path d="M92,-98 L12,-66 L14,-52 L96,-80 Z" fill="#0F0B09" />
    <path d="M-14,-62 L-8,-80 M14,-62 L8,-80" stroke="#3A2015" strokeWidth={5} />
    {/* nariz */}
    <path d="M-6,-45 Q-26,15 -30,22 Q0,36 30,22 Q26,15 6,-45" fill="#B8714A" />
    {/* bigode e boca brava */}
    <path d="M-12,38 Q-75,25 -125,70 Q-135,80 -118,74 Q-70,52 -10,60 Z M12,38 Q75,25 125,70 Q135,80 118,74 Q70,52 10,60 Z" fill="#100B08" />
    <path d="M-52,96 Q0,62 52,96 Q30,92 0,90 Q-30,92 -52,96 Z" fill="#2A0D08" />
    <path d="M-38,86 Q0,68 38,86 L34,90 Q0,78 -34,90 Z" fill="#E8DCC6" />
    {[-20, 0, 20].map((x) => <line key={x} x1={x} y1={74 + Math.abs(x) * 0.3} x2={x} y2={84 + Math.abs(x) * 0.2} stroke="#5A3A2A" strokeWidth={2} />)}
    {/* chapéu */}
    <path d="M-80,-165 Q-78,-250 0,-252 Q78,-250 80,-165 Z" fill="#0D0B0A" />
    <rect x={-80} y={-180} width={160} height={18} fill="#4A1C12" />
    <ellipse cx={0} cy={-162} rx={235} ry={42} fill="#0D0B0A" />
    <ellipse cx={0} cy={-150} rx={235} ry={18} fill="#2A1A10" opacity={0.6} />
  </g>
);

/* Capa do Reels #012 (versão 2, escolhida pelo usuário): o estancieiro bravo em primeiro plano, de costas pra lua
   vermelha; lá atrás, o cavaleiro com as luzinhas. Nada de sofrimento na tela. */
export const Reel12b: React.FC = () => {
  const luz = Array.from({ length: 30 }).map((_, i) => ({ x: (i * 131.7) % 640, y: 1200 + ((i * 97.3) % 170), r: 4 + (i % 4) * 2 }));
  const titulo = (txt: string, y: number, size: number) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FF1E2D" stroke="#FF1E2D" strokeWidth={14} filter="url(#r12Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#0B0B12" stroke="#0B0B12" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="url(#r12T)" stroke="#3A0008" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <defs>
          <filter id="r12Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.7" /></filter>
          <filter id="r12Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <filter id="r12Luz" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="6" /></filter>
          <linearGradient id="r12T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#F3E3C0" /><stop offset="1" stopColor="#C9A66B" /></linearGradient>
          <radialGradient id="r12Vin" cx="50%" cy="52%" r="70%"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
          <linearGradient id="r12Nevoa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9AA6C8" stopOpacity="0" /><stop offset="0.5" stopColor="#9AA6C8" stopOpacity="0.28" /><stop offset="1" stopColor="#9AA6C8" stopOpacity="0" /></linearGradient>
          <radialGradient id="r12Fogo" cx="50%" cy="100%" r="60%"><stop offset="0" stopColor="#FF7A1A" stopOpacity="0.55" /><stop offset="1" stopColor="#FF7A1A" stopOpacity="0" /></radialGradient>
        </defs>
        <NoiteCauso t={2.2} cenario="campo" fogoX={790} />
        <rect width={RW} height={RH} fill="#12020A" opacity={0.5} />
        <circle cx={324} cy={1117} r={192} fill="#C0141E" opacity={0.42} />
        <circle cx={324} cy={1117} r={420} fill="#C0141E" opacity={0.12} filter="url(#r12Glow)" />
        {/* cavaleiro em silhueta na lua, cercado de luzinhas */}
        <g transform="translate(330,1262) scale(1.1)" fill="#020306">
          <ellipse cx={0} cy={-62} rx={62} ry={26} />
          <path d="M48,-74 L82,-122 L100,-116 L106,-96 L92,-88 L70,-60 Z" />
          <path d="M-60,-70 Q-90,-44 -80,-10" stroke="#020306" strokeWidth={9} fill="none" />
          {[-44, -28, 30, 46].map((lx, j) => <rect key={j} x={lx - 5} y={-46} width={10} height={46} />)}
          <path d="M-8,-84 L14,-84 L18,-128 L4,-136 L-10,-128 Z" />
          <circle cx={6} cy={-148} r={13} />
          <path d="M-12,-158 L24,-158 L16,-168 L-4,-168 Z" />
        </g>
        <rect x={0} y={1150} width={RW} height={300} fill="url(#r12Nevoa)" />
        {luz.map((l, i) => (
          <g key={i}>
            <circle cx={l.x} cy={l.y} r={l.r * 3.2} fill="#FFC24A" opacity={0.35} filter="url(#r12Luz)" />
            <circle cx={l.x} cy={l.y} r={l.r * 0.7} fill="#FFF3C4" />
          </g>
        ))}
        {/* o estancieiro, de costas pra lua, bravo */}
        <g transform="translate(770,1440) scale(1.05)" filter="url(#r12Sh)"><Estancieiro /></g>
        <rect x={0} y={1300} width={RW} height={620} fill="url(#r12Fogo)" />
        <rect width={RW} height={RH} fill="url(#r12Vin)" />
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,330)" filter="url(#r12Sh)">
            <rect x={-310} y={-60} width={620} height={90} rx={45} fill="rgba(20,4,6,.92)" stroke="#E0202A" strokeWidth={5} />
            <text x={0} y={2} fontSize={46} fill="#fff">🔥 DOMINGO DE CAUSO</text>
          </g>
          <g transform="translate(540,500) rotate(-2)">
            {titulo('O ESTANCIEIRO', 0, 112)}
            {titulo('NÃO', 140, 150)}
            {titulo('ACREDITOU…', 280, 140)}
          </g>
          <g transform="translate(540,915)" filter="url(#r12Sh)">
            <rect x={-470} y={-56} width={940} height={92} rx={46} fill="#D9A021" stroke="#1A1208" strokeWidth={6} />
            <text x={0} y={8} fontSize={36} fill="#1E1B18">🕯️ A LENDA DO NEGRINHO DO PASTOREIO</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* Capa do Reels #015 — A Mãe do Ouro (Domingo de Causo): curiosidade sem entregar a lenda */
export const Reel15: React.FC<{ raio?: number; ouro?: number }> = ({ raio = 0, ouro = 1 }) => {
  const titulo = (txt: string, y: number, size: number, fill = 'url(#r15T)') => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FFB800" stroke="#FFB800" strokeWidth={14} filter="url(#r15Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#0B0B12" stroke="#0B0B12" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={fill} stroke="#3A2400" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs />
        <CuscoDefs />
        <defs>
          <filter id="r15Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.7" /></filter>
          <filter id="r15Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="r15T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#FFF1C2" /><stop offset="1" stopColor="#E8B640" /></linearGradient>
          <radialGradient id="r15Vin" cx="50%" cy="55%" r="70%"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
        </defs>
        <NoiteCauso t={2.2} cenario="serros" raio={raio} ouro={ouro} fogoX={880} />
        <rect width={RW} height={RH} fill="#05060F" opacity={0.35} />
        {/* raio caindo no topo do cerro */}
        <g>
          <path d="M640,0 L600,260 L700,300 L620,620 L710,650 L680,900" stroke="#FFF6C8" strokeWidth={40} fill="none" opacity={0.35} filter="url(#r15Glow)" strokeLinejoin="round" />
          <path d="M640,0 L600,260 L700,300 L620,620 L710,650 L680,900" stroke="#FFFBEA" strokeWidth={9} fill="none" strokeLinejoin="round" />
          <path d="M600,260 L510,420 M620,620 L520,760" stroke="#FFFBEA" strokeWidth={4} fill="none" />
          <circle cx={680} cy={900} r={60} fill="#FFE27A" opacity={0.6} filter="url(#r15Glow)" />
          {[[620, 1102], [730, 1102]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={34} ry={20} fill="#FFC21A" opacity={0.8} filter="url(#r15Glow)" /><ellipse cx={x} cy={y} rx={20} ry={11} fill="#FFE98A" /></g>)}
        </g>
        <g transform="translate(250,2480) scale(0.78)" filter="url(#r15Sh)">
          <Lauro t={0.5} talk={0.9} expr="shock" arm="down" />
        </g>
        <rect x={0} y={1500} width={RW} height={420} fill="#1A0A02" opacity={0.25} />
        <g transform="translate(880,1830) scale(0.62)"><CuscoSit t={0.3} chew={false} tiltHead={-20} /></g>
        <rect width={RW} height={RH} fill="url(#r15Vin)" />
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,330)" filter="url(#r15Sh)">
            <rect x={-310} y={-60} width={620} height={90} rx={45} fill="rgba(20,12,4,.92)" stroke="#FFB800" strokeWidth={5} />
            <text x={0} y={2} fontSize={46} fill="#fff">🔥 DOMINGO DE CAUSO</text>
          </g>
          <g transform="translate(540,500) rotate(-2)">
            {titulo('TEM ALGUÉM', 0, 128)}
            {titulo('PRESO NESSE', 140, 118)}
            {titulo('CERRO…', 290, 170)}
          </g>
          <g transform="translate(540,935)" filter="url(#r15Sh)">
            <rect x={-400} y={-56} width={800} height={92} rx={46} fill="#D9A021" stroke="#1A1208" strokeWidth={6} />
            <text x={0} y={8} fontSize={40} fill="#1E1B18">⚡ E ELE PEDE SOCORRO NO RAIO</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* Capa do Reels #009 — O RS tem um deserto? (areais do Pampa, Alegrete) */
export const Reel09: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
      <LauroDefs />
      <PiaDefs />
      <CuscoDefs />
      <defs>
        <filter id="r09Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#2A1200" floodOpacity="0.65" /></filter>
        <filter id="r09Glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
        <linearGradient id="r09T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFF6D6" /><stop offset="0.55" stopColor="#FFC56B" /><stop offset="1" stopColor="#E0781E" /></linearGradient>
        <radialGradient id="r09Sol"><stop offset="0" stopColor="#FFF4C2" /><stop offset="0.35" stopColor="#FFC24A" stopOpacity="0.8" /><stop offset="1" stopColor="#FF8A1E" stopOpacity="0" /></radialGradient>
        <linearGradient id="r09Duna" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2C27A" /><stop offset="0.5" stopColor="#E0A35E" /><stop offset="1" stopColor="#C98444" /></linearGradient>
        <linearGradient id="r09Calor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF7A1A" stopOpacity="0.35" /><stop offset="0.5" stopColor="#FFB347" stopOpacity="0.1" /><stop offset="1" stopColor="#7A2A08" stopOpacity="0.35" /></linearGradient>
      </defs>
      <DesertoWorld t={1.5} />
      <AreiaVento t={1.5} forca={0.8} />
      <rect width={RW} height={RH} fill="url(#r09Calor)" />
      <rect width={RW} height={1000} fill="#C2440E" opacity={0.18} />
      {/* sol escaldante */}
      <circle cx={860} cy={300} r={420} fill="url(#r09Sol)" />
      <circle cx={860} cy={300} r={110} fill="#FFF6D8" />
      {/* dunas grandes de areia na frente do campo */}
      <path d="M-50 1300 Q 180 1060 420 1210 Q 560 1290 700 1160 Q 880 1010 1130 1230 L1130 1920 L-50 1920 Z" fill="url(#r09Duna)" />
      <path d="M-50 1300 Q 180 1060 420 1210" stroke="#FFE3A8" strokeWidth={6} fill="none" opacity={0.7} />
      <path d="M700 1160 Q 880 1010 1130 1230" stroke="#FFE3A8" strokeWidth={6} fill="none" opacity={0.7} />
      <path d="M-50 1500 Q 300 1380 600 1470 Q 850 1540 1130 1430 L1130 1920 L-50 1920 Z" fill="#D99A55" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={'r' + i} d={`M${-40 + (i % 3) * 30} ${1560 + i * 38} q 140 -26 280 0 t 280 0 t 280 0 t 280 0`} stroke="#B9783C" strokeWidth={4} fill="none" opacity={0.45} />
      ))}
      {/* ondas de calor */}
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M${-40} ${1180 + i * 22} q 60 -14 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} stroke="#FFE7B0" strokeWidth={3} fill="none" opacity={0.25} />
      ))}
      {/* turma: o Piá espantado, o Lauro apontando as dunas, o Cusco com a língua de fora */}
      <g transform="translate(250,1720) scale(0.42)" filter="url(#r09Sh)">
        <Lauro t={1.0} talk={0.6} expr="squint" arm="pointSide" shadow={false} />
      </g>
      <g transform="translate(640,1722) scale(-0.42,0.42)" filter="url(#r09Sh)">
        <Pia t={1.2} talk={1} expr="shock" arms="shrug" shadow={false} gaze={1} />
      </g>
      <g transform="translate(880,1700) scale(0.46)" filter="url(#r09Sh)">
        <CuscoSit t={0.4} chew={false} tiltHead={12} />
      </g>
      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <g transform="translate(540,330)">
          <rect x={-330} y={-62} width={660} height={92} rx={46} fill="rgba(20,16,12,.9)" stroke="#D9A021" strokeWidth={5} />
          <text x={0} y={2} fontSize={48} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform="translate(540,480)" filter="url(#r09Sh)">
          <text x={0} y={0} fontSize={96} fill="#fff" stroke="#2A1200" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">O RS TEM UM</text>
        </g>
        <g transform="translate(540,690) rotate(-4)" filter="url(#r09Sh)">
          <text x={0} y={0} fontSize={162} fill="#FF7A1A" stroke="#FF7A1A" strokeWidth={20} filter="url(#r09Glow)" letterSpacing={-6} opacity={0.7}>DESERTO?!</text>
          <text x={0} y={0} fontSize={162} fill="#2A1200" stroke="#2A1200" strokeWidth={40} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-6}>DESERTO?!</text>
          <text x={0} y={0} fontSize={162} fill="url(#r09T)" stroke="#fff" strokeWidth={7} paintOrder="stroke" letterSpacing={-6}>DESERTO?!</text>
        </g>
        <g transform="translate(540,860)" filter="url(#r09Sh)">
          <rect x={-380} y={-58} width={760} height={96} rx={48} fill="#D9A021" stroke="#2A1200" strokeWidth={6} />
          <text x={0} y={10} fontSize={44} fill="#1E1B18">🏜️ DUNAS NO MEIO DO PAMPA</text>
        </g>
        <g transform="translate(540,975)" filter="url(#r09Sh)">
          <rect x={-200} y={-42} width={400} height={66} rx={33} fill="rgba(20,16,12,.85)" />
          <text x={0} y={4} fontSize={36} fill="#FFE27A">📍 ALEGRETE</text>
        </g>
      </g>
    </svg>
  </AbsoluteFill>
);

/* Capa do Reels #014 — Juventude: por que "Papo"? (só nome e cores; papagaio desenhado por nós) */
export const Reel14: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
      <LauroDefs />
      <GuriaDefs />
      <defs>
        <filter id="r14Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
        <filter id="r14Glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter>
        <linearGradient id="r14T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#C8F5CF" /><stop offset="1" stopColor="#5FD37A" /></linearGradient>
      </defs>
      <EstadioWorld t={1} cores={['#1B7A3A', '#FFFFFF', '#43A047', '#FFFFFF', '#1B7A3A', '#A5D6A7']} noite={0} bandeiras={[['#1B7A3A', '#FFFFFF', '#1B7A3A'], ['#FFFFFF', '#1B7A3A', '#FFFFFF']]} />
      <rect width={RW} height={RH} fill="rgba(6,30,14,.35)" />
      <g transform="translate(300,1720) scale(0.42)" filter="url(#r14Sh)">
        <Lauro t={1.0} talk={0.7} expr="laugh" arm="pointUp" shadow={false} />
      </g>
      <g transform="translate(700,1722) scale(-0.44,0.44)" filter="url(#r14Sh)">
        <Guria t={1.2} talk={1} expr="shock" arms="shrug" shadow={false} gaze={1} />
      </g>
      {/* papagaio gigante entrando */}
      <circle cx={830} cy={1080} r={170} fill="#7CFF9A" opacity={0.35} filter="url(#r14Glow)" />
      <g transform="translate(830,1090) rotate(-12) scale(1.15)" filter="url(#r14Sh)"><Passaro t={0.07} peri={0} /></g>
      <g transform="translate(560,1000) rotate(-6)" filter="url(#r14Sh)">
        <path d="M-200,-60 L170,-60 Q200,-60 200,-30 L200,30 Q200,60 170,60 L40,60 L80,110 L-10,60 L-200,60 Q-230,60 -230,30 L-230,-30 Q-230,-60 -200,-60 Z" fill="#fff" stroke="#111" strokeWidth={6} />
        <text x={-15} y={-8} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#1B7A3A">QUEM TEM PAPO</text>
        <text x={-15} y={36} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#1B7A3A">É PAPAGAIO! 🦜</text>
      </g>
      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <g transform="translate(540,330)">
          <rect x={-330} y={-62} width={660} height={92} rx={46} fill="rgba(20,16,12,.9)" stroke="#D9A021" strokeWidth={5} />
          <text x={0} y={2} fontSize={48} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform="translate(540,470)" filter="url(#r14Sh)">
          <text x={0} y={0} fontSize={72} fill="#fff" stroke="#0B1A0F" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke">POR QUE O JUVENTUDE</text>
        </g>
        <g transform="translate(540,660) rotate(-4)" filter="url(#r14Sh)">
          <text x={0} y={0} fontSize={150} fill="#00E05A" stroke="#00E05A" strokeWidth={18} filter="url(#r14Glow)" letterSpacing={-4} opacity={0.6}>É O "PAPO"?</text>
          <text x={0} y={0} fontSize={150} fill="#0B1A0F" stroke="#0B1A0F" strokeWidth={38} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>É O "PAPO"?</text>
          <text x={0} y={0} fontSize={150} fill="url(#r14T)" stroke="#fff" strokeWidth={6} paintOrder="stroke" letterSpacing={-4}>É O "PAPO"?</text>
        </g>
        <g transform="translate(540,815)" filter="url(#r14Sh)">
          <rect x={-360} y={-52} width={720} height={88} rx={44} fill="#1B7A3A" stroke="#fff" strokeWidth={5} />
          <text x={0} y={8} fontSize={40} fill="#fff">💚🤍 HISTÓRIA · NOME · APELIDO</text>
        </g>
      </g>
    </svg>
  </AbsoluteFill>
);

/* #014 LONGO — thumbnail do YouTube (1280x720, exportar com --scale=1.5) */
export const ThumbJuventude: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <LauroDefs />
      <defs>
        <filter id="tjSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.6" /></filter>
        <filter id="tjGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
        <linearGradient id="tjT" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#C8F5CF" /><stop offset="1" stopColor="#5FD37A" /></linearGradient>
        <linearGradient id="tjY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE45C" /><stop offset="1" stopColor="#FF8A00" /></linearGradient>
      </defs>
      <EstadioWorld t={1} w={W} h={H} cores={['#1B7A3A', '#FFFFFF', '#43A047', '#FFFFFF', '#1B7A3A', '#A5D6A7']} noite={0} bandeiras={[['#1B7A3A', '#FFFFFF', '#1B7A3A'], ['#FFFFFF', '#1B7A3A', '#FFFFFF']]} />
      <rect width={W} height={H} fill="rgba(6,30,14,.45)" />
      <circle cx={250} cy={380} r={240} fill="#7CFF9A" opacity={0.25} filter="url(#tjGlow)" />
      <g transform="translate(250,1180) scale(0.62)" filter="url(#tjSh)">
        <Lauro t={1.0} talk={0.8} expr="shock" arm="pointUp" shadow={false} />
      </g>
      <g transform="translate(1165,600) rotate(10) scale(0.62)" filter="url(#tjSh)"><Passaro t={0.07} peri={0} /></g>
      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <g transform="translate(790,95)">
          <rect x={-250} y={-44} width={500} height={70} rx={35} fill="rgba(20,16,12,.9)" stroke="#D9A021" strokeWidth={4} />
          <text x={0} y={4} fontSize={36} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform="translate(790,220) rotate(-3)" filter="url(#tjSh)">
          <text x={0} y={0} fontSize={68} fill="url(#tjY)" stroke="#1A0E00" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">SOLTEIROS × CASADOS</text>
        </g>
        <g transform="translate(790,370) rotate(-4)" filter="url(#tjSh)">
          <text x={0} y={0} fontSize={132} fill="#00E05A" stroke="#00E05A" strokeWidth={16} filter="url(#tjGlow)" letterSpacing={-4} opacity={0.6}>CRIARAM UM</text>
          <text x={0} y={0} fontSize={132} fill="#0B1A0F" stroke="#0B1A0F" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>CRIARAM UM</text>
          <text x={0} y={0} fontSize={132} fill="url(#tjT)" stroke="#fff" strokeWidth={5} paintOrder="stroke" letterSpacing={-4}>CRIARAM UM</text>
        </g>
        <g transform="translate(790,505) rotate(-4)" filter="url(#tjSh)">
          <text x={0} y={0} fontSize={140} fill="#0B1A0F" stroke="#0B1A0F" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>CAMPEÃO?</text>
          <text x={0} y={0} fontSize={140} fill="url(#tjY)" stroke="#fff" strokeWidth={5} paintOrder="stroke" letterSpacing={-4}>CAMPEÃO?</text>
        </g>
        <g transform="translate(700,640)" filter="url(#tjSh)">
          <rect x={-330} y={-46} width={660} height={78} rx={39} fill="#1B7A3A" stroke="#fff" strokeWidth={5} />
          <text x={0} y={8} fontSize={36} fill="#fff">💚🤍 JUVENTUDE · 1913 → 🏆 1999</text>
        </g>
      </g>
      <Neon c="#3BFF7A" />
    </svg>
  </AbsoluteFill>
);

/* Capa do Reels #016 — Tu fala gaúcho mesmo? 5 expressões (pátio de galpão de manhã) */
export const Reel16: React.FC = () => {
  const titulo = (txt: string, y: number, size: number, fill = 'url(#r16T)') => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#1E1B18" stroke="#1E1B18" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={fill} stroke="#5A3A00" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#BFE1F2' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <defs>
          <filter id="r16Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.55" /></filter>
          <linearGradient id="r16T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#FFF1C2" /><stop offset="1" stopColor="#F2C14A" /></linearGradient>
          <linearGradient id="r16Top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.55" /><stop offset="0.5" stopColor="#000" stopOpacity="0" /></linearGradient>
        </defs>
        <PatioWorld t={3} />
        <rect width={RW} height={RH} fill="url(#r16Top)" />
        <g transform="translate(290,2230) scale(0.66)" filter="url(#r16Sh)">
          <Lauro t={0.5} talk={0.6} expr="squint" arm="pointSide" />
        </g>
        <g transform="translate(545,1905) scale(0.52)"><CuscoSit t={0.3} chew={false} tiltHead={-22} /></g>
        <g transform="translate(735,2200) scale(-0.64,0.64)" filter="url(#r16Sh)">
          <Pia t={0.4} talk={0.8} expr="laugh" arms="down" walk={0} hop={0} gaze={1} tilt={-6} />
        </g>
        <g transform="translate(955,2215) scale(-0.67,0.67)" filter="url(#r16Sh)">
          <Guria t={0.6} talk={0.3} expr="smug" arms="hips" walk={0} hop={0} gaze={1} tilt={6} />
        </g>
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,330)" filter="url(#r16Sh)">
            <rect x={-330} y={-60} width={660} height={90} rx={45} fill="rgba(20,12,4,.92)" stroke="#D9A021" strokeWidth={5} />
            <text x={0} y={2} fontSize={44} fill="#fff">🧉 CURIOSIDADE GAÚCHA</text>
          </g>
          <g transform="translate(540,510) rotate(-2)">
            {titulo('TU FALA', 0, 150)}
            {titulo('GAÚCHO', 160, 170)}
            {titulo('MESMO? 🤔', 320, 150)}
          </g>
          <g transform="translate(540,960) rotate(2)" filter="url(#r16Sh)">
            <rect x={-450} y={-58} width={900} height={96} rx={48} fill="#D9A021" stroke="#1A1208" strokeWidth={6} />
            <text x={0} y={6} fontSize={40} fill="#1E1B18">5 EXPRESSÕES · QUANTAS TU SABE?</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* Capa do Reels #011 — A Salamanca do Jarau (Domingo de Causo; venceu a enquete do #015 em 19/12).
   v2 (pedido do usuário): a princesa moura APAVORADA em close, com a pedra da teiniaguá e a lagartixa no ombro */
export const Reel11: React.FC = () => {
  const titulo = (txt: string, y: number, size: number) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FF3A1A" stroke="#FF3A1A" strokeWidth={16} filter="url(#r11Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#0B0B12" stroke="#0B0B12" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="url(#r11T)" stroke="#3A0A00" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <CuscoDefs />
        <PrincesaDefs />
        <defs>
          <filter id="r11Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.7" /></filter>
          <filter id="r11Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <filter id="r11Big" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60" /></filter>
          <linearGradient id="r11T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#FFE2C2" /><stop offset="1" stopColor="#FF8A4A" /></linearGradient>
          <radialGradient id="r11Vin" cx="50%" cy="55%" r="72%"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
          <radialGradient id="r11Furna" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FF6A2A" stopOpacity="0.95" /><stop offset="0.5" stopColor="#C0141E" stopOpacity="0.55" /><stop offset="1" stopColor="#3A0006" stopOpacity="0" /></radialGradient>
        </defs>
        <NoiteCauso t={2.2} cenario="cerro" fogoX={2000} />
        <rect width={RW} height={RH} fill="#05060F" opacity={0.35} />
        {/* clarão vermelho da furna atrás dela */}
        <ellipse cx={540} cy={1250} rx={620} ry={560} fill="url(#r11Furna)" />
        {[...Array(14)].map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <path key={i} d={`M540,1180 L${540 + Math.cos(a - 0.06) * 900},${1180 + Math.sin(a - 0.06) * 900} L${540 + Math.cos(a + 0.06) * 900},${1180 + Math.sin(a + 0.06) * 900} Z`} fill="#FF7A3A" opacity={0.08} />;
        })}
        <g transform="translate(540,1290) scale(1.22)" filter="url(#r11Sh)"><Princesa t={0.3} /></g>
        {/* o Cusco espiando, tapando os olhos */}
        <g transform="translate(930,1900) scale(0.55)"><CuscoSit t={0.3} chew={false} tiltHead={-18} paw={1} /></g>
        <rect width={RW} height={RH} fill="url(#r11Vin)" />
        {/* balão do grito */}
        <g transform="translate(830,880) rotate(6)" filter="url(#r11Sh)">
          <path d="M-190,-70 L-150,-100 L-100,-80 L-40,-118 L10,-86 L70,-120 L110,-84 L170,-104 L190,-50 L222,-10 L186,30 L200,82 L140,84 L110,120 L60,92 L0,124 L-50,90 L-120,112 L-140,70 L-210,60 L-186,10 L-220,-30 Z" fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} strokeLinejoin="round" />
          <path d="M-120,96 L-210,180 L-60,100 Z" fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} strokeLinejoin="round" />
          <path d="M-118,94 L-62,98" stroke="#FFF8E6" strokeWidth={12} />
          <text x={0} y={-12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={52} fill="#B0101E">ME TIRA</text>
          <text x={0} y={46} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={52} fill="#B0101E">DAQUI!</text>
        </g>
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,300)" filter="url(#r11Sh)">
            <rect x={-310} y={-60} width={620} height={90} rx={45} fill="rgba(20,12,4,.92)" stroke="#FFB800" strokeWidth={5} />
            <text x={0} y={2} fontSize={46} fill="#fff">🔥 DOMINGO DE CAUSO</text>
          </g>
          <g transform="translate(540,470) rotate(-2)">
            {titulo('UMA PRINCESA', 0, 116)}
            {titulo('PRESA NUM', 138, 128)}
            {titulo('CERRO?!', 290, 172)}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* Capa do #020 (Natal gaúcho no verão): Papai Noel de bombacha suando no centro, turma em volta */
export const Reel20: React.FC = () => {
  const titulo = (txt: string, y: number, size: number, grad: string) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FFB020" stroke="#FFB020" strokeWidth={16} filter="url(#r20Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#1A0E05" stroke="#1A0E05" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={`url(#${grad})`} stroke="#3A1A00" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <defs>
          <filter id="r20Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
          <filter id="r20Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="r20W" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE7C2" /></linearGradient>
          <linearGradient id="r20Y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
          <radialGradient id="r20Sol" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE58A" stopOpacity="0.95" /><stop offset="0.45" stopColor="#FF9A2A" stopOpacity="0.55" /><stop offset="1" stopColor="#FF5A1A" stopOpacity="0" /></radialGradient>
          <radialGradient id="r20Vin" cx="50%" cy="58%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.7" /></radialGradient>
        </defs>
        <NatalWorld t={1.3} />
        {/* calorão atrás do Noel */}
        <ellipse cx={560} cy={1260} rx={640} ry={600} fill="url(#r20Sol)" />
        {[...Array(16)].map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <path key={i} d={`M560,1180 L${560 + Math.cos(a - 0.05) * 950},${1180 + Math.sin(a - 0.05) * 950} L${560 + Math.cos(a + 0.05) * 950},${1180 + Math.sin(a + 0.05) * 950} Z`} fill="#FFD36A" opacity={0.1} />;
        })}
        <g transform="translate(170,1915) scale(0.4)">
          <Lauro t={0.5} talk={0.5} expr="laugh" arm="thumbsUp" />
        </g>
        <g transform="translate(580,1710) scale(1.1)" filter="url(#r20Sh)"><Noel t={0.12} roupa={1} suor={1} /></g>
        <g transform="translate(395,1905) scale(0.42)"><CuscoSit t={0.3} chew={false} tiltHead={-16} paw={0} /><GorroCusco tilt={-16} /></g>
        <g transform="translate(830,1915) scale(-0.42,0.42)">
          <Pia t={0.4} talk={0.8} expr="laugh" arms="down" walk={0} hop={0} gaze={1} tilt={-6} />
        </g>
        <g transform="translate(1000,1925) scale(-0.42,0.42)">
          <Guria t={0.6} talk={0.4} expr="shock" arms="down" walk={0} hop={0} gaze={1} tilt={6} />
        </g>
        <rect width={RW} height={RH} fill="url(#r20Vin)" />
        {/* balão do Noel */}
        <g transform="translate(820,880) rotate(5)" filter="url(#r20Sh)">
          <rect x={-200} y={-90} width={400} height={170} rx={60} fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} />
          <path d="M-90,74 L-170,170 L-20,78 Z" fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} strokeLinejoin="round" />
          <path d="M-88,72 L-24,76" stroke="#FFF8E6" strokeWidth={12} />
          <text x={0} y={-12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill="#C62828">BAH, QUE</text>
          <text x={0} y={46} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill="#C62828">CALORÃO!</text>
        </g>
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,300)" filter="url(#r20Sh)">
            <rect x={-290} y={-60} width={580} height={90} rx={45} fill="#C62828" stroke="#fff" strokeWidth={5} />
            <text x={0} y={2} fontSize={46} fill="#fff">ESPECIAL DE NATAL</text>
          </g>
          <g transform="translate(540,470) rotate(-2)">
            {titulo('PAPAI NOEL', 0, 118, 'r20W')}
            {titulo('DE BOMBACHA', 130, 104, 'r20W')}
            {titulo('NO VERÃO?!', 280, 140, 'r20Y')}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
