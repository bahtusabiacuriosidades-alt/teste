import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { Sepia } from './Causo';

/* #015 · A Mãe do Ouro (Domingo de Causo). Quadros em sépia 1000x1000, no mesmo molde do #012.
   Sem violência: o castigo do céu aparece só como silhuetas que escurecem e viram pedra. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#3B2614';
const PEDRA = '#6E6258';
const OURO = '#F2B826';

const Faixa: React.FC<{ t: number; at: number; y?: number; texto: string; w?: number; size?: number; cor?: string }> = ({ t, at, y = -360, texto, w = 700, size = 38, cor = '#fff' }) => (
  <g transform={`translate(0,${y}) scale(${pop(t, at, 0.3)})`} opacity={t >= at ? 1 : 0}>
    <rect x={-w / 2} y={-52} width={w} height={94} rx={22} fill={TINTA} stroke={MUST} strokeWidth={5} />
    <text x={0} y={13} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={cor}>{texto}</text>
  </g>
);

/* contorno de um cerro com "rosto" de pedra (covas de olhos e boca) */
const cerroPath = 'M-380,260 L-280,60 L-190,-40 L-110,-170 L-30,-230 L40,-210 L130,-120 L220,-10 L300,110 L390,260 Z';
const Cerro: React.FC<{ fill?: string; rosto?: number; mato?: number }> = ({ fill = PEDRA, rosto = 0, mato = 0 }) => (
  <g>
    <path d={cerroPath} fill={fill} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-150,0 l40,60 l-20,70 M120,20 l-30,80 l30,60" stroke={TINTA} strokeWidth={5} fill="none" opacity={0.5} />
    {rosto > 0 && (
      <g opacity={rosto}>
        <ellipse cx={-70} cy={-40} rx={34} ry={22} fill="#2A1C10" />
        <ellipse cx={60} cy={-44} rx={34} ry={22} fill="#2A1C10" />
        <ellipse cx={-5} cy={90} rx={80} ry={34} fill="#2A1C10" />
      </g>
    )}
    {mato > 0 && Array.from({ length: 11 }).map((_, i) => <circle key={i} cx={-140 + i * 26} cy={-200 + Math.abs(i - 5) * 12} r={22 * mato} fill="#4E5A2E" stroke={TINTA} strokeWidth={3} />)}
  </g>
);

const Raio: React.FC<{ t: number; at: number; x?: number; y?: number }> = ({ t, at, x = -30, y = -230 }) => {
  const k = t - at;
  if (k < 0 || k > 0.55) return null;
  const o = k < 0.08 ? 1 : k < 0.16 ? 0.3 : k < 0.24 ? 1 : 1 - (k - 0.24) / 0.31;
  const d = `M${x - 40},-520 L${x + 10},${y - 210} L${x - 40},${y - 180} L${x + 20},${y - 70} L${x - 20},${y - 50} L${x},${y}`;
  return (
    <g opacity={o}>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#FFFBEA" opacity={0.35} />
      <path d={d} stroke="#FFF3C4" strokeWidth={26} fill="none" opacity={0.5} strokeLinejoin="round" />
      <path d={d} stroke="#fff" strokeWidth={10} fill="none" strokeLinejoin="round" />
    </g>
  );
};

/* gancho e fala 12: o raio cai sempre no mesmo cerro */
export const StageRaio: React.FC<{ t: number; a: number; raios: number[]; texto: string; textoT: number }> = ({ t, a, raios, texto, textoT }) => (
  <Sepia escuro>
    <g transform="translate(0,150)"><Cerro fill="#4A3F36" rosto={0.35} /></g>
    {raios.map((r, i) => <g key={i} transform="translate(0,150)"><Raio t={t} at={r} /></g>)}
    <Faixa t={t} at={textoT} texto={texto} />
  </Sepia>
);

