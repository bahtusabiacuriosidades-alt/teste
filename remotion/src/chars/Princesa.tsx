import React from 'react';

/**
 * Princesa moura da Salamanca do Jarau (capa do #011): busto em close, APAVORADA
 * (olhos arregalados, pupila pequena, sobrancelhas erguidas, boca aberta, mãos no rosto).
 * Tiara de ouro com a pedra vermelha da teiniaguá e a lagartixa no ombro.
 * Coordenadas: centro do rosto em (0,0); topo da tiara ≈ y -300; base do busto ≈ y 600. Mãos com 5 dedos.
 */
const INK = '#2A160C';
const SKIN = '#E2AE85';

export const PrincesaDefs = () => (
  <defs>
    <radialGradient id="prSkin" cx="45%" cy="38%" r="70%">
      <stop offset="0" stopColor="#F6D3B2" />
      <stop offset="0.6" stopColor="#E2AE85" />
      <stop offset="1" stopColor="#B97E58" />
    </radialGradient>
    <linearGradient id="prHand" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#C48A62" />
      <stop offset="0.5" stopColor="#EEC29E" />
      <stop offset="1" stopColor="#C48A62" />
    </linearGradient>
    <linearGradient id="prHair" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stopColor="#3A2216" />
      <stop offset="0.5" stopColor="#1E110A" />
      <stop offset="1" stopColor="#120905" />
    </linearGradient>
    <linearGradient id="prHairHi" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6B4530" stopOpacity="0" />
      <stop offset="0.5" stopColor="#8A5A3C" stopOpacity="0.8" />
      <stop offset="1" stopColor="#6B4530" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="prDress" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#5E0B1A" />
      <stop offset="0.45" stopColor="#B0192F" />
      <stop offset="0.6" stopColor="#C42A3E" />
      <stop offset="1" stopColor="#5E0B1A" />
    </linearGradient>
    <linearGradient id="prGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF1A8" />
      <stop offset="0.45" stopColor="#F2B930" />
      <stop offset="1" stopColor="#9A6410" />
    </linearGradient>
    <radialGradient id="prGem" cx="40%" cy="35%" r="65%">
      <stop offset="0" stopColor="#FFD2C8" />
      <stop offset="0.35" stopColor="#FF2A2A" />
      <stop offset="1" stopColor="#7A0008" />
    </radialGradient>
    <radialGradient id="prIris" cx="45%" cy="40%" r="60%">
      <stop offset="0" stopColor="#8A5A2A" />
      <stop offset="0.7" stopColor="#4A2A12" />
      <stop offset="1" stopColor="#24130A" />
    </radialGradient>
    <linearGradient id="prVeil" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FF9A6A" stopOpacity="0.28" />
      <stop offset="1" stopColor="#8A0A1E" stopOpacity="0.05" />
    </linearGradient>
    <linearGradient id="prLiz" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#9BE36A" />
      <stop offset="1" stopColor="#2F7A2A" />
    </linearGradient>
    <filter id="prGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="prSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
  </defs>
);

/** mão aberta com 4 dedos + polegar, dedos para cima (y negativo). flip espelha. */
const Mao: React.FC<{ flip?: boolean }> = ({ flip }) => {
  const dedos: [number, number, number, number][] = [
    // x, comprimento, rotação, largura
    [-30, 92, -10, 21], [-8, 106, -3, 22], [14, 100, 4, 21], [34, 80, 12, 19],
  ];
  return (
    <g transform={`scale(${flip ? -1 : 1},1)`}>
      {/* palma */}
      <path d="M-48,-10 C-52,40 -40,95 -10,110 C20,120 50,95 54,50 C58,15 52,-10 46,-14 Z" fill="url(#prHand)" stroke={INK} strokeWidth={4} />
      {dedos.map(([x, len, rot, w], i) => (
        <g key={i} transform={`rotate(${rot} ${x} -6)`}>
          <rect x={x - w / 2} y={-6 - len} width={w} height={len + 14} rx={w / 2} fill="url(#prHand)" stroke={INK} strokeWidth={4} />
          <path d={`M${x - w / 2 + 4},${-6 - len * 0.45} q${w / 2 - 4},4 ${w - 8},0`} stroke="rgba(120,60,30,.45)" strokeWidth={2.5} fill="none" />
          <ellipse cx={x} cy={-6 - len + 10} rx={w * 0.26} ry={6} fill="rgba(255,235,220,.7)" />
        </g>
      ))}
      {/* polegar */}
      <g transform="rotate(-48 -44 40)">
        <rect x={-56} y={-30} width={24} height={78} rx={12} fill="url(#prHand)" stroke={INK} strokeWidth={4} />
      </g>
      {/* cobre as emendas da base dos dedos */}
      <path d="M-44,-2 C-20,6 20,6 48,-6 L50,30 L-46,30 Z" fill="url(#prHand)" />
    </g>
  );
};

