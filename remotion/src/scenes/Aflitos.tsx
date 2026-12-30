import React from 'react';
import { MUST, clamp, pop, easeOut, lerp } from '../lib';

/* #025 Batalha dos Aflitos (30/12/2026): quadros do jogo, lance a lance, num campinho visto de cima.
   Clubes só por NOME e CORES (Grêmio azul/preto/branco, Náutico vermelho/branco); bonequinhos genéricos, sem rosto, sem escudo. Sem emoji. */
const FONT = 'Montserrat, sans-serif';
export const AZUL = '#1E88E5', PRETO = '#111111', VERM = '#D32F2F', BRANCO = '#FFFFFF';
export const CORES_AFLITOS = [VERM, BRANCO, VERM, '#FFCDD2', VERM, AZUL];
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; o?: number; w?: number; ls?: number }> = ({ x, y, s, c = '#fff', a = 'middle', children, o = 1, w = 900, ls = 0 }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily={FONT} fontWeight={w} opacity={o} letterSpacing={ls}>{children}</text>
);
const Painel: React.FC<{ w: number; h: number; borda?: string; children: React.ReactNode }> = ({ w, h, borda = MUST, children }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={36} fill="rgba(14,12,20,.94)" stroke={borda} strokeWidth={8} />
    {children}
  </g>
);

/* gramado horizontal com linhas (gol do Náutico à direita) */
const FW = 820, FH = 470;
const Gramado: React.FC = () => (
  <g>
    <rect x={-FW / 2} y={-FH / 2} width={FW} height={FH} rx={10} fill="#2E7D32" />
    {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-FW / 2 + i * (FW / 8)} y={-FH / 2} width={FW / 16} height={FH} fill="#388E3C" />)}
    <g stroke="#fff" strokeWidth={5} fill="none" opacity={0.9}>
      <rect x={-FW / 2 + 8} y={-FH / 2 + 8} width={FW - 16} height={FH - 16} />
      <line x1={0} y1={-FH / 2 + 8} x2={0} y2={FH / 2 - 8} />
      <circle cx={0} cy={0} r={62} />
      <rect x={-FW / 2 + 8} y={-110} width={110} height={220} />
      <rect x={FW / 2 - 118} y={-110} width={110} height={220} />
      <rect x={FW / 2 - 8} y={-48} width={18} height={96} fill="rgba(255,255,255,.25)" />
      <rect x={-FW / 2 - 10} y={-48} width={18} height={96} fill="rgba(255,255,255,.25)" />
    </g>
  </g>
);
const Jog: React.FC<{ x: number; y: number; c: string; c2: string; s?: number; o?: number }> = ({ x, y, c, c2, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <ellipse cx={3} cy={6} rx={22} ry={16} fill="rgba(0,0,0,.3)" />
    <circle r={22} fill={c} stroke={c2} strokeWidth={6} />
    <circle r={9} fill="#E6B98F" />
  </g>
);
const Bola: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><circle r={11} fill="#fff" stroke="#111" strokeWidth={3} /><circle r={4} fill="#111" /></g>
);
// posições: Grêmio (azul) defende à esquerda, Náutico (vermelho) ataca para a esquerda
const POS_AZ: [number, number][] = [[-385, 0], [-300, -150], [-300, 150], [-260, -50], [-260, 50], [-180, -120], [-180, 120], [-130, 0], [-60, -160], [-60, 160], [40, 0]];
const POS_VM: [number, number][] = [[385, 0], [260, -150], [260, 150], [220, 0], [120, -120], [120, 120], [60, 0], [-40, -90], [-40, 90], [-120, -40], [-110, 60]];
const SAI_AZ = [10, 8, 9, 6]; // os 4 que saem (índices em POS_AZ)
const SAI_VM = [6];

/* Abertura: 7 azuis × 10 vermelhos desde o 1º quadro */
export const CampoSete: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = a < 0 ? 1 : pop(t, a, 0.3);
  const az = POS_AZ.filter((_, i) => !SAI_AZ.includes(i)), vm = POS_VM.filter((_, i) => !SAI_VM.includes(i));
  return (
    <Painel w={940} h={640} borda={AZUL}>
      <g transform={`translate(0,30) scale(${k})`}>
        <Gramado />
        {vm.map(([x, y], i) => <Jog key={'v' + i} x={x + Math.sin(t * 2 + i) * 6} y={y + Math.cos(t * 1.7 + i) * 6} c={VERM} c2={BRANCO} />)}
        {az.map(([x, y], i) => <Jog key={'a' + i} x={x + Math.sin(t * 2.3 + i) * 5} y={y} c={AZUL} c2={PRETO} s={1 + 0.15 * Math.max(0, Math.sin(t * 6 + i))} />)}
      </g>
      <g transform="translate(0,-262)">
        <rect x={-300} y={-40} width={240} height={70} rx={16} fill={AZUL} stroke={PRETO} strokeWidth={5} />
        <T x={-180} y={10} s={44}>GRÊMIO 7</T>
        <T x={0} y={10} s={40} o={0.7}>×</T>
        <rect x={60} y={-40} width={260} height={70} rx={16} fill={VERM} stroke={BRANCO} strokeWidth={5} />
        <T x={190} y={10} s={44}>NÁUTICO 10</T>
      </g>
    </Painel>
  );
};