/* fala 4: gente viva que escurece e vira pedra onde estava (virada) */
export const StagePedra: React.FC<{ t: number; a: number; castigoT: number; pedraT: number }> = ({ t, a, castigoT, pedraT }) => {
  const vira = easeInOut(clamp((t - pedraT) / 1.4));
  const gente: [number, number, number][] = [[-330, 0, 1], [-150, 10, 0.9], [-60, -10, 1.05], [30, 12, 0.95], [120, -4, 1], [330, 6, 1.1]];
  const cor = (k: number) => `rgb(${Math.round(lerp(59, 110, k))},${Math.round(lerp(38, 98, k))},${Math.round(lerp(20, 88, k))})`;
  return (
    <Sepia>
      <rect x={-500} y={200} width={1000} height={300} fill="#B89A6A" />
      {gente.map(([x, dy, s], i) => {
        const k = clamp(vira * 1.3 - i * 0.06);
        return (
          <g key={i} transform={`translate(${x},${190 + dy}) scale(${s})`}>
            {/* pessoa (silhueta) que vai virando pedra e se arredondando num morro */}
            <g opacity={1 - k * 0.85}>
              <circle cx={0} cy={-250} r={38} fill={cor(k)} />
              <path d="M-44,-210 L44,-210 L54,-60 L-54,-60 Z" fill={cor(k)} />
              <rect x={-44} y={-64} width={34} height={64} rx={10} fill={cor(k)} />
              <rect x={10} y={-64} width={34} height={64} rx={10} fill={cor(k)} />
            </g>
            <path d={`M-90,0 Q-70,${-180 * k} 0,${-290 * k} Q70,${-180 * k} 90,0 Z`} fill={PEDRA} stroke={TINTA} strokeWidth={4} opacity={k} />
          </g>
        );
      })}
      {/* nuvem escura do castigo */}
      <g opacity={clamp((t - castigoT) / 0.5)}>
        <ellipse cx={0} cy={-300} rx={430} ry={110} fill="#4B3A2C" />
        <ellipse cx={-200} cy={-260} rx={200} ry={70} fill="#5A4636" />
        <ellipse cx={220} cy={-250} rx={200} ry={70} fill="#5A4636" />
      </g>
      <Faixa t={t} at={pedraT + 0.6} y={-380} texto="🪨 VIRARAM PEDRA" w={560} />
    </Sepia>
  );
};

/* fala 7: o corpo virou o cerro — ossos = rocha, carne = terra preta, cabelos = mato, buracos = boca e olhos */
export const StageCorpo: React.FC<{ t: number; a: number; rochaT: number; terraT: number; matoT: number; olhosT: number }> = ({ t, a, rochaT, terraT, matoT, olhosT }) => {
  const rosto = clamp((t - olhosT) / 0.6);
  const mato = easeOut(clamp((t - matoT) / 0.5));
  const terra = clamp((t - terraT) / 0.5);
  const it = (y: number, at: number, txt: string) => (
    <g transform={`translate(0,${y}) scale(${pop(t, at, 0.25)})`} opacity={t >= at ? 1 : 0}>
      <rect x={-205} y={-30} width={410} height={58} rx={14} fill={TINTA} />
      <text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill="#fff">{txt}</text>
    </g>
  );
  return (
    <Sepia>
      <rect x={-500} y={330} width={1000} height={170} fill="#3E2A18" opacity={terra} />
      <g transform="translate(0,160) scale(0.95)"><Cerro rosto={rosto} mato={mato} /></g>
      <g transform="translate(-260,-380)">{it(0, rochaT, '🦴 OSSOS → ROCHA')}</g>
      <g transform="translate(260,-380)">{it(0, terraT, '🟫 CARNE → TERRA')}</g>
      <g transform="translate(-260,-300)">{it(0, matoT, '💇 CABELO → MATO')}</g>
      <g transform="translate(260,-300)">{it(0, olhosT, '🕳️ BOCA E OLHOS')}</g>
    </Sepia>
  );
};