const Lagartixa: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* rabo */}
    <path d="M-10,10 C-70,30 -110,0 -130,-40 C-140,-60 -125,-70 -115,-52 C-100,-25 -70,0 -20,-6" fill="url(#prLiz)" stroke={INK} strokeWidth={4} />
    {/* patas */}
    {[[-12, 4, 1], [40, 2, 1], [-12, -14, -1], [40, -16, -1]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x},${y}) scale(1,${s})`}>
        <path d="M0,0 L-8,22 M-8,22 l-8,6 M-8,22 l0,10 M-8,22 l8,6" stroke="#2F7A2A" strokeWidth={6} strokeLinecap="round" fill="none" />
      </g>
    ))}
    {/* corpo */}
    <ellipse cx={18} cy={-4} rx={44} ry={20} fill="url(#prLiz)" stroke={INK} strokeWidth={4} />
    {/* cabeça */}
    <ellipse cx={72} cy={-10} rx={26} ry={17} fill="url(#prLiz)" stroke={INK} strokeWidth={4} />
    <circle cx={82} cy={-16} r={5} fill="#111" /><circle cx={84} cy={-18} r={1.8} fill="#fff" />
    {/* manchinhas */}
    {[[0, -10], [20, 2], [38, -12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#2F7A2A" opacity={0.6} />)}
    {/* a pedra vermelha na cabeça */}
    <circle cx={68} cy={-28} r={26} fill="#FF2A2A" opacity={0.55 + 0.2 * Math.sin(t * 6)} filter="url(#prGlow)" />
    <circle cx={68} cy={-28} r={10} fill="url(#prGem)" stroke="#5A0006" strokeWidth={2.5} />
  </g>
);

export const Princesa: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g>
    {/* véu atrás */}
    <path d="M-250,-230 C-380,40 -420,380 -440,640 L440,640 C420,380 380,40 250,-230 Z" fill="url(#prVeil)" stroke="#F2B930" strokeWidth={3} strokeOpacity={0.6} />
    {/* cabelo de trás, longo e ondulado */}
    <path d="M-200,-200 C-300,-60 -280,120 -330,260 C-370,380 -300,470 -350,600 L350,600 C300,470 370,380 330,260 C280,120 300,-60 200,-200 C120,-300 -120,-300 -200,-200 Z" fill="url(#prHair)" stroke={INK} strokeWidth={4} />
    {[-1, 1].map((s) => (
      <path key={s} d={`M${s * 240},40 C${s * 290},180 ${s * 250},300 ${s * 300},440`} stroke="url(#prHairHi)" strokeWidth={14} fill="none" strokeLinecap="round" />
    ))}
    {/* pescoço */}
    <path d="M-62,150 L-66,320 C-30,345 30,345 66,320 L62,150 Z" fill="url(#prSkin)" stroke={INK} strokeWidth={4} />
    <path d="M-60,200 C-20,232 20,232 60,200 L60,170 L-60,170 Z" fill="rgba(120,60,30,.28)" />
    {/* vestido / ombros */}
    <path d="M-360,640 C-360,470 -300,350 -170,320 C-120,310 -80,305 -66,312 C-40,380 40,380 66,312 C80,305 120,310 170,320 C300,350 360,470 360,640 Z" fill="url(#prDress)" stroke={INK} strokeWidth={4} />
    <path d="M-66,312 C-40,380 40,380 66,312" stroke="url(#prGold)" strokeWidth={14} fill="none" />
    {/* colar de ouro com gotas */}
    <path d="M-74,300 C-40,350 40,350 74,300" stroke="url(#prGold)" strokeWidth={8} fill="none" />
    {[-48, -24, 0, 24, 48].map((x, i) => (
      <g key={i}>
        <ellipse cx={x} cy={334 - Math.abs(x) * 0.42 + (i === 2 ? 10 : 0)} rx={i === 2 ? 11 : 7} ry={i === 2 ? 15 : 10} fill={i === 2 ? 'url(#prGem)' : 'url(#prGold)'} stroke={INK} strokeWidth={2.5} />
      </g>
    ))}
    {/* rosto */}
    <path d="M-158,-60 C-164,-200 -92,-250 0,-250 C92,-250 164,-200 158,-60 C156,60 108,168 0,204 C-108,168 -156,60 -158,-60 Z" fill="url(#prSkin)" stroke={INK} strokeWidth={4.5} />
    {/* bochechas (medo: pálido em cima, rubor leve embaixo) */}
    <ellipse cx={-92} cy={70} rx={36} ry={22} fill="#E9747A" opacity={0.3} filter="url(#prSoft)" />
    <ellipse cx={92} cy={70} rx={36} ry={22} fill="#E9747A" opacity={0.3} filter="url(#prSoft)" />
    {/* olhos arregalados */}
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 68},-14)`}>
        <ellipse cx={0} cy={0} rx={46} ry={42} fill="#FFFDF8" stroke={INK} strokeWidth={4} />
        <circle cx={s * -3} cy={4} r={24} fill="url(#prIris)" />
        <circle cx={s * -3} cy={4} r={9} fill="#0B0603" />
        <circle cx={s * -3 - 8} cy={-6} r={6} fill="#fff" />
        <circle cx={s * -3 + 9} cy={12} r={3} fill="#fff" opacity={0.8} />
        {/* cílios de cima */}
        <path d={`M-48,-6 C-30,-50 30,-50 48,-6`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        {[-34, -18, 0, 18, 34].map((x, i) => (
          <path key={i} d={`M${x},${-40 + Math.abs(x) * 0.35} l${x * 0.25 + s * 4},-14`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        ))}
        {/* linha de baixo */}
        <path d="M-40,22 C-20,44 20,44 40,22" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />
      </g>
    ))}
    {/* sobrancelhas erguidas, juntas no meio (medo) */}
    <path d="M-124,-88 C-100,-112 -60,-124 -30,-120" stroke="#1E110A" strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M124,-88 C100,-112 60,-124 30,-120" stroke="#1E110A" strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M-30,-136 l8,-14 M30,-136 l-8,-14 M0,-140 l0,-16" stroke="rgba(120,60,30,.45)" strokeWidth={4} strokeLinecap="round" />
    {/* nariz */}
    <path d="M6,20 C14,48 16,62 2,70 C-8,74 -18,70 -20,64" stroke="rgba(110,55,25,.7)" strokeWidth={4} fill="none" strokeLinecap="round" />
    {/* boca aberta no grito */}
    <path d="M-36,108 C-38,90 -18,82 0,82 C18,82 38,90 36,108 C34,150 18,168 0,168 C-18,168 -34,150 -36,108 Z" fill="#5A0E12" stroke="#8E2A2A" strokeWidth={7} />
    <path d="M-26,96 C-12,90 12,90 26,96 L24,106 C10,102 -10,102 -24,106 Z" fill="#FFF8F0" />
    <ellipse cx={0} cy={150} rx={20} ry={11} fill="#D9566A" />
    {/* gotas de suor */}
    <path d="M150,-150 C160,-128 166,-112 156,-104 C146,-98 138,-110 142,-124 Z" fill="#BFE8FF" stroke="#3A7BB0" strokeWidth={3} />
    <path d="M-170,-120 C-162,-102 -158,-90 -166,-84 C-174,-80 -180,-90 -177,-100 Z" fill="#BFE8FF" stroke="#3A7BB0" strokeWidth={3} />
    {/* franja e mechas da frente, risca no meio */}
    <path d="M0,-250 C-60,-252 -150,-220 -168,-120 C-176,-60 -168,10 -186,80 C-150,20 -150,-60 -128,-130 C-100,-190 -50,-210 0,-214 Z" fill="url(#prHair)" stroke={INK} strokeWidth={4} />
    <path d="M0,-250 C60,-252 150,-220 168,-120 C176,-60 168,10 186,80 C150,20 150,-60 128,-130 C100,-190 50,-210 0,-214 Z" fill="url(#prHair)" stroke={INK} strokeWidth={4} />
    <path d="M-60,-240 C-100,-220 -130,-180 -140,-130 M60,-240 C100,-220 130,-180 140,-130" stroke="url(#prHairHi)" strokeWidth={8} fill="none" strokeLinecap="round" />
    {/* mechas caindo na frente dos ombros */}
    <path d="M-186,60 C-200,160 -170,240 -200,340 C-215,400 -180,440 -196,500 C-160,450 -170,380 -150,320 C-130,240 -160,160 -150,80 Z" fill="url(#prHair)" stroke={INK} strokeWidth={4} />
    <path d="M186,60 C200,160 170,240 200,340 C215,400 180,440 196,500 C160,450 170,380 150,320 C130,240 160,160 150,80 Z" fill="url(#prHair)" stroke={INK} strokeWidth={4} />
    {/* tiara de ouro com a pedra vermelha */}
    <path d="M-150,-196 C-90,-236 90,-236 150,-196 L140,-178 C80,-214 -80,-214 -140,-178 Z" fill="url(#prGold)" stroke={INK} strokeWidth={4} />
    {[-110, -55, 55, 110].map((x, i) => (
      <path key={i} d={`M${x - 16},${-212 + Math.abs(x) * 0.12} L${x},${-252 + Math.abs(x) * 0.12} L${x + 16},${-212 + Math.abs(x) * 0.12} Z`} fill="url(#prGold)" stroke={INK} strokeWidth={3.5} />
    ))}
    <path d="M-30,-222 L0,-290 L30,-222 Z" fill="url(#prGold)" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-238} r={44} fill="#FF2A2A" opacity={0.6 + 0.2 * Math.sin(t * 5)} filter="url(#prGlow)" />
    <path d="M0,-262 L20,-238 L0,-212 L-20,-238 Z" fill="url(#prGem)" stroke="#5A0006" strokeWidth={3} />
    <circle cx={-6} cy={-244} r={4} fill="#fff" opacity={0.9} />
    {/* mãos no rosto */}
    <g transform="translate(-150,118) rotate(12)"><Mao /></g>
    <g transform="translate(150,118) rotate(-12)"><Mao flip /></g>
    {/* a lagartixa no ombro (o lado direito dela = esquerda da tela) */}
    <g transform="translate(-250,380) rotate(-8) scale(1.15)"><Lagartixa t={t} /></g>
  </g>
);