/* Pênalti em câmera lenta (visto de trás do batedor): resultado 'trave' ou 'defende' */
export const StagePen: React.FC<{ t: number; a: number; bate: number; fim: number; res: 'trave' | 'defende'; rotulo: string; fonte: string }> = ({ t, a, bate, fim, res, rotulo, fonte }) => {
  const k = pop(t, a, 0.3);
  const z = 1 + 0.2 * clamp((t - a) / Math.max(0.5, fim - a));
  const voo = easeOut(clamp((t - bate) / Math.max(0.3, fim - bate)));
  const alvo = res === 'trave' ? { x: 330, y: -150 } : { x: -220, y: -60 };
  let bx = lerp(0, alvo.x, voo), by = lerp(250, alvo.y, voo), bs = lerp(1, 0.6, voo);
  if (res === 'trave' && t > fim) { const p = clamp((t - fim) / 0.6); bx = alvo.x + p * 160; by = alvo.y + p * 260 - Math.sin(p * Math.PI) * 120; bs = 0.6; }
  const pulo = res === 'defende' ? easeOut(clamp((t - (bate + 0.1)) / Math.max(0.3, fim - bate - 0.1))) : easeOut(clamp((t - bate) / 0.5)) * 0.6;
  const lado = res === 'defende' ? -1 : -1; // na trave o goleiro pula pro lado errado
  const gk = { x: lerp(0, 175 * lado, pulo), y: lerp(40, 0, pulo), r: lerp(0, 62 * lado, pulo) };
  const tremor = t > a && t < bate ? Math.sin(t * 40) * 2 : t > fim && t < fim + 0.4 ? Math.sin(t * 70) * 10 * (1 - (t - fim) / 0.4) : 0;
  const goleiro = res === 'defende' ? { c: '#2B2B2B', luva: '#F2C230', borda: AZUL } : { c: '#2B2B2B', luva: '#F2C230', borda: AZUL };
  return (
    <Painel w={940} h={680} borda={res === 'defende' ? AZUL : VERM}>
      <defs><clipPath id={`clipPen-${res}`}><rect x={-462} y={-332} width={924} height={630} rx={30} /></clipPath></defs>
      <g clipPath={`url(#clipPen-${res})`}><g transform={`scale(${k * z}) translate(${tremor},0)`}>
        <rect x={-440} y={110} width={880} height={210} fill="#1F6B34" opacity={0.85} />
        <ellipse cx={0} cy={250} rx={18} ry={7} fill="#fff" opacity={0.8} />
        <g stroke="#fff" strokeWidth={2} opacity={0.35}>
          {Array.from({ length: 12 }).map((_, i) => <line key={'v' + i} x1={-330 + i * 60} y1={-190} x2={-330 + i * 60} y2={120} />)}
          {Array.from({ length: 6 }).map((_, i) => <line key={'h' + i} x1={-330} y1={-190 + i * 55} x2={330} y2={-190 + i * 55} />)}
        </g>
        <path d="M-330,120 L-330,-190 L330,-190 L330,120" stroke={res === 'trave' && t > fim && t < fim + 0.5 ? MUST : '#fff'} strokeWidth={res === 'trave' && t > fim && t < fim + 0.5 ? 16 : 10} fill="none" />
        <g transform={`translate(${gk.x},${gk.y}) rotate(${gk.r})`}>
          <circle cx={0} cy={-120} r={30} fill="#E6B98F" />
          <rect x={-42} y={-88} width={84} height={110} rx={22} fill={goleiro.c} stroke={goleiro.borda} strokeWidth={6} />
          <rect x={-36} y={20} width={30} height={90} rx={12} fill="#111" />
          <rect x={6} y={20} width={30} height={90} rx={12} fill="#111" />
          <path d={`M-40,-70 L${-110 - pulo * 30},${-150 - pulo * 40}`} stroke={goleiro.c} strokeWidth={26} strokeLinecap="round" />
          <path d={`M40,-70 L${110 - pulo * 60},${-150 - pulo * 10}`} stroke={goleiro.c} strokeWidth={26} strokeLinecap="round" />
          <circle cx={-110 - pulo * 30} cy={-150 - pulo * 40} r={18} fill={goleiro.luva} />
          <circle cx={110 - pulo * 60} cy={-150 - pulo * 10} r={18} fill={goleiro.luva} />
        </g>
        {/* batedor de vermelho, de costas */}
        <g transform={`translate(${lerp(-120, -40, clamp((t - a) / Math.max(0.3, bate - a)))},${255}) scale(1.0)`} opacity={t < bate + 0.4 ? 1 : 1 - clamp((t - bate - 0.4) / 0.3)}>
          <circle cx={0} cy={-150} r={26} fill="#3B2416" />
          <rect x={-38} y={-124} width={76} height={100} rx={20} fill={VERM} stroke={BRANCO} strokeWidth={5} />
          <rect x={-32} y={-26} width={28} height={70} rx={10} fill={BRANCO} />
          <rect x={4} y={-26} width={28} height={70} rx={10} fill={BRANCO} />
        </g>
        <g transform={`translate(${bx},${by}) scale(${bs})`}>
          <circle r={30} fill="#fff" stroke="#111" strokeWidth={4} />
          <path d="M-10,-12 L10,-12 L16,6 L0,18 L-16,6 Z" fill="#111" />
        </g>
        <T x={0} y={-230} s={36} c={MUST} ls={4}>{t < fim ? rotulo : ''}</T>
      </g></g>
      {t >= fim && (
        <g transform={`translate(0,-10) scale(${pop(t, fim, 0.25)}) rotate(-6)`}>
          <rect x={-330} y={-70} width={660} height={140} rx={26} fill={res === 'defende' ? AZUL : VERM} stroke={MUST} strokeWidth={8} />
          <T x={0} y={26} s={84}>{res === 'defende' ? 'DEFENDEU!' : 'NA TRAVE!'}</T>
        </g>
      )}
      <T x={0} y={318} s={24} o={0.65} w={700}>{fonte}</T>
    </Painel>
  );
};