/* fala 9: corte do cerro mostrando os veios de ouro (os nervos) se desenhando (virada) */
export const StageVeios: React.FC<{ t: number; a: number; ouroT: number }> = ({ t, a, ouroT }) => {
  const k = easeInOut(clamp((t - ouroT + 0.6) / 1.8));
  const veios = [
    'M-250,250 Q-180,120 -120,60 T-20,-120',
    'M-120,60 Q-40,80 60,20 T200,120',
    'M-20,-120 Q40,-60 120,-40',
    'M60,20 Q80,140 40,250',
    'M-180,140 Q-260,160 -300,240',
  ];
  return (
    <Sepia>
      <g transform="translate(0,160)">
        <Cerro fill="#7A6D62" />
        <clipPath id="mdoClip"><path d={cerroPath} /></clipPath>
        <g clipPath="url(#mdoClip)">
          {veios.map((d, i) => (
            <g key={i}>
              <path d={d} stroke={OURO} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.35 * k} />
              <path d={d} stroke={OURO} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(k * 1.2 - i * 0.08)} />
            </g>
          ))}
          {k > 0.6 && Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={-220 + ((i * 97) % 440)} cy={-140 + ((i * 61) % 360)} r={4 + 3 * Math.abs(Math.sin(t * 6 + i))} fill="#FFF3C4" />)}
        </g>
      </g>
      <Faixa t={t} at={ouroT} texto="✨ NERVOS → OURO" w={540} cor="#FFD54A" />
    </Sepia>
  );
};

/* fala 11: a alma que guarda o ouro, pulsando dentro do cerro */
export const StageAlma: React.FC<{ t: number; a: number; almaT: number; perdaoT: number }> = ({ t, a, almaT, perdaoT }) => {
  const k = easeOut(clamp((t - almaT) / 0.8));
  return (
    <Sepia escuro>
      <g transform="translate(0,170)">
        <Cerro fill="#4A3F36" />
        <circle cx={-10} cy={40} r={230 * k} fill={OURO} opacity={0.18 * k} />
        <circle cx={-10} cy={40} r={(110 + 12 * Math.sin(t * 4)) * k} fill="#FFD54A" opacity={0.45 * k} />
        <circle cx={-10} cy={40} r={50 * k} fill="#FFF3C4" opacity={0.9 * k} />
      </g>
      <Faixa t={t} at={almaT + 0.2} texto="✨ A ALMA GUARDA O OURO" w={640} />
      <Faixa t={t} at={perdaoT} y={430} texto="🙏 ATÉ O DIA DO PERDÃO" w={600} size={34} />
    </Sepia>
  );
};

/* fala 13: o cerro estoura e a bola de fogo voa pra outro cerro (virada) */
export const StageEstouro: React.FC<{ t: number; a: number; boomT: number; mudaT: number }> = ({ t, a, boomT, mudaT }) => {
  const b = t - boomT;
  const voo = easeInOut(clamp((t - mudaT) / 1.6));
  const shake = b > 0 && b < 0.5 ? Math.sin(b * 80) * 10 * (1 - b / 0.5) : 0;
  const x0 = -230, y0 = -40, x1 = 260, y1 = 60;
  const bx = lerp(x0, x1, voo), by = lerp(y0, y1, voo) - Math.sin(voo * Math.PI) * 300;
  return (
    <Sepia escuro>
      <g transform={`translate(${-230 + shake},220) scale(0.62)`}><Cerro fill="#4A3F36" /></g>
      <g transform="translate(270,280) scale(0.5)"><Cerro fill="#4A3F36" /></g>
      {b > 0 && b < 0.8 && <circle cx={-230} cy={90} r={60 + b * 500} fill="#FFB347" opacity={0.6 * (1 - b / 0.8)} />}
      {b > 0 && Array.from({ length: 10 }).map((_, i) => {
        const ang = (i / 10) * Math.PI * 2, d = Math.min(b, 0.7) * 320;
        return <circle key={i} cx={-230 + Math.cos(ang) * d} cy={90 + Math.sin(ang) * d * 0.7 + b * b * 200} r={10} fill="#5A4636" opacity={clamp(1 - b / 1.2)} />;
      })}
      {t > boomT && (
        <g transform={`translate(${bx},${by})`}>
          <circle r={90} fill="#FF8A1A" opacity={0.3} />
          <circle r={48} fill="#FFB347" />
          <circle r={24} fill="#FFF3C4" />
        </g>
      )}
      {voo > 0.98 && <circle cx={270} cy={200} r={120} fill="#FFD54A" opacity={0.35 + 0.15 * Math.sin(t * 6)} />}
      <Faixa t={t} at={boomT} texto="💥 O CERRO ESTOURA!" w={580} />
      <Faixa t={t} at={mudaT + 0.4} y={430} texto="🔥 ELA SE MUDA PRA OUTRO CERRO" w={760} size={34} />
    </Sepia>
  );
};