/* Os cartões: um por batida, os azuis saem do campo e o contador despenca 11 → 7 */
export const StageCartoes: React.FC<{ t: number; a: number; cartoes: number[] }> = ({ t, a, cartoes }) => {
  const k = pop(t, a, 0.3);
  const n = cartoes.filter((c) => t >= c).length;
  const bump = Math.max(0, ...cartoes.map((c) => (t >= c && t < c + 0.35 ? 1 - (t - c) / 0.35 : 0)));
  return (
    <Painel w={940} h={680} borda={VERM}>
      <g transform={`translate(0,40) scale(${k * 0.92})`}>
        <Gramado />
        {POS_VM.map(([x, y], i) => <Jog key={'v' + i} x={x} y={y} c={VERM} c2={BRANCO} />)}
        {POS_AZ.map(([x, y], i) => {
          const j = SAI_AZ.indexOf(i);
          const sai = j >= 0 && j < cartoes.length ? clamp((t - cartoes[j]) / 0.45) : 0;
          return <Jog key={'a' + i} x={x} y={y + sai * (y < 0 ? -320 : 320)} c={AZUL} c2={PRETO} o={1 - sai} />;
        })}
      </g>
      {cartoes.map((c, i) => t >= c && (
        <g key={i} transform={`translate(${-330 + i * 110},-250) rotate(${-12 + i * 8}) scale(${pop(t, c, 0.2)})`}>
          <rect x={-34} y={-48} width={68} height={96} rx={8} fill="#E53935" stroke="#fff" strokeWidth={5} />
        </g>
      ))}
      <g transform={`translate(270,-250) scale(${1 + 0.4 * bump})`}>
        <rect x={-110} y={-56} width={220} height={100} rx={20} fill={AZUL} stroke={PRETO} strokeWidth={6} />
        <T x={0} y={18} s={70} c={bump > 0 ? MUST : '#fff'}>{11 - n}</T>
      </g>
      <T x={270} y={-170} s={24} w={800} o={0.8}>GREMISTAS EM CAMPO</T>
      <T x={0} y={325} s={24} o={0.65} w={700}>fontes: Gazeta Esportiva · Diário de Pernambuco</T>
    </Painel>
  );
};