/* fala 15: os cerros ficam brabos — temporal, e um chapéu rolando ladeira abaixo (ninguém ferido na tela) */
export const StageBravos: React.FC<{ t: number; a: number; temporalT: number; chapeuT: number }> = ({ t, a, temporalT, chapeuT }) => {
  const k = clamp((t - temporalT) / 0.5);
  const r = clamp((t - chapeuT) / 1.8);
  return (
    <Sepia escuro>
      <g transform="translate(0,170)"><Cerro fill="#4A3F36" /></g>
      <g opacity={k}>
        <ellipse cx={0} cy={-330} rx={460} ry={120} fill="#2A1E16" />
        {Array.from({ length: 40 }).map((_, i) => {
          const x = -460 + ((i * 47) % 920), y = ((t * 900 + i * 131) % 800) - 300;
          return <line key={i} x1={x} y1={y} x2={x - 30} y2={y + 70} stroke="#BFA98A" strokeWidth={4} opacity={0.6} />;
        })}
      </g>
      {t > chapeuT && (
        <g transform={`translate(${lerp(-160, 330, r)},${lerp(60, 380, r)}) rotate(${r * 720})`} opacity={1 - clamp((r - 0.85) / 0.15)}>
          <ellipse cx={0} cy={10} rx={80} ry={18} fill="#1A120C" />
          <path d="M-44,10 Q-40,-50 0,-54 Q40,-50 44,10 Z" fill="#1A120C" />
        </g>
      )}
      <Faixa t={t} at={temporalT} texto="⛈️ OS CERROS FICAM BRABOS" w={680} />
    </Sepia>
  );
};

/* fala 17: a bola de fogo cruzando o céu, na pergunta da Guria */
export const StageBolaFogo: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = clamp((t - a - 0.2) / 2.2);
  const x = lerp(-560, 560, k), y = lerp(-300, -60, k) - Math.sin(k * Math.PI) * 80;
  return (
    <Sepia escuro>
      {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={-460 + ((i * 131) % 920)} cy={-460 + ((i * 71) % 460)} r={3} fill="#E9D9B5" opacity={0.6} />)}
      <path d="M-500,320 Q-200,220 0,260 T500,240 L500,500 L-500,500 Z" fill="#1E1610" />
      {Array.from({ length: 8 }).map((_, i) => {
        const kk = clamp(k - i * 0.03);
        return <circle key={i} cx={lerp(-560, 560, kk)} cy={lerp(-300, -60, kk) - Math.sin(kk * Math.PI) * 80} r={34 - i * 3.5} fill="#FF8A1A" opacity={0.5 - i * 0.05} />;
      })}
      <g transform={`translate(${x},${y})`}>
        <circle r={70} fill="#FF8A1A" opacity={0.3} />
        <circle r={38} fill="#FFB347" />
        <circle r={18} fill="#FFF3C4" />
      </g>
      <Faixa t={t} at={a + 0.4} texto="🔥 UMA DAS VERSÕES: BOLA DE FOGO" w={800} size={34} />
    </Sepia>
  );
};