/* Jogo parado: relógio congelado piscando, bonequinhos no empurra-empurra, 7 × 10 */
export const StageParado: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = pop(t, a, 0.3);
  const pisca = Math.floor(t * 3) % 2 === 0;
  return (
    <Painel w={940} h={640} borda={MUST}>
      <g transform={`translate(0,90) scale(${k * 0.85})`}>
        <Gramado />
        {[[-40, -30], [10, 20], [-60, 40], [50, -40], [-10, 60], [70, 30], [-80, -10], [30, -80]].map(([x, y], i) => (
          <Jog key={i} x={x + Math.sin(t * 14 + i * 2) * 14} y={y + Math.cos(t * 12 + i) * 10} c={i % 2 ? VERM : AZUL} c2={i % 2 ? BRANCO : PRETO} />
        ))}
      </g>
      <g transform="translate(0,-230)">
        <rect x={-190} y={-60} width={380} height={110} rx={20} fill="#000" stroke={MUST} strokeWidth={6} />
        <T x={0} y={18} s={70} c={pisca ? MUST : '#665'}>JOGO PARADO</T>
      </g>
      <T x={-330} y={-145} s={34} c={AZUL}>GRÊMIO 7</T>
      <T x={330} y={-145} s={34} c={VERM}>NÁUTICO 10</T>
      <T x={0} y={300} s={24} o={0.65} w={700}>fonte: Gazeta Esportiva</T>
    </Painel>
  );
};

/* O gol: o guri de azul sai sozinho do meio-campo com rastro de velocidade; os vermelhos atrás; placar 0 × 1 */
export const StageGol: React.FC<{ t: number; a: number; sai: number; gol: number }> = ({ t, a, sai, gol }) => {
  const k = pop(t, a, 0.3);
  const p = easeOut(clamp((t - sai) / Math.max(0.4, gol - sai)));
  const x = lerp(-260, 330, p), y = lerp(80, -10, p);
  const rede = t > gol ? Math.sin((t - gol) * 30) * 10 * clamp(1 - (t - gol) / 0.6) : 0;
  return (
    <Painel w={940} h={680} borda={AZUL}>
      <g transform={`translate(0,40) scale(${k * 0.92})`}>
        <Gramado />
        <g transform={`translate(${rede},0)`}><rect x={FW / 2 - 8} y={-48} width={18} height={96} fill={t > gol ? MUST : 'rgba(255,255,255,.25)'} opacity={0.9} /></g>
        {POS_VM.filter((_, i) => !SAI_VM.includes(i)).map(([px, py], i) => {
          const cx = i === 0 ? 385 : lerp(px, px - 40, p) + (i < 4 ? 0 : -30 * p);
          return <Jog key={'v' + i} x={cx} y={py} c={VERM} c2={BRANCO} />;
        })}
        {[0.25, 0.5, 0.75].map((d, i) => t > sai && t < gol + 0.2 && <Jog key={'r' + i} x={x - d * 120} y={y + d * 15} c={AZUL} c2={PRETO} o={0.35 - i * 0.1} />)}
        <Jog x={x} y={y} c={AZUL} c2={PRETO} s={1.25} />
        <Bola x={t > gol ? FW / 2 - 4 : x + 30} y={t > gol ? 0 : y + 8} />
      </g>
      <g transform="translate(0,-262)">
        <rect x={-310} y={-42} width={250} height={74} rx={16} fill={VERM} stroke={BRANCO} strokeWidth={5} />
        <T x={-185} y={10} s={40}>NÁUTICO 0</T>
        <T x={0} y={10} s={40} o={0.7}>×</T>
        <g transform={`translate(185,0) scale(${t > gol ? 1 + 0.3 * clamp(1 - (t - gol) / 0.4) : 1})`}>
          <rect x={-125} y={-42} width={250} height={74} rx={16} fill={AZUL} stroke={PRETO} strokeWidth={5} />
          <T x={0} y={10} s={40} c={t > gol ? MUST : '#fff'}>{t > gol ? 'GRÊMIO 1' : 'GRÊMIO 0'}</T>
        </g>
      </g>
      {t > gol && (
        <g transform={`translate(0,40) scale(${pop(t, gol, 0.25)}) rotate(-6)`}>
          <rect x={-250} y={-80} width={500} height={150} rx={26} fill={AZUL} stroke={MUST} strokeWidth={8} />
          <T x={0} y={30} s={110}>GOL!</T>
        </g>
      )}
      <T x={0} y={325} s={24} o={0.65} w={700}>fonte: Lance!</T>
    </Painel>
  );
};
